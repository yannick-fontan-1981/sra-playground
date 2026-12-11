"""Off-score G50T production diagnostics via public official_adapter observations.
No hidden game state is read. All trials start at L1. Crop coordinates only
measure the published development episode and never select runtime behavior.
"""
import argparse, hashlib, importlib, json, pathlib, shutil, sys, tempfile, time, zipfile
p=argparse.ArgumentParser();p.add_argument('--trace', required=True);p.add_argument('--output', required=True);a=p.parse_args()
root=pathlib.Path(__file__).resolve().parents[1]; host=pathlib.Path(tempfile.mkdtemp(prefix='ebg-public-host-'))
with zipfile.ZipFile(root/'public/python/official-games.zip') as z:z.extractall(host)
shutil.copy(root/'public/python/official_adapter.py',host/'official_adapter.py');sys.path.insert(0,str(host))
from official_adapter import create_official
with zipfile.ZipFile(a.trace) as z:
 rows=[]
 for line in z.open('candidate.jsonl.audit.jsonl'):
  if b'"code":"G50T"' not in line[:160]:continue
  x=json.loads(line)
  if x.get('kind')=='action' and x['sequence']<=27:rows.append(x)
rows.sort(key=lambda x:x['sequence']);prefix=[x['command']['id']for x in rows]
assert len(prefix)==27
H=lambda x:hashlib.sha256(json.dumps(x,separators=(',',':')).encode()).hexdigest()
D=lambda b,f:sum(v!=w for r,s in zip(b,f)for v,w in zip(r,s))
C=lambda f:[f[y][x]for y in range(1,4)for x in range(1,12)]
def patches(b,f):
 pending={(x,y)for y in range(63)for x in range(64)if b[y][x]!=f[y][x]};out=[]
 while pending:
  todo=[pending.pop()];group=[]
  while todo:
   x,y=todo.pop();group.append((x,y))
   for dx,dy in ((0,1),(1,0),(0,-1),(-1,0)):
    q=(x+dx,y+dy)
    if q in pending:pending.remove(q);todo.append(q)
  out.append({'pixels':len(group),'box':[min(x for x,y in group),min(y for x,y in group),max(x for x,y in group),max(y for x,y in group)]})
 return sorted(out,key=lambda z:(-z['pixels'],z['box']))
# Purely public hypotheses. Cardinal directions were already measured in F.
cases=[('L1-empty',[],[5]),('L1-blocked',[],[1,5]),('L1-blocked-eight',[],[1]*8+[5]),('L1-repeat-five',[],[5,5,5]),('L1-one-down',[],[2,5,1,4]),('L1-down-return',[],[2,1,5]),('L1-one-right',[],[4,5,1,2]),('L1-contact-F8',prefix[:8],[5]),('L1-left-contact-F10',prefix[:10],[5]),('L2-empty',prefix,[5]),('L2-one-left',prefix,[3,5,1]),('L2-left-return',prefix,[3,4,5]),('L2-contact',prefix,[3,3,5]),('L2-down',prefix,[2,5])]
results=[];started=time.time()
for name,pre,seq in cases:
 game=create_official('G50T');obs=game.public_state();ok=True
 for i,cmd in enumerate(pre):
  obs=game.action(cmd);ok=ok and obs['frame']==rows[i]['publicAfter']['frame']
 initial=obs['frame']; steps=[]
 for cmd in seq:
  before=obs['frame'];obs=game.action(cmd);after=obs['frame']
  steps.append({'command':cmd,'level':obs['level'],'globalChanged':D(before,after),'recordRegionChanged':sum(v!=w for v,w in zip(C(before),C(after))),'settledChangePatchesExcludingLastRow':patches(before,after),'recordRegionBefore':C(before),'recordRegionAfter':C(after),'animationChanges':[D(before,f)for f in obs['frames']],'beforeSha256':H(before),'afterSha256':H(after),'state':obs['state'],'levelsCompleted':obs['levels_completed']})
 results.append({'name':name,'prefixLength':len(pre),'prefixPublicFramesMatchF':ok,'commands':seq,'steps':steps})
 print(name,[(s['command'],s['globalChanged'],s['recordRegionChanged'])for s in steps],flush=True)
out={'schema':'ebg.production.public-probes.v1','mode':'off-score-public-replay','sourceTrace':'F 4f9d2632957dfafcb9752a870435ca91d6ac4bc4','game':'G50T','startingLevel':1,'qualification':'diagnostic only, no native SIC execution or transfer claim','wallSeconds':time.time()-started,'cases':results}
pathlib.Path(a.output).write_text(json.dumps(out,indent=2)+'\n');shutil.rmtree(host)
