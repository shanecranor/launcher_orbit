#if defined(ORBIT_UI)
#include "orbit_library.h"
#include "../backup_manager.h"
#include "../display.h"
#include "../idf/launcher_platform.h"
#include "../sd_functions.h"
#include "../settings.h"
#include "orbit_bridge.h"
#include <algorithm>

namespace {
struct LibraryApp {
    String path, title, folder;
    const orb::AppIcon *art;
    const char *status;
};

class Library : public orb::ListScene, public orb::ListSrc {
public:
    std::vector<LibraryApp> apps;
    String shortcut;

    int count() override { return apps.size(); }
    void row(int i, orb::Row &r) override {
        const auto &app = apps[i];
        r.label = app.title.c_str();
        r.sub = app.folder.c_str();
        if (app.status) {
            strcpy(r.right, app.status);
            r.rightC = orb::C(orb::T_ok);
        }
    }

    bool icon(int i, orb::Gfx &g, int x, int y, bool selected) override {
        const auto &app = apps[i];
        int top = y + (list.rowHeight(i) - 16) / 2;
        if (selected) g.rrect(x - 2, top - 2, 20, 20, orb::C(orb::T_bg), 3);
        if (app.art) orb::blitApp(g, app.art->small, x, top);
        else orb::emblem(g, app.title.c_str(), x, top, 3, orb::C(orb::T_sec), orb::C(orb::T_bg3));
        return true;
    }

    void key(uint8_t k, char ch) override {
        if (k == orb::K_LEFT) k = orb::K_BACK;
        if (k == orb::K_CHAR && isalnum((unsigned char)ch)) {
            char initial = tolower((unsigned char)ch);
            if (getKeyBinding(String(initial), shortcut)) {
                res = count();
                return;
            }
            // Repeated letters cycle through matches, including across the end of the list.
            for (int n = 1; n <= count(); n++) {
                int i = (list.sel + n) % count();
                if (tolower((unsigned char)apps[i].title[0]) != initial) continue;
                list.sel = i;
                list.selT = 0;
                list.snap();
                break;
            }
            return;
        }
        ListScene::key(k, ch);
    }

    void scan() {
        LauncherPartitionTable table;
        launcherPartitionReadCurrent(table);
        // Walk one directory at a time. Keep the SD file browser available for larger trees.
        std::vector<String> folders;
        for (const char *root : {"/Apps", "/Extras"})
            if (SDM.exists(root)) folders.emplace_back(root);
        bool limited = false;
        for (size_t i = 0; i < folders.size(); ++i) {
            String folder = folders[i];
            File dir = SDM.open(folder);
            if (!dir || !dir.isDirectory()) continue;
            bool isDir;
            for (;;) {
                String name = dir.getNextFileName(&isDir);
                if (name.isEmpty()) break;
                name.remove(0, name.lastIndexOf('/') + 1);
                if (name[0] == '.') continue;
                String path = folder + "/" + name;
                if (isDir) {
                    if (folders.size() < 32) folders.push_back(path);
                    else limited = true;
                } else if (name.length() > 4 && !strcasecmp(name.c_str() + name.length() - 4, ".bin")) {
                    if (apps.size() == 128) {
                        limited = true;
                        break;
                    }
                    name.remove(name.length() - 4);
                    String label = "sd-" + generateAppNum(path);
                    const auto *entry = launcherPartitionFindByLabel(table, label.c_str());
                    const char *status = nullptr;
                    if (entry && entry->isOtaApp()) {
                        File file = SDM.open(path);
                        SdAppImage image;
                        String error;
                        if (file && readSdAppImage(file, image, error))
                            status = orbSameBuild(*entry, image) ? "CACHED" : "UPDATE";
                    }
                    apps.push_back({path, name, folder.substring(1), orb::appIcon(name.c_str()), status});
                }
                ALIVIATE_TASK;
            }
        }
        if (limited) orbToast("More files in SD Card", false);
        std::sort(apps.begin(), apps.end(), [](const LibraryApp &a, const LibraryApp &b) {
            int cmp = strcasecmp(a.title.c_str(), b.title.c_str());
            return cmp ? cmp < 0 : a.path < b.path;
        });
    }
};
} // namespace

void orbOpenLibrary(bool startup) {
    Library library;
    library.scan();
    if (!library.count()) {
        if (!startup) displayMsg("Copy app .bin files to /Apps on the SD card");
        return;
    }

    char count[16];
    snprintf(count, sizeof(count), "%d APP%s", library.count(), library.count() == 1 ? "" : "S");
    library.hdr.icon = orb::G_CART;
    library.hdr.title = "APP LIBRARY";
    library.hdr.crumb = count;
    library.hk = "\xE2\x8F\x8E|LAUNCH|\x60|HOME";
    strcpy(library.right, "A-Z JUMP");
    // Six rows plus the selected title's folder fill the 112px viewport.
    library.list.rowH = 17;
    library.setup(&library, 0, 10);
    library.list.iconW = 21;
    // Report the actual menu order to serial clients before signaling that the library is ready.
    for (const auto &app : library.apps)
        launcherConsolePrintf("SD item: sd-%s %s\n", generateAppNum(app.path).c_str(), app.path.c_str());
    launcherConsolePrintf("SD library: %s\n", count);
    orbEndTransient();
    orb::push(library);
    for (;;) {
        int pick = orbRun(library);
        if (pick < 0) break;
        const String &path = pick == library.count() ? library.shortcut : library.apps[pick].path;
        orbLaunchSdApp(path);
    }
    orb::pop();
}
#endif
