"""Rebuild every pair from the third review and exact fourth-review patches."""
from pathlib import Path
import json, gzip, hashlib, re, sys
from decimal import Decimal, ROUND_HALF_UP
from collections import Counter
here=Path(__file__).resolve().parent
prior=here.parent/'pass-3'
def read(path): return json.loads(path.read_bytes())
def h(data): return hashlib.sha256(json.dumps(data,ensure_ascii=False,separators=(',',':')).encode()).hexdigest()
def rounded(value):return float(Decimal(str(value)).quantize(Decimal('0.1'),rounding=ROUND_HALF_UP))
base=read(prior/'index.json')['games']
merged=read(prior/'merged/replays.json')['games']
review=read(here/'decisions.json')
changes=json.loads(gzip.decompress((here/'changes.json.gz').read_bytes()))
jobs=read(here/'receipts.json')
focus=read(here/'focus.json')
source=read(here/'viewer-request.json')['after']
registry=read(here.parents[3]/'src/sic/exact-field-reviews.json')
def refs(path):
 result={}
 for f in sorted(path):
  group=read(f)
  assert not set(group).intersection(result)
  result.update(group)
 return result
oldrefs=refs((prior/'merged').glob('refs-*.json'))
proofs=refs(here.glob('proofs-*.json'))
assert len(jobs)==9 and len(review)==21 and set(review)==set(base)==set(oldrefs)==set(proofs)==set(changes)
def rebuild(g):
 rows=json.loads(gzip.decompress((prior/(g+'.json.gz')).read_bytes()))
 assert h(rows)==base[g]['sha256']
 for n,i,k,s in merged[g]['changes']:rows[n-1][i][k][1]=s
 for j,r in enumerate(rows):r[5]=oldrefs[g][64*j:64*(j+1)]
 assert h(rows)==merged[g]['hash']
 delta=changes[g]
 seen=set()
 for n,k,s in delta['edits']:
  assert (n,k) not in seen and 1<=n<=len(rows) and 0<=k<3 and rows[n-1][3][k][1]!=s
  seen.add((n,k))
  rows[n-1][3][k][1]=s
 for n,extra in delta['addedEvidence']:
  assert all(0<=e<n for e in extra)
  rows[n-1][4]+=extra
 assert len(proofs[g])==64*len(rows)
 for j,r in enumerate(rows):
  r[5]=proofs[g][64*j:64*(j+1)]
  assert re.fullmatch('[0-9a-f]{64}',r[5])
 assert h(rows)==review[g]['sha256'],g
 return rows
def verify():
 display=read(here/'viewer.json')
 recheck=read(here/'recheck.json')
 totals=Counter()
 trees=set()
 for g,info in review.items():
  rows=rebuild(g)
  job=jobs[str(info['job'])]
  meta=job['META'][0]
  trees.add(meta['source']['sourceTreeFingerprint'])
  assert meta['validationPassed'] and int(meta['runId'])==source['run']
  assert meta['sourceSha']==source['sha']==job['LINKS'][0]['source']==job['LINKS'][0]['viewer']
  assert not job['LINKS'][0]['errors']
  assert {s['name'] for s in job['CHECK'] if s['exitCode']==0}=={'typecheck','targeted-tests','native-replay'}
  receipt,=[x for x in job['RESULT'] if x['game']==g]
  assert not receipt['sourceDirty'] and receipt['startLevel']==receipt['workers']==1
  assert all(receipt[k] for k in ['sameTrace','samePhysicalEffects','sameLevelPrefixes','sameBudgets'])
  assert receipt['trace']==base[g]['receipt']['trace']==receipt['perLevel'][-1]['prefixHash']
  assert receipt['levels']==receipt['target']==info['levels']
  assert all(level['won'] for level in receipt['perLevel'])
  assert len(rows)==receipt['actions']==info['actions']
  assert [n for n in focus[g]]==sorted({v[1] for v in job['VISITS'][0] if v[0]==g and v[1] in focus[g]})
  bits=display['after'][g]['bits']
  assert len(bits)==len(rows)*3 and set(bits)<={'0','1'}
  prior_bits=display['before'][g]['bits']
  assert len(prior_bits)==len(bits) and set(prior_bits)<={'0','1'}
  lost={(j//3+1,j%3) for j,(a,b) in enumerate(zip(prior_bits,bits)) if a=='1' and b=='0'}
  edited={(n,k) for n,k,_ in changes[g]['edits']}
  for key,part in [('textChanged',lost&edited),('sameText',lost-edited)]:
   reported={(n,k) for k,col in enumerate(recheck.get(g,{}).get(key,[])) for n in col}
   assert part==reported
   totals[key]+=len(part)
  totals['priorWhite']+=prior_bits.count('1')
  for game,n,local,visible in job['VISITS'][0]:
   if game==g:assert bits[3*n-3:3*n]==visible and rows[n-1][1]==local
  counted=job['COMPOSITION_COUNTS'][0][g]
  assert not counted['evidenceErrors']
  moments=counted['decisiveCoverage']
  assert moments['score']==info['axes'][4]==rounded(Decimal(5)*len(moments['complete'])/len(moments['moments']))
  assert set(moments['complete'])<=set(moments['moments'])
  assert info['score']==rounded(sum(Decimal(str(v)) for v in info['axes'])/5)
  assert info['beforeScore']==base[g]['score']
  levels=Counter()
  for n,r in enumerate(rows,1):
   levels[r[0]]+=1
   assert r[1]==levels[r[0]] and all(0<=i<n for i in r[4])
   assert len(r[3])==3
  assert [levels[i+1] for i in range(len(levels))]==[l['actions'] for l in receipt['perLevel']]
  for k,col in enumerate(['reason','expectation','result']):
   registered=sum(bool(v) for v in registry.get(g,{}).get(col,[]))
   assert registered==info['registered'][k]
   old=set(base[g]['candidates'][k])
   add,drop=set(info['added'][k]),set(info['withdrawn'][k])
   assert not add&old and drop<=old and len(old)==info['prior'][k]
   keep=(old-drop)|add
   assert all(n in keep for n,i in lost if i==k)
   assert len(keep)==info['proposed'][k]==len(rows)-info['orange'][k]
   assert sum(f==k for _,f,_ in changes[g]['edits'])==info['changed'][k]
   for n in keep:
    left,right=rows[n-1][3][k]
    assert left and right and left!=right and rows[n-1][4],(g,n,k)
   totals[col]+=len(keep)
   totals['registered']+=registered
  totals['levels']+=len(levels)
  totals['actions']+=len(rows)
  totals['white']+=bits.count('1')
 assert len(trees)==1 and totals['levels']==136 and totals['actions']==3882
 assert [totals[k] for k in ('reason','expectation','result')]==[2839,3684,2953]
 assert [totals[k] for k in ('registered','priorWhite','white','textChanged','sameText')]==[4727,3674,3045,306,323]
 sync=read(here/'sync.json')
 assert sync['behind']==0 and sync['source']==source['sha']
 cont=read(here/'continuity.json')
 assert cont['source']==source['sha'] and cont['success']==cont['checks']==30
 assert len(cont['timings'])==30 and all(x['conclusion']=='success' for x in cont['timings'])
 assert cont['byGame']==read(prior/'merged/continuity.json')['byGame']
 assert len(cont['byGame'])==27
 print('Verified one source, 21 paired matrices, full display and protected paths.',dict(totals))
if __name__=='__main__':
 if len(sys.argv)>1:
  g=sys.argv[1].upper()
  rows=rebuild(g)
  for arg in sys.argv[2:]:
   n=int(arg)
   assert 1<=n<=len(rows)
   r=rows[n-1]
   print(g,'L',r[0],'A',n,'local',r[1],'evidence',r[4],'native match',r[6])
   for label,(old,new) in zip(['Why','Check','Observed'],r[3]):print(label,old,'→',new)
 else:verify()
