"""Compare against an extracted 21-game reference from run 48607263988."""
from pathlib import Path
import json,gzip
from collections import Counter
import sys
root=Path(__file__).resolve().parent
index=json.loads((root/'pass-2-index.json').read_text())
commons=Path(sys.argv[1])
assert json.loads((commons/'index.json').read_text())['sourceSha']==index['nativeBaseline']
counts=Counter()
out={}
for g,e in index["games"].items():
 if not e.get("matrix"):continue
 a=json.load(gzip.open(root/e["matrix"]))['rows'];b=json.load(gzip.open(commons/(g+".json.gz")))
 c=Counter()
 assert len(a)==len(b)
 eliminated=[]
 for n,(r,p) in enumerate(zip(a,b),1):
  assert r['beforeSha256']==p['before'] and r['afterSha256']==p['after']
  for i,(k,h,old) in enumerate(zip(['reason','expectation','result'],['Why','Check','Observed'],p['fields'])):
   if 'fields' in r:
    d=r['fields'][k];passed=d['review']=='propose'; text=d['composed'];leg=d['legacy']
   else:
    passed=r['channels'][h]['decision']=='eligible_white'; text=r['composed'][k];leg=r['legacy'][k]
   assert old['legacy']==leg,(g,n,k)
   white=old['status']=='composed_qualified'
   if white and not passed:eliminated.append([n,h])
   c[h+'Reverted']+=int(white and not passed)
   c[h+'New']+=int(not white and passed)
   c[h+'Changed']+=int(text!=old['composed'])
   c[h+'Proposed']+=int(passed)
   c[h+'Missing']+=int(not text)
   if passed: assert text and text!=leg,(g,n,k)
 counts.update(c)
 out[g]=dict(c,withdrawn=eliminated)
print(counts)
for g,c in out.items():
 if c['withdrawn']:print(g,len(c['withdrawn']),c['withdrawn'][:6])
assert dict(totals=dict(counts),games=out)==json.loads((root/'delta.json').read_text())
