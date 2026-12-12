"""Validate S25 native receipts, two-part Chromium run and historical field positions."""
import sys, subprocess, json, hashlib, zipfile, os
from pathlib import Path
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
here=Path(__file__).resolve().parent
root=Path(sys.argv[1])
root.mkdir(parents=True,exist_ok=True)
def read(name):return json.loads((here/name).read_text())
manifest=read('series-25-manifest.json')
strict=manifest['strict']
def download(a):
 p=root/(a['group']+'.zip')
 if not p.exists():
  with p.open('wb') as out:
   subprocess.run(['gh','api','repos/yannick-fontan-1981/sra-playground/actions/artifacts/'+str(a['id'])+'/zip'],stdout=out,check=True)
 assert p.stat().st_size==a['bytes'] and hashlib.sha256(p.read_bytes()).hexdigest()==a['sha256'],a['group']
inputs=[a for a in strict['artifacts'] if a['group']=='ss' or a['group'].startswith(('readings-','proofs-'))]
inputs.append(manifest['chromiumContinuation']['artifact'])
assert len(inputs)==18
with ThreadPoolExecutor(4) as pool:list(pool.map(download,inputs))
def group(k):return zipfile.ZipFile(root/(k+'.zip'))
def load(z,k):return json.loads(z.read(k+'.json'))
ss=group('ss')
extra=group('verified-ss-viewer')
assert ss.read('viewer/viewer.json')==extra.read('prefix.json')
def cases(v):return {(c['game'],c['action']):c for c in v['cases']}
prefix=cases(load(extra,'prefix'))
new=cases(load(extra,'new/viewer'))
combined=cases(load(extra,'viewer'))
assert len(prefix)==271 and len(new.keys()-prefix.keys())==62 and len(new.keys()&prefix.keys())==12
assert prefix|new==combined and new|prefix==combined and len(combined)==333
approvals={(r['game'],r['action']):r for r in read('series-25-review.json')['decisions']}
basis=read('series-26-baseline.json')
families={};targets={};fields=['Why','Check','Observed']
for i in ['ss',*range(8)]:
 z=ss if i=='ss' else group(f'readings-{i}')
 if i!='ss':
  with group(f'proofs-{i}') as proofs:
   for file in z.namelist():assert z.read(file)==proofs.read(file)
 v=load(extra,'viewer') if i=='ss' else load(z,'viewer/viewer')
 report=load(z,'report')
 assert v['verified'] and not v['errors'] and report['verified'] and v['git']==report['sourceSha']==strict['source']
 for game in report['games']:
  g=game['code'];assert game['verified'] and all(game['comparison']['checks'].values())
  targets[g]=sorted(a for code,a in cases(v) if code==g)
  native=json.loads(z.read(g+'/native.jsonl'))
  rows=[json.loads(s) for s in z.read(g+'/chronological-reading.jsonl').splitlines()]
  b=basis[g]
  assert len(rows)==native['actions'] and all(native[k]==b[k] for k in ['actions','levels','trace','resumes','recoveries'])
  assert hashlib.sha256(''.join(x['proof']['beforeSha256']+x['proof']['afterSha256'] for x in rows).encode()).hexdigest()==b['observations']
  panel=load(z,g+'-fields') if i=='ss' else load(z,g+'/panel')['fields']
  for k in fields:
   if i=='ss':
    white=[x['action'] for x in panel if k in approvals[g,x['action']]['approved']]
    for x in panel:assert x['text'][k]==approvals[g,x['action']]['text'][k]
   else:white=[x['action'] for x in panel if any(c['status']=='composed_qualified' for c in x['channels'][k])]
   assert white==b['fields'][k]['white'],(g,k)
  counts={}
  for x in rows:
   n=x['action'];orange=[k for k in fields if n not in b['fields'][k]['white']]
   if orange:
    tally=counts.setdefault(x['criterion'] or x['family'],Counter())
    tally.update(orange);tally['fullOrange']+=len(orange)==3
    if 'Observed' in orange and 'pixel' in (x['candidate']['Observed'] or ''):tally['pixelReturns']+=1
   if n in targets[g]:
    for k,f in zip(fields,['reason','expectation','result']):
     actual=cases(v)[g,n]['fields'][f]
     expected='Prewritten explanation · '+x['legacy'][k] if k in orange else x['candidate'][k]
     assert actual['textSha256']==hashlib.sha256(expected.encode()).hexdigest()
     assert actual['color']==('rgb(232, 149, 56)' if k in orange else 'rgb(227, 225, 223)')
  families[g]=counts
  (root/(g+'.json')).write_text(json.dumps(rows))
assert [sum(r[k] for r in basis.values()) for k in ['levels','actions','resumes']]==[141,3909,2546]
assert [sum(len(r['fields'][k]['white']) for r in basis.values()) for k in fields]==[984,1462,1137]
assert sum(len(v) for v in targets.values())==795
(root/'families.json').write_text(json.dumps(families,indent=2)+'\n')
(root/'targets.json').write_text(json.dumps(targets))
print('S25_VERIFIED',len(inputs),len(prefix),len(new.keys()-prefix.keys()),len(new.keys()&prefix.keys()),len(targets))
print('FAMILIES',json.dumps(families,separators=(',',':')))
