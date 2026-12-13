"""Infer groups from non-monotone outcomes, then test the missing corner independently."""
from campagne import Path,collect,sys,tempfile,zipfile,shutil,json
from relais import probes,probe
def recoveries(answers):
    # A gap between successful cuts proposes two blocks that may compensate each other.
    ok=[i for i,credit,_ in answers if credit]
    for i,j in zip(ok,ok[1:]):
        if j>i+1:
            for k in range(i+1,j):
                yield i,k,j
def check(rows,cuts):
    games={(p['code'],p['level']):p for p in probes(rows)}
    for r in cuts:
        p=games[r['code'],r['level']]
        for i,k,j in recoveries(r['answers']):
            start=p['start']
            # Discard the common initial probes and the second block, retain the first.
            cmds=p['commands'][:start]+p['commands'][start+i:start+k]+p['commands'][start+j:]
            s=probe({**p,'commands':cmds,'stop':start})
            assert not s.get('invalid')
            yield dict(game=p['code'],level=p['level'],i=i,k=k,j=j,first_alone=s['credit'],digest=s['trace'])
if __name__=='__main__':
    base=Path(sys.argv[1])
    with tempfile.TemporaryDirectory() as t:
        for f in ['game_bridge','custom_level_navigation','official_adapter']:
            shutil.copy('public/python/'+f+'.py',t)
        for f in ['custom','official']:
            with zipfile.ZipFile('public/python/'+f+'-games.zip') as z:z.extractall(t)
        sys.path.insert(0,t)
        cases=list(check(collect(base/'receipts'),json.loads((base/'cuts.json').read_text())))
        (Path(__file__).parent/'compensations.json').write_text(json.dumps(cases,indent=2))
        print([(s['game'],s['i'],s['k'],s['j'],s['first_alone']) for s in cases])
