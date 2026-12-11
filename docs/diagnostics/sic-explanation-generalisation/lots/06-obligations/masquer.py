"""Create a fresh reduced G50T teaching file. Check provenance on the original first."""
import json
import sys
with open(sys.argv[2],'x') as o:
 for line in open(sys.argv[1]):
  d=json.loads(line)
  if d.get('kind')!='action' or d['level'] not in (3,5):continue
  c=d['summary']['choice']; f=c['facts']
  if f.get('kind')!='recorded' or f.get('retained')!=False:
   f={'kind':f.get('kind'),'retained':f.get('retained')}
  else:
   h=f['history']
   h={k:h[k] for k in ('scene','path','paths','preparation','preparations','lane','lanePreparation','transferPlan','pending','pendingPulse') if k in h}
   f={k:f[k] for k in ('kind','retained','destination','contactChoice') if k in f}
   f['history']=h
  choice={'facts':f,'capturedAt':c['capturedAt']}
  masked={k:d[k] for k in ('sourceSha','kind','sequence','code','level')}
  masked.update({'summary':{'choice':choice},'decision':{'resolutionEvidence':{'choice':choice}},'rawChoice':choice})
  print(json.dumps(masked),file=o)
