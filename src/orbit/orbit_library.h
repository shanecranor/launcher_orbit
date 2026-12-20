#pragma once
#if defined(ORBIT_UI)
#include "../partition_table_model.h"

void orbOpenLibrary(bool startup = false);
void orbLaunchSdApp(const String &path);
void orbRecordLaunch(const LauncherPartitionTable &table, const char *label);
#endif
