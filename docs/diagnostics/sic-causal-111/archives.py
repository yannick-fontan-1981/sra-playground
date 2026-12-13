"""Replay fixed historical commands on the frozen games, independently of SIC."""
import csv, sys, json, gzip, subprocess, hashlib, tempfile, shutil, zipfile
from pathlib import Path
from concurrent.futures import ProcessPoolExecutor
from collections import defaultdict
from essais import sets
F='ccc797ca3d5ccfa25d320566b8d37a67a26871ec'
B='docs/diagnostics/sic-bca-experiment/extraction-109/'
def blob(ref,path):
    return subprocess.check_output(['git','show',ref+':'+path])
def corpus():
    raw=blob(F,B+'faits-f.jsonl.gz')
    assert hashlib.sha1(b'blob '+str(len(raw)).encode()+b'\0'+raw).hexdigest()=='2003d61c2aff6276aa7af59bb9f836eb374f223d'
    rows=defaultdict(list)
    for line in gzip.decompress(raw).splitlines():
        x=json.loads(line)
        rows[x['jeu']].append(x)
    assert len(rows)==109 and sum(map(len,rows.values()))==19768
    return rows

def simplify(states,single=False):
    # Last return to the complete public observation within the same level.
    last={s:i for i,s in enumerate(states)}
    i=0
    while i<len(states)-1:
        j=i+int(states[i]==states[i+1]) if single else last[states[i]]
        if j>i:
            yield [i+1,j]
            i=j
        else:
            i+=1

def public(b):
    return (b['level'],b['levelsCompleted'],b['state'],tuple(b['availableActionIds']),b['canSelectLevel'],
            b['defaultFps'],b['code'],bytes(v for line in b['frame'] for v in line))
def init(path):
    sys.path.insert(0,path)
def evaluate(job):
    import game_bridge as g
    code,steps,refs=job
    out={'game':code,'n':len(steps),'levels':steps[-1]['niveau']}
    def run(loops,record=False):
        drop={i for a,b in loops for i in range(a,b+1)}
        digest=hashlib.sha256()
        b=g.load_game(code,1)
        states=[public(b)]
        errors=[]
        for i,x in enumerate(steps,1):
            if i in drop: continue
            if b['level']!=x['niveau'] or b['levelsCompleted']!=x['niveau']-1:
                return {'stop':'level','i':i,'credit':b['levelsCompleted'],'first':errors[:2]},states
            cmd=x['commande']
            if cmd['id'] not in b['availableActionIds']:
                return {'stop':'illegal','i':i,'credit':b['levelsCompleted'],'first':errors[:2]},states
            b=g.perform_action(cmd['id'],cmd.get('data'))
            v=public(b)
            digest.update(json.dumps([cmd,b['frame'],b['frames'],b['level'],b['levelsCompleted'],b['state']],separators=(',',':')).encode())
            if record and b['levelsCompleted']==x['niveau'] and digest.hexdigest()!=refs[x['niveau']]:
                errors.append(i)
            if not record and v!=baseline[i]:
                errors.append(i)
            states.append(v)

        return {'stop':'ok' if b['levelsCompleted']==out['levels'] and not errors else 'mismatch',
                'credit':b['levelsCompleted'],'mismatches':len(errors),'first':errors[:2],
                'digest':digest.hexdigest()},states
    try:
        out['base'],baseline=run([],True)
        if out['base']['stop']=='ok':
            results={}
            for key,single in [('closed',False),('still',True)]:
                spans=list(simplify(baseline,single))
                if not spans:continue
                k=tuple(map(tuple,spans))
                if k not in results:
                    result=run(spans)[0]
                    if result['stop']=='ok':
                        assert run(spans)[0]==result
                        result['replicated']=True
                    results[k]=result
                out[key]={'spans':spans,'saved':sum(b-a+1 for a,b in spans),**results[k]}
    except Exception as e:
        out['error']=str(e)[:150]
    return out
if __name__=='__main__':
    dest=Path(sys.argv[1])
    held=set(' '.join(sets.values()).split())
    rows=corpus()
    games=sorted((c for c in rows if not c.startswith('SS')),key=lambda c:-len(rows[c]))
    assert len(games)==100
    if len(sys.argv)>2:
        prior=[json.loads(line) for line in Path(sys.argv[2]).read_text().splitlines()]
        assert len(prior)==100
        games=[r['game'] for r in prior if 'closed' in r]
    refs=defaultdict(dict)
    for x in csv.DictReader(blob(F,B+'controle-109.csv').decode().splitlines()):
        refs[x['jeu']][int(x['niveau'])]=x['empreinte_avant']
    with tempfile.TemporaryDirectory() as t:
        for f in ['game_bridge','custom_level_navigation','official_adapter']:
            shutil.copy('public/python/'+f+'.py',t)
        for f in ['custom','official']:
            with zipfile.ZipFile('public/python/'+f+'-games.zip') as z:z.extractall(t)
        with ProcessPoolExecutor(5,initializer=init,initargs=(t,)) as pool, dest.open('w',encoding='utf-8') as out:
            for r in pool.map(evaluate,[(c,[{k:x[k] for k in ('commande','niveau','niveau_apres','pixels')} for x in rows[c]],refs[c]) for c in games]):
                r['external']=r['game'] not in held
                print(json.dumps(r,separators=(',',':')),file=out,flush=True)
