#pragma once
#if defined(ORBIT_UI)
#include "../partition_table_model.h"

// /Apps/Tools/Radio.bin was renamed without changing the firmware. Cache hits
// retain the old partition label, which also identifies the app's saved data.
constexpr char kLegacyWalkieLabel[] = "sd-c8f4f4ff";

void orbOpenLibrary(bool startup = false);
void orbLaunchSdApp(const String &path);
void orbRecordLaunch(const LauncherPartitionTable &table, const char *label);
#endif
