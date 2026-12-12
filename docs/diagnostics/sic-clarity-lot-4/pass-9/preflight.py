"""Recheck P8 against the installed registry, without migrating a field."""
from pathlib import Path
import sys, json
from collections import Counter
p=Path(__file__).resolve().parent.parent/'pass-8'
sys.path.insert(0,str(p))
from qualification import validated
from signatures import certificates
def positions(s,slot):
    return {(g,n,k) for g,r in s.items() for k,col in zip(("reason","expectation","result"),r[slot]) for n in col}
from matrices import read
s=read(p/'summary.json')
recent=positions(s,'lostEdited')|positions(s,'lostSame')
prior=positions(s,'historicMissing')
assert not prior&recent and len(prior)==1817 and len(recent)==118
assert sum(len(certificates(p,g)) for g in s)==9942
found=set()
by=Counter()
for r in validated():
    k=(r['game'],r['sequence'],r['field'])
    if k not in prior|recent:continue
    assert r['prewritten'] and r['registryStatus']=='different' and r['eligibleAfterReview']
    assert bool(r['historicalLoss'])==(k in prior)
    by[('old' if k in prior else 'recent',k[2])]+=1
    found.add(k)
assert found==prior|recent
print('P8 LOSSES',sorted(by.items()))

# Group by the field itself. A changed decision can also invalidate its
# companion Check even when the rendered Check is exactly the same.
keys=read(p/'orange-audit.json')
groups={'P8':recent,'P1-P7':prior}
for name,expected in groups.items():
    fields=set()
    counts=Counter()
    for k,ns in keys.items():
        period,g,f,words,change,clause=k.split('/')
        if name!=period: continue
        fields.update((g,n,f) for n in ns)
        counts[g,f,words]+=len(ns)
    assert fields==expected and sum(counts.values())==len(expected)
    print(name,len(fields),sum(n for (_,_,text),n in counts.items() if text=='same'),'unchanged')
assert sum(map(len,keys.values()))==len(found)
