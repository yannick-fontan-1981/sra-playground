"""Check every retained comparison in the four previously all-orange games.
These assertions never grant a review and use only the current native return."""
import json,sys,zipfile,re,hashlib
from pathlib import Path
from collections import Counter
root=Path(sys.argv[1])
def sha(value):
 return hashlib.sha256(json.dumps(value,separators=(',',':'),ensure_ascii=False).encode()).hexdigest()
def pixel(p):return f'pixel ({p[0]+1}, {p[1]+1})'
def cell(p):return f'row {p[1]+1}, column {p[0]+1}'
receipt={}
for game,group in [('SYME',2),('TN36',3),('WEAV',4),('SU15',7)]:
 folder=root/f'readings-{group}'/game
 report=json.loads((folder.parent/'report.json').read_text())
 fields=json.loads((folder/'panel.json').read_text())['fields']
 checks=Counter()
 hits=[]
 with zipfile.ZipFile(root/f'proofs-{group}.zip') as z,z.open(game+'/native.jsonl.audit.jsonl') as fp:
  for n,reading in enumerate(map(json.loads,(folder/'chronological-reading.jsonl').open()),1):
   criterion=reading['criterion']
   if game=='TN36' and criterion not in ('code.prepare_measured_route','prepared.recheck_witnessed_preview'):continue
   if game=='WEAV' and not criterion.startswith('crossings.reuse_'):continue
   if game=='SU15' and n>22:continue
   fp.seek(reading['proof']['byteOffset'])
   e=json.loads(fp.readline())
   assert e['sourceSha']==report['sourceSha'] and e['sequence']==n and e['decisionRef']==reading['decisionRef']
   choice=e['summary']['choice']
   before,after=e['publicBefore']['frame'],e['publicAfter']['frame']
   f=choice['facts']
   native=e['receipt']['nativeCheck']
   assert e['decisionRef'].endswith(sha(before)[:16]) and native['observationRef'].endswith(sha(after)[:16])
   assert native['observationRef']==e['summary']['reasoning']['evidenceRef']
   check,observed=[reading['candidate'][c] for c in ('Check','Observed')]
   if game=='SYME':
    x,y=f['point'];w,h=f['size']
    number=int(re.search(r'Frame (\d+)',observed)[1])
    frame=e['publicAfter']['frames'][number-1]
    target={(a,b) for a in range(x,x+w) for b in range(y,y+h)}
    assert all(before[b][a]==f['before'] and frame[b][a]==f['expected'] for a,b in target)
    field=f['modelInputs']['fields'][0]
    actual={(a,b) for b,row in enumerate(frame) for a,v in enumerate(row) if before[b][a]!=v}
    within={(a,b) for a,b in actual if min(field['xs'])<=a<max(field['xs'])+w and min(field['ys'])<=b<max(field['ys'])+h}
    assert within==target and f['before']!=f['expected']
    assert pixel((x,y)) in observed and pixel((x,y)) in check and str(len(actual-target))+' pixels changed outside' in observed
    checks['local rewrite and separate exterior']+=1
   if game in ('TN36','WEAV'):
    obs=native['observationFacts']
    assert (obs['beforeRef'],obs['afterRef'])==(e['decisionRef'],native['observationRef'])
    if game=='WEAV':
     assert obs['kind']=='advanced' and obs['changed'] and obs['cell']==f['cell']
     assert cell(obs['cell']) in check and cell(obs['cell']) in observed
     if 'peerInk' in obs:
      assert obs['visible']==obs['target']
      if obs['peerInk']==obs['ink']:assert 'from the' not in observed
     else:assert obs['visible']==obs['ink']
     if 'completion' in obs:
      assert obs['matches']==obs['total'] and 'frame '+str(1+obs['completion']['frameIndex']) in observed
     checks['matching centers' if obs['visible']==obs['target'] else 'other color needed']+=1
    elif obs.get('kind')=='edit':
     x,y=obs['point']
     assert before[y][x]!=after[y][x] and cell((x,y)) in observed and cell((x,y)) in check
     state='active' if f['nextOn'] else 'inactive'
     assert 'became '+state in observed and 'becomes '+state in check
     assert native['matched'] and native['reason']=='program_edit_observed'
     checks['switch']+=1
    else:
     assert obs['status']=='realized' and obs['actual']==obs['indicated'] and obs['outline']
     assert all(pixel([i//2 for i in obs[k]]) in observed for k in ['from','actual'])
     checks['outline']+=1
   if game=='SU15':
    if n<=6:
     assert f['to']==e['receipt']['clickPosition'] and pixel(f['to']) in check and pixel(f['to']) in observed and pixel(f['actor']) in observed
     x,y=f['to']
     assert after[y][x]==f['layout']['color']!=before[y][x]
     left,row,right,_=f['layout']['reserve']
     lengths=[a[row][left:right+1].count(f['layout']['reserveColor']) for a in (before,after)]
     assert lengths[0]==f['reserve'] and lengths[0]-lengths[1]==2 and str(lengths[1])+' pixels' in observed
     checks['landing and reserve']+=1
    elif n>7:
     assert 'pixel (' in check and 'pixel (' in observed and 'pixels changed' not in observed
     checks['material']+=1
   hits.append((n,sha(reading['candidate']),sha(reading['legacy'])))
 print(game,dict(checks))
 receipt[game]=dict(source=report['sourceSha'],measurements=checks,rows=len(hits),digest=sha(hits))
Path(sys.argv[2]).write_text(json.dumps(receipt,indent=2)+'\n')
