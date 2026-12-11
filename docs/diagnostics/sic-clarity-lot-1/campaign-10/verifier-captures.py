"""Compare every common painted board across the two sets of Chromium archives."""
from pathlib import Path
import argparse, hashlib, io, json, zipfile
from PIL import Image

root = Path(__file__).parent
sha = lambda b: hashlib.sha256(b).hexdigest()
parser = argparse.ArgumentParser()
parser.add_argument("c9",type=Path,help="C9 archives named 1.zip through 7.zip")
parser.add_argument("c10",type=Path,help="C10 archives named 1.zip through 7.zip")
parser.add_argument("--check",action="store_true")
args=parser.parse_args()
def extract(d,location):
    received=json.loads((d/"controles.json").read_bytes())
    groups={g["series"]:g for g in received["groups"]}
    out={}
    for i in range(1,8):
        group=groups[i]
        archive=location/f"{i}.zip"
        metadata=next(a for a in received["artifacts"] if a["name"].startswith(f"reading-{i}-"))
        assert sha(archive.read_bytes())==metadata["sha256"]
        with zipfile.ZipFile(archive) as z:
            raw=z.read("viewer-check.json")
            assert sha(raw)==group["reportSha256"]
            v=json.loads(raw)
            assert v["verified"] and v["rejectedAlteredPatch"] and not v.get("errors")
            assert len(v["actions"])==group["actions"]
            for a in v["actions"]:
                assert a["normalSummaryAvailable"] and set(a["fields"].values())=={"approved"}
                data=z.read(a["screenshot"])
                assert sha(data)==a["screenshotSha256"]
                assert len(a["crops"])==2*(1+len(a.get("recoveries",[])))
                k=(a["game"],a["sequence"])
                assert k not in out
                with Image.open(io.BytesIO(data)) as png:
                    pixels=[]
                    for x,y,w,h in a["crops"]:
                        assert w>0 and h>0 and x>=0 and y>=0 and x+w<=png.width and y+h<=png.height
                        pixels.append((w,h,sha(png.crop((x,y,x+w,y+h)).convert("RGBA").tobytes())))
                out[k]=(a["nativeSourceSha"],a["level"],a.get("recoveries",[]),pixels)
    return out
def summarize(records):
    h=hashlib.sha256()
    for k,v in sorted(records.items()):
        h.update(json.dumps([k,v],separators=(",",":"),sort_keys=True).encode()+b"\n")
    return dict(screenshots=len(records),boards=sum(len(v[-1]) for v in records.values()),sha256=h.hexdigest())
old=extract(root.parent/"campaign-9",args.c9)
current=extract(root,args.c10)
assert len(old)==602 and len(current)==649 and old.keys()<=current.keys()
for k,v in old.items():
    assert current[k]==v,k
admissions=json.loads((root/"admissions.json").read_bytes())
assert all((e["game"],e["action"]) in current for e in admissions)
new={k:v for k,v in current.items() if k not in old}
out=dict(c9=summarize(old),c10=summarize(current),unchangedBoards=summarize(old)["boards"],
         additional=summarize(new),checkedRevisions=len(admissions),
         extraAnchors={g:sorted(i for code,i in new if code==g) for g in sorted({k[0] for k in new})})
print(json.dumps(out))
target=root/"captures.json"
if args.check: assert json.loads(target.read_bytes())==out
else: target.write_text(json.dumps(out,indent=2)+"\n")
