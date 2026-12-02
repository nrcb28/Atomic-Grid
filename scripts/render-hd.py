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
assert all(p.startswith("hd/sprites/") and len(pathlib.PurePosixPath(p).parts)==3 and ".." not in pathlib.PurePosixPath(p).parts and p.endswith(".png") for p in paths)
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
# A local, offline viewer loads one sprite at a time, never an entire 100+ MB atlas.
models = sorted({e["kind"] for e in records})
names = json.loads((source / "names.json").read_text())
gallery = """<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Atomic Grid HD</title>
<style>body{background:#15232c;color:#e4e9e9;font:16px system-ui;margin:18px}label{display:inline-block;margin:5px}select{font:inherit;padding:8px}main{overflow:auto;max-height:72vh;border:1px solid #53656e;border-radius:10px;background:#1e303b}img{display:block;max-width:none;height:auto;margin:auto}small{color:#b8c9ce}</style><h1>Atomic Grid · Biblioteca HD</h1><p id="stats"></p><label>Modelo <select id="kind"></select></label><label>Nivel <select id="level"><option>1</option><option>2</option><option>3</option></select></label><label>Estado <select id="state"><option value="active">Activo</option><option value="construction">En obras</option><option value="paused">Pausado</option><option value="repair">Reparación</option><option value="critical">Crítico</option></select></label><label>Iluminación <select id="light"><option value="day">Día</option><option value="night">Noche</option></select></label><label>Zoom <select id="zoom"><option>25</option><option>50</option><option>100</option></select>%</label><p><a id="open" style="color:#a7d6e7" target="_blank" rel="noopener">Abrir PNG a resolución completa</a></p><main><img id="sprite" alt="Modelo seleccionado"></main><p><small>Galería local de recursos del videojuego. No requiere Internet.</small></p><script>
const names=__NAMES__,models=__MODELS__;const el=id=>document.getElementById(id);
for(const k of models){let o=document.createElement('option');o.value=k;o.textContent=names[k]||k;el('kind').appendChild(o)}
el('stats').textContent=__COUNT__+' sprites únicos · '+__SIZE__+' MB de imágenes PNG · 2048 × 2582 px';
function draw(){const file='sprites/'+el('kind').value+'-l'+el('level').value+'-'+el('state').value+'-'+el('light').value+'.png';el('sprite').src=file;el('sprite').style.width=(2048*Number(el('zoom').value)/100)+'px';el('open').href=file}
for(const id of ['kind','level','state','light','zoom'])el(id).addEventListener('change',draw);draw();
</script></html>"""
gallery = gallery.replace("__NAMES__",json.dumps(names, ensure_ascii=False)).replace("__MODELS__",json.dumps(models)).replace("__COUNT__",str(len(records))).replace("__SIZE__",str(round(total/1e6,2)))
(dest / "hd/galeria.html").write_text(gallery, encoding="utf-8")
if total < 100_000_000:
    raise SystemExit("HD content is below the requested 100 MB threshold; no padding added.")
