"""Reconcile all five axes and review versions with the archived readings and verdicts.
python notes.py VIEWER > notes.json
"""
from pathlib import Path
import sys, json, gzip, hashlib
from decimal import Decimal, ROUND_HALF_UP

here=Path(__file__).resolve().parents[1]
viewer=Path(sys.argv[1])
def read(p): return json.loads(p.read_bytes())
def digest(obj): return hashlib.sha256(json.dumps(obj,ensure_ascii=False,separators=(',',':')).encode()).hexdigest()

previous=read(here.parent/'campaign-12/checks/notes.json')
before={r['game']:r['after'] for r in previous['ratings']}
native={r['game']:r['nativeSource'] for r in previous['ratings']}
keys=list(before['SS07']['axes'])
assert keys==['clarity','fidelity','continuity','evidence','decisiveCoverage']
corpus=json.loads(gzip.decompress((viewer/'reviews-c13.json.gz').read_bytes()))
code=corpus['sourceSha']
assert code==(viewer/'source.sha').read_text().strip()
reviews=read(here/'axes.json')
samples=corpus['comparisons']
assert len(samples)==130
quality=read(viewer/'quality-c13.json')
assert quality==read(here/'quality-c13.json')
assert len(quality)==len(before)==22 and len(reviews)==8
out=[]
for r in quality:
    game=r['game']
    old=before[game]
    assert r['source']==native[game] and old['score']==r['previous']
    updated=game in reviews
    details=[s for s in samples if s['game']==game]
    assert updated==bool(details)==(r['campaign']==13)
    if updated:
        assert r['axes'][:4]==reviews[game]['axes']
        assert r['actions']==[s['sequence'] for s in details]
        assert r['sampleSha256']==digest(details)
        assert Decimal(str(r['score']))==(sum(Decimal(str(x)) for x in r['axes'])/5).quantize(Decimal('.1'),rounding=ROUND_HALF_UP)
    traces=corpus['traces'][game]
    assert len(traces)==r['moments']==r['complete'] and r['axes'][4]==5
    after=dict(score=r['score'],axes=dict(zip(keys,r['axes'])),reviewSha=code if updated else old['reviewSha'],
               campaign=r['campaign'],extent='partial',actions=r['actions'],sampleSha256=r['sampleSha256'],
               decisive=dict(complete=r['complete'],total=r['moments']))
    if not updated: assert old==after,game
    out.append(dict(game=game,reassessed=updated,before=old,after=after,nativeSource=native[game],
                    decisiveWhite=sum(t['allChannelsQualified'] for t in traces)))
assert sum(r['decisiveWhite'] for r in out)==802
print(json.dumps(dict(code=code,scale=5,weights=previous['weights'],ratings=out),indent=2,ensure_ascii=False))
