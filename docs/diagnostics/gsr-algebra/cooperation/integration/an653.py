import io,tarfile,subprocess,json
from pathlib import Path
from hashlib import sha256
d=Path(__file__).parent
source='0d7673e83054622f1fdf03fd0597315879a75288'
path='docs/hid/HID-principles-receipts.tar.gz'
archive=subprocess.check_output(['git','show',source+':'+path])
games=json.loads((d/'AN313.json').read_bytes())['games']
examples=[]
with tarfile.open(fileobj=io.BytesIO(archive)) as arc:
 for idx,g in enumerate(games):
  if g['split']!='development':continue
  f=next(f for f in arc.getmembers() if 'principles-after-' in f.name and Path(f.name).stem==g['code'])
  r=json.load(arc.extractfile(f))['receipt']
  assert r['summary']['mode']=='gsa-only'
  for l in r['summary']['levelStats']:
   if not l['won']:continue
   seq=[s for s in r['steps'] if s['level']==l['level'] and s.get('changed')]
   if seq and all(s['action']==6 for s in seq):
    examples.append(dict(idx=idx,level=l['level'],points=[s['point']for s in seq]))
out=json.dumps(dict(source=source,archive=sha256(archive).hexdigest(),examples=examples),separators=(',',':'))+'\n'
p=d/'AN653-seeds.json'
import sys
if '--write' in sys.argv:p.write_bytes(out.encode())
assert p.read_bytes()==out.encode()
print(len(examples),'candidate click trajectories')
