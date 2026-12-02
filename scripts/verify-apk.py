"""Check own native ELF hardening and package layout; no production signing claim."""
import pathlib
import re
import subprocess
import sys
import tempfile
import zipfile

apk, backend = sys.argv[1:3]
if backend not in ("javascript", "cpp", "rust"):
    raise SystemExit("invalid backend")

def run(*args):
    return subprocess.check_output(args, text=True, stderr=subprocess.STDOUT)

with zipfile.ZipFile(apk) as z, tempfile.TemporaryDirectory() as tmp:
    files = [n for n in z.namelist() if re.fullmatch(r"lib/[^/]+/libatomicgrid_math\.so", n)]
    abis = {n.split("/")[1] for n in files}
    if backend == "javascript":
        if files:
            raise SystemExit("unexpected native library in JS APK")
    elif not {"arm64-v8a", "x86_64"}.issubset(abis):
        raise SystemExit(f"missing expected ABIs: {abis}")
    if backend == "rust" and abis != {"arm64-v8a", "x86_64"}:
        raise SystemExit(f"unexpected Rust ABIs: {abis}")
    for i, name in enumerate(files):
        target = pathlib.Path(tmp) / f"native-{i}.so"
        target.write_bytes(z.read(name))
        headers = run("readelf", "-W", "-l", str(target))
        dynamic = run("readelf", "-W", "-d", str(target))
        symbols = run("readelf", "-W", "--dyn-syms", str(target))
        stack = [line for line in headers.splitlines() if "GNU_STACK" in line]
        if len(stack) != 1 or "E" in stack[0].split()[-2]:
            raise SystemExit(f"{name}: executable or missing stack marker")
        if "GNU_RELRO" not in headers or not re.search(r"\b(?:BIND_NOW|NOW)\b", dynamic):
            raise SystemExit(f"{name}: missing full RELRO")
        if "TEXTREL" in dynamic:
            raise SystemExit(f"{name}: text relocations")
        for symbol in ("Java_com_atomicgrid_game_MainActivity_nativeMarket", "Java_com_atomicgrid_game_NativeSector_draw"):
            if symbol not in symbols:
                raise SystemExit(f"{name}: missing JNI entry {symbol}")
        print(f"{name}: NX stack, full RELRO, JNI exports verified; stack protector reference: {'__stack_chk_fail' in symbols}")
print(f"APK layout checked: {backend}; {len(files)} native libraries")
