#pragma once
#if defined(ORBIT_UI)
#include "../partition_table_model.h"

struct SdAppImage;
bool orbSameBuild(const LauncherPartitionEntry &entry, const SdAppImage &image);
void orbLaunchByLabel(const char *label);
void orbOpenLibrary(bool startup = false);
void orbLaunchSdApp(const String &path);
void orbRecordLaunch(const LauncherPartitionTable &table, const char *label);
#endif
