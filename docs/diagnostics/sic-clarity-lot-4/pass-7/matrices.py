"""Reconstruct the exact three English comparisons and evidence of each decision.

Inputs are consecutive native
journals, stored as incremental text edits and per-action SHA-256 fingerprints.
"""
from pathlib import Path
import importlib.util, json, gzip, sys, hashlib
from collections import Counter

here = Path(__file__).resolve().parent
old = here.parent/'pass-6'
spec = importlib.util.spec_from_file_location('pass6', old/'verify.py')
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
    result=p.history(g)
    for k in ('lostSame','lostEdited'):
        result['pass6-'+k]=old_review[g][k]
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
    assert len(rules['add'])==len(rules['drop'])==3
    assert all(0<=x<=5 for x in rules['axes'])
    oldbits=next(j['bits'][g]['bits'] for j in old_jobs if g in j['games'])
    bits=job['bits'][g]['bits']
    assert len(oldbits)==len(bits)==len(rows)*3 and set(bits)<={'0','1'}
    # Reconstruct Chromium's complete output independently, including the
    # legacy marker. Colors alone cannot demonstrate which prose was shown.
    rendered=[[[bits[i*3+k],r[3][k][1] if bits[i*3+k]=='1'
                else 'Prewritten explanation · '+r[3][k][0]] for k in range(3)]
              for i,r in enumerate(rows)]
    assert v.h(rendered)==job['bits'][g]['textSha256'],(g,'Chromium text digest')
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
        assert not drop,(g,k,'Review any loss of protected pass 6 proposals',drop)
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
    assert all(counts[k]==len(rows) for k in ('actions','reason','expectation','result'))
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
