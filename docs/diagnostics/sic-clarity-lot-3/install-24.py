"""Install explicit votes on reviewed text, keeping every older approval at its original address."""
import hashlib,json,sys,importlib,zipfile
from pathlib import Path
m=importlib.import_module('compare-24')
here=m.here
base,root=map(Path,sys.argv[1:3])
prior=m.read(here/'series-23-review.json')
decision=m.read(here/'votes-24.json')
reviewSource=decision['source']
catalogue=Path('src/sic/exact-field-reviews.json')
registry=m.read(catalogue)
assert hashlib.sha256(catalogue.read_bytes()).hexdigest()=='8397941945e038ab1e5ccbac9055750579e7c194a704fdbdbe19ac25c6117b64'
def save(p,t):p.write_text(json.dumps(t,ensure_ascii=False,separators=(',',':'))+'\n')
def place(g,i,k,signature,previous):
 assert len(signature)==64 and k in m.channels
 target=registry.setdefault(g,{}).setdefault(m.channels[k],[])
 while len(target)<i:target.append(None)
 assert bool(target[i-1])==previous,(g,i,k)
 target[i-1]=signature
votes={}
for batch in decision['votes']:
 for i in batch['actions']:
  key=(batch['game'],i,batch['channel'])
  assert key not in votes and batch['reason']
  votes[key]=batch['reason']
def verify(g):
 folder=m.directory(root,g)
 report=m.read(folder/'report.json')
 assert report['verified'] and report['sourceSha']==(reviewSource if g.startswith('SS') else decision['panelSource'])
 assert report['sourceTreeFingerprint']==decision['sourceTreeFingerprint']
 assert all(x['verified'] and all(x['comparison']['checks'].values()) for x in report['games'])
 return folder
rows=[];panel=[];updates=0
for g in ['SS01','SS05']:
 folder=verify(g)
 reviewed=[a for a in prior['decisions'] if a['game']==g]
 for a,b in zip(reviewed,m.read(folder/(g+'-fields.json')),strict=True):
  for key in ['game','level','action','decisionRef','afterRef','legacy','links','criterion']:assert a[key]==b[key],(g,b['action'],key)
  for k in ['beforeSha256','afterSha256']:assert a['proof'][k]==b['proof'][k]
  i=b['action'];b.pop('changed');b.pop('kind');b.update(approved=[],basis={})
  for k in m.channels:
   prev=k in a['approved']
   added=votes.pop((g,i,k),None)
   assert not (prev and added)
   if not prev and not added:continue
   sig=b['signatures'][k]
   assert b['text'][k] and b['text'][k]!=b['legacy'][k]
   assert b['sha256'][k]==hashlib.sha256(b['text'][k].encode()).hexdigest()
   if prev and a['text'][k]!=b['text'][k]:
    assert i in decision['rechecked'][g][k],(g,i,k)
    updates+=1
   b['approved'].append(k)
   b['basis'][k]=a['basis'][k] if prev and a['text'][k]==b['text'][k] else '24'
   place(g,i,k,sig,prev)
  rows.append(b)
assert sum(len(a['approved']) for a in reviewed)==1075
assert len(rows)==837 and sum(len(a['approved']) for a in prior['decisions'])==2285
for g in m.read(here/'series-24-baseline.json'):
 if g in ['SS01','SS05']: continue
 folder=verify(g)
 old=m.rows(base,g);new=m.rows(root,g)
 # Only retrieve the explicitly voted observations. Iterate the compressed journal once.
 accepted={i for game,i,label in votes if game==g and label=='Observed'}
 anchors={}
 if accepted:
  with zipfile.ZipFile(root/('proofs-'+folder.name[-1]+'.zip')) as z,z.open(g+'/native.jsonl.audit.jsonl') as journal:
   for i in sorted(accepted):
    b=new[i-1]
    journal.seek(b['proof']['byteOffset']);entry=json.loads(journal.readline())
    assert entry['sequence']==i and entry['decisionRef']==b['decisionRef'] and entry['sourceSha']==decision['panelSource']
    anchors[i]=entry['summary']['reasoning']['evidenceRef']
    assert anchors[i]==entry['receipt']['nativeCheck']['observationRef']
 for a,b in zip(old,new,strict=True):
  assert a['action']==b['action'] and a['legacy']==b['legacy'],(g,b['action'])
  i=b['action']
  for k in m.channels:
   actual=b['options'][k]
   prev=next((x for x in a['options'][k] if x['status']=='composed_qualified'),None)
   reason=votes.pop((g,i,k),None)
   assert not(prev and reason)
   if prev:
    assert any(x['status']=='composed_qualified' and x['text']==prev['text'] and x['signature']==prev['signature'] for x in actual),(g,i,k)
   if not reason and m.version(a,k)==m.version(b,k):continue
   proposed=next((x for x in actual if x.get('signature')),None)
   item=dict(game=g,action=i,level=b['level'],channel=k,text=proposed['text'] if proposed else next(iter(m.version(b,k)),None),
    legacy=b['legacy'][k],previous=m.version(a,k),signature=proposed and proposed['signature'],source=decision['panelSource'],
    decisionRef=b.get('decisionRef'),criterion=b['criterion'],proof=b['proof'],approved=bool(reason),reason=reason or decision['reserves'][g][k])
   if reason:
    assert proposed and item['text']!=item['legacy'] and item['decisionRef']
    if k=='Observed':item['afterRef']=anchors[i]
    place(g,i,k,item['signature'],False)
   panel.append(item)
assert not votes,votes
print('reworded white',updates,'SS',sum(len(a['approved']) for a in rows),'panel additions',sum(x['approved'] for x in panel))
save(here/'series-24-review.json',dict(schema='sic.lot3.positions.v1',source=reviewSource,run=decision['run'],reference='series-23-review.json',comparison='votes-24.json',decisions=rows))
save(here/'series-24-panel-review.json',dict(schema='sic.lot3.panel.v1',source=decision['panelSource'],run=decision['panelRun'],decisions=panel))
save(catalogue,registry)
