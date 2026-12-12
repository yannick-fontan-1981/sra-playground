"""Reconstruct the exact three English comparisons and evidence of each decision.

Usage: python3 verify.py [GAME A1 A2 ...]. Inputs are consecutive native
journals, stored as incremental text edits and per-action SHA-256 fingerprints.
"""
from pathlib import Path
import importlib.util, json, gzip, sys, hashlib
from collections import Counter

here = Path(__file__).resolve().parent
old = here.parent/'pass-4'
spec = importlib.util.spec_from_file_location('pass4', old/'verify.py')
v = importlib.util.module_from_spec(spec)
spec.loader.exec_module(v)
fields = ('Why', 'Check', 'Observed')
read = v.read

def previous(g):
    r = v.review[g]
    return [(set(a)-set(b))|set(c) for a,b,c in zip(v.base[g]['candidates'],r['withdrawn'],r['added'])]

def rebuild(g,delta):
    # Pass 4 already contains the new evidence. The native patch is relative
    # to the post-merge third campaign. Never append evidence twice.
    before = v.rebuild(g)
    rows = json.loads(gzip.decompress((v.prior/(g+'.json.gz')).read_bytes()))
    for n,part,k,words in v.merged[g]['changes']:
        rows[n-1][part][k][1]=words
    for n,k,s in delta['edits']:
        rows[n-1][3][k][1]=s
    for n,extra in delta['addedEvidence']:
        rows[n-1][4]+=extra
    proof=delta['proofs']
    assert len(proof)==64*len(before)
    for i,r in enumerate(rows):
        r[5]=proof[64*i:64*(i+1)]
        assert r[:3]==before[i][:3] and r[6]==before[i][6]
        assert all(0<=e<=i for e in r[4]) and r[4][:len(before[i][4])]==before[i][4],(g,i+1)
        assert len(set(r[4]))==len(r[4])
        for k in range(3):
            assert before[i][3][k][0]==r[3][k][0] and r[3][k][1]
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
    oldbits=read(old/'viewer.json')['after'][g]['bits']
    bits=job['bits'][g]['bits']
    assert len(oldbits)==len(bits)==len(rows)*3 and set(bits)<={'0','1'}
    edited={(i+1,k) for i,r in enumerate(rows) for k in range(3) if r[3][k][1]!=before[i][3][k][1]}
    white=lambda s:{(i//3+1,i%3) for i,x in enumerate(s) if x=='1'}
    lost=white(oldbits)-white(bits)
    regained=white(bits)-white(oldbits)
    review=read(old/'recheck.json').get(g,{})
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
        score=v.rounded(sum(rules['axes'])/5),axes=rules['axes'],prior=v.review[g]['score'],
        proposals=list(map(len,proposals)),orange=[len(rows)-len(c) for c in proposals],
        changed=list(map(len,locations(edited))),long=[count_long(before),count_long(rows)],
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
            if g=='LS20':continue
            data=json.loads(gzip.decompress((here/'pairs'/(g+'.json.gz')).read_bytes()))
            assert analyze(g,data,j,rules[g])==summary[g],g
    assert len(trees)==1 and seen==set(summary)|{'LS20'} and set(summary)==set(v.review)==set(rules)
    assert sum(s['levels'] for s in summary.values())==136 and sum(s['actions'] for s in summary.values())==3882
    assert sum(sum(map(len,s['historicMissing']+s['historicRestored'])) for s in summary.values())==629
    protected=read(here/'continuity.json')
    assert protected['source']==source['sha'] and protected['checks']==protected['success']==30
    assert protected['byGame']==read(old/'continuity.json')['byGame']
    totals=read(here/'totals.json')
    for key in ['proposals','orange','changed','visible','registered']:
        assert totals[key]==[sum(t[key][i] for t in summary.values()) for i in range(3)]
    for key in ['lostSame','lostEdited','gains','proposedStillOrange','visibleOutsideSelection','historicMissing','historicRestored']:
        assert totals[key]==sum(sum(map(len,t[key])) for t in summary.values())
    assert totals['long']==[sum(t['long'][i] for t in summary.values()) for i in range(2)]
    assert totals['decisive']==sum(t['decisive'] for t in summary.values())
    assert totals['views']==sum(len(j['visits']) for j in jobs)
    for key in ('fields','links','images'):
        assert totals[key]==sum(j['links'][key] for j in jobs if j['links'])
    assert totals['examples']==sum(line.startswith('### ') for line in (here/'examples.md').read_text().splitlines())
    target=read(here/'qualify-request.json')
    proof=read(here/'artifacts.json')['qualification']
    assert proof['total']==proof['linked']==target['proposed']==sum(totals['proposals'])
    assert proof['pending']==0 and proof['orange']==totals['proposedStillOrange']
    assert target['source']==source['sha'] and target['run']==source['run']
    assert len(protected['timings'])==30 and all(t['conclusion']=='success' for t in protected['timings'])
    assert protected['run']==source['continuity'] and protected['contracts']['counts']==[872,872,0]
    sync=read(here/'sync.json')
    assert sync['source']==source['sha'] and sync['behind']==0
    import re
    for path in here.glob('*.md'):
        for target in re.findall(r'\]\(([^ ()]+)\)',path.read_text()):
            if not target.startswith(('https:', '#')):
                assert (here/target.split('#')[0]).exists(),(path.name,target)
    print('Verified 21 games and LS20, 11,646 fields, 629 historical changes and 27 protected paths.')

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
