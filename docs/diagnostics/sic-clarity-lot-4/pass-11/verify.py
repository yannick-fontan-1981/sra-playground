"""Audit the review or inspect one game with its global action numbers."""
import sys, json, gzip
from matrices import (read, here, old, read_delta, old_review, last, analyze, v, fields, rebuild,
                      previous, history, old_rules, old_jobs)

def verify():
    jobs=read(here/'receipts.json')
    rules=read(here/'decisions.json')
    summary=read(here/'summary.json')
    source=read(here/'source.json')
    limits=read(here/'limits.json')
    assert set(limits)==set(summary)|{'LS20'} and sum(map(len,limits.values()))==143
    trees=set()
    seen=set()
    for j in jobs:
        assert j['validationPassed'] and j['sourceSha']==source['sha'] and int(j['runId'])==source['run']
        trees.add(j['source']['sourceTreeFingerprint'])
        assert {x['name'] for x in j['checks'] if x['exitCode']==0}=={'native-replay','typecheck','targeted-tests'}
        if j['games']!=['LS20']:
            assert j['links']['source']==j['links']['viewer']==source['sha'] and not j['links']['errors']
        for r in j['results']:
            assert r['game'] not in seen
            seen.add(r['game'])
            assert r['sourceSha']==source['sha'] and not r['sourceDirty']
            assert r['startLevel']==r['workers']==1 and r['levels']==r['target']
            assert all(r[t] for t in ['sameTrace','samePhysicalEffects','sameLevelPrefixes','sameBudgets'])
            assert all(t['won'] for t in r['perLevel'])
            g=r['game']
            for level,limit in zip(r['perLevel'],limits[g],strict=True):
                assert level['level']==limit['level']
                assert level['actions']<=limit['maxActions'] and level['activeMs']<=limit['maxActiveMs']
            assert r['trace']==last[g]['trace'] and r['actions']==last[g]['actions']
            assert [(x['level'],x['actions'],x['prefixHash']) for x in r['perLevel']]==[(x['level'],x['actions'],x['prefixHash']) for x in last[g]['perLevel']]
            if g=='LS20':
                assert (r['levels'],r['actions'])==(7,393)
                continue
            data=json.loads(gzip.decompress((here/'pairs'/(g+'.json.gz')).read_bytes()))
            assert analyze(g,data,j,rules[g])==summary[g],g
    assert len(trees)==1 and seen==set(summary)|{'LS20'} and set(summary)==set(v.review)==set(rules)
    assert sum(s['levels'] for s in summary.values())==136 and sum(s['actions'] for s in summary.values())==3882
    assert sum(sum(map(len,s['historicMissing']+s['historicRestored'])) for s in summary.values())==1935
    protected=read(here/'continuity.json')
    assert protected['source']==source['sha'] and protected['checks']==protected['success']==30
    assert protected['byGame']==read(old/'continuity.json')['byGame']
    totals=read(here/'totals.json')
    for key in ['proposals','orange','changed','visible','registered']:
        assert totals[key]==[sum(t[key][i] for t in summary.values()) for i in range(3)]
    for key in ['lostSame','lostEdited','gains','proposedStillOrange','visibleOutsideSelection','historicMissing','historicRestored']:
        assert totals[key]==sum(sum(map(len,t[key])) for t in summary.values())
    assert totals['gestures']==sum(t['gestures'] for t in summary.values())
    assert totals['long']==[sum(t['long'][i] for t in summary.values()) for i in range(2)]
    assert totals['decisive']==sum(t['decisive'] for t in summary.values())
    assert totals['views']==sum(len(j['visits']) for j in jobs)
    for key in ('fields','links','images'):
        assert totals[key]==sum(j['links'][key] for j in jobs if j['links'])
    assert totals['examples']==sum(line.startswith('### ') for g in summary for line in (here/'examples'/(g+'.md')).read_text().splitlines())
    baseline=read(here/'budgets.json')
    assert {r['game'] for r in baseline}==seen and len(baseline)==len(seen)
    for record in baseline:
        assert record['sourceSha']=='4f9d2632957dfafcb9752a870435ca91d6ac4bc4'
        game=record['game']
        assert record['trace']==last[game]['trace']
        for r,t in zip(record['perLevel'],limits[game],strict=True):
            assert r['level']==t['level'] and v.h(r['budget'])==t['budgetSha256']
            assert r['budget']['actions']==t['maxActions']
            assert r['budget']['activeTimeMs']==t['maxActiveMs']
    assert len({a['digest'] for a in read(here/'artifacts.json')['replays']})==10
    assert all(j['tests']==[519,519,0] for j in jobs)
    assert len(jobs)==len(read(here/'request.json')['groups'])==10
    assert [j['games'] for j in jobs]==read(here/'request.json')['groups']
    assert len(read(here/'artifacts.json')['replays'])==len(jobs)
    assert all(any(a['name'].startswith(f"lot4-{source['sha']}-{n}-") for a in read(here/'artifacts.json')['replays']) for n in range(10))
    assert totals['activeMs']=={r['game']:sum(x['activeMs'] for x in r['perLevel']) for j in jobs for r in j['results']}
    focus=read(here/'focus.json')
    assert set(focus)==set(summary) and sum(len(set(v)) for v in focus.values())==643
    assert totals['fields']==3*totals['views'] and totals['views']==643+totals['links']
    assert sum(sum(g['proposals']) for g in old_review.values())==10065
    current=read(here/'registry-status.json')
    assert current['current']+current['different']+current['missing']==sum(totals['proposals'])
    assert current['current']+totals['visibleOutsideSelection']==sum(totals['visible'])
    target=read(here/'qualify-request.json')
    proof=read(here/'artifacts.json')['qualification']
    assert proof['total']==proof['linked']==target['proposed']==sum(totals['proposals'])
    assert proof['historical']==target['historic']==current['historical']==1935
    assert proof['byField']==totals['proposals']
    assert proof['pending']==0 and proof['orange']==totals['proposedStillOrange']
    assert target['source']==source['sha'] and target['run']==source['run']
    assert len(protected['timings'])==30 and all(t['conclusion']=='success' for t in protected['timings'])
    assert protected['run']==source['continuity'] and protected['contracts']['counts'][0]>=872 and protected['contracts']['counts'][0]==protected['contracts']['counts'][1] and protected['contracts']['counts'][2]==0
    sync=read(here/'sync.json')
    assert sync['source']==source['sha'] and sync['behind']==0
    assert not sync['runtimeChangesAfterFreeze']
    assert all(p in {'.github/workflows/sic-lot4-qualify-pass11.yml',
                     '.github/workflows/sic-lot4-verify-pass11.yml'}
               for p in sync['changesAfterFreezeOutsideDiagnostics'])
    assert all(r['main']==r['lot'] for r in sync['registries'].values())
    assert sum(sum(map(bool,items)) for g,group in v.registry.items() if g not in summary
               for items in group.values())==sync['outsideLot']==12285
    assert totals['gains']==totals['lostSame']==totals['lostEdited']==totals['visibleOutsideSelection']==0
    assert totals['visible']==[754,982,3] and all(x>=y for x,y in zip(totals['proposals'],[3061,3780,3224]))
    # All visible texts and statuses, including the prewritten prefix.
    assert {g:b for j in jobs for g,b in j['bits'].items()}=={g:b for j in old_jobs for g,b in j['bits'].items()}
    assert len(read(here/'continuity-artifacts.json'))==28
    assert read(here/'preflight.json')['kept']==10026 and read(here/'preflight.json')['added']==39
    wa=next(r for j in jobs for r in j['results'] if r['game']=='WA30')
    assert wa['perLevel'][-1]['level']==9 and limits['WA30'][8]['maxActiveMs']==51000
    assert set(visit[0] for j in jobs for visit in j['visits'])==set(summary)
    assert read(here/'witness.json')['checked']==1179
    assert read(here/'witness.json')['sha']==[read(old/'source.json')['sha'],source['sha']]
    for filename in ['priority','comparisons','visual','transitions']:
        measurement=read(here/(filename+'.json'))
        assert measurement.get('source',measurement.get('sourceSha'))==source['sha']
    assert set(read(here/'priority.json')['SS02']['candidates'])<=previous('SS02')[0]
    assert rules['SS02']['add']==[[84,130,491],[],[84,130,491]]
    assert read(here/'evidence-checks.json')['SS02']['verified']==[84,130,491]
    assert set(map(int,read(here/'priority.json')['LS19']['witnesses']))<=previous('LS19')[0]
    assert len(read(here/'evidence-checks.json')['LS19']['keptOrange'])==15
    assert read(here/'preflight.json')['newLossesP9']==read(here/'preflight.json')['newLossesP10']==0
    assert sum(sum(len(col) for col in item['add']) for item in rules.values())==sum(totals['proposals'])-10065
    periods=read(old.parent/'pass-8'/'summary.json')
    for phase,slots in [('P1-P7',['historicMissing']),('P8',['lostEdited','lostSame'])]:
        expected={(g,k,n) for g,t in periods.items() for slot in slots
            for k,ns in zip(['reason','expectation','result'],t[slot]) for n in ns}
        actual={(parts[1],parts[2],n) for name,ns in read(here/'orange-audit.json').items()
            for parts in [name.split('/')] if parts[0]==phase for n in ns}
        assert expected==actual and len(actual)==(118 if phase=='P8' else 1817)
    assert sum(r['retained'] for r in read(here/'preservation.json').values())==10065
    for extra in read(here/'attempts.json'):
        assert extra['archive']['id'] not in {a['id'] for a in read(here/'artifacts.json')['replays']}
        assert extra['task']['conclusion']!='success'
    assert all(set(ns)<=set(focus[g]) for g,ns in read(here/'priorities.json').items())
    assert all(set(ns)<=set(focus[g]) for g,ns in read(old/'focus.json').items())
    assert limits==read(old/'limits.json')
    assert sum(totals['proposals'])>=10065 and sum(totals['orange'])+sum(totals['proposals'])==11646
    orange=read(here/'orange-audit.json')
    assert sum(map(len,orange.values()))==1935+totals['lostSame']+totals['lostEdited']
    assert len({(tuple(k.split('/')[1:3]),n) for k,ns in orange.items() for n in ns})==sum(map(len,orange.values()))
    assert sum(len(ns) for k,ns in orange.items() if k.startswith(('P1-P7/','P8/')))==1935
    assert sum(len(ns) for k,ns in orange.items() if k.startswith('P11/'))==totals['lostSame']+totals['lostEdited']
    import re
    for path in here.glob('*.md'):
        for target in re.findall(r'\]\(([^ ()]+)\)',path.read_text()):
            if not target.startswith(('https:', '#')):
                assert (here/target.split('#')[0]).exists(),(path.name,target)
    print('Verified 21 games and LS20, 11,646 fields, 1,935 historical changes and 27 protected paths.')

if __name__=='__main__':
    if len(sys.argv)==1:verify()
    else:
        g=sys.argv[1].upper()
        before,rows=rebuild(g,json.loads(gzip.decompress((here/'pairs'/(g+'.json.gz')).read_bytes())))
        for n in map(int,sys.argv[2:]):
            assert 1<=n<=len(rows)
            r=rows[n-1]
            print(g,'L',r[0],'A',n,'local',r[1],'evidence',r[4],'match',r[6])
            for k,(legacy,text) in enumerate(r[3]):
                print(fields[k],legacy,'→',before[n-1][3][k][1],'→',text)
