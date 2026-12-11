"""Build a read-only, pre-decision file per anchor. No later actions for the search."""
import hashlib, json, pathlib, sys, zipfile
if not __debug__: raise RuntimeError('Assertions required')
folder,out = map(pathlib.Path,sys.argv[1:]); out.mkdir(exist_ok=True)
source='2ad16568d5badde9c89e3abbaf67960b74b8856e'
def digest(b): return hashlib.sha256(b).hexdigest()
def frame(x): return digest(bytes(sum(x['frame'],[])))
cells={}
for solver in ['sic','sic-fallback']:
 for mode in ['reference','candidate','deprived']:
  path=folder/f'{mode}-{solver}.zip'
  with zipfile.ZipFile(path) as z:
   m=json.loads(z.read('measurement.json'))
   assert m['actions']==296 and not m['sourceDirty'] and m['mode']==mode and m['solver']==solver
   steps=[]
   for line in z.open('result.jsonl.audit.jsonl'):
    x=json.loads(line)
    if x['kind']!='action':continue
    n=x['sequence'];assert n==len(steps)+1 and x['code']=='G50T' and x['sourceSha']==source
    if n in (60,155,156):
     c=x['summary']['choice'];assert c['capturedAt']['sequence']==n-1
     h=c['facts']['history']
     root={'scene':h['scene'],'vectors':h['vectors'],'phase':h['phase'],'epoch':h['epoch'],
           'evidence':h['evidence'],'controlEvidence':h['controlEvidence']}
     assert not h['paths'] and not h['pending'] and not h['stopped']
     assert steps[-1][1]==frame(x['publicBefore'])
     state={'before':n,'prefix':steps,'root':root}
     file=out/f'{n}.json'
     if cells: assert json.loads(file.read_text())==state
     else: file.write_text(json.dumps(state,sort_keys=True,separators=(',',':'))+'\n')
    if n==156:break
    steps.append([x['command']['id'],frame(x['publicAfter'])])
   assert n==156
   cells[path.name]=digest(path.read_bytes())
print(json.dumps({'source':source,'run':48787233717,'archives':cells,'masked':{n:digest((out/f'{n}.json').read_bytes()) for n in (60,155,156)}},indent=2))
