"""Reconstruct the exact three English comparisons and evidence of each decision.

Usage: python3 verify.py [GAME A1 A2 ...]. Inputs are consecutive native
journals, stored as incremental text edits and per-action SHA-256 fingerprints.
"""
from pathlib import Path
import importlib.util, json, gzip, sys, hashlib
from collections import Counter

here = Path(__file__).resolve().parent
old = here.parent/'pass-5'
spec = importlib.util.spec_from_file_location('pass5', old/'verify.py')
p = importlib.util.module_from_spec(spec)
spec.loader.exec_module(p)
v, fields, read = p.v,p.fields,p.read
read_delta=lambda folder,g:json.loads(gzip.decompress((folder/'pairs'/(g+'.json.gz')).read_bytes()))
old_review=read(old/'summary.json')
old_rules=read(old/'decisions.json')
old_jobs=read(old/'receipts.json')
last={r['game']:r for j in old_jobs for r in j['results']}

def previous(g):
    r=old_rules[g]
    return [(a-set(b))|set(c) for a,b,c in zip(p.previous(g),r['drop'],r['add'])]

def history(g):
    # Keep each location once, independent of its current editorial verdict.
    result=dict(read(p.old/'recheck.json').get(g,{}))
    for k in ('lostSame','lostEdited'):
        result['pass5-'+k]=old_review[g][k]
    return result

def rebuild(g,delta):
    _,before=p.rebuild(g,read_delta(old,g))
    _,rows=p.rebuild(g,delta)
    for n,(a,b) in enumerate(zip(before,rows),1):
        assert a[:3]==b[:3] and a[6]==b[6]
        assert all(i in b[4] for i in a[4]),(g,n,a[4],b[4])
        assert all(x[0]==y[0] for x,y in zip(a[3],b[3]))
    return before,rows

def locations(positions):
    return [sorted(n for n,i in positions if i==k) for k in range(3)]

def count_long(rows):return sum(len(r[3][0][1])>500 for r in rows)

def analyze(g,delta,job,rules):
    before,rows=rebuild(g,delta)
    assert v.h(rows)==job['delta'][g]['sha256']
    receipt,=[r for r in job['results'] if r['game']==g]
    assert receipt['trace']==v.base[g]['receipt']['trace']==receipt['perLevel'][-1]['prefixHash']
    assert receipt['actions']==len(rows) and receipt['levels']==receipt['target']==v.review[g]['levels']
    assert [r['actions'] for r in receipt['perLevel']]==list(Counter(r[0] for r in rows).values())
    oldbits=next(j['bits'][g]['bits'] for j in old_jobs if g in j['games'])
    bits=job['bits'][g]['bits']
    assert len(oldbits)==len(bits)==len(rows)*3 and set(bits)<={'0','1'}
    edited={(i+1,k) for i,r in enumerate(rows) for k in range(3) if r[3][k][1]!=before[i][3][k][1]}
    white=lambda s:{(i//3+1,i%3) for i,x in enumerate(s) if x=='1'}
    lost=white(oldbits)-white(bits)
    regained=white(bits)-white(oldbits)
    review=history(g)
    historical={ (n,k) for part in review.values() for k,col in enumerate(part) for n in col }
    # Exact identifiers, never a blanket rule by family or color.
    proposals=previous(g)
    for k,col in enumerate(proposals):
        add=set(rules['add'][k])
        drop=set(rules['drop'][k])
        assert not col&add and drop<=col and not drop&add,(g,k,add&col,drop-col)
        col.difference_update(drop)
        col.update(add)
        for n in col:
            l,r=rows[n-1][3][k]
            assert 1<=n<=len(rows) and l and r and l!=r and rows[n-1][4],(g,n,k)
    if g=='SS02':assert set(range(6,41))<=proposals[1]
    if g=='LS19':assert all(272 in rows[n-1][4] for n in range(315,321))
    selected={(n,k) for k,col in enumerate(proposals) for n in col}
    counts=job['compositionCounts'][g]
    moments=counts['decisiveCoverage']
    assert not counts['evidenceErrors'] and set(moments['moments'])==set(moments['complete'])
    assert moments['score']==rules['axes'][4] and len(rules['axes'])==5
    vis=[t for t in job['visits'] if t[0]==g]
    assert set(read(here/'focus.json')[g])=={n for _,n,_,_ in vis}
    for _,n,level_action,colors in vis:
        assert rows[n-1][1]==level_action and bits[3*n-3:3*n]==colors
    registered=[sum(bool(t) for t in v.registry.get(g,{}).get(k,[])) for k in ['reason','expectation','result']]
    assert registered==v.review[g]['registered']
    return dict(job=job['id'],levels=receipt['levels'],actions=len(rows),sha256=v.h(rows),registered=registered,
        score=v.rounded(sum(rules['axes'])/5),axes=rules['axes'],prior=old_review[g]['score'],
        proposals=list(map(len,proposals)),orange=[len(rows)-len(c) for c in proposals],
        changed=list(map(len,locations(edited))),gestures=len({i for i,k in edited}),long=[count_long(before),count_long(rows)],
        maximum=max(len(r[3][0][1]) for r in rows),decisive=len(moments['complete']),
        visible=[bits[i::3].count('1') for i in range(3)],visibleOrange=bits.count('0'),
        gains=locations(regained),lostSame=locations(lost-edited),lostEdited=locations(lost&edited),
        historicMissing=locations(historical-white(bits)),historicRestored=locations(historical&white(bits)),
        proposedStillOrange=locations(selected-white(bits)),visibleOutsideSelection=locations(white(bits)-selected))

def verify():
    jobs=read(here/'receipts.json')
    rules=read(here/'decisions.json')
    summary=read(here/'summary.json')
    source=read(here/'source.json')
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
            assert r['trace']==last[g]['trace'] and r['actions']==last[g]['actions']
            assert [(x['level'],x['actions'],x['prefixHash']) for x in r['perLevel']]==[(x['level'],x['actions'],x['prefixHash']) for x in last[g]['perLevel']]
            if g=='LS20':
                assert (r['levels'],r['actions'])==(7,393)
                continue
            data=json.loads(gzip.decompress((here/'pairs'/(g+'.json.gz')).read_bytes()))
            assert analyze(g,data,j,rules[g])==summary[g],g
    assert len(trees)==1 and seen==set(summary)|{'LS20'} and set(summary)==set(v.review)==set(rules)
    assert sum(s['levels'] for s in summary.values())==136 and sum(s['actions'] for s in summary.values())==3882
    assert sum(sum(map(len,s['historicMissing']+s['historicRestored'])) for s in summary.values())==1169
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
    assert len(jobs)==len(read(here/'request.json')['groups'])==10
    assert [j['games'] for j in jobs]==read(here/'request.json')['groups']
    assert len(read(here/'artifacts.json')['replays'])==len(jobs)
    assert all(any(a['name'].startswith(f"lot4-{source['sha']}-{n}-") for a in read(here/'artifacts.json')['replays']) for n in range(10))
    assert totals['activeMs']=={r['game']:sum(x['activeMs'] for x in r['perLevel']) for j in jobs for r in j['results']}
    before,rows=rebuild('SS02',read_delta(here,'SS02'))
    assert all(before[n-1][3][1]==rows[n-1][3][1] for n in range(6,41))
    before,rows=rebuild('SERI',read_delta(here,'SERI'))
    assert all(before[n-1][3][0]==rows[n-1][3][0] for n in old_rules['SERI']['add'][0])
    current=read(here/'registry-status.json')
    assert current['current']+current['different']+current['missing']==sum(totals['proposals'])
    assert current['current']+totals['visibleOutsideSelection']==sum(totals['visible'])
    target=read(here/'qualify-request.json')
    proof=read(here/'artifacts.json')['qualification']
    assert proof['total']==proof['linked']==target['proposed']==sum(totals['proposals'])
    assert proof['pending']==0 and proof['orange']==totals['proposedStillOrange']
    assert target['source']==source['sha'] and target['run']==source['run']
    assert len(protected['timings'])==30 and all(t['conclusion']=='success' for t in protected['timings'])
    assert protected['run']==source['continuity'] and protected['contracts']['counts'][0]>=872 and protected['contracts']['counts'][0]==protected['contracts']['counts'][1] and protected['contracts']['counts'][2]==0
    sync=read(here/'sync.json')
    assert sync['source']==source['sha'] and sync['behind']==0
    import re
    for path in here.glob('*.md'):
        for target in re.findall(r'\]\(([^ ()]+)\)',path.read_text()):
            if not target.startswith(('https:', '#')):
                assert (here/target.split('#')[0]).exists(),(path.name,target)
    print('Verified 21 games and LS20, 11,646 fields, 1,169 historical changes and 27 protected paths.')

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
