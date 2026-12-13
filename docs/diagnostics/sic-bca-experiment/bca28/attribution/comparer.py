import json,hashlib,sys
from pathlib import Path
base=Path(sys.argv[1])
report=[]
for game in ('10','11'):
 def read(file):return json.loads((base/(file+game+'.jsonl')).read_bytes())
 def key(t):return (t['level'],t['action'],t.get('data'),t['resets'],t['outcome']['observation_ref'].split(':frame:')[-1],t['outcome']['matched'])
 def series(d):return list(map(key,d['executedTickets']))
 def digest(data):return hashlib.sha256(json.dumps(data,sort_keys=True,separators=(',',':')).encode()).hexdigest()
 ref=read('ci28-')
 before=read('nxt')
 for mode in ['nxt','ci28-','test28-model-only','test28-off']:
  if not (base/(mode+game+'.jsonl')).exists():continue
  r=read(mode)
  lv=r['finish']
  ts=series(r)
  early=[t for t in ts if t[0]!=lv]
  last=[t for t in ts if t[0]==lv]
  assert r['start']==1 and r['initialCompleted']==0
  assert early==[t for t in series(ref) if t[0]!=lv]
  a=dict(game='SS'+game,mode=mode,levels=[l['actions'] for l in r['levels']],lastCredit=r['levels'][-1]['won'],resets=r['resets'],matches=sum(t[-1] is True for t in last),sameAsPublished=ts==series(ref),sameAsOld=ts==series(before),hash=digest(ts))
  if mode.startswith('test28'):
   a['instrumentation']=json.loads((base/(mode+game+'.jsonl.audit.json')).read_bytes())['stats']
  report.append(a)
  print(game,mode,a['levels'][-1],a['lastCredit'],a['resets'],a['sameAsPublished'],a['sameAsOld'])
if len(sys.argv)>2:
 assert len(report)==8
 Path(sys.argv[2]).write_bytes((json.dumps(report,indent=2)+'\n').encode())
