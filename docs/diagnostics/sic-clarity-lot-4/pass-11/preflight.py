"""Check the 21 prior packets and keep the two display loss cohorts disjoint.

Optional arguments: extracted P10 candidates.json, directory of the ten P10 ZIPs.
"""
from collections import Counter
from pathlib import Path
import json,sys,hashlib
here=Path(__file__).resolve().parent
old=here.parent/'pass-10'
sys.path.insert(0,str(old))
from signatures import certificates
from matrices import read,keys,v,read_delta,rebuild
def fields(s,kind):
    return {(g,n,f) for g,t in s.items() for f,ns in zip(keys,t[kind]) for n in ns}
s8=read(here.parent/'pass-8'/'summary.json')
s10=read(old/'summary.json')
earlier=fields(s8,'historicMissing')
recent=fields(s8,'lostEdited')|fields(s8,'lostSame')
assert (len(earlier),len(recent))==(1817,118) and earlier.isdisjoint(recent)
assert earlier|recent==fields(s10,'historicMissing')
assert not fields(s10,'lostEdited')|fields(s10,'lostSame')
def packet(path):
    return {(g,n,f):c for g in s10 for (n,f),c in certificates(path,g).items()}
a,b=packet(here.parent/'pass-9'),packet(old)
assert len(a)==10026 and a.keys()<b.keys() and len(b)==10065
assert b.keys()-a.keys()==fields(read(old/'decisions.json'),'add')
if len(sys.argv)>1:
    export=read(Path(sys.argv[1]))
    assert not export['pending'] and export['source']==read(old/'source.json')
    assert export['total']==len(export['linked'])==len(b)
    for entry in export['linked']:
        c=b[entry['game'],entry['sequence'],entry['field']]
        assert all(entry[k]==value for k,value in c.items())
if len(sys.argv)>2:
    for archive in read(old/'artifacts.json')['replays']:
        path=Path(sys.argv[2])/(archive['name']+'.zip')
        assert 'sha256:'+hashlib.sha256(path.read_bytes()).hexdigest()==archive['digest']
bits={g:r['bits'] for job in read(old/'receipts.json') for g,r in job['bits'].items()}
out={}
for period,cohort in [('P1–P7',earlier),('P8',recent)]:
    counts=Counter()
    for g,n,f in cohort:
        c=b[g,n,f]
        admitted=v.registry[g][f][n-1]
        assert admitted and admitted!=c['signature'] and bits[g][(n-1)*3+keys.index(f)]=='0'
        counts[f]+=1
        counts['sameSignatureSinceP9' if a[g,n,f]['signature']==c['signature'] else 'renewedSinceP9']+=1
    out[period]=dict(total=len(cohort),**counts)
assert not fields(read(here.parent/'pass-9'/'summary.json'),'lostEdited')|fields(read(here.parent/'pass-9'/'summary.json'),'lostSame')
out['newLossesP9']=0
out['kept']=len(a)
out['added']=len(b)-len(a)
out['newLossesP10']=0
out['outside']=sum(sum(map(bool,ns)) for g,t in v.registry.items() if g not in s10 for ns in t.values())
print(json.dumps(out,sort_keys=True,ensure_ascii=False))
