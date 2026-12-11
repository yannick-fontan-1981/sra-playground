"""Reconcile two separately scheduled panel runs before selecting the joint SHA."""
import sys,json,hashlib
from pathlib import Path
primary,other,dest=map(Path,sys.argv[1:])
def read(p):return json.loads(p.read_bytes())
games={}
for i in range(8):
 a,b=(root/('readings-'+str(i)) for root in [primary,other])
 x,y=[read(r/'report.json') for r in [a,b]]
 assert x['verified'] and y['verified'] and x['requestedGames']==y['requestedGames']
 assert x['sourceTreeFingerprint']==y['sourceTreeFingerprint']
 for g in x['requestedGames']:
  assert g not in games
  p,q=[read(r/g/'panel.json') for r in [a,b]]
  assert p.pop('source')==x['sourceSha'] and q.pop('source')==y['sourceSha']
  assert p==q,g
  def clean(r):
   for line in (r/g/'chronological-reading.jsonl').read_text().splitlines():
    t=json.loads(line)
    for key in ['sourceSha','byteOffset','bytes','summarySha256']:t['proof'].pop(key,None)
    yield t
  assert list(clean(a))==list(clean(b)),g
  u,v=[read(r/g/'native.jsonl') for r in [a,b]]
  for k in ['trace','levels','actions','resumes','recoveries']:assert u[k]==v[k],g
  assert all(t['won'] and t['scoredMs']<=t['budget']['activeTimeMs'] and t['actions']<=t['budget']['actions'] for c in [u,v] for t in c['levelStats'])
  games[g]=dict(actions=u['actions'],trace=u['trace'],panelSha256=hashlib.sha256(json.dumps(p,sort_keys=True).encode()).hexdigest())
assert len(games)==19
dest.write_text(json.dumps(dict(primary=x['sourceSha'],contrast=y['sourceSha'],primaryRun=x['runId'],contrastRun=y['runId'],
 fingerprint=x['sourceTreeFingerprint'],actions=sum(g['actions'] for g in games.values()),games=games),indent=2)+'\n')
print('Identical panel signatures, readings, budgets respected',len(games))
