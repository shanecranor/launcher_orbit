#if defined(ORBIT_UI)
#include "../display.h"
#include "../idf/launcher_platform.h"
#include "../nvs_helpers.h"
#include "../sd_functions.h"
#include "../settings.h"
#include "orbit_bridge.h"
#include "orbit_library.h"
#include <algorithm>
#include <esp_app_desc.h>

namespace {
struct CartEntry {
    String name;
    bool folder;
};

class Carts : public orb::ListScene, public orb::ListSrc {
public:
    std::vector<CartEntry> entries;
    int count() override { return entries.size(); }
    void row(int i, orb::Row &r) override {
        auto &entry = entries[i];
        r.label = entry.name.c_str();
        r.icon = entry.folder ? orb::G_FOLDER : orb::G_CART;
    }
    void key(uint8_t k, char ch) override {
        if (k == orb::K_CHAR && isalnum((unsigned char)ch)) {
            for (int n = 1; n <= count(); ++n) {
                int i = (list.sel + n) % count();
                if (tolower((unsigned char)entries[i].name[0]) == tolower((unsigned char)ch)) {
                    list.sel = i;
                    list.selT = 0;
                    list.snap();
                    break;
                }
            }
            return;
        }
        ListScene::key(k == orb::K_LEFT ? orb::K_BACK : k, ch);
    }
};

bool acceptsCart(String name, bool pico) {
    name.toLowerCase();
    if (pico) return name.endsWith(".p8") || name.endsWith(".p8.png");
    int dot = name.lastIndexOf('.');
    if (dot < 1 || dot == int(name.length()) - 1) return false;
    return strstr(
        ".nes.sms.gg.sg.sc.col.ngc.ngp.md.ws.wsc.pce.gb.gbc.lnx.sfc.smc.rom.mx1.a78.a26.cpr.",
        (name.substring(dot) + ".").c_str()
    );
}
} // namespace

// ESP-IDF places .rodata_custom_desc immediately after the app descriptor.
// Only the two opt-in ports use this contract. Their filenames are cosmetic.
bool orbChooseCartridge(File &file, const SdAppImage &image, OrbitCartridge &cart) {
    char id[sizeof("ORBIT-CART1-A")];
    if (!file.seek(image.offset + 32 + sizeof(esp_app_desc_t)) ||
        file.read((uint8_t *)id, sizeof(id)) != sizeof(id)) {
        displayError("Cannot read app");
        return false;
    }
    bool pico = !memcmp(id, "ORBIT-CART1-P", sizeof(id));
    if (!pico && memcmp(id, "ORBIT-CART1-A", sizeof(id))) return true;

    const String root = pico ? "/ROMs/PICO-8" : "/ROMs/Arcade";
    String path = root;
    String previous = lnvs::getString("l_cart", id);
    if (previous.startsWith(root + "/") && SDM.exists(previous))
        path = previous.substring(0, previous.lastIndexOf('/'));
    for (;;) {
        Carts carts;
        File dir = SDM.open(path);
        bool folder;
        bool full = false;
        while (dir && dir.isDirectory()) {
            String name = dir.getNextFileName(&folder);
            if (name.isEmpty()) break;
            name.remove(0, name.lastIndexOf('/') + 1);
            if (name[0] == '.' || (!folder && !acceptsCart(name, pico))) continue;
            if (carts.count() == 256) {
                full = true;
                break;
            }
            carts.entries.push_back({name, folder});
            ALIVIATE_TASK;
        }
        dir.close();
        int pick = -1;
        if (carts.count()) {
            std::sort(carts.entries.begin(), carts.entries.end(), [](const CartEntry &a, const CartEntry &b) {
                if (a.folder != b.folder) return a.folder;
                return strcasecmp(a.name.c_str(), b.name.c_str()) < 0;
            });
            int selected = 0;
            for (int i = 0; i < carts.count(); ++i)
                if (previous == path + "/" + carts.entries[i].name) selected = i;
            carts.hdr.icon = orb::G_CART;
            carts.hdr.title = pico ? "PICO-8" : "RETRO ARCADE";
            String crumb = path == root ? String(carts.count()) + (carts.count() == 1 ? " ITEM" : " ITEMS")
                                        : path.substring(path.lastIndexOf('/') + 1);
            carts.hdr.crumb = crumb.c_str();
            strcpy(carts.right, full ? "FIRST 256" : "A-Z JUMP");
            carts.list.rowH = 16;
            carts.setup(&carts, selected);
            launcherConsolePrintf("Orbit carts: %s (%d)\n", path.c_str(), carts.count());
            orbEndTransient();
            orb::push(carts);
            pick = orbRun(carts);
            orb::pop();
        } else {
            displayMsg(String(pico ? "Add .p8 or .p8.png to " : "Add game ROMs to ") + path);
        }
        if (pick < 0) {
            if (path == root) return false;
            previous = path;
            path.remove(path.lastIndexOf('/'));
            continue;
        }
        const auto &choice = carts.entries[pick];
        path += "/" + choice.name;
        if (choice.folder) continue;

        // Keep the full /sd path and its save or patch suffix in the ports' 256-byte buffers.
        if (path.length() > 240) {
            displayError("Shorten the file or folder name");
            return false;
        }
        File selected = SDM.open(path);
        if (!selected || !selected.size() || selected.size() > ESP.getFlashChipSize()) {
            displayError("Check the game file on SD");
            return false;
        }
        // PICO-8 maps its decoded Lua code. Arcade maps the whole ROM.
        cart.size = pico ? 0x10000 : selected.size();
        cart.key = pico ? "ORBIT-CART1-P" : "ORBIT-CART1-A";
        cart.path = path;
        return true;
    }
}

bool OrbitCartridge::remember() const {
    if (!key || lnvs::setString("l_cart", key, path.c_str())) return true;
    displayError("Cannot remember game");
    return false;
}
#endif
