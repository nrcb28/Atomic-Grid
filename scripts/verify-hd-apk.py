import hashlib
import json
import sys
import zipfile
with zipfile.ZipFile(sys.argv[1]) as z:
    report=json.loads(z.read("assets/hd/manifest.json"))
    assert report["count"]==1530 and report["png_bytes"]>=100_000_000
    assert "assets/hd/galeria.html" in z.namelist()
    names=set(z.namelist())
    actual={n for n in names if n.startswith("assets/hd/sprites/") and n.endswith(".png")}
    assert actual=={"assets/"+r["path"] for r in report["files"]}
    total=0
    for r in report["files"]:
        data=z.read("assets/"+r["path"])
        assert len(data)==r["bytes"] and hashlib.sha256(data).hexdigest()==r["sha256"]
        total+=len(data)
    assert total==report["png_bytes"]
    print(f"Verified {len(actual)} actual HD APK resources: {total:,} PNG bytes.")
