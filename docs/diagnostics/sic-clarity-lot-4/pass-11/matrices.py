"""Reconstruct the exact three English comparisons and evidence of each decision.

Inputs are consecutive native
journals, stored as incremental text edits and per-action SHA-256 fingerprints.
"""
from pathlib import Path
import json, gzip, sys, hashlib
from collections import Counter

here = Path(__file__).resolve().parent
old = here.parent/'pass-10'
prior = here.parent/'pass-3'
from decimal import Decimal, ROUND_HALF_UP
from types import SimpleNamespace
read=lambda path:json.loads(path.read_bytes())
def h(data):
    return hashlib.sha256(json.dumps(data,ensure_ascii=False,separators=(',',':')).encode()).hexdigest()

fields=('Why','Check','Observed')
keys=('reason','expectation','result')
v=SimpleNamespace(h=h,rounded=lambda x:float(Decimal(str(x)).quantize(Decimal('0.1'),rounding=ROUND_HALF_UP)),
    base=read(prior/'index.json')['games'],review=read(old/'summary.json'),
    registry=read(here.parents[3]/'src/sic/exact-field-reviews.json'))
merged=read(prior/'merged/replays.json')['games']
packs=read(old/'artifacts.json')['qualification']['packSha256']
read_delta=lambda folder,g:json.loads(gzip.decompress((folder/'pairs'/(g+'.json.gz')).read_bytes()))
old_review=read(old/'summary.json')
old_rules=read(old/'decisions.json')
old_jobs=read(old/'receipts.json')
last={r['game']:r for j in old_jobs for r in j['results']}

def previous(g):
    packet=(old/'certificates'/(g+'.json.gz')).read_bytes()
    assert hashlib.sha256(packet).hexdigest()==packs[g]
    certs=json.loads(gzip.decompress(packet))
    result=[{c['sequence'] for c in certs if c['field']==k} for k in keys]
    assert list(map(len,result))==old_review[g]['proposals'] and sum(map(len,result))==len(certs)
    return result

def history(g):
    s=old_review[g]
    return {k:s[k] for k in ('historicMissing','historicRestored','lostSame','lostEdited')}

def decode(g,d):
    rows=json.loads(gzip.decompress((prior/(g+'.json.gz')).read_bytes()))
    assert h(rows)==v.base[g]['sha256']
    for n,part,k,words in merged[g]['changes']:
        rows[n-1][part][k][1]=words
    for n,k,s in d['edits']:
        rows[n-1][3][k][1]=s
    for n,extra in d['addedEvidence']:
        rows[n-1][4]+=extra
    assert len(d['proofs'])==64*len(rows)
    for i,r in enumerate(rows):
        r[5]=d['proofs'][64*i:64*(i+1)]
        assert len(set(r[4]))==len(r[4]) and all(0<=n<=i for n in r[4])
    return rows

def rebuild(g,delta):
    before=decode(g,read_delta(old,g))
    assert h(before)==old_review[g]['sha256'],g
    rows=decode(g,delta)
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
        assert not drop,(g,k,'Review any loss of protected pass 10 proposals',drop)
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
