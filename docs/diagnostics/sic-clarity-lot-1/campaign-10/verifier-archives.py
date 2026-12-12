from pathlib import Path
import json,zipfile,hashlib,re,datetime,sys,statistics
from collections import Counter
D=Path("docs/diagnostics/sic-clarity-lot-1/campaign-10")
base=json.loads((D.parent/"campaign-9"/"controles.json").read_text())
import argparse
parser=argparse.ArgumentParser(description='Reconcile the eight downloaded C10 archives and both independent reconstructions.')
parser.add_argument('--sha',required=True)
parser.add_argument('--run',required=True)
parser.add_argument('--archives',type=Path,required=True)
parser.add_argument('--local-c9',type=Path,required=True)
parser.add_argument('--local-c10',type=Path,required=True)
parser.add_argument('--archive-c9',type=Path,required=True)
parser.add_argument('--built-c10',type=Path,required=True)
parser.add_argument('--main',required=True,help='Main SHA verified at campaign closure')
args=parser.parse_args()
source,run=args.sha,args.run
path=args.archives
req=json.loads((D/'verify.json').read_text())['requests']
summary=json.loads((D/'resume-ordinaire.json').read_text())['totals']
read=lambda x:json.loads(x)
sha=lambda x:hashlib.sha256(x).hexdigest()
groups=[];archives=[];jobs=[];normal=Counter();sets=set()
for i in range(8):
 meta=path/(str(i)+'.json')
 assert meta.exists(),f'Missing metadata for required archive {i}'
 r=read(meta.read_bytes())
 assert r['conclusion']=='success',i
 assert r['file'].endswith(source)
 jobs.append(dict(id=r['job'],name=r['name'],start=r['start'],end=r['end'],conclusion=r['conclusion'],tests=r['tests']))
 file=path/(str(i)+'.zip')
 assert file.stat().st_size==r['size'] and sha(file.read_bytes())==r['sha256']
 archives.append(dict(id=r['artifact'],name=r['file'],size_in_bytes=r['size'],sha256=r['sha256']))
 z=zipfile.ZipFile(file)
 if i==0:
  t=z.read('tests.log').decode()
  vals={k:int(re.search(r'ℹ '+k+r' (\d+)',t)[1]) for k in ('tests','pass','fail','skipped')}
  assert vals['tests']==vals['pass'] and not vals['fail'] and not vals['skipped']
  for generation in ['ninth','tenth']:
   root=(args.local_c9 if generation=='ninth' else args.local_c10)
   files=list(root.glob('*-comparisons.json'))
   assert len(files)==21
   for f in files:
    b=z.read(generation+'/'+f.name)
    assert b==f.read_bytes(),f
    if generation=='ninth':assert b==(args.archive_c9/f.name).read_bytes()
    else:assert b==(args.built_c10/f.name).read_bytes()
  for name in ['notes','concordances','resume-ordinaire','temoins','refus','mesures','rapprochement','rapprochement-plus','counts','decisions']:
   assert z.read(name+'.json')==(D/(name+'.json')).read_bytes(),name
  p=read(z.read('continuity-summary.json'))
  for k in ['games','levels','commands','continued','longest','ss01Series','ticketsSha256']:assert p[k]==base['protected'][k],k
  print('Audit',vals,'42 comparison files and 10 ledgers identical')
  continue
 raw=z.read('viewer-check.json');v=read(raw)
 assert v['verified'] and v['rejectedAlteredPatch'] and not v.get('errors'),(i,v.get('failure'))
 assert read(z.read('request.json'))==req[i-1]
 expected={(g,n)for g,ns in req[i-1]['actions'].items()for n in ns}
 assert len(expected)==len(v['actions'])
 actual=[(a['game'],a['sequence']) for a in v['actions']]
 assert len(set(actual))==len(actual) and set(actual)==expected,(i,'Wrong or duplicate anchors')
 assert not sets.intersection(req[i-1]['actions'])
 sets.update(req[i-1]['actions'])
 fields=v['fields'];images=v['images'];links=len(v['links'])
 assert fields==3*(len(expected)+('SS04' in req[i-1]['actions']))
 assert images==2*fields//3
 assert sum(v['normalSummary'].values())==fields
 normal.update(v['normalSummary'])
 for mode in ('readingOrder','comparisonOrder'):
  assert {a['game'] for a in v[mode]}==set(req[i-1]['actions'])
  for g in v[mode]:
   assert g['nativeSourceSha']==req[i-1]['nativeSources'][g['game']]
   assert g['inherited']==0 and g['approved']==3*g['operations']
   assert g['operations']==g['actions']+(g['game']=='SS04')
   assert g['images']==2*g['operations']
   assert g['sameLevelJoins']==g['operations']-g['levels']
   assert g['levelChanges']==g['levels']-1
   previous=next(z for group in base['groups'] for z in group[mode] if z['game']==g['game'])
   assert g==previous,g['game']
 groups.append(dict(series=i,job=r['job'],actions=len(expected),links=links,reportSha256=sha(raw),**{k:v[k]for k in ['verified','chromium','rejectedAlteredPatch','normalSummary','images','fields','readingOrder','comparisonOrder']}))
 print('Chromium',i,len(expected),fields,images,links)
assert len(jobs)==8,'All eight successful jobs are required'
assert len(sets)==21
totals=dict(verified=True,groups=7,commands=sum(x['actions']for x in groups),channels=sum(x['fields'] for x in groups),images=sum(x['images'] for x in groups),links=sum(x['links']for x in groups),normal=dict(normal))
assert totals['normal']==summary['slice'][-1]
for mode in ['reading','comparison']:
 totals[mode]={k:sum(r[k] for x in groups for r in x[mode+'Order'])for k in base['totals'][mode]}
 assert totals[mode]==base['totals'][mode]
def ts(s):return datetime.datetime.fromisoformat(s.replace('Z','+00:00'))
start=min(x['start']for x in jobs);end=max(x['end']for x in jobs)
execution=dict(count=8,start=start,end=end,wallSeconds=round((ts(end)-ts(start)).total_seconds(),3),cumulativeSeconds=round(sum((ts(x['end'])-ts(x['start'])).total_seconds()for x in jobs),3),peak=max(sum(ts(x['start'])<=ts(y['start'])<ts(x['end']) for x in jobs)for y in jobs))
assert re.fullmatch(r'[0-9a-f]{40}',args.main)
output=dict(source=source,run=int(run),auditJob=jobs[0]['id'],conclusion='success',tests=vals,artifacts=archives,intervals=jobs,groups=groups,totals=totals,protected=p,workflowExecution=execution,recapture=base['recapture'],archivedExecutions=base['archivedExecutions'],originals=base['originals'],main=args.main)
(D/'controles.json').write_text(json.dumps(output,ensure_ascii=False,indent=2)+'\n')
print(totals['normal'],execution)
