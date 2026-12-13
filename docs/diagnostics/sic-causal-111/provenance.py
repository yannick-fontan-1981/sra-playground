"""Provenance and secondary L1 controls, kept separate from the mechanism audit."""
from campagne import here,Path,sys,json,hashlib
from bilan import compress,emit
import subprocess
from datetime import datetime
sha='9be67ce3c8882b9c814c5ed2b6eb657e5c8a9b35'
def stamp(iso):return datetime.fromisoformat(iso.replace('Z','+00:00')).timestamp()
def source(path):return json.loads(path.read_text('utf8'))
def api(url):
    return json.loads(subprocess.check_output(['gh','api','repos/{owner}/{repo}/actions/runs/49176118010'+url]))
base=Path(sys.argv[1]).resolve()
jobs=api('/jobs?per_page=100')['jobs']
run=api('')
assert run['head_sha']==sha
assert len(jobs)==30 and all(j['conclusion']=='success' for j in jobs if j['name']!='bilan')
out=source(base/'bilan111.json')
assert len(out)==len({x['code'] for x in out})==111
records={}
events=[]
lots=[]
for j in jobs:
    if not j['name'].startswith('SIC / '):continue
    label=j['name'].split()[-1]
    path=base/'pairs'/('causal-'+label)
    assert (path/'source.sha').read_text().strip()==sha
    events.extend([(stamp(j['steps'][0]['started_at']),1),(stamp(j['completed_at']),-1)])
    step=next(x for x in j['steps'] if x['name']=='Rejeu')
    row=dict(lot=label,id=j['id'],start=j['started_at'],end=j['completed_at'],replayStart=step['started_at'],replayEnd=step['completed_at'])
    for k in ('non','oui'):
        b=(path/(k+'.jsonl')).read_bytes()
        row[k]=hashlib.sha256(b).hexdigest()
        for r in map(json.loads,b.splitlines()):
            assert k not in records.setdefault(r['code'],{})
            records[r['code']][k]=r
    lots.append(row)
assert len(records)==111 and len(lots)==28
summary=[]
for x in sorted(out,key=lambda t:t['code']):
    a,b=records[x['code']].values()
    assert a['code']==b['code']==x['code']
    for z in (a,b):
        if z.get('effects') is not None:
            assert z['authority']==z['actions']==len(z['effects'])
    summary.append(dict(jeu=x['code'],lot=x['lot'],premiere=x['first'],suivante=x.get('alternative',''),
        reference=x['reference'],retrait=x.get('withdrawn'),statut=x['verdict'],arret=x.get('reason','')))
emit('controle-l1.csv',summary)
peak=active=0
for _,change in sorted(events):
    active+=change
    peak=max(peak,active)
metrics=dict(run=run['html_url'],source=sha,conclusion=run['conclusion'],wall=stamp(run['updated_at'])-stamp(run['created_at']) if run['conclusion'] else None,
    until_check=max(stamp(j['completed_at']) for j in jobs if j['completed_at'])-stamp(run['created_at']),peak=peak,
    playback=sum(stamp(l['replayEnd'])-stamp(l['replayStart']) for l in lots))
print(metrics)
(here/'lots-l1.json').write_text(json.dumps(dict(metrics=metrics,parts=lots),indent=2)+'\n')
compress('retraits-l1.json.gz',records)
