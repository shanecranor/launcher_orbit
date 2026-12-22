#if defined(ORBIT_UI)
#include "../app_registry.h"
#include "../backup_manager.h"
#include "../display.h"
#include "../idf/launcher_platform.h"
#include "../install_shared.h"
#include "../nvs_helpers.h"
#include "../sd_functions.h"
#include "../settings.h"
#include "../utils.h"
#include "orbit_bridge.h"
#include "orbit_library.h"
#include <algorithm>
#include <esp_flash.h>
#include <esp_image_format.h>
#include <mbedtls/sha256.h>
#include <memory>

namespace {
// NVS stores the cache's labels in launch order, oldest first. A label is
// "sd-" plus the existing eight-character SD path ID. Even a manually installed
// app with a similar name is ineligible for eviction unless we recorded it.
constexpr size_t labelLength = 11;

String recentApps() { return lnvs::getString("l_sd", "recent", 16 * labelLength); }

void remember(
    const LauncherPartitionTable &table, const String &recent, const char *label, const char *path = nullptr
) {
    lnvs::Handle cache("l_sd", true);
    if (!cache) return;
    String order;
    for (size_t i = 0; i + labelLength <= recent.length(); i += labelLength) {
        String old = recent.substring(i, i + labelLength);
        if (old == label) continue;
        if (launcherPartitionFindByLabel(table, old.c_str())) order += old;
        else lnvs::eraseKey(cache.raw(), old.c_str());
    }
    order += label;
    if ((path && !lnvs::setString(cache.raw(), label, path)) ||
        (order != recent && !lnvs::setString(cache.raw(), "recent", order.c_str())) || !cache.commit())
        launcherConsolePrintln("SD library: could not save cache metadata");
}

bool matches(const LauncherPartitionEntry &entry, const SdAppImage &image) {
    if (!orbSameBuild(entry, image)) return false;
    // Verify only the candidate. A damaged cached copy can be rebuilt from SD.
    esp_image_metadata_t metadata;
    const esp_partition_pos_t pos = {.offset = entry.offset, .size = entry.size};
    return esp_image_verify(ESP_IMAGE_VERIFY, &pos, &metadata) == ESP_OK && metadata.image_len == image.size;
}

// Plan in RAM. Only cache apps may be removed, and nothing else moves. The
// bootloader requires consecutive OTA subtypes even when there are holes in flash.
bool planCache(
    LauncherPartitionTable &table, const String &recent, const String &label, uint32_t size,
    LauncherPartitionEntry &target
) {
    const auto *prior = launcherPartitionFindByLabel(table, label.c_str());
    if (prior) {
        if (recent.indexOf(label) < 0 || !launcherPartitionIsReplaceableApp(*prior)) return false;
        launcherPartitionRemoveEntryByOffset(table, prior->offset);
    }
    std::vector<LauncherPartitionEntry> removed;
    size_t i = 0;
    for (;;) {
        launcherPartitionNormalizeOtaSubtypes(table);
        if (launcherPartitionCreateOtaApp(table, size, label.c_str(), &target)) break;
        if (i + labelLength > recent.length()) return false;
        String oldest = recent.substring(i, i + labelLength);
        i += labelLength;
        const auto *entry = launcherPartitionFindByLabel(table, oldest.c_str());
        if (!entry || !launcherPartitionIsReplaceableApp(*entry)) continue;
        removed.push_back(*entry);
        launcherPartitionRemoveEntryByOffset(table, entry->offset);
    }
    // A smaller hole elsewhere may have been opened before finding a contiguous fit.
    // Keep those apps in place, newest first if we reached the 16-app OTA limit.
    for (auto it = removed.rbegin(); it != removed.rend(); ++it) {
        if (it->offset < target.offset + target.size && target.offset < it->offset + it->size) continue;
        int subtype = launcherPartitionNextOtaSubtype(table);
        if (subtype < 0) break;
        it->subtype = subtype;
        if (!launcherPartitionAdd(table, *it)) return false;
    }
    return true;
}

// Read through a new image before reusing flash. A truncated or damaged file
// must not destroy an unrelated, working app to discover that it can't boot.
bool verifySource(File &file, const SdAppImage &image) {
    constexpr size_t block = 4096;
    std::unique_ptr<uint8_t[]> buf(new (std::nothrow) uint8_t[block]);
    if (!buf || !file.seek(image.offset)) return false;
    size_t total = image.size - sizeof(image.digest);
    mbedtls_sha256_context ctx;
    mbedtls_sha256_init(&ctx);
    bool ok = mbedtls_sha256_starts(&ctx, 0) == 0;
    for (size_t done = 0; ok && done < total;) {
        size_t n = std::min(block, total - done);
        ok = file.read(buf.get(), n) == n && mbedtls_sha256_update(&ctx, buf.get(), n) == 0;
        done += n;
        orbArcProgress(done, total);
    }
    uint8_t digest[sizeof(image.digest)];
    ok = ok && mbedtls_sha256_finish(&ctx, digest) == 0 && !memcmp(digest, image.digest, sizeof(digest));
    mbedtls_sha256_free(&ctx);
    return ok;
}
} // namespace

// A library scan reads just the embedded image digest. Verify the full flash image only when launching.
bool orbSameBuild(const LauncherPartitionEntry &entry, const SdAppImage &image) {
    if (!entry.isOtaApp() || entry.size < image.size) return false;
    uint8_t digest[sizeof(image.digest)];
    return esp_flash_read(nullptr, digest, entry.offset + image.size - sizeof(digest), sizeof(digest)) ==
               ESP_OK &&
           !memcmp(image.digest, digest, sizeof(digest));
}

void orbLaunchByLabel(const char *label) {
    // Home and the boot picker follow the SD file. Keep a direct boot for offline and manual installs.
    if (sdcardMounted && !strncmp(label, "sd-", 3) && recentApps().indexOf(label) >= 0) {
        String path = lnvs::getString("l_sd", label);
        if (!path.isEmpty() && SDM.exists(path)) return orbLaunchSdApp(path);
    }
    launcherBootAppByLabel(label);
}

void orbRecordLaunch(const LauncherPartitionTable &table, const char *label) {
    if (strncmp(label, "sd-", 3) || strlen(label) != labelLength) return;
    String recent = recentApps();
    if (recent.indexOf(label) >= 0) remember(table, recent, label);
}

void orbLaunchSdApp(const String &path) {
    File file = SDM.open(path);
    if (!file) return displayError("Cannot open app on SD");
    String error;
    SdAppImage image;
    if (!readSdAppImage(file, image, error)) return displayError(error);
    LauncherPartitionTable table;
    if (!launcherPartitionReadCurrent(table, &error)) return displayError(error);

    // Compare the build, not just the name or length. A matching manual
    // install can boot directly and retains its manual ownership.
    String name = launcherInstallAppDisplayName(path);
    for (const auto &entry : table.entries) {
        if (!matches(entry, image)) continue;
        launcherConsolePrintf("SD library: hit %s (%s)\n", path.c_str(), entry.label);
        file.close();
        orbArcBegin("STARTING", name);
        launcherBootAppByLabel(entry.label);
        orbEndTransient();
        return;
    }

    String label = "sd-" + generateAppNum(path);
    String recent = recentApps();
    LauncherPartitionEntry target;
    if (!planCache(table, recent, label, image.size, target))
        return displayError("Not enough space for this app");
    orbArcBegin("CHECKING", name);
    if (!verifySource(file, image)) {
        orbEndTransient();
        return displayError("Damaged app. Copy it to SD again");
    }

    launcherConsolePrintf("SD library: load %s (%s) at 0x%x\n", path.c_str(), target.label, target.offset);
    orbArcBegin("LOADING", name);
    bool flashed = flashSdApp(file, image, target);
    file.close();
    if (!flashed || !launcherPartitionWriteGeneratedTable(table, &error) ||
        !launcherPartitionSetOtaBoot(table, target.subtype, &error)) {
        orbEndTransient();
        return displayError(error.isEmpty() ? "App failed to load" : error);
    }
    launcherSaveInstalledAppMetadata(table, target, path, name, {});
    remember(table, recent, target.label, path.c_str());
    saveIntoNVS();
    releaseHeapObjectsAndReboot();
}
#endif
