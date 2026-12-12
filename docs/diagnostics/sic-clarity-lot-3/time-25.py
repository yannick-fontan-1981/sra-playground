"""Time the strict qualification only. Keep wall time and native replay time distinct."""
import json, sys
from datetime import datetime
from pathlib import Path
here = Path(__file__).resolve().parent
root = Path(sys.argv[1])
def read(p):
    return json.loads(p.read_text())
def date(s):
    return datetime.fromisoformat(s.replace('Z', '+00:00'))
result = read(here/'series-25-results.json')
strict = read(here/'series-25-manifest.json')['strict']
runs = [read(root/f"{strict[k]}.json") for k in ('targetedRun','panelRun')]
supp=read(here/'series-25-manifest.json')['chromiumContinuation']
runs.append(read(root/f"{supp['run']}.json"))
jobs = {str(run['id']): read(root/f"{run['id']}-jobs.json") for run in runs}
for run in runs:
    target=run['id']==strict['targetedRun']
    assert run['status']=='completed' and run['conclusion']==('cancelled' if target else 'success')
    assert run['head_sha']==(supp['source'] if run['id']==supp['run'] else result['source'])
    group=jobs[str(run['id'])]
    assert group
    abnormal=[(j['name'],j['conclusion']) for j in group if j['conclusion']!='success']
    if target: assert len(abnormal)==1 and abnormal[0][0]=='Lot 3 producer tests and chronological evidence' and abnormal[0][1] in ('cancelled','timed_out','failure'),abnormal
    else: assert not abnormal,abnormal
start = min(r['created_at'] for r in runs)
end = max(j['completed_at'] for group in jobs.values() for j in group)
readings = [root/'ss'] + sorted(p for p in root.glob('readings-?') if p.is_dir())
groups = []
for folder in readings:
    games = read(folder/'report.json')['games']
    assert all(date(a['finishedAt'])<=date(b['startedAt']) for a,b in zip(games,games[1:]))
    groups.append(dict(group=folder.name,games=[g['code'] for g in games],start=games[0]['startedAt'],end=games[-1]['finishedAt']))
events = sorted((date(g[k]),change) for g in groups for k,change in [('start',1),('end',-1)])
peak=active=0
for t,delta in events:
    active+=delta
    peak=max(peak,active)
assert len(groups)==9 and sorted(c for g in groups for c in g['games'])==sorted(r['game'] for r in result['games'])
execution=result['execution']
out=dict(source=result['source'],strictRuns=runs,jobs=jobs,createdAt=start,lastCheckAt=end,
    wallMs=round((date(end)-date(start)).total_seconds()*1000),groups=groups,
    peakConcurrentGroups=peak,peakConcurrentGames=execution['peakConcurrentGames'],
    nativeWallMs=execution['nativeWallMs'],replaySpanMs=round(execution['replaySpanMs']))
(here/'series-25-execution.json').write_text(json.dumps(out,indent=2)+'\n')
print({k:v for k,v in out.items() if k not in ('jobs','groups','strictRuns')})
