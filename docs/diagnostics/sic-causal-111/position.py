"""Find preparation still required by a fixed continuation after leading stationary probes."""
from relais import *
from campagne import collect
from collections import defaultdict

def find(j):
    cut=j.pop('candidate')
    # All contiguous tail lengths, no assumption of monotonicity.
    answers=[]
    for n in range(j['stop']-j['start']+1):
        ans=probe({**j,'stop':j['start']+n})
        if not n:assert ans['credit'] and ans['trace']==j['prefix']
        answers.append([n,ans['credit'],ans['trace']])
    return dict(code=j['code'],level=j['level'],candidate=cut,answers=answers)

if __name__=='__main__':
    path=Path(sys.argv[1])
    rows=collect(path/'receipts')
    jobs=[]
    for p in probes(rows):
        changes=[e[2] for e in rows[p['code']]['effects'][p['start']:p['stop']]]
        if any(changes) and not changes[0]:
            p['candidate']=next(i for i,v in enumerate(changes) if v)
            jobs.append(p)
    (path/'sscuts.json').write_text(json.dumps([p for p in jobs if p['code'].startswith('SS')]))
    with tempfile.TemporaryDirectory() as t:
        for f in ['game_bridge','custom_level_navigation','official_adapter']:
            shutil.copy('public/python/'+f+'.py',t)
        for f in ['custom','official']:
            with zipfile.ZipFile('public/python/'+f+'-games.zip') as z:z.extractall(t)
        with ProcessPoolExecutor(3,initializer=init,initargs=(t,)) as pool:
            v=list(pool.map(find,[p for p in jobs if not p['code'].startswith('SS')]))
            (path/'cuts.json').write_text(json.dumps(v))
            for r in v:print(r['code'],r['candidate'],[n for n,c,h in r['answers'] if c])
