"""python validation.py directory-containing-six-named-zips > validation.json
Read the same files as compare-cells.py. Use only on the aligned itinerary.
"""
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile
import shutil, json, sys, subprocess
if not __debug__:
    raise RuntimeError('Enable Python assertions')
base = Path(__file__).resolve().parent
source = '2ad16568d5badde9c89e3abbaf67960b74b8856e'
directory = Path(sys.argv[1])
def verify(script, *args):
    return json.loads(subprocess.check_output([sys.executable,base/script,*args]))
def bare(x):
    return {k:v for k,v in x.items() if k not in ('family','origin')}
report = verify('compare-cells.py', directory, source)
assert report['sixReplayChecksPassed']
assert all(x['sameTrajectory05'] for x in report['cells'].values())
assert all(x['sourceTree']=='550fce4f3afaef6caf1a56c3bedffbdd2f5cca263ac21b65a526e3ff42004939' for x in report['cells'].values())
report['run']=48787233717
sets, physical = {}, None
for name, cell in report['cells'].items():
    mode, solver = name.split('-',1)
    with TemporaryDirectory() as tmp, ZipFile(directory/(name+'.zip')) as z:
        audit = Path(tmp)/'audit.jsonl'
        with z.open('result.jsonl.audit.jsonl') as src, audit.open('wb') as dst:
            shutil.copyfileobj(src, dst)
        decisions=verify('verify-targets.py',audit,mode,source)
        evidence=verify('verify-effects.py',audit)
    assert evidence.pop('source')==source
    cell['auditSHA256']=evidence.pop('sha256')
    expected='sic_learn_remote_replay' if solver=='sic-fallback' else 'sic_verify_remote_replay'
    assert evidence.pop('families')==[expected]
    assert all(d['family']==expected for d in decisions)
    cell['selectionFamily']=expected
    cell['origins']=[d['origin'] for d in decisions]
    rows=list(map(bare,decisions))
    assert sets.setdefault(mode,rows)==rows
    if physical is None:
        physical=evidence
    assert physical==evidence
assert sets['reference']==sets['candidate']
changed=[]
for c,d in zip(sets['candidate'],sets['deprived'],strict=True):
    for k in ('action','command','beforeSequence','measuredAt','retained'):
        assert c[k]==d[k]
    assert c['costs'][0]==d['costs'][0]
    if c['offered']!=d['offered']:
        changed.append(c['action'])
report['sets']={'referenceAndCandidate':sets['candidate'],'deprived':sets['deprived']}
report['changedOnlyUnderDeprivation']=changed
report['physicalChecksInAllSix']=physical
print(json.dumps(report,indent=2))
