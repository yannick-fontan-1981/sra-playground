"""Collect the existing editorial decisions from the two Chromium snapshots.
Usage: python collect-c7-report.py before_directory final_directory
No new admission is inferred. Compare all 22551 fields before writing the register.
"""
import json,sys,subprocess
from pathlib import Path
from collections import Counter
here=Path(__file__).parent
before_dir,final_dir=map(Path,sys.argv[1:])
load=lambda p:json.loads(p.read_text())
save=lambda p,x:p.write_text(json.dumps(x,ensure_ascii=False,separators=(',',':'))+'\n')
old=json.loads(subprocess.check_output(['git','show','fe48882abacf72fed9b34939049522afc14bfc0b:docs/diagnostics/sic-clarity-lot-5/reader-field-review.json'],text=True))
assert old['run']==48713947469
oldrows={(x['game'],x['action']):x for x in old['actions']}
editorial=load(here/'campagne-7-evaluation.json')
evaluated=editorial['evaluated']
validation=load(here/'final-validation.json')
assert validation['source']=='c62cab237ad78fff8038e897246c32470c734dab'
assert validation['runs']['native']==48787411327
proofs={}
for p in final_dir.rglob('review.log'):
    for line in p.read_text().splitlines():
        if line.startswith('PROOFS '):
            g,images,links=json.loads(line[7:])
            assert g not in proofs
            proofs[g]=dict(images=images,links=links)
assert len(proofs)==32
def totals(games):
    return {f:sum(proofs[g][f] for g in games) for f in ('images','links')}
study={(g,n) for g,ns in evaluated.items() for n in ns}
delta=load(here/'campagne-7-signatures.json')['changes']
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
    assert source==validation['source']
    assert renderer==validation['renderer']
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
                assert c['previousStatus']==o['display']['status'] and c['previousText'].removeprefix('Prewritten explanation · ')==o['display']['text']
                assert f['options'][0]['key']==c['signature']
                assert [f['display']['status'],text]==['composed_qualified',c['text']]
            else:
                assert f['display']['status']==o['display']['status'] and text==o['display']['text'],(g,n,f['field'])
        if key not in oldrows and key not in study:continue
        p=publication.get(key)
        assert p and r['target'],key
        nav[key]=bool(p)
        fields=[]
        for f,o,b in zip(r['fields'],previous['fields'],v['fields'],strict=True):
            c=changes.get((g,n,f['field']))
            verdict='admit' if c and c['previousStatus']=='prewritten' else 'improved' if c and c['previousText']!=f['display']['text'] else 'renewed' if c else 'retained' if b[1]=='composed_qualified' else 'hold' if f['options'] and f['options'][0].get('text') else 'no_composition'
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
result=dict(old,scope='Campagne 7, comparaison chronologique des décisions évaluées',renderer=renderer,run=validation['runs']['render'],baseline=48713947469,
    counts=dict(Counter(f['verdict'] for r in rows for f in r['fields'])),actions=rows)
prior=load(here/'campagne-6-relecture.json')
scores={}
for g,x in prior['scores'].items():
    c=counts[g]
    assert c['absent']==0
    increment=editorial['scores'][g]['score']-x['score']
    if increment:
        assert editorial['scores'][g]['justification']
        assert any(k[0]==g and k[:2] in study and v['previousText']!=v['text'] for k,v in changes.items())
    scores[g]=dict(previous=x['score'],score=round(x['score']+increment,1),white=c['composed_qualified'],
        orange=c['prewritten'],actions=x['actions'],levels=x['levels'],partial=True)
    gain=sum(c['game']==g and c['previousStatus']=='prewritten' for c in delta)
    assert scores[g]['white']==x['white']+gain and scores[g]['orange']==x['orange']-gain
def coverage(keys):
    return dict(decisions=len(keys),levels=len({(g,levels[g,n]) for g,n in keys}),navigation=sum(nav.get(k,False) for k in keys))
keys=set(oldrows)|study
gains=Counter(x['field'] for x in delta if x['previousStatus']=='prewritten')
improved=Counter(x['field'] for x in delta if x['previousStatus']=='composed_qualified' and x['previousText']!=x['text'])
renewed=Counter(x['field'] for x in delta if x['previousStatus']=='composed_qualified' and x['previousText']==x['text'])
assert set((g,n) for g,ns in editorial['new'].items() for n in ns)==study-set(oldrows)
assert set((g,n) for (g,n,f),v in changes.items() if v['previousText']!=v['text'])<=study
assert sum(gains.values())+sum(improved.values())+sum(renewed.values())==len(delta)
for verdict,tally in [('admit',gains),('renewed',renewed),('improved',improved)]:
    assert Counter(f['field'] for r in rows for f in r['fields'] if f['verdict']==verdict)==tally
for r in rows:
    for f in r['fields']:
        if f['verdict']=='admit':
            assert f['previousDisplay']=='prewritten' and f['status']=='composed_qualified'
        elif f['verdict'] in ('renewed','improved'):
            assert (f['previous']==f['displayed'])==(f['verdict']=='renewed')
summary=dict(source=source,run=48787411327,renderer=renderer,renderRun=validation['runs']['render'],campaign=coverage(study),cumulative=coverage(keys),
    newDecisions=len(study-set(oldrows)),newTexts=sum(gains.values()),changedWhite=sum(improved.values()),renewedIdentical=sum(renewed.values()),
    fieldGains=gains,fieldImprovements=improved,fieldRenewals=renewed,visibleChanges=sum(gains.values())+sum(improved.values()),
    average=round(sum(x['score'] for x in scores.values())/21,4),scores=scores,
    white=sum(x['white'] for x in scores.values()),orange=sum(x['orange'] for x in scores.values()),
    checkedFields=len(seen)*3,byGame={g:dict(campaign=coverage({k for k in study if k[0]==g}),cumulative=coverage({k for k in keys if k[0]==g})) for g in scores},
    scope='Évaluation éditoriale partielle. Les notes suivent la compréhension des situations relues.',
    counts={'all':totals(proofs),'lot':totals(scores),'native':validation['timing']},validation=validation)
assert summary['white']==5987+summary['newTexts'] and summary['orange']==5680-summary['newTexts']
assert validation['proofs']==dict(all=totals(proofs),lot=totals(scores))
assert summary['cumulative']['navigation']==summary['cumulative']['decisions']
summary['notes']=['Le saut vers chacune des huit décisions historiques a été contrôlé dans cette campagne.',
    'Le rendu Chromium compare les 32 jeux et la reconstruction refuse tout changement visible absent du registre.']
save(here/'reader-field-review.json',result)
save(here/'campagne-7-relecture.json',summary)
print(json.dumps({k:summary[k] for k in ['campaign','cumulative','white','orange','average','newDecisions','counts','fieldGains','fieldImprovements','fieldRenewals']}))
