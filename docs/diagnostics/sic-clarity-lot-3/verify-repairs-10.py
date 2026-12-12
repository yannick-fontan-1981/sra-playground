import gzip,json,re,hashlib
from collections import Counter
from pathlib import Path
d=Path('docs/diagnostics/sic-clarity-lot-3')
# Revalidate the historical pair and the dated counts independently.
import sys
series = sys.argv[1] if len(sys.argv) > 1 else '10'
assert series in ('10','13')
manifest=json.load(open(d/f'series-{series}-manifest.json'))
inks={8:'red',9:'blue',10:'cyan',11:'yellow',12:'orange',14:'green'}
def loc(pt,offset=1):
 return f'({pt[0]+offset}, {pt[1]+offset})'
def hash_obj(o): return hashlib.sha256(json.dumps(o,ensure_ascii=False,separators=(',',':')).encode()).hexdigest()
def audit(g):
 rs=json.load(gzip.open(d/f'series-{series}-{g}-timeline.json.gz'))['reading']
 seq={}; by={}; level_counts=Counter(); all_prior={}
 tags=Counter(); ambiguous=[]; completion=[]; switches=[]
 files=(f for f in manifest['files'] if f['path'].startswith(f'series-{series}-'+g+'-') and 'timeline' not in f['path'])
 for f in files:
  path=d/f['path']
  assert hashlib.sha256(path.read_bytes()).hexdigest()==f['sha256']
  for a in json.load(gzip.open(path)):seq[a['action']]=a
 assert list(seq)==manifest['games'][g]['reviewed']==list(range(1,len(rs)+1))
 prev=None
 for n,a in seq.items():
  r=rs[n-1]; q=a['summary']['choice']; f=q['facts']; b=a['before']; z=a['after']; reco=a['receipt']['nativeCheck']
  why,check,observed=[r['candidate'][k] for k in ('Why','Check','Observed')]
  old=r['legacy']
  assert all(hash_obj(a[k])==r['proof'][k+'Sha256'] for k in ['summary','before','after']), (g,n)
  assert r['action']==n and q['capturedAt']['sequence']==n-1 and r['proof']['sourceSha']==manifest['source']
  assert q['capturedAt']['observationRef']==r['decisionRef']
  assert (reco['matched'] is None if r['completed'] else reco['matched'] is True) and r['completed']==(z['levelsCompleted']>b['levelsCompleted'])
  assert r['completed']==(reco['reason']=='official_boundary')
  assert q['criterion']==r['criterion']=='field-repair.model-consensus-and-independent-rewrite.v1'
  assert a['summary']['rationale']==old['Why'] and a['summary']['expected']==old['Check'] and a['summary']['result']==old['Observed']
  assert bool(f['earlier'])==bool(r['continuation'])
  if prev:
   assert prev['after']['frame']==b['frame']
   assert prev['receipt']['nativeCheck']['observationRef']==r['decisionRef']
  if r['continuation']:
   assert r['continuation']['matched'] and r['continuation']['action']==n-1
   assert f['earlier'][-1]=={k:prev['summary']['choice']['facts'][k] for k in ['point','before','expected']}
  prev=a
  pt=f['point'];x,y=pt; w,h=f['size']; cx,cy=f['click']; a0=f['before']; a1=f['expected']
  assert r['command']=={'id':6,'data':{'x':cx,'y':cy}} and x<=cx<x+w and y<=cy<y+h
  assert a['receipt']['clickPosition']==f['click']==[x+w//2,y+h//2]
  assert a0!=a1 and f['unchangedSources']
  field=f['modelInputs']['fields'][0]; xs=field['xs'];ys=field['ys']
  def matches(board,p,k):
   X,Y=p
   return all(board[j][i]==k for i in range(X,X+w) for j in range(Y,Y+h))
  assert matches(b['frame'],pt,a0) and all(matches(b['frame'],c['point'],a1) and c['value']==a1 for c in f['sources'])
  assert all(matches(b['frame'],e['point'],e['expected']) for e in f['earlier'])
  assert f['support']==len(f['sources']) and all('pixel '+loc(c['point']) in why for c in f['sources'][:2])
  assert all(loc(c['point'],0) in old['Why'] for c in f['sources'][:2])
  assert 'pixel '+loc(pt) in why and loc(pt,0) in old['Why']
  assert inks[a0] in why and inks[a1] in why and inks[a1] in old['Why']
  opt=f['candidates']; top=[o['point'] for o in opt if o['support']==f['support']]
  assert min(top)==pt and max(o['support'] for o in opt)==f['support']
  if len(top)>1:assert str(len(top))+' tied repairs' in why
  if len(top)==1 and len(opt)>1:assert 'most support among '+str(len(opt))+' repairs' in why
  past=f['priorRewrites']
  assert len(set(t['address'] for t in past))==len(set(t['ref'] for t in past))==len(past)
  assert all(t['ref'] in by and t['ref'] in q['evidence'] and by[t['ref']]==(r['level'],t['address'],a0,t['actual']) and t['actual']==t['expected'] for t in past)
  same=sum(t['expected']==a1 for t in past)
  assert f['sameColor']==same and f['stepEffectKnown']==(len(past)>=2 and same>0)
  assert ('Use the measured change' in why)==f['stepEffectKnown']
  assert ('tests the predicted change in place' in why)==(not f['stepEffectKnown'])
  if f['stepEffectKnown']!=f['effectKnown']:switches.append(n)
  total=all_prior.setdefault((r['level'],a0),[])
  assert len(total)==len(past)+len(f['earlier']), (g,n,total,past,f['earlier'])
  if series=='13':
   assert ('Before this repair plan, ' in why)==bool(f['earlier'] and past)
   if f['earlier'] and past:
    cited = same or len(past)
    fraction = f' of {len(past)}' if cited<len(past) else ''
    plural = 's' if len(past)>1 else ''
    assert f'Before this repair plan, {cited}{fraction} click{plural} ' in why
  if f['earlier']:
   vals=[v['expected'] for v in past]
   if (same and (same!=len(vals) or total.count(a1)>same)) or (not same and (len(set(vals))!=1 or total.count(vals[0])!=len(vals) or total.count(a1))):ambiguous.append(n)
  total.append(a1)
  by[reco['observationRef']]=(r['level'],','.join(map(str,pt)),a0,a1)
  assert check==f'Check whether the cell at pixel {loc(pt)} changes in place from {inks[a0]} to {inks[a1]} and the rest of the pattern stays unchanged.'
  assert old['Check']==f'Check that the cell changes from {inks[a0]} to {inks[a1]} and the rest of the pattern stays unchanged.'
  target={(i,j) for j in range(y,y+h) for i in range(x,x+w)}
  frames=z['frames']; assert len(frames)==a['receipt']['frameCount']
  frame=frames[1]; assert matches(frame,pt,a1)
  outside=[]; inside=[]
  for j,line in enumerate(frame):
   for i,v in enumerate(line):
    if v==b['frame'][j][i]:continue
    if xs[0]<=i<xs[-1]+w and ys[0]<=j<ys[-1]+h:inside.append((i,j))
    else:outside.append((i,j))
  assert set(inside)==target and len(outside)==3
  assert frames[-1]==z['frame']
  for j,ret in enumerate(frames):
   assert len(ret)==len(b['frame']) and all(len(line)==len(b['frame'][k]) for k,line in enumerate(ret))
   delta={(u,v) for v,line in enumerate(ret) for u,val in enumerate(line) if val!=b['frame'][v][u]}
   colors={ret[v][u] for u,v in target}
   if j==0:assert colors=={0,a1} and delta==target|set(outside)
   elif j==1:assert colors=={a1} and delta==target|set(outside)
   elif j%3==2:assert r['completed'] and len(delta)>len(inside)+len(outside)
   else:assert r['completed'] and ret==frame
  if not r['completed']:assert z['frame']==frame
  else:completion.append(n)
  assert observed==f'Frame 2 confirmed that the cell at pixel {loc(pt)} changed from {inks[a0]} to {inks[a1]}. The rest of the pattern stayed unchanged. 3 pixels changed outside the pattern.'+(f" SIC completed level {r['level']}." if r['completed'] else '')
  if not r['completed']:assert old['Observed']==f'The selected cell at {loc(pt,0)} turned {inks[a1]} as predicted. The rest of the pattern stayed unchanged. The area outside the pattern also changed.'
  else:assert old['Observed']=='The selected cell changed to the value predicted by the pattern. The other cells in the field stayed unchanged. The game recorded another completed level.'
  level_counts[r['level']]+=1
  tags['earlier']+=bool(f['earlier']);tags['known']+=f['stepEffectKnown'];tags['frames']+=len(frames)
  tags['total_sources']+=len(f['sources']); tags['prior']+=len(past)
 print(g,dict(tags), 'counts',dict(level_counts),('counts explicitly scoped' if series=='13' else 'possible ambiguity'),ambiguous,'ends',completion,'step switches',switches)
 return seq

if __name__=='__main__':
 for g in ['SYME','DNOI']:audit(g)
