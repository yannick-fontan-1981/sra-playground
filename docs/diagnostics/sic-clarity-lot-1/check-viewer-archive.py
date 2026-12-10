"""Check a downloaded Actions archive against the installed catalogue and the exact viewer request."""
import hashlib,json,zipfile,sys,gzip
from pathlib import Path
D=Path('docs/diagnostics/sic-clarity-lot-1')
P=Path('public/sic-lot-1-review')
a=json.loads(Path(sys.argv[1]).read_bytes())
sha=lambda b:hashlib.sha256(b).hexdigest()
archive=Path(sys.argv[2])
assert 'sha256:'+sha(archive.read_bytes())==a['digest']
z=zipfile.ZipFile(archive)
assert not z.testzip() and len(set(z.namelist()))==len(z.namelist())
d=json.loads(z.read('viewer-check.json'))
sha1=a['workflow_run']['head_sha']
assert d['verified'] is True and d['errors']==[] and d['nativeReplay'] is False and d['viewerSha']==sha1
assert d['readingOrder']==d['comparisonOrder']
request=json.loads((D/'viewer-request.json').read_bytes())
assert d['requestId']==request['requestId']
assert [x['game'] for x in d['readingOrder']]==list(request['actions'])
games={x['game']:x for x in json.loads((D/'bilan-21.json').read_bytes())['games']}
def native(g):
 return json.loads(gzip.decompress((P/'viewer'/(g.lower()+'.json.gz')).read_bytes()))
totals={k:0 for k in ('actions','operations','images','levels','sameLevelJoins','levelChanges','approved','inherited')}
for row in d['readingOrder']:
 g=row['game']
 game=games[g]
 assert row['nativeSourceSha']==game['sourceSha']==request['nativeSources'][g]
 for key,f in zip(['actions','levels','operations','approved','inherited'],['commands','levels','operations','white','orange']):
  assert row[key]==game[f]
 assert row['images']==2*game['operations'] and row['levelChanges']==game['levels']-1
 assert row['sameLevelJoins']==row['operations']-row['levels']
 for k in totals:totals[k]+=row[k]
 for link in [link for link in d['links'] if link['game']==g]:
  data=(P/link['file']).read_bytes()
  assert sha(data)==link['storedSha256'] and sha(gzip.decompress(data) if link['encoding']=='gzip' else data)==link['receivedSha256']
 n=native(g)
 assert {x['name']:x['file'] for x in d['links'] if x['game']==g}==n['artifacts']
 assert len([x for x in d['links'] if x['game']==g])==len(n['artifacts'])
assert [(x['game'],x['sequence']) for x in d['actions']]==[(g,i) for g,seq in request['actions'].items() for i in seq]
assert {x['screenshot'] for x in d['actions']}=={f for f in z.namelist() if f.endswith('.png')}
counts={'approved':0,'inherited':0}
guarded=[]
ops=0
prev=None
for row in d['actions']:
 g=row['game']
 if prev!=g:n=native(g)
 prev=g
 assert row['nativeSourceSha']==games[g]['sourceSha']
 action=n['actions'][row['sequence']-1]
 assert row['level']==action['level']
 captures=[row,*row.get('recoveries',[])]
 assert len(captures)==1+len(action.get('recoveries',[]))
 for captured,op in zip(captures,[action,*action.get('recoveries',[])]):
  if captured is not row:
   for k in ['operation','occurrence','operationIndex']:assert captured[k]==op[k]
  assert captured['fields']=={k:f['verdict'] for k,f in op['fields'].items()}
  for field in captured['fields'].values():counts['approved' if field=='approved' else 'inherited']+=1
 ops+=len(captures)
 assert len(row['crops'])==2*len(captures) and sha(z.read(row['screenshot']))==row['screenshotSha256']
 if not row['normalSummaryAvailable']:guarded.append([g,row['sequence']])
assert counts==d['reading'] and d['fields']==3*ops and d['images']==2*ops
for f,path in [('audit-9cd99f85.json','reviews-9cd99f85/audit.json'),('audit-7deb0a6a.json','reviews-7deb0a6a/audit.json'),('verified.json','cross-check-07-08/verified.json'),('observations.json','cross-check-07-08/observations.json')]:
 assert z.read(f)==(D/path).read_bytes()
for f in ['tests-9cd99f85.log','tests-7deb0a6a.log','admission-tests.log','typecheck.log']:
 print(f,z.read(f).decode()[-195:])
files=[dict(path=f,bytes=z.getinfo(f).file_size,sha256=sha(z.read(f))) for f in sorted(z.namelist())]
index=dict(viewerSha=sha1,runId=a['workflow_run']['id'],artifactId=a['id'],archiveSha256=a['digest'][7:],rawLogs=f"https://github.com/yannick-fontan-1981/sra-playground/actions/runs/{a['workflow_run']['id']}/artifacts/{a['id']}",verified=True,nativeReplay=False,chromium=d['chromium'],eachMode=totals,decisions=dict(commands=len(d['actions']),operations=ops,fields=d['fields'],images=d['images'],links=len(d['links']),summaryOpened=len(d['actions'])-len(guarded),guarded=guarded,**counts))
print(index)
out=Path(sys.argv[3])/('viewer-'+sha1[:8])
out.mkdir(exist_ok=True,parents=True)
(out/'viewer-check.json').write_bytes(z.read('viewer-check.json'))
(out/'artifact-index.json').write_text(json.dumps(dict(**index,files=files),indent=2)+'\n')
