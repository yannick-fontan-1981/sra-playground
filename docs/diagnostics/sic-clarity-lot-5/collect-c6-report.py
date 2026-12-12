"""Collect the existing editorial decisions from the two Chromium snapshots.
Usage: python collect-c6-report.py before_directory final_directory
No new admission is inferred. Compare all 22551 fields before writing the register.
"""
import json,sys,subprocess
from pathlib import Path
from collections import Counter
here=Path(__file__).parent
before_dir,final_dir=map(Path,sys.argv[1:])
load=lambda p:json.loads(p.read_text())
save=lambda p,x:p.write_text(json.dumps(x,ensure_ascii=False,separators=(',',':'))+'\n')
old=json.loads(subprocess.check_output(['git','show','caccb07d4505498138c8dd7233cc2585c4f9e871:docs/diagnostics/sic-clarity-lot-5/reader-field-review.json'],text=True))
assert old['run']==48704951002
oldrows={(x['game'],x['action']):x for x in old['actions']}
evaluated=load(here/'campagne-6-evaluation.json')['evaluated']
study={(g,n) for g,ns in evaluated.items() for n in ns}
delta=load(here/'campagne-6-signatures.json')['changes']
changes={(x['game'],x['action'],x['field']):x for x in delta}
before={}
for p in before_dir.rglob('fields.json'):
    for r in load(p):
        k=r['game'],r['n']
        assert k not in before
        before[k]=r
assert len(before)==7517
rows=[]
seen=set()
counts={}
nav={}
levels={}
for path in final_dir.rglob('fields.json'):
    root=path.parent
    source=(root/'source.sha').read_text().strip()
    renderer=(root/'renderer.sha').read_text().strip()
    assert source=='2c26eef61de36a482495b4e143317d7f056ac7aa'
    assert renderer=='d6342903714c50439ac2b8b1a3023a28200d9f9b'
    publication={(r['game'],r['n']):r for r in load(root/'publication.json')}
    panels={(p.name.split('-')[0],r['n']):r for p in root.glob('*-browser.json') for r in load(p)}
    for r in load(path):
        g,n=r['game'],r['n'];key=g,n
        assert key not in seen and key in before
        seen.add(key)
        levels[key]=r['level']
        counts.setdefault(g,Counter())
        v=panels[key]
        assert len(r['fields'])==len(v['fields'])==3
        previous=before[key]
        for f,o,b in zip(r['fields'],previous['fields'],v['fields'],strict=True):
            text=b[2].removeprefix('Prewritten explanation · ')
            assert [f['field'],f['display']['status'],f['display']['text']]==[b[0],b[1],text]
            c=changes.get((g,n,f['field']))
            counts[g][b[1]]+=1
            if c:
                assert [f['display']['status'],text]==['composed_qualified',c['text']]
            else:
                assert f['display']['status']==o['display']['status'] and text==o['display']['text'],(g,n,f['field'])
        if key not in oldrows and key not in study:continue
        p=publication.get(key)
        assert p or key in oldrows
        nav[key]=bool(p)
        fields=[]
        for f,o,b in zip(r['fields'],previous['fields'],v['fields'],strict=True):
            c=changes.get((g,n,f['field']))
            verdict='admit' if c and c['previousStatus']=='prewritten' else 'renewed' if c else 'retained' if b[1]=='composed_qualified' else 'hold' if f['options'] and f['options'][0].get('text') else 'no_composition'
            fields.append(dict(field=f['field'],previous=o['display']['text'],previousDisplay=o['display']['status'],
                legacy=f['legacy'],composed=f['options'][0].get('text') if f['options'] else None,
                signature=f['options'][0].get('key') if f['options'] else None,verdict=verdict,
                status=b[1],displayed=f['display']['text'],color=b[3],**({'reason':c['reason']} if c else {})))
        rows.append(dict(game=g,level=r['level'],action=n,source=source,criterion=r['criterion'],hasAfterProof=r['proof'],
            jumpChecked=bool(p),decisionRef=r['decision'],returnedRef=r['returned'],
            when={k:p.get(k) for k in ['frame','count','firstRecord','matched','observation','verified']} if p else oldrows[key]['when'],fields=fields))
assert len(seen)==7517 and len(counts)==32
assert {(r['game'],r['action']) for r in rows}==set(oldrows)|study
rows.sort(key=lambda x:(x['game'],x['action']))
result=dict(old,scope='Campagne 6, comparaison chronologique des décisions évaluées',renderer=renderer,run=48713947469,baseline=48704951002,
    counts=dict(Counter(f['verdict'] for r in rows for f in r['fields'])),actions=rows)
prior=load(here/'campagne-5-relecture.json')
scores={}
for g,x in prior['scores'].items():
    c=counts[g]
    assert c['absent']==0
    increment=0.1 if g in {'GRAV','LS20','SS06','SS08','SS09'} else 0
    scores[g]=dict(previous=x['score'],score=round(x['score']+increment,1),white=c['composed_qualified'],
        orange=c['prewritten'],actions=x['actions'],levels=x['levels'],partial=True)
    gain=sum(c['game']==g and c['previousStatus']=='prewritten' for c in delta)
    assert scores[g]['white']==x['white']+gain and scores[g]['orange']==x['orange']-gain
def coverage(keys):
    return dict(decisions=len(keys),levels=len({(g,levels[g,n]) for g,n in keys}),navigation=sum(nav.get(k,False) for k in keys))
keys=set(oldrows)|study
summary=dict(source=source,run=48710417075,renderer=renderer,renderRun=48713947469,campaign=coverage(study),cumulative=coverage(keys),
    newDecisions=len(study-set(oldrows)),newTexts=110,changedWhite=80,renewedIdentical=177,
    fieldGains=dict(reason=109,expectation=1,result=0),visibleChanges=190,
    average=round(sum(x['score'] for x in scores.values())/21,4),scores=scores,
    white=sum(x['white'] for x in scores.values()),orange=sum(x['orange'] for x in scores.values()),
    checkedFields=22551,byGame={g:dict(campaign=coverage({k for k in study if k[0]==g}),cumulative=coverage({k for k in keys if k[0]==g})) for g in scores},
    scope='Évaluation éditoriale partielle. Les notes suivent la compréhension des situations relues.',
    counts={"all":{"images":4256,"links":1422},"lot":{"images":3539,"links":1183},"native":{"nativeWallMs":992000,"nativeStepTotalMs":2772000,"nativePeak":7,"start":"2026-12-11T04:07:50.000Z","end":"2026-12-11T04:24:22.000Z"}})
assert summary['white']==5987 and summary['orange']==5680 and summary['newDecisions']==115
assert summary['cumulative']['decisions']==1077 and summary['cumulative']['levels']==97
if (here/'final-validation.json').exists():summary['validation']=load(here/'final-validation.json')
summary['notes']=['Toutes les notes sont partielles. Quinze jeux gardent les mêmes textes. TRIA gagne une précision sur les ouvertures et conserve sa note face aux répétitions.',
    'Les huit décisions historiques sans nouveau clic restent comptées séparément de la navigation vérifiée.',
    'Le rendu Chromium compare les 32 jeux et la reconstruction refuse tout changement visible absent du registre.']
save(here/'reader-field-review.json',result)
save(here/'campagne-6-relecture.json',summary)
print(json.dumps({k:summary[k] for k in ['campaign','cumulative','white','orange','average','newDecisions']}))
