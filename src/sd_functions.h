#ifndef __SD_FUNCTIONS_H
#define __SD_FUNCTIONS_H
#include <globals.h>

#include "idf/idf_update.h"
#include <SPI.h>

#include <FFat.h>
#include <FS.h>
#include <SD.h>
#if !defined(SDM_SD)
#include <SD_MMC.h>
#endif
extern SPIClass sdcardSPI;

bool setupSdCard();

bool deleteFromSd(const String &path);

bool renameFile(const String &path, const String &filename);

bool copyFile(const String &path);

bool pasteFile(const String &path);

bool createFolder(String path);

void readFs(String &folder, std::vector<Option> &opt);

bool sortList(const Option &a, const Option &b);

String loopSD(bool filePicker = false);

void updateFromSD(const String &path);

#if defined(ORBIT_UI)
struct LauncherPartitionEntry;
struct SdAppImage {
    uint32_t offset = 0;
    uint32_t size = 0;
    uint8_t digest[32];
};
bool readSdAppImage(File &file, SdAppImage &image, String &error);
bool flashSdApp(File &file, const SdAppImage &image, const LauncherPartitionEntry &target);
#endif

bool performDATAUpdate(Stream &updateSource, size_t updateSize, const char *label);

#endif
