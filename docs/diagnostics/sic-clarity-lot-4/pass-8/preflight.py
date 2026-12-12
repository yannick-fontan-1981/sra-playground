"""Recheck P7 against the installed registry, without migrating a field."""
from pathlib import Path
import sys, json
from collections import Counter
p=Path(__file__).resolve().parent.parent/'pass-7'
sys.path.insert(0,str(p))
from qualification import validated
from signatures import positions,records
from matrices import read
s=read(p/'summary.json')
recent=positions(s,'lostEdited')|positions(s,'lostSame')
prior=positions(s,'historicMissing')
assert not prior&recent and len(prior)==1347 and len(recent)==470
assert len(records(p))==9762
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
print('P7 LOSSES',sorted(by.items()))
