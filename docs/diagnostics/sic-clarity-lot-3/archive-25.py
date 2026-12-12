"""Download only the archives needed by this check. Verify before extracting."""
import sys,json,hashlib,subprocess,zipfile,os
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
manifest=json.loads(Path(sys.argv[1]).read_text())
dest=Path(sys.argv[2])
def get(a):
 group=a['group']
 if group!='ss' and not group.startswith('readings-') and 'all' not in sys.argv[3:]:return
 extra=not group.startswith(('proofs-','readings-','ss'))
 out=dest/'continuity'/(str(a['id'])+'.zip') if extra else dest/(group+'.zip')
 out.parent.mkdir(parents=True,exist_ok=True)
 if not out.exists():
  url='https://api.github.com/repos/'+os.environ['GITHUB_REPOSITORY']+'/actions/artifacts/'+str(a['id'])+'/zip'
  subprocess.run(['curl','-fsSL','--retry','4','-H','Authorization: Bearer '+os.environ['GH_TOKEN'],url,'-o',str(out)],check=True)
 assert out.stat().st_size==a['bytes'] and hashlib.sha256(out.read_bytes()).hexdigest()==a['sha256']
 if group=='ss' or group.startswith('readings-'):
  with zipfile.ZipFile(out) as z:
   report=json.loads(z.read('report.json'))
   assert report['verified'] and report['sourceSha']==a['source'] and int(report['runId'])==a['run']
   z.extractall(dest/group,[p for p in z.namelist() if p.endswith(('report.json','-fields.json','chronological-reading.jsonl','panel.json','native.jsonl','viewer.json','coverage.json','-delta.json')) or p.startswith('validation/')])
with ThreadPoolExecutor(4) as pool:
 list(pool.map(get,manifest[sys.argv[4] if len(sys.argv)>4 else 'strict']['artifacts']))

if 'chromiumContinuation' in manifest and sys.argv[-1]=='strict':
 a=manifest['chromiumContinuation']['artifact']
 assert a['run']==manifest['chromiumContinuation']['run']
 out=dest/'chromium.zip'
 if not out.exists():
  url='https://api.github.com/repos/'+os.environ['GITHUB_REPOSITORY']+'/actions/artifacts/'+str(a['id'])+'/zip'
  subprocess.run(['curl','-fsSL','--retry','4','-H','Authorization: Bearer '+os.environ['GH_TOKEN'],url,'-o',str(out)],check=True)
 assert out.stat().st_size==a['bytes'] and hashlib.sha256(out.read_bytes()).hexdigest()==a['sha256']
 with zipfile.ZipFile(out) as z,zipfile.ZipFile(dest/'ss.zip') as ss:
  assert z.read('prefix.json')==ss.read('viewer/viewer.json')
  prefix,extra,done=[json.loads(z.read(p)) for p in ('prefix.json','new/viewer.json','viewer.json')]
  assert all(v['git']==v['sourceSha']==manifest['strictSource'] and not v['errors'] for v in (prefix,extra,done))
  assert extra['verified'] and done['verified']
  rows={}
  for v in [prefix,extra]:
   for c in v['cases']:
    assert rows.setdefault((c['game'],c['action']),c)==c
  assert len(done['cases'])==len(rows)==333
  assert all(rows[(c['game'],c['action'])]==c for c in done['cases'])
  assert done['fields']==999 and done['images']==sum(c['images'] for c in done['cases'])
  assert done['links']==sum(len(c['links']) for c in done['cases'])
  (dest/'ss/viewer/viewer.json').write_bytes(z.read('viewer.json'))
