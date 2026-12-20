#!/usr/bin/env python3
"""Run Orbit on esp32sim with a virtual Cardputer ADV, FAT32 SD and persistent flash.

Requires pyfatfs 1.1, setuptools < 81 and the esp32sim flash snapshot patch next
to this script. Pass four ESP32-S3 app-only images from the SD pack. The test
only creates temporary images. No physical devices are opened.
"""
import argparse
import hashlib
import os
from pathlib import Path
import struct
import subprocess
import tempfile
import zlib

from pyfatfs.PyFat import PyFat
from pyfatfs.PyFatFS import PyFatFS


ENTRY = struct.Struct("<HBBII16sI")
TABLE = 0x8000
ALIGN = 0x10000


def partitions(flash):
    entries = {}
    for pos in range(TABLE, TABLE + 4096, ENTRY.size):
        magic, kind, subtype, offset, length, label, _ = ENTRY.unpack_from(flash, pos)
        if magic == 0xEBEB:
            assert flash[pos+16:pos+32] == hashlib.md5(flash[TABLE:pos]).digest()
            return entries
        assert magic == 0x50AA and offset + length <= len(flash)
        assert all(offset + length <= a or a + n <= offset for _, _, a, n in entries.values())
        entries[label.rstrip(b"\0").decode()] = (kind, subtype, offset, length)
    raise AssertionError("missing partition table checksum")


def app_id(path):
    return f"sd-{zlib.crc32(path.encode()):08x}"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    for arg in ("sim", "rom", "launcher", "alchemy", "chess", "blop", "radio"):
        parser.add_argument("--" + arg, type=Path, required=True)
    args = parser.parse_args()
    a, b, c, manual = (p.read_bytes() for p in (args.alchemy, args.chess, args.blop, args.radio))
    assert len(c) <= len(b)
    # Leave room for exactly A + B, pinning the rest with a manual install.
    flash = bytearray(args.launcher.read_bytes().ljust(8 << 20, b"\xff"))
    table = partitions(flash)
    start = sum(table["coredump"][2:])
    pinned = start + sum((len(app) + ALIGN - 1) // ALIGN * ALIGN for app in (a, b))
    size = table["spiffs"][2] - pinned
    assert size >= len(manual)
    insert = TABLE + list(table).index("spiffs") * ENTRY.size
    end = TABLE + len(table) * ENTRY.size
    flash[insert+32:end+32] = flash[insert:end]
    ENTRY.pack_into(flash, insert, 0x50AA, 0, 16, pinned, size, b"manual", 0)
    end += 32
    flash[end:end+32] = b"\xeb\xeb" + b"\xff"*14 + hashlib.md5(flash[TABLE:end]).digest()
    flash[pinned:pinned+len(manual)] = manual
    original = bytes(flash)

    with tempfile.TemporaryDirectory(prefix="orbit-adv-") as tmp:
        wd = Path(tmp)
        sd = wd / "card.img"
        sd.touch()
        volume = PyFat()
        volume.mkfs(str(sd), PyFat.FAT_TYPE_FAT32, size=128 << 20)
        volume.close()
        first, second, third = "/Apps/Alchemy.bin", "/Apps/Games/Chess.BIN", "/Extras/Blop.bin"
        with PyFatFS(str(sd)) as fs:
            fs.makedirs("/Apps/Games")
            fs.makedir("/Extras")
            fs.makedir("/Recovery")
            fs.writebytes(first, a)
            fs.writebytes(second, b)
            fs.writebytes(third, c)
            fs.writebytes("/Recovery/backup.bin", manual)
            fs.writebytes("/Apps/.hidden.bin", manual)
            fs.writebytes("/Apps/Truncated.bin", b[:-60])

        def boot(keys, expected, path="", payload=b""):
            nonlocal flash
            prev = bytes(flash)
            source, output = wd / "in.bin", wd / "out.bin"
            source.write_bytes(prev)
            events = []
            for i, key in enumerate(keys):
                x, y = {"c": (261, 3), "b": (263, 3), "t": (261, 1), "E": (269, 2)}[key]
                t = 5.8 + i * 0.54
                events += [f"{t:.3f} touch {x} {y} 1", f"{t+.13:.3f} touch {x} {y} 0"]
            script = wd / "keys.txt"
            script.write_text("\n".join(events) + "\n")
            result = subprocess.run(
                [args.sim, "--board", "cardputer-adv", "--boot", "rom", "--rom", args.rom,
                 "--psram-mb", "0", "--flash-image", source, "--sd-rw", sd, "--script", script,
                 "--max-seconds", "11", "--console", "both", "--no-dump", "--timeout", "90s"],
                env=dict(os.environ, ORBIT_FLASH_OUT=str(output)), check=True,
                stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
            )
            log = result.stdout.decode(errors="replace")
            assert "SD library: 4 APPS" in log and expected in log, log[-2500:]
            assert output.exists(), "esp32sim needs the ORBIT_FLASH_OUT patch"
            assert "Guru Meditation" not in log and "abort() was called" not in log
            flash = output.read_bytes()
            assert flash[pinned:] == original[pinned:]  # manual app and save areas
            assert flash[:TABLE] == original[:TABLE] and flash[ALIGN:start] == original[ALIGN:start]
            entries = partitions(flash)
            if path:
                assert "RTC_SW_CPU_RST" in log and expected + " " + path in log
                _, sub, offset, _ = entries[app_id(path)]
                assert flash[offset:offset+len(payload)] == payload
                otas = sorted(s for kind, s, _, _ in entries.values() if kind == 0 and 16 <= s < 32)
                assert otas == list(range(16, 16 + len(otas)))
                seq = [struct.unpack_from("<I", flash, sector)[0] for sector in (0xE000, 0xF000)]
                latest = max(v for v in seq if v != 0xFFFFFFFF)
                assert otas[(latest - 1) % len(otas)] == sub
            else:
                assert "RTC_SW_CPU_RST" not in log
                assert flash[TABLE:0x9000] == prev[TABLE:0x9000] and flash[0xE000:] == prev[0xE000:]
            if "hit" in expected:
                assert flash[TABLE:0x9000] == prev[TABLE:0x9000] and flash[ALIGN:] == prev[ALIGN:]
            print("PASS", expected, path)
            return entries

        boot("E", "SD library: load", first, a)
        boot("cE", "SD library: load", second, b)
        boot("E", "SD library: hit", first, a)
        before_repeat = flash
        boot("E", "SD library: hit", first, a)
        assert flash[0xE000:] == before_repeat[0xE000:]
        boot("tE", "Invalid or incomplete app")
        entries = boot("bE", "SD library: load", third, c)
        assert app_id(first) in entries and app_id(second) not in entries
        # Make a same-length build by changing only the app version string.
        # Swapping two bytes preserves the ESP segment checksum.
        replacement = bytearray(c)
        version = c[48:80].split(b"\0", 1)[0]
        assert len(version) > 1 and version != version[::-1]
        replacement[48:48+len(version)] = version[::-1]
        replacement[-32:] = hashlib.sha256(replacement[:-32]).digest()
        replacement = bytes(replacement)
        with PyFatFS(str(sd)) as fs:
            fs.remove(third)
            fs.writebytes(third, replacement)
        boot("bE", "SD library: load", third, replacement)
        print("PASS cache reuse, LRU replacement, updates and protected data")


if __name__ == "__main__":
    main()
