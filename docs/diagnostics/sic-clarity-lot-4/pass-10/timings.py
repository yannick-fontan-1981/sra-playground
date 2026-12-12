"""Aggregate job logs once, counting identical GitHub retry links only once.

Input files: successful review jobs including plan, then qualification job.
The final workflow adds the time through the last integrity check.
"""
from datetime import datetime
from matrices import here,read,sys,json
from pathlib import Path

def track(tasks):
    events=sorted((datetime.fromisoformat(t[k].replace('Z','+00:00')),delta)
        for t in tasks for k,delta in [('start',1),('end',-1)])
    start,end=events[0][0],events[-1][0]
    active=peak=0
    for _,delta in events:
        active+=delta
        peak=max(peak,active)
    assert active==0
    iso=lambda t:t.isoformat(timespec='milliseconds').replace('+00:00','Z')
    return dict(start=iso(start),end=iso(end),peak=peak,wallMs=round((end-start).total_seconds()*1000),
        cumulativeMs=round(-sum((t-start).total_seconds()*d for t,d in events)*1000))

def main(tasks,qualification):
    protected=read(here/'continuity.json')['timings']
    attempts=[x['task'] for x in read(here/'attempts.json')]
    plan,=[j for j in tasks if j['name']=='plan']
    groups=[j for j in tasks if j['name']!='plan']
    assert len(groups)==10 and len(protected)==30
    assert {j['id'] for j in groups}=={j['id'] for j in read(here/'receipts.json')}
    assert qualification['id']==read(here/'artifacts.json')['qualification']['job']
    allJobs=tasks+protected+[qualification]
    assert all(j['conclusion']=='success' for j in allJobs)
    assert len({(j['name'],j['start']) for j in allJobs+attempts})==len(allJobs)+len(attempts)
    result=dict(**track(allJobs+attempts),replays=track(groups),reviewWithPlan=track(tasks),
        replaysAllAttempts=track(groups+attempts),continuity=track(protected),planJob=plan,
        qualificationJob=qualification,activeMs=sum(read(here/'totals.json')['activeMs'].values()))
    (here/'timings.json').write_text(json.dumps(result,separators=(',',':'))+'\n')
    print('wall, peak, cumulative, replays, with retries, active',result['wallMs'],result['peak'],
          result['cumulativeMs'],result['replays']['cumulativeMs'],result['replaysAllAttempts']['cumulativeMs'],result['activeMs'])

if __name__=='__main__':main(*(read(Path(x)) for x in sys.argv[1:]))
