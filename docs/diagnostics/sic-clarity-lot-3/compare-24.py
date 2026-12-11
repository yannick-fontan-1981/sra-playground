"""Read only the compact exports. Candidate channels and display colours are independent."""
import json, sys, hashlib
from pathlib import Path
here=Path(__file__).resolve().parent
def read(p): return json.loads(p.read_text())
def write(p,value): p.write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')
channels={'Why':'reason','Check':'expectation','Observed':'result'}
def directory(root,g):
 if g in ['SS01','SS05']: return root/'ss'
 return next(root.glob('readings-?/'+g)).parent
def rows(root,g):
 folder=directory(root,g)
 data=[json.loads(l) for l in (folder/g/'chronological-reading.jsonl').read_text().splitlines()]
 if g.startswith('SS'):
  fields=read(folder/(g+'-fields.json'))
  for r,f in zip(data,fields,strict=True):
   assert r['action']==f['action'] and r['proof']==f['proof']
   r['options']={k:[dict(text=f['text'][k],signature=f['signatures'].get(k))] for k in channels}
 else:
  panel=read(folder/g/'panel.json')
  for r,f in zip(data,panel['fields'],strict=True):
   assert r['action']==f['action'] and r['level']==f['level']
   r['options']=f['channels']
 return data
def version(r,key):
 # Include alternatives, keeping a contradicted or incomplete observation separate.
 return list(dict.fromkeys(v['text'] for v in r['options'][key] if v.get('text')))
def check(base,now,game):
 before=rows(base,game)
 after=rows(now,game)
 baseline=read(here/'series-24-baseline.json')[game]
 report=read(directory(now,game)/'report.json')
 receipt=read(directory(now,game)/game/'native.jsonl')
 assert report['sourceSha']==receipt['sourceSha'] and not receipt['sourceDirty']
 for k in ('trace','levels','actions','resumes','recoveries'): assert receipt[k]==baseline[k],(game,k)
 assert len(before)==len(after)==receipt['actions']
 assert receipt['startLevel']==1 and receipt['parallelWorkers']==1
 assert all(l['won'] and l['actions']<=l['budget']['actions'] and l['scoredMs']<=l['budget']['activeTimeMs'] for l in receipt['levelStats'])
 for i,(a,b) in enumerate(zip(before,after),1):
  assert a['level']==b['level'] and a['command']==b['command'] and a['action']==b['action']==i
  for k in ['beforeSha256','afterSha256']: assert a['proof'][k]==b['proof'][k],(game,i,k)
  assert b['proof']['sourceSha']==receipt['sourceSha']
 out={}
 for k in channels:
  old=baseline['fields'][k]['white']
  changes=[]; absent=[]; identical=[]; legacyChanged=[]; lost=[]; review=[]; restored=[]; long=[]; oldLong=[]
  for a,b in zip(before,after):
   i=a['action']
   if a['legacy'][k]!=b['legacy'][k]:legacyChanged.append(i)
   x,y=version(a,k),version(b,k)
   if x!=y: changes.append(i)
   if not y:absent.append(i)
   if y and not x:restored.append(i)
   if b['legacy'][k] in y:identical.append(i)
   if x and len(x[0].split())>45: oldLong.append(i)
   if y and len(y[0].split())>45: long.append(i)
   if i in old:
    if game.startswith('SS'):
     kept=a['options'][k][0]['signature']==b['options'][k][0]['signature']
    else:
     approved=[v for v in a['options'][k] if v['status']=='composed_qualified']
     assert len(approved)==1 and approved[0].get('signature')
     kept=any(v.get('signature')==approved[0]['signature'] and v.get('text')==approved[0]['text'] for v in b['options'][k])
    if not kept:
     review.append(i)
     if not any(v.get('signature') for v in b['options'][k]): lost.append(i)
  out[k]=dict(actions=len(after),changedVsS23=changes,legacyChanged=legacyChanged,containsLegacy=identical,
      distinctFromLegacy=len(after)-len(identical)-len(absent),missing=absent,recovered=restored,
      priorLong=oldLong,over45Words=long,priorWhite=len(old),signatureReview=review,noSignatureForPrior=lost)
 return out
if __name__=='__main__':
 base,now,dest=map(Path,sys.argv[1:4])
 games=sys.argv[4:] or list(read(here/'series-24-baseline.json'))
 out={}
 for g in games:
  out[g]=check(base,now,g)
  print(g,'changed / restored / long / review / lost',*(k+':'+str([len(r[x]) for x in ['changedVsS23','recovered','over45Words','signatureReview','noSignatureForPrior']]) for k,r in out[g].items()))
 write(dest,dict(source=read(directory(now,games[0])/'report.json')['sourceSha'],reference=read(here/'series-23-manifest.json')['strictSource'],sources={g:read(directory(now,g)/'report.json')['sourceSha'] for g in games},games=out))
