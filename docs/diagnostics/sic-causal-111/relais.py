"""Remove the first uninterrupted block of work before a handoff. Suffix held fixed."""
from campagne import collect,here,Path,init,ProcessPoolExecutor,sys,json,tempfile,shutil,zipfile
import hashlib
def probes(rows):
    for code,r in rows.items():
        start=0
        for l in r['levelStats']:
            end=start+l['actions']
            first=r['effects'][start][7]
            j=next((i for i in range(start,end) if r['effects'][i][7]!=first),end)
            if j<end:
                yield dict(code=code,level=l['level'],start=start,stop=j,end=end,
                    first=first,second=r['effects'][j][7],prefix=l['prefixHash'],
                    prior=r['levelStats'][l['level']-2]['prefixHash'] if start else None,
                    commands=[{'id':e[0],**({'data':e[1]} if e[1] else {})} for e in r['effects'][:end]])
            start=end
def probe(p):
    import game_bridge as g
    cmds=p.pop('commands')
    b=g.load_game(p['code'],1)
    h=hashlib.sha256()
    for i,cmd in enumerate(cmds):
        if i==p['start'] and i:assert h.hexdigest()==p['prior']
        if p['start']<=i<p['stop']:continue
        if cmd['id'] not in b['availableActionIds']:
            p['invalid']=i+1
            break
        b=g.perform_action(cmd['id'],cmd.get('data'))
        h.update(json.dumps([cmd,b['frame'],b['frames'],b['level'],b['levelsCompleted'],b['state']],separators=(',',':')).encode())
        if b['levelsCompleted']>=p['level']:break
    return {**p,'credit':b['levelsCompleted']==p['level'],'last':i+1,'trace':h.hexdigest()}
if __name__=='__main__':
    path=Path(sys.argv[1])
    rows=collect(path/'receipts')
    alljobs=list(probes(rows))
    assert len(alljobs)==107
    jobs=sorted([p for p in alljobs if not p['code'].startswith('SS')],key=lambda r:-r['end'])
    assert all(not any(rows[p['code']]['recoveries'].values()) for p in jobs)
    (path/'ssjobs.json').write_text(json.dumps([p for p in alljobs if p not in jobs]))
    with tempfile.TemporaryDirectory() as t:
        for f in ['game_bridge','custom_level_navigation','official_adapter']:
            shutil.copy('public/python/'+f+'.py',t)
        for f in ['custom','official']:
            with zipfile.ZipFile('public/python/'+f+'-games.zip') as z:z.extractall(t)
        with ProcessPoolExecutor(5,initializer=init,initargs=(t,)) as pool, (path/'handoffs.jsonl').open('w') as out:
            for row in pool.map(probe,jobs):print(json.dumps(row),file=out,flush=True)
