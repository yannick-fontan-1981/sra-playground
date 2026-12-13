"""Interventions at a closed excursion, using only ordinary public actions."""
import sys, tempfile, zipfile, shutil, itertools, json, hashlib
from pathlib import Path
from archives import corpus,public
def run(g,steps):
    def restart():
        b=g.load_game('SIGN',1)
        for x in steps[:261]:
            b=g.perform_action(x['commande']['id'])
        return b
    initial=restart()
    acts=initial['availableActionIds']
    assert [x['commande']['id'] for x in steps[261:263]]==[1,2]
    trials=[]
    for n in range(3):
        for seq in itertools.product(acts,repeat=n):
            b=restart()
            assert public(b)==public(initial)
            for a in seq:
                if a not in b['availableActionIds']:break
                b=g.perform_action(a)
            else:
                if public(b)!=public(initial): continue
                suffix=[]
                for x in steps[263:]:
                    a=x['commande']['id']
                    if a not in b['availableActionIds'] or b['levelsCompleted']>=6:break
                    b=g.perform_action(a)
                    suffix.append(hashlib.sha256(public(b)[-1]).hexdigest())
                trials.append(dict(prefix=seq,credits=b['levelsCompleted'],suffix=suffix))
    assert any(r['prefix']==(1,2) and r['credits']==6 for r in trials)
    return {'actions':acts,'trials':trials}
if __name__=='__main__':
    steps=corpus()['SIGN']
    with tempfile.TemporaryDirectory() as t:
        for f in ['game_bridge','custom_level_navigation','official_adapter']:
            shutil.copy('public/python/'+f+'.py',t)
        for f in ['custom','official']:
            with zipfile.ZipFile('public/python/'+f+'-games.zip') as z:z.extractall(t)
        sys.path.insert(0,t)
        import game_bridge as g
        r=run(g,steps)
        Path(sys.argv[1]).write_text(json.dumps(r,indent=2))
        for x in r['trials']:print(x['prefix'],x['credits'],x['suffix'][0][:8])
