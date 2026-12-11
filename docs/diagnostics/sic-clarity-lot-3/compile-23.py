"""Compile verified native receipts and the independent editorial decisions."""
import json, sys, pathlib, hashlib
from datetime import datetime
here=pathlib.Path(__file__).resolve().parent
def read(p): return json.loads(pathlib.Path(p).read_text())
def write(p,x): pathlib.Path(p).write_text(json.dumps(x,ensure_ascii=False,indent=2)+'\n')
physical,*panels=map(pathlib.Path,sys.argv[1:])
assert len(panels)==8
folders=[physical]+panels
reports=[read(p/'report.json') for p in folders]
source=reports[0]['sourceSha']
assert all(r['verified'] and r['sourceSha']==source for r in reports)
assert len({r['sourceTreeFingerprint'] for r in reports})==1
ratings=read(here/'series-23-rating-review.json')
baseline=read(here/'series-23-baseline.json')
manifest=read(here/'series-23-manifest.json')
assert manifest['strictSource']==source
assert manifest['strict']['status']=='verified'
signed=read(here/'series-23-review.json')['decisions']
previous=read(here/'series-22-review.json')['decisions']
channels=['Why','Check','Observed']
reports_registry=hashlib.sha256(pathlib.Path('src/sic/exact-field-reviews.json').read_bytes()).hexdigest()
rows=[]; browsers=[]; timings=[]
added={}
for vote in read(here/'votes-23.json')['votes']:
 added.setdefault((vote['game'],vote['channel']),set()).update(vote['actions'])
for index,folder in enumerate(folders):
 report=reports[index]
 browser=read(folder/'viewer/viewer.json')
 assert browser['verified'] and browser['errors']==[]
 assert browser['git']==source and browser['sourceSha']==source
 assert browser['fields']==len(browser['cases'])*3
 assert sum(browser['colors'].values())==browser['fields']
 assert browser['registry']==reports_registry
 browsers.append({k:browser[k] for k in ['fields','images','links','colors']})
 for g in report['games']:
  game=g['code']
  assert g['verified'] and all(g['comparison']['checks'].values())
  receipt=read(folder/game/'native.jsonl')
  assert receipt['startLevel']==1 and receipt['parallelWorkers']==1
  assert receipt['actions']==g['actions'] and receipt['levels']==g['levels']
  for key in ('levels','actions','recoveries','resumes','trace'):
   assert receipt[key]==baseline[game][key],(game,key)
  assert receipt['sourceSha']==source and not receipt['sourceDirty']
  timings.append(dict(game=game,startedAt=g['startedAt'],finishedAt=g['finishedAt'],wallMs=receipt['wallMs']))
  coverage=read(folder/game/'panel.json') if index else read(folder/'series-23-coverage.json')[game]
  counts={}
  if index:
   assert coverage.get('retained')
   for k in channels:
    white=[r['action'] for r in coverage['fields'] if any(v['status']=='composed_qualified' for v in r['channels'][k])]
    old=baseline[game]['fields'][k]['white']
    assert set(old)<=set(white)
    assert set(white)==set(old)|added.get((game,k),set())
    counts[k]=dict(before=len(old),white=len(white),orange=g['actions']-len(white))
  else:
   live=read(folder/(game+'-fields.json'))
   for k in channels:
    admitted=[r for r in signed if r['game']==game and k in r['approved']]
    assert {r['action'] for r in admitted}==set(baseline[game]['fields'][k]['white'])|added.get((game,k),set())
    for r in admitted:
     assert r['text'][k]==live[r['action']-1]['text'][k]
     assert r['signatures'][k]==live[r['action']-1]['signatures'][k]
    old=sum(r['game']==game and k in r['approved'] for r in previous)
    counts[k]=dict(before=old,white=len(admitted),orange=g['actions']-len(admitted))
  axes=ratings[game]['axes']+[5*coverage['complete']/coverage['total']]
  mean=sum(axes)/5
  white=sum(v['white'] for v in counts.values());orange=g['actions']*3-white
  reading=[json.loads(l) for l in (folder/game/'chronological-reading.jsonl').read_text().splitlines()]
  assert len(reading)==g['actions']
  example=reading[ratings[game]['action']-1]
  rows.append(dict(game=game,source=source,actions=g['actions'],levels=g['levels'],trace=receipt['trace'],
    resumes=receipt['resumes'],counts=counts,white=white,orange=orange,
    whitePercent=100*white/(g['actions']*3),orangePercent=100*orange/(g['actions']*3),
    before=ratings[game]['before'],axes=axes,mean=mean,published=round(mean+1e-10,1),
    coverage=dict(complete=coverage['complete'],total=coverage['total']),checks=g['comparison']['checks'],
    evidence=dict(action=example['action'],level=example['level'],proof=example['proof'],
      legacy=example['legacy'],candidate=example['candidate']),
    plus=ratings[game]['plus'],limitation=ratings[game]['limite'],
    wording={k:dict(present=sum(bool(r['candidate'][k]) for r in reading),
      over45Words=sum(len((r['candidate'][k]or'').split())>45 for r in reading)) for k in channels}))
rows.sort(key=lambda r:r['game'])
assert len(rows)==len({r['game'] for r in rows})==21
assert sum(r['actions'] for r in rows)==3909 and sum(r['levels'] for r in rows)==141
def stamp(s):return datetime.fromisoformat(s.replace('Z','+00:00')).timestamp()
events=sorted([(stamp(r[k]),v) for r in timings for k,v in [('startedAt',1),('finishedAt',-1)]])
active=peak=0
for _,change in events: active+=change;peak=max(peak,active)
out=dict(schema='sic.lot3.series23-results.v1',source=source,sourceTreeFingerprint=reports[0]['sourceTreeFingerprint'],
 runs=sorted({r['runId'] for r in reports}),games=rows,browsers=browsers,

 totals=dict(games=21,levels=141,actions=3909,fields=11727,white=sum(r['white'] for r in rows),orange=sum(r['orange'] for r in rows),
  whiteBefore=sum(v['before'] for r in rows for v in r['counts'].values())),
 execution=dict(timings=timings,peakConcurrentGames=peak,nativeWallMs=sum(r['wallMs'] for r in timings),
  replaySpanMs=(events[-1][0]-events[0][0])*1000))
assert out['totals']['whiteBefore']==2806
assert out['totals']['white']==2806+sum(len(v['actions']) for v in read(here/'votes-23.json')['votes'])
assert out['totals']['white']+out['totals']['orange']==11727
write(here/'series-23-results.json',out)
def fr(x,d=1):return f'{x:.{d}f}'.replace('.',',')
head='''# Lecture des 21 jeux du lot 3

## Série 23

Les 21 parcours sont rejoués depuis L1 sur le même SHA. Ils totalisent 141 niveaux et 3 909 gestes. Le reset historique de SS01 L6 reste décrit séparément.

Les cinq axes sont également pondérés. Les quatre premiers sont des jugements éditoriaux. La couverture décisive mesure la présence des trois candidats, de leurs faits et d’une preuve préalable. La couleur reste indépendante de la note.

La moyenne conserve la fraction exacte de couverture avant l’arrondi final au dixième. Les décimales servent au contrôle du calcul. La fraction affichée donne le nombre de moments complets sur le nombre de moments sélectionnés.

Le [bilan](series-23.md) détaille les écarts avec S22 et les réserves. Les [résultats complets](series-23-results.json) conservent les fractions avant arrondi, les ancrages et les trois canaux séparés.

'''
head+=f'Source vérifiée `{source}`.\n\n'
head+='| Jeu | Gestes / niveaux | Moyenne S22 | Publiée S22 | Clarté | Fidélité | Enchaînement | Preuves | Couverture | Moyenne avant arrondi | Publiée | Blancs | Orange |\n'
head+='|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|\n'
for r in rows:
 cells=[f"[{r['game']}](series-23.md#{r['game'].lower()})",f"{r['actions']} / {r['levels']}",fr(r['before']['mean'],6),fr(r['before']['published']),
  *map(fr,r['axes'][:4]),fr(r['axes'][4],6)+f" ({r['coverage']['complete']}/{r['coverage']['total']})",fr(r['mean'],6),'**'+fr(r['published'])+'**',f"{r['white']} ({fr(r['whitePercent'])} %)",f"{r['orange']} ({fr(r['orangePercent'])} %)"]
 head+='| '+' | '.join(cells)+' |\n'
old=(here/'SCORES.md').read_text()
(here/'SCORES.md').write_text(head+'\n'+old[old.index('## Série 22'):])
print(json.dumps(dict(source=source,totals=out['totals'],scores=[[r['game'],r['mean'],r['white'],r['orange']] for r in rows],
 browsers=browsers),ensure_ascii=False))
