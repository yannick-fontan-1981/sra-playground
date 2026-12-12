"""Display selected candidates for editorial review. Do not install fields."""
from pathlib import Path
import json, sys
root=Path(sys.argv[1])
here=Path(__file__).parent
def read(p):return json.loads(p.read_text())
report=read(root/'report.json')
print('IDENTITY25',report['sourceTreeFingerprint'])
prior=read(here/'series-24-review.json')['decisions']
for r in report['games']:
 g=r['code']
 data=[json.loads(l) for l in (root/g/'chronological-reading.jsonl').read_text().splitlines()]
 if g.startswith('SS'):
  fields=read(root/(g+'-fields.json'))
  base=[x for x in prior if x['game']==g]
  for a,b in zip(base,fields,strict=True):
   for k in a['text']:
    if a['text'][k]!=b['text'][k] or (g=='SS05' and k=='Why' and len(a['text'][k].split())>45):
     print('FIELD25',json.dumps([g,b['action'],k,k in a['approved'],a['text'][k],b['text'][k],b['legacy'][k]]))
 else:
  rows=read(root/g/'panel.json')['fields']
  for a,b in zip(data,rows,strict=True):
   n=b['action']
   if g in ['KA59','PRTL','LF52','STCK','SU15','SYME','WEAV','TN36'] or n in read(here/'panel-targets-25.json')[g]:
    print('PANEL25',json.dumps([g,n,a['criterion'],a['legacy'],{k:[v.get('text') for v in z if v.get('signature')] for k,z in b['channels'].items()}]))
