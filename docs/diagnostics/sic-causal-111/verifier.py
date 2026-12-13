"""Verify the compact evidence without GitHub, a simulator or third-party modules."""
from pathlib import Path
import gzip,json,csv
from equivalence import relation,classify
from bilan import select
here=Path(__file__).resolve().parent
def check():
    p=json.loads(gzip.decompress((here/'preuves.json.gz').read_bytes()))
    levels=list(csv.DictReader((here/'niveaux.csv').read_text('utf8').splitlines()))
    games=list(csv.DictReader((here/'jeux.csv').read_text('utf8').splitlines()))
    assert len(games)==len(p['replay'])==111 and len(levels)==720
    assert len(p['interventions'])==len(p['physical'])==21
    assert sum(int(x['gestes']) for x in levels)==19650
    for g in games:
        code=g['jeu']
        r=p['replay'][code]
        scope=[x for x in levels if x['jeu']==code]
        assert r['base']['digest']==scope[-1]['empreinte']
        assert len(scope)==r['levels']==r['base']['credit']
        assert int(g['retires'])==sum(int(x['retraits_valides']) for x in scope)
        assert int(g['gardes'])+int(g['retires'])==int(g['gestes'])
        assert select(r)==g['choix'] and r[g['choix']]['digest']==g['empreinte']
        if code in p['physical']:
            trials=p['interventions'][code]
            assert trials['non']['trace']==p['physical'][code]['control']['digest']==scope[0]['empreinte']
            assert trials['oui']['removed'][0]['id']==trials['non']['effects'][0][7]
    o=p['interventions']['ONDE']
    assert all(t['levels']==6 for k,t in o.items() if k.startswith('long'))
    assert o['long']['trace']==p['replay']['ONDE']['base']['digest']
    assert len(o['longNoCredit']['removed'])==1
    assert o['longNoCredit']['levelStats'][0]['prefixHash']==o['long']['levelStats'][0]['prefixHash']
    assert o['longNoCredit']['trace']=='4726ae331e4ae3dfb7a0e084d8b4577e2754384724a1f191fa507b56b79afc59'
    assert select(p['replay']['SIGN'])==select(p['replay']['SC25'])=='base'
    assert relation([],[])['status']=='insufficient'
    synthetic=[dict(pair=a,credited=True,frames=[b]) for a,b in [((),'x'),((1,2),'y'),((3,4),'z')]]
    assert relation(synthetic,[1,2])['status']=='no_substitute_demonstrated'
    synthetic[0]['frames']=['y']
    assert relation(synthetic,[1,2])['status']=='deletion_preserves_suffix'
    for x in classify(p):
        print(x['jeu'],x['status'],x['alternatives'])
    inter=json.loads(gzip.decompress((here/'interactions.json.gz').read_bytes()))
    blocks=inter['handoffs']
    assert len(blocks)==107 and len({x['code'] for x in blocks})==49
    assert sum(not x['credit'] for x in blocks)==53
    assert len(inter['cuts'])==7
    for t in inter['cuts']:
        x=next(b for b in blocks if b['code']==t['code'] and b['level']==t['level'])
        assert t['answers'][0][2]==x['prefix'] and t['answers'][-1][2]==x['trace']
        assert len(t['answers'])==x['stop']-x['start']+1
    from compensations import recoveries
    inferred={(x['code'],x['level'],*v) for x in inter['cuts'] for v in recoveries(x['answers'])}
    confirmed=json.loads((here/'compensations.json').read_text())
    assert inferred=={(x['game'],x['level'],x['i'],x['k'],x['j']) for x in confirmed}
    assert len(inferred)==5
    arms=json.loads(gzip.decompress((here/'retraits-l1.json.gz').read_bytes()))
    assert set(arms)==set(p['replay'])
    ref=json.loads((here/'repartition.json').read_bytes())['reference']
    assert all(x['non']['trace']==ref[c]['prefix'] for c,x in arms.items())
    assert all(len(x['oui']['removed'])==1 and x['oui']['removed'][0]['id']==ref[c]['primary']
               for c,x in arms.items() if c!='MIND')
    assert arms['MIND']['oui']['reason']=='level_wall_time_budget'
    assert sum(x['non']['trace']==x['oui'].get('trace') for x in arms.values())==42
    assert len({x.split('|')[0] for x in (here/'lectures.psv').read_text('utf8').splitlines()})==111
    print('Verified',len(games),len(levels),sum(int(x['retires']) for x in games))
if __name__=='__main__':check()
