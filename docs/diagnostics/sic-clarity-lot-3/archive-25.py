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
