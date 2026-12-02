"""Inventory resolved Maven and registry Rust packages; query OSV in CI only."""
import json
from pathlib import Path
from urllib.parse import quote
from urllib.request import Request, urlopen

def read(name):
    return json.loads(Path(name).read_text(encoding="utf-8"))

rows = read("resolved-maven.json")
cargo = read("rust-metadata.json")
components = {}
queries = {}
for r in rows:
    group, name, version = (r[k] for k in ("group", "name", "version"))
    purl = f"pkg:maven/{quote(group,safe='')}/{quote(name,safe='')}@{quote(version,safe='')}"
    components[purl] = {"type":"library","group":group,"name":name,"version":version,"purl":purl,"bom-ref":purl,
        "properties":[{"name":"atomicgrid:configuration","value":s} for s in r["scopes"]]}
    queries[purl] = {"package":{"ecosystem":"Maven","name":group+":"+name},"version":version}
for r in cargo["packages"]:
    if r["source"] is None:
        continue
    if not r["source"].startswith("registry+"):
        raise SystemExit("Unsupported non-registry Rust dependency")
    name, version = r["name"], r["version"]
    purl = f"pkg:cargo/{quote(name,safe='')}@{quote(version,safe='')}"
    components[purl] = {"type":"library","name":name,"version":version,"purl":purl,"bom-ref":purl}
    queries[purl] = {"package":{"ecosystem":"crates.io","name":name},"version":version}

Path("atomic-grid-sbom.json").write_text(json.dumps({
    "bomFormat":"CycloneDX","specVersion":"1.5","version":1,
    "components":list(components.values())
},indent=2),encoding="utf-8")
scopes = {purl:[p["value"] for p in component.get("properties",[]) if p["name"]=="atomicgrid:configuration"] or ["rust-registry"] for purl,component in components.items()}
findings = {purl:set() for purl in queries}
pending = list(queries.items())
seen = set()
while pending:
    batch,pending = pending[:100],pending[100:]
    req = Request("https://api.osv.dev/v1/querybatch",data=json.dumps({"queries":[q for _,q in batch]}).encode(),
        headers={"Content-Type":"application/json","User-Agent":"AtomicGrid-CI-dependency-audit"})
    with urlopen(req,timeout=45) as response:
        payload = json.load(response)
    results = payload.get("results")
    if not isinstance(results,list) or len(results)!=len(batch):
        raise SystemExit("Incomplete OSV response")
    for (purl,query),result in zip(batch,results):
        if not isinstance(result,dict):
            raise SystemExit("Invalid OSV response")
        for vuln in result.get("vulns",[]):
            findings[purl].add(vuln["id"])
        token = result.get("next_page_token")
        if token:
            if (purl,token) in seen:
                raise SystemExit("Repeated OSV page")
            seen.add((purl,token))
            pending.append((purl,{**query,"page_token":token}))
report = {"packages_scanned":len(queries),"matches":[{"purl":p,"advisories":sorted(ids),"scopes":scopes[p]} for p,ids in findings.items() if ids],
          "scope":"Resolved Gradle build/debug runtime and registry Rust dependencies; excludes SDK, OS, toolchains and GitHub Actions"}
Path("osv-report.json").write_text(json.dumps(report,indent=2),encoding="utf-8")
print(json.dumps(report,indent=2))
if report["matches"]:
    raise SystemExit("OSV advisories found; review the report, including build-only exposure")
