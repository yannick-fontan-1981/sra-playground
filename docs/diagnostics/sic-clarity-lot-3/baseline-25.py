"""Rebuild the signed S24 positions from the strict archives without a replay."""
import hashlib,json,sys,zipfile
from pathlib import Path
here=Path(__file__).parent
def read(name):return json.loads((here/name).read_text())
def save(name,r):(here/name).write_text(json.dumps(r,ensure_ascii=False,indent=2)+'\n')
root=Path(sys.argv[1])
manifest=read('series-24-manifest.json')
prior=read('series-24-results.json')
approved={(r['game'],r['action']):r for r in read('series-24-review.json')['decisions']}
channels=['Why','Check','Observed']
base={}
for a in manifest['strict']['artifacts']:
 if not (a['group']=='ss' or a['group'].startswith('readings-')):continue
 path=root/(a['group']+'.zip')
 assert hashlib.sha256(path.read_bytes()).hexdigest()==a['sha256']
 with zipfile.ZipFile(path) as z:
  def load(name):return json.loads(z.read(name))
  report=load('report.json')
  assert report['verified'] and report['sourceSha']==a['source']==prior['source']==manifest['strictSource'] and int(report['runId'])==a['run']
  if a['group']=='ss':save('series-24-coverage.json',load('series-24-coverage.json'))
  for game in report['games']:
   g=game['code']
   r=next(p for p in prior['games'] if p['game']==g)
   native=load(g+'/native.jsonl')
   rows=list(map(json.loads,z.read(g+'/chronological-reading.jsonl').splitlines()))
   assert game['verified'] and native['actions']==len(rows)==r['actions']
   b={k:native[k] for k in ['actions','levels','trace','resumes','recoveries']}
   b.update(fields={},coverage=r['coverage'],observations=hashlib.sha256(''.join(x['proof']['beforeSha256']+x['proof']['afterSha256'] for x in rows).encode()).hexdigest())
   if g.startswith('SS'):
    fields=load(g+'-fields.json')
    for row in fields:
     for k in ['text','signatures','legacy']:assert row[k]==approved[g,row['action']][k]
   else:fields=load(g+'/panel.json')['fields']
   for k in channels:
    if g.startswith('SS'):white=[x['action'] for x in fields if k in approved[g,x['action']]['approved']]
    else:white=[x['action'] for x in fields if any(o['status']=='composed_qualified' for o in x['channels'][k])]
    assert len(white)==r['counts'][k]['white']
    b['fields'][k]=dict(white=white,missing=[x['action'] for x in rows if not x['candidate'][k]])
   base[g]=b
assert len(base)==21 and sum(len(f['white']) for g in base.values() for f in g['fields'].values())==3057
assert [sum(r[k] for r in base.values()) for k in ['levels','actions','resumes']]==[141,3909,2546]
save('series-25-baseline.json',dict(sorted(base.items())))
print({k:sum(len(r['fields'][k]['white']) for r in base.values()) for k in channels})
