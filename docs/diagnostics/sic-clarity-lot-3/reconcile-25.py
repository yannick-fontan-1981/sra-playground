"""Run the post-campaign checks on archived evidence only. Never launch the solver."""
import hashlib,json,subprocess,sys,zipfile
from pathlib import Path
here=Path(__file__).resolve().parent
base,strict=map(lambda s:Path(s).resolve(),sys.argv[1:])
def read(path):return json.loads(path.read_text())
def save(path,v):path.write_text(json.dumps(v,ensure_ascii=False,indent=2)+'\n')
def check(name,*args):
 subprocess.run([sys.executable,here/name,*args],check=True)
def put(name):return here/f'series-25-{name}.json'
manifest=read(put('manifest'))
sha=manifest['strictSource']
assert sha==manifest['strict']['source'] and manifest['strict']['status']=='verified'
for a in manifest['strict']['artifacts']:
 if a['group'].startswith(('ss','readings-','proofs-')):
  path=strict/(a['group']+'.zip')
  assert a['source']==sha and a['sha256']==hashlib.sha256(path.read_bytes()).hexdigest()
  with zipfile.ZipFile(path) as z:
   report=json.loads(z.read('report.json'))
   assert report['verified'] and int(report['runId'])==a['run'] and report['sourceSha']==sha
   if a['group'].startswith('proofs-'):
    with zipfile.ZipFile(strict/('readings-'+a['group'][-1]+'.zip')) as paired:
     for item in paired.namelist():assert z.read(item)==paired.read(item)
   if a['group']=='ss':
    save(put('coverage'),json.loads(z.read('series-25-coverage.json')))
    for g,v in read(put('coverage')).items():assert v['series24Panel']['lost']==[]
for folder in (base,strict):
 with zipfile.ZipFile(folder/'ss.zip') as z:z.extract('SS01/native.jsonl.audit.jsonl',folder/'ss')
check('compare-25.py',base,strict,strict/'comparison.json')
check('check-25-pieces.py',base,strict,put('pieces'))
check('check-25-shared.py',strict,put('shared'))
check('check-25-witnesses.py',base/'ss',strict/'ss',put('witnesses'))
assert read(put('witnesses'))==read(here/'series-24-witnesses.json')
check('check-25-reading.py',base,strict,put('reading'))
check('verify-25-continuity.py',strict/'continuity','--sha',sha,'--run',str(manifest['strict']['targetedRun']),'--output',put('continuity'))
check('compile-25.py',strict/'ss',*sorted(p for p in strict.glob('readings-?') if p.is_dir()))
subprocess.run(['node',here/'project-25.mjs',strict,base],check=True)
save(put('signatures'),read(strict/'projection-all/verified.json'))
check('audit-25.py',strict)
check('check-25-display.py',base,strict)
