"""Probe equivalence of waits at equal visible state. No solver inputs."""
import json,sys,tempfile,shutil,zipfile,hashlib,itertools
from pathlib import Path
from concurrent.futures import ProcessPoolExecutor
from archives import corpus,public,init

def probe(job):
    import game_bridge as g
    code,steps,start=job
    pre=steps[:start-1]
    level=steps[start-1]['niveau']
    suffix=[x for x in steps[start+1:] if x['niveau']==level]
    pair=tuple(x['commande']['id'] for x in steps[start-1:start+1])
    def do(x):
        cmd=x['commande']
        return g.perform_action(cmd['id'],cmd.get('data'))
    def reset():
        b=g.load_game(code,1)
        for x in pre:b=do(x)
        return b
    initial=reset()
    acts=[a for a in initial['availableActionIds'] if 1<=a<=4]
    trials=[]
    assert set(pair)<=set(acts),pair
    for seq in [(),*itertools.product(acts,repeat=2)]:
        b=reset()
        assert public(b)==public(initial)
        for a in seq:
            if a not in b['availableActionIds']:break
            b=g.perform_action(a)
        else:
            if public(b)!=public(initial):continue
            frames=[]
            for x in suffix:
                if x['commande']['id'] not in b['availableActionIds'] or b['levelsCompleted']>=level:break
                b=do(x)
                frames.append(hashlib.sha256(repr(public(b)).encode()).hexdigest())
            trials.append(dict(pair=seq,credited=b['levelsCompleted']>=level,frames=frames))
    base=next(t for t in trials if t['pair']==pair)
    assert base['credited'] and len(base['frames'])==len(suffix)
    for t in trials:
        t['different']=next((i+1 for i,(u,v) in enumerate(itertools.zip_longest(t['frames'],base['frames'])) if u!=v),None)
    return dict(game=code,start=start,level=level,reference=pair,actions=acts,trials=trials)

if __name__=='__main__':
    rows=corpus()
    jobs=[]
    for r in map(json.loads,Path(sys.argv[1]).read_text().splitlines()):
        x=r.get('closed')
        if x and x['stop']!='ok' and r['game']!='SIGN':
            a,b=x['spans'][0]
            if b==a+1 and all(1<=y['commande']['id']<=4 for y in rows[r['game']][a-1:b]):
                jobs.append((r['game'],rows[r['game']],a))
    with tempfile.TemporaryDirectory() as t:
        for f in ['game_bridge','custom_level_navigation','official_adapter']:
            shutil.copy('public/python/'+f+'.py',t)
        for f in ['custom','official']:
            with zipfile.ZipFile('public/python/'+f+'-games.zip') as z:z.extractall(t)
        with ProcessPoolExecutor(3,initializer=init,initargs=(t,)) as pool:
            r=list(pool.map(probe,jobs))
            Path(sys.argv[2]).write_text(json.dumps(r,separators=(',',':')))
            for x in r:print(x['game'],x['reference'],[(y['pair'],y['credited'],y['different']) for y in x['trials']])
