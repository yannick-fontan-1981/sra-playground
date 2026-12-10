"""Expose saved editorial verdicts for delta review; no admission or score is changed."""
import gzip, hashlib, json, os, shutil, sys
from pathlib import Path
out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True)
request=json.loads(Path("docs/diagnostics/sic-clarity-lot-2/evidence-export-request.json").read_text())
omit={"facts","composed","inherited","legacy","structured","proof","evidence","locations","command","before","after","previous","candidate","rendered","clauses","sourceChoice"}
def compact(value):
    if isinstance(value,dict):return {k:compact(v) for k,v in value.items() if k not in omit}
    if isinstance(value,list):return [compact(v) for v in value]
    return value
manifest=[]
for name in request.get("reviewInputs",[]):
    path=Path(name);raw=path.read_bytes()
    data=gzip.decompress(raw) if path.suffix==".gz" else raw
    parsed=json.loads(data)
    projected=parsed
    if request.get("reviewProjections",{}).get(name)=="verdicts":
        selected=("schema","game","sourceSha","scope","quality","rating","fieldVerdictCounts","counts","totals","dynamicDecisiveCoverage","decisiveMoments")
        projected={k:parsed[k] for k in selected if k in parsed}
        rows=parsed.get("rows",parsed.get("actions",[]))
        projected["rows"]=[{k:row[k] for k in ("sequence","level","levelAction","review") if k in row} for row in rows]
    encoded=json.dumps(compact(projected),separators=(",",":"),ensure_ascii=False)
    parts=[encoded[i:i+24000] for i in range(0,len(encoded),24000)]
    for i,part in enumerate(parts):
        print("SIC_LOT2_PRIOR_CHUNK "+json.dumps({"file":name,"index":i,"total":len(parts),"content":part},separators=(",",":")),flush=True)
    entry={"file":name,"compressedSha256":hashlib.sha256(raw).hexdigest(),"jsonSha256":hashlib.sha256(data).hexdigest(),
      "sourceKeys":list(parsed) if isinstance(parsed,dict) else [],"reviewExtractorSha":os.environ.get("GITHUB_SHA")}
    manifest.append(entry);shutil.copyfile(path,out/path.name)
print("SIC_LOT2_PRIOR_MANIFEST "+json.dumps(manifest,separators=(",",":")),flush=True)
(out/"prior-review-manifest.json").write_text(json.dumps(manifest,indent=2)+"\n")
