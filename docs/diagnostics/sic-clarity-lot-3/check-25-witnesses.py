"""Reconcile the 28 translation comparisons, 13 interrupted walks and the separate reset."""
import json,hashlib,sys
from pathlib import Path
def digest(t):return hashlib.sha256(json.dumps(t,sort_keys=True,separators=(',',':')).encode()).hexdigest()
def extract(folder):
 path=folder/'SS01'
 translations={}; interruptions={};reset=[];still={};crops={}
 texts=[json.loads(s)['candidate']['Observed'] for s in (path/'chronological-reading.jsonl').read_text().splitlines()]
 with (path/'native.jsonl.audit.jsonl').open() as journal:
  for r in map(json.loads,journal):
   if r['kind']=='recovery':
    assert r['level']==6 and r['sequence']==279 and r['operation']=='reset'
    assert r['choice']['criterion']=='recovery.reset.transport_deadlock'
    reset.append(dict(level=r['level'],sequence=r['sequence'],reason=r['reason'],why=r['audit']['why']))
   if r['kind']!='action':continue
   n=r['sequence'];s=r['summary'];proof=s.get('proof',{})
   if proof.get('label')=='Pattern comparison':
    assert proof['before']!=proof['after']
    translations[n]=digest([proof['before'],proof['after']])
   if s.get('check',{}).get('reason')=='walk_observation_changed' and 'SIC stopped to verify the route' in texts[n-1]:
    interruptions[n]=digest(texts[n-1])
   if n in (191,269,298):
    assert r['publicAfter']['frames']==[r['publicBefore']['frame']]
    assert r['receipt']['publicResponse']['commandsUnchanged']
    if proof:
     assert proof['before']==r['publicBefore']['frame'] and proof['after']==r['publicAfter']['frame']
     still[n]=digest(proof['after'])
   if n in (13,270,299):
    assert proof['before']!=proof['after']
    crops[n]=digest(proof)
 assert len(translations)==28 and len(interruptions)==13 and len(reset)==1
 return dict(translations=translations,interruptions=interruptions,reset=reset,crops=crops),still
reference,prior_still=extract(Path(sys.argv[1]))
current,still=extract(Path(sys.argv[2]))
assert current==reference and still==prior_still and len(still)==3
assert current['reset'][0]['reason']=='sic_observed_transport_deadlock'
print('Verified:',len(current['translations']),len(current['interruptions']),len(current['reset']),len(still))
Path(sys.argv[3]).write_text(json.dumps(dict(**current,still=still),indent=2)+'\n')
