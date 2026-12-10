"""Rebuild one second-pass matrix from the exact baseline, native archive and decisions."""
from pathlib import Path
import json,sys,hashlib,gzip
from zipfile import ZipFile

def sha(b):
    return hashlib.sha256(b).hexdigest()

def build(base,archive,decisions):
    game=decisions["game"]
    with ZipFile(base) as z:
        old=json.loads(gzip.decompress(z.read(game+".json.gz")))
        index=json.loads(z.read("index.json"))
    with ZipFile(archive) as z:
        receipt=json.loads(z.read("receipt.json"))
        assert receipt["sourceSha"]==decisions["source"] and receipt["validationPassed"]
        result=next(e for e in receipt["results"] if e["game"]==game)
        assert result["samePhysicalEffects"] and result["sameTrace"] and result["sameBudgets"] and result["sameLevelPrefixes"]
        rows=json.loads(z.read(game+"-review.json"))["rows"]
        assert len(old)==len(rows)==result["actions"] and result["startLevel"]==result["workers"]==1
        seqs={x["sequence"]:x for x in rows}
        assert set(seqs)==set(range(1,len(rows)+1))
        decisionsByField=decisions["candidates"]
        for ids in decisionsByField.values():
            assert set(ids)<=set(seqs) and len(set(ids))==len(ids)
        fields=("reason","expectation","result")
        out=[]
        reader=z.open("candidate.jsonl.audit.jsonl")
        with reader:
            for i,(p,r) in enumerate(zip(old,rows),1):
                assert p["n"]==r["sequence"]==i and r["level"]==p["l"] and r["game"]==game
                assert p["before"]==r["beforeSha256"] and p["after"]==r["afterSha256"],(game,i)
                loc=r["location"]
                reader.seek(loc["offset"])
                line=reader.read(loc["bytes"])
                assert sha(line)==loc["sha256"]
                raw=json.loads(line)
                assert raw["command"]==r["command"] and raw["decisionRef"]==r["decisionRef"]
                a=r.get("audit") or {}
                assert not any(a.get(k) for k in ["futureEvidence","foreignEvidence","invalidChoice","untraceableEvidence"])
                selected=r.get("choice") or {}
                if selected:
                    assert selected["capturedAt"]["sequence"]==i-1 and selected["capturedAt"]["observationRef"]==raw["decisionRef"]
                values={}
                for k,prev in zip(fields,p["fields"]):
                    inherited=r["legacy"][k]
                    assert prev.get("legacy")==inherited,(game,i,k,prev.get("legacy"),inherited)
                    candidate=r["composed"][k]
                    passed=i in decisionsByField[k]
                    assert not passed or (candidate and candidate!=inherited and selected)
                    values[k]={"legacy":inherited,"publishedCandidate":prev["composed"],"publishedStatus":prev.get("status"),
                        "composed":candidate,"review":"propose" if passed else "prewritten","hashes":r["fieldHashes"][k]}
                check=r["receipt"].get("nativeCheck") or {}
                out.append({"sequence":i,"level":p["l"],"local":p["local"],"command":r["command"],
                    "criterion":r.get("criterion"),"before":r["decisionRef"],"evidence":selected.get("evidence",[]),
                    "after":check.get("observationRef"),"measurement":(check.get("observationFacts") or {}).get("schema"),
                    "beforeSha256":p["before"],"afterSha256":p["after"],"location":loc,"fields":values})
    return {"schema":"sic.lot4.second-pass.v1","productionAdmission":False,
        "commonSource":index["sourceSha"],"archiveSha256":sha(Path(archive).read_bytes()),
        "runId":receipt["runId"],"native":result,"coverage":receipt["compositionCounts"][game],
        "review":decisions,"counts":[len(decisionsByField[k]) for k in fields],"rows":out}

if __name__=="__main__":
    base,archive,path=sys.argv[1:]
    d=json.loads(Path(path).read_text())
    m=build(base,archive,d)
    payload=json.dumps(m,ensure_ascii=False,separators=(",",":")).encode()
    target=Path(path).with_name(d["game"]+"-review.json.gz")
    target.write_bytes(gzip.compress(payload,mtime=0))
    print(d["game"],m["counts"],len(m["rows"]),sha(payload))
