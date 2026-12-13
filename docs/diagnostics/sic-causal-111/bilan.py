"""Assemble the matched levels, shadow experiments and reusable, validated reductions."""
from collections import Counter
from itertools import groupby
import json, gzip, csv, sys
from campagne import collect,here,Path
from essais import sets
def emit(name,rows):
    with (here/name).open('w',encoding='utf8',newline='') as f:
        w=csv.DictWriter(f,fieldnames=list(rows[0]),lineterminator='\n')
        w.writeheader()
        w.writerows(rows)
def compress(name,obj):
    b=json.dumps(obj,separators=(',',':'),ensure_ascii=False).encode()
    (here/name).write_bytes(gzip.compress(b,mtime=0))
def select(r):
    """Return only reductions confirmed twice with identical retained public states."""
    names=[k for k in ('still','closed') if k in r and r[k]['stop']=='ok' and
           r[k].get('replicated') and r[k]['credit']==r['levels'] and r[k]['mismatches']==0]
    return max(names,key=lambda k:r[k]['saved'],default='base')
def load(p):
    return json.loads(p.read_text(encoding='utf8'))
def summarize(lab):
    native=lab/'I-40f93c7e6'
    raw=collect(lab/'receipts')
    assert len(list((lab/'receipts').glob('rs05b-*/strict.jsonl')))==27
    rows=[json.loads(l) for f in ('I.jsonl','native.jsonl') for l in (lab/f).read_text().splitlines()]
    report={r['game']:r for r in rows}
    assert len(rows)==111 and set(report)==set(raw)
    summary=[];levels=[];pilot=[];interventions={};fixed={}
    for game,x in sorted(raw.items()):
        cohort=next((k for k,v in sets.items() if game in v.split()),'externe')
        r=report[game]
        assert r['base']['stop']=='ok' and r['base']['digest']==x['trace'] and 'error' not in r
        assert r['n']==x['actions'] and r['levels']==x['levels']==r['base']['credit']
        key=select(r)
        dropped={i for a,b in r[key].get('spans',[]) for i in range(a,b+1)}
        assert len(dropped)==r[key].get('saved',0)
        assert not set(r.get('resets',[]))&dropped
        offset=0
        for l in x['levelStats']:
            n=l['actions']
            segment=x['effects'][offset:offset+n]
            stages=[k for k,_ in groupby(e[7] for e in segment)]
            levels.append(dict(jeu=game,lot=cohort,niveau=l['level'],gestes=n,
                changements_famille=len(stages)-1,ordre=' > '.join(stages),
                sans_delta_final=sum(e[2]==0 for e in segment),
                retraits_valides=sum(i in dropped for i in range(offset+1,offset+n+1)),empreinte=l['prefixHash']))
            offset+=n
        assert offset==x['actions']
        summary.append(dict(jeu=game,lot=cohort,niveaux=r['levels'],gestes=r['n'],boucles=r.get('closed',{}).get('stop','-'),
            immobiles=r.get('still',{}).get('stop','-'),choix=key,retires=len(dropped),gardes=r['n']-len(dropped),
            premier_ecart=' '.join(map(str,r.get('closed',{}).get('first',[]))),empreinte=r[key]['digest']))
        if cohort=='externe':continue
        trials={p.stem.split('-')[1]:load(p) for p in sorted(native.glob(game+'-*.jsonl'))}
        a,b=trials['non'],trials['oui']
        assert a['levels']==1 and a['trace']==x['levelStats'][0]['prefixHash'],game
        assert b['removed'][0]['id']==a['effects'][0][7] and b['removed'][0]['at']==0
        for arm,t in trials.items():
            assert t['code']==game and t['arm']==arm and t['parallelWorkers']==1
            assert t['levelStats'][0]['budget']==a['levelStats'][0]['budget']
            assert t['status'] not in ['error','harness_error'] and 'time_budget' not in (t.get('reason') or '')
            if arm in ('oui','deux'):
                assert len(t['removed'])==(1 if arm=='oui' else 2)
                assert not any(e[7] in {q['id'] for q in t['removed']} for e in t['effects']), (game,arm)
        test=load(lab/(game+'-non.jsonl.test'))
        assert test['control']['digest']==a['trace'] and a['trace']==load(lab/(game+'-non.jsonl'))['trace']
        assert len(test['tests'])==a['actions']*(a['actions']+1)//2
        fixed[game]=test
        interventions[game]=trials
        d=trials.get('deux',{})
        pilot.append(dict(jeu=game,lot=cohort,reference=a['actions'],premiere=a['effects'][0][7],
            apres_retrait=b['actions'],credit=b['levels'],meme_empreinte=int(a['trace']==b['trace']),
            relais=' > '.join(dict.fromkeys(e[7] for e in b['effects'])),motif=b.get('reason',''),
            double=d.get('actions',''),credit_double=d.get('levels',''),motif_double=d.get('reason',''),
            simples_conserves=sum(len(y['skip'])==1 and y['result']=='credit' for y in test['tests']),
            paires_conservees=sum(len(y['skip'])==2 and y['result']=='credit' for y in test['tests'])))
    assert len(levels)==720 and len(pilot)==21
    assert sum(x['gestes'] for x in levels)==19650
    for name,table in [('niveaux.csv',levels),('jeux.csv',summary),('pilote.csv',pilot)]:emit(name,table)
    historical={x['game']:x for x in map(json.loads,(lab/'entire.jsonl').read_text().splitlines())}
    changes=[]
    for game,x in sorted(historical.items()):
        y=report[game]
        if x['base']['digest']==y['base']['digest']:continue
        changes.append(dict(jeu=game,avant=x['n'],apres=y['n'],court_avant=x['n']-x[select(x)].get('saved',0),
            court_apres=y['n']-y[select(y)].get('saved',0),identique=int(x[select(x)]['digest']==y[select(y)]['digest'])))
    assert len(changes)==6
    emit('evolution.csv',changes)
    compress('preuves.json.gz',dict(replay=report,interventions=interventions,physical=fixed,history=historical,
             contrast=load(lab/'sign.json'),transfer=load(lab/'transfer.json')))
    print('Plusieurs familles',sum(x['changements_famille']>0 for x in levels))
    for k in ['tous','pilote','reserve','externe']:
        t=[x for x in summary if k=='tous' or x['lot']==k]
        print(k,len(t),Counter(x['boucles'] for x in t),Counter(x['immobiles'] for x in t),sum(x['retires'] for x in t),sum(x['retires']>0 for x in t))
        p=[x for x in pilot if k=='tous' or x['lot']==k]
        print('L1',sum(x['meme_empreinte'] for x in p),sum(x['credit'] for x in p),sum(x['reference'] for x in p),sum(x['simples_conserves'] for x in p),sum(x['paires_conservees'] for x in p),sum(x['reference']*(x['reference']-1)//2 for x in p))
    for arm,t in interventions['ONDE'].items():print(arm,t['actions'],[l['actions'] for l in t['levelStats']])
if __name__=='__main__':summarize(Path(sys.argv[1]))
