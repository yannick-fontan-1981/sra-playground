"""Inspect representative signed alternatives and inherited wording without replay."""
import sys,json
from pathlib import Path
from collections import defaultdict
for p in sorted(Path(sys.argv[1]).glob('readings-*/*/panel.json')):
 g=p.parent.name
 r=[json.loads(l) for l in (p.parent/'chronological-reading.jsonl').read_text().splitlines()]
 fields=json.loads(p.read_text())['fields']
 groups=defaultdict(list)
 for a,b in zip(r,fields,strict=True):
  groups[a['criterion'],a['completed']].append(a['action'])
 for k,ii in groups.items():
  if g not in ('SYME','TN36','SU15','WEAV'):continue
  print('GROUP25',json.dumps([g,k,ii]))
  for n in sorted(set([ii[0],ii[-1],ii[len(ii)//2]])):
   print('READ25',json.dumps([g,n,r[n-1]['legacy'],fields[n-1]['channels']]))
