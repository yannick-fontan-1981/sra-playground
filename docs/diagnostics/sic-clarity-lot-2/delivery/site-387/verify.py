from pathlib import Path
import json,hashlib,gzip,shutil,collections,sys
# Usage from the repo root
# python3 verify.py ORDINARY_DIR C13_DIR LIVE_DIR BUILD_MANIFEST WORKER_DIGEST OUT
# ORDINARY_DIR and C13_DIR contain the extracted archives 16589687240
# and 16539490157. LIVE_DIR contains two ordinary site reports, screenshots,
# and the response status/digest log of their browser contexts. WORKER_DIGEST
# contains the independently fetched worker digest when Chromium exposed no body.
ci,c13,site,manifest,workerDigest,archive=map(Path,sys.argv[1:])
archive=archive.resolve()
archive.mkdir(exist_ok=True)
def read(p):return json.loads(p.read_text())
def h(b):return hashlib.sha256(b).hexdigest()
def save(n,doc):(archive/n).write_text(json.dumps(doc,indent=2,ensure_ascii=False)+'\n')
s=read(ci/'ordinary-summary.json')
r=read(ci/'strict-summary.json')
c=read(c13/'browser/viewer.json')
old={(x['game'],x['action']):x for x in c['cases']}
assert len(old)==3888 and s['c13Compared'] and r['sha']==s['sha']=='791e5049a46dad4c87213974bbb8f651fd29130e'
base=Path('docs/diagnostics/sic-clarity-lot-2')
votes={(x['game'],x['sequence'],x['channel']):x for x in read(base/'campaign-13/verdicts.json')}
quality={q['game']:q for q in read(base/'campaign-13/quality-c13.json')}
reviews={(x['sequence'],x['field']):x for x in read(base/'delivery/dnoi-review.json')}
assert len(votes)==110 and len(reviews)==177 and len(quality)==22
rows=[];counts=collections.Counter(); channels={k:collections.Counter()for k in ('reason','expectation','result')}
for g,q in quality.items():
 f=ci/(g+'-ordinary.json')
 run=read(f)
 b=next(x for x in r['results'] if x['code']==g)
 assert run['sha']==s['sha'] and run['verified'] and run['c13Compared'] and not run['errors'] and run['plan']=='sic' and not run['site']
 assert run['reference']['trace']==b['trace'] and run['entryScripts']==s['entryScripts']
 assert run['actionCounts']==[l['actions']for l in b['levels']]
 stat=collections.Counter()
 for n,a in enumerate(run['rows'],1):
  assert n==a['sequence'] and old[g,n]['level']==a['level']
  for field in a['fields']:
   k=field['field']; exp=old[g,n]['fields'][k]
   assert field['color']==exp['color'] and field['status']==exp['status'] and field['visible']
   assert field['orange']==field['text'].startswith('Prewritten explanation · ')==(not field['composed'])
   state='orange' if field['orange'] else 'composed'
   stat[state]+=1;channels[k][state]+=1
   sha=h(field['text'].encode())
   if sha!=exp['textSha256']:
    assert g=='DNOI' and reviews[n,k]['text']==field['text'] and h(reviews[n,k]['previous'].encode())==exp['textSha256']
    stat['reworded']+=1
   if (g,n,k) in votes:
    assert sha==votes[g,n,k]['composedHash'] and field['composed']
    stat['addedC13']+=1
 assert [stat['composed'],stat['orange']]==[q['white'],q['orange']]==[run['composed'],run['orange']]
 stat['levels']=run['solved'];stat['actions']=run['actions']
 counts.update(stat)
 rows.append(dict(game=g,scoreC13=q['score'],composed=stat['composed'],orange=stat['orange'],addedC13=stat['addedC13'],reworded=stat['reworded'],
    actionsByLevel=run['actionCounts'],channels=run['counts'],trace=b['trace'],receiptSha256=h(f.read_bytes()),additionalReferencesAtActions=b['richer']))
assert counts==collections.Counter(composed=10369,orange=1295,actions=3888,levels=143,reworded=118,addedC13=110)
save('counts.json',dict(qualified=s['sha'],integrated='1aca148b794b27b4e699af46651722af6b4e7bb0',siteSource='171a432c7b0ceeea4a728696880b2c874b87c24d',tree='d552a0a3c686a778c961f94c255c1886c7b619dc',siteVersion=387,entryScripts=s['entryScripts'],totals=counts,channels=channels,
    ordinary=s['timing'],strict=r['totals'],strictScoredMs=sum(l['scoredMs'] for x in r['results'] for l in x['levels']),receipts=r['receipts'],columns=['composed','prewritten','absent'],games=rows))
print(counts)
for game in ('COLM','BP35'):
 filename=game+'-ordinary.json'
 live=read(site/filename); orig=read(ci/filename)
 assert live['game']==game and live['verified'] and live['c13Compared'] and live['site'] and not live['errors']
 assert live['sha']=='1aca148b794b27b4e699af46651722af6b4e7bb0' and live['url'].startswith('https://sra-playground.yannick-fontan.chatgpt.site/?game='+game+'&runThrough=')
 for key in ['reference','solved','verdict','message','actions','actionCounts','entryScripts','plan','rows','levels','coverage','counts','delta','target','links','proofs']:
  assert live[key]==orig[key],(game,key)
 assert all(l['focus'] and l['verified']for l in live['links']) and len(live['links'])==dict(COLM=1,BP35=8)[game]
 for p in live['proofs']:
  assert len(p['canvases'])==3 and all(x['visible'] for x in p['canvases'])
  shutil.copy(site/p['capture'],archive)
 doc={k:v for k,v in live.items()if k not in ['rows','reference']}
 doc['trace']=live['reference']['trace']
 doc['rawSha256']=h((site/filename).read_bytes())
 doc['imageHashes']={p['capture']:h((site/p['capture']).read_bytes())for p in live['proofs']}
 save(game+'.json',doc)
 (archive/(filename+'.gz')).write_bytes(gzip.compress((site/filename).read_bytes(),mtime=0))
 print(game,live['solved'],live['actions'],live['composed'],live['orange'],len(live['links']),len(live['proofs'])*3,live['message'])
def verify_responses():
 assert h(manifest.read_bytes())=='0431342f7876b980cfad7656c542f34e3409a42ae6dd4c699e9e911569f2ee54'
 files={l.split('  dist')[1].strip():l[:64] for l in manifest.read_text().splitlines()}
 responses=[json.loads(l)for l in (site/'http.jsonl').read_text().splitlines()]
 worker=read(workerDigest)
 seen=collections.Counter();cdn=[];html=[]
 for x in responses:
  if 'path' not in x:continue
  p=x['path']
  if p.startswith('/cdn-cgi/'):
   cdn.append(x.get('status','requestfailed'))
   continue
  assert x['status']==200,p
  if p=='/':
   html.append(x['status'])
   continue
  assert p in files and (x.get('sha256')or worker.get(p))==files[p],p
  seen[p]+=1
 assert len(html)==2 and all(seen[p]==2 for p in s['entryScripts'])
 save('responses.json',dict(buildFiles=len(files),manifestSha256=h(manifest.read_bytes()),documents=html,
    cdn=cdn,independentlyRead=list(worker),resources=[{'path':p,'sha256':files[p],'responses':n}for p,n in sorted(seen.items())]))
 print('resources',len(seen),sum(seen.values()),'CDN',cdn)

verify_responses()
