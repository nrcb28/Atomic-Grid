"""Render actual game art; verify count, dimensions, distinctness, hashes and byte budget."""
import concurrent.futures
import hashlib
import json
import pathlib
import struct
import subprocess
import sys
import os

source, dest = map(pathlib.Path, sys.argv[1:3])
entries = json.loads((source / "entries.json").read_text())
assert len(entries) == 1530
paths = {e["path"] for e in entries}
assert len(paths) == len(entries)
assert all(p.startswith("hd/sprites/") and pathlib.PurePosixPath(p).name == p.split("/")[-1] for p in paths)
(dest / "hd/sprites").mkdir(parents=True, exist_ok=True)

def render(entry):
    p = dest / entry["path"]
    svg = source / (p.stem + ".svg")
    subprocess.run(["rsvg-convert", "--width=2048", "--height=2582", "--format=png", "--output", str(p), str(svg)], check=True)
    data = p.read_bytes()
    if data[:8] != b"\x89PNG\r\n\x1a\n" or struct.unpack(">II", data[16:24]) != (2048, 2582):
        raise ValueError(f"Bad PNG: {p}")
    return dict(entry, bytes=len(data), sha256=hashlib.sha256(data).hexdigest())

with concurrent.futures.ThreadPoolExecutor(max_workers=min(4, os.cpu_count() or 1)) as pool:
    records = list(pool.map(render, entries))
total = sum(r["bytes"] for r in records)
unique = len({r["sha256"] for r in records})
# Distinct resource identities must correspond to distinct actual pixels. No filler.
if unique != len(records):
    raise SystemExit(f"Duplicate PNG data: {unique}/{len(records)}")
report = {"version":1,"count":len(records),"width":2048,"height":2582,"png_bytes":total,"unique_pngs":unique,"files":records}
(dest / "hd/manifest.json").write_text(json.dumps(report, ensure_ascii=False, separators=(",",":")))
print(f"{len(records)} unique PNGs, {total:,} bytes ({total/1e6:.2f} MB)")
if total < 100_000_000:
    raise SystemExit("HD content is below the requested 100 MB threshold; no padding added.")
