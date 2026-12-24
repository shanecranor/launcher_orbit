#pragma once
#if defined(ORBIT_UI)
#include "../partition_table_model.h"

struct SdAppImage;
namespace fs {
class File;
}
struct OrbitCartridge {
    String path;
    const char *key = nullptr;
    uint32_t size = 0;
    bool remember() const;
};
bool orbChooseCartridge(fs::File &file, const SdAppImage &image, OrbitCartridge &cart);
bool orbSameBuild(const LauncherPartitionEntry &entry, const SdAppImage &image);
void orbLaunchByLabel(const char *label);
void orbOpenLibrary(bool startup = false);
void orbLaunchSdApp(const String &path);
void orbRecordLaunch(const LauncherPartitionTable &table, const char *label);
#endif
