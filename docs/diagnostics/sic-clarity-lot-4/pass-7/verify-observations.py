"""Check 29 additions and 11 previously selected decisions on their public receipts.

Run with a directory of extracted GAME-review.json.gz packets or their
original GitHub Actions *.zip archives. No dependency outside Python.
"""
import json,sys,gzip
from pathlib import Path
from collections import Counter
from zipfile import ZipFile

extra={
    "HANO":[10], "CRAF":[82], "MIND":[72], "HPDL":[11],
    "S5I5":[195], "SKBN":[24,25,26,27], "GRIL":[51,55],
}

def check_existing(g,n,r):
    facts=r['choice']['facts']
    observed=r['receipt']['nativeCheck']['observationFacts']
    why=r['composed']['reason']
    result=r['composed']['result']
    if g=='HANO':
        assert not facts['selection'] and observed['kind']=='placed'
        assert facts['extent']==11 and facts['nextExposed']==15
        assert facts['target']==3 and facts['destination']==2
        assert len(facts['route'])==4 and '4 remaining transfers' in why
        assert 'exposes the 15-pixel-wide piece' in why
    elif g=='CRAF':
        used=facts['consumer']
        symbol=facts['outputRequest']['value']
        assert symbol==used['value'] and facts['recipe']['right_values']==[symbol,symbol]
        assert used['recipe']['left_values'].count(symbol)==used['required']==1
        assert not used['alternativeCopies']
        assert 'can supply the open request and a later recipe' in why
    elif g=='MIND':
        assert facts['prefix']==facts['trial'][:2] and observed['values']==facts['trial'][:3]
        assert facts['candidates']==7776 and facts['worstResidual']==155
        assert 'at most 155 remaining answers if' in why and 'after the submission' in why
    elif g=='HPDL':
        edit=facts['edit']
        assert edit['field']==observed['field']=='capacity'
        assert observed['current']==edit['expected']==2 and edit['desired']==4
        assert observed['sequenceAndOtherSettingsUnchanged']
        assert '2 additional changes to reach 4 slots' in result
    elif g=='S5I5':
        dep=facts['markerDependency']
        assert facts['move']['quarterTurns']==2 and facts['remaining']==22
        assert dep['omission']=='obstacle' and dep['blockedAfter']==1
        assert 'half turn' in why and 'would block' in why and '22 presses remain' in why
    elif g=='SKBN':
        assert [3,1] in observed['marks'] and [3,1] in observed['before'][1] and [3,1] in observed['after'][1]
        assert 'The mark at row 2, column 4 remained occupied.' in result
    elif g=='GRIL':
        retained,=[x for x in observed['afterCandidates'] if x['palette']==observed['palette']]
        assert len(retained['options'])==3
        assert ('3 yellow cards fit the new view.' if n==51 else '3 blue cards fit the new view.') in result


def check(g,n,r):
    f=r['choice']['facts']
    x=r['receipt']
    a,b=r['publicBefore']['frame'],r['publicAfter']['frame']
    o=x['nativeCheck'].get('observationFacts')
    c,t=r['composed']['expectation'],r['composed']['result']
    if g=='FOGW':
        assert o['stage']=='hold'
        p=f['pendingRequests']
        assert len(p)==(1 if n in [109,172] else 2)
        assert all(a[y][k]==b[y][k] for x1,y1,x2,y2 in p for y in range(y1,y2+1) for k in range(x1,x2+1))
        assert f"{len(p)} pending badge" in t and 'remained unchanged' in t and 'additional turn' in t
        assert all(f"({x1+1}, {y1+1})" in c for x1,y1,*_ in p)
    if g=='PORT':
        assert a==b and o['from']==o['actual']!=o['indicated'] and o['status']=='contradicted'
        ch=x['publicResponse']['transient']
        assert ch['frame']==2 and 'Frame 2 showed a temporary change.' in t
        d=ch['changes']
        q=d['samples'][0]
        assert q['pixels']=={61:1149,62:1149,80:1228,81:1228,99:1286,100:1286}[n]
        assert q['box']==[6,2,57,53] and f"{q['pixels']} connected pixels changed between pixel (7, 3) and pixel (58, 54)" in t
        assert f"{d['regionCount']-1} other region" in t
    if g in ('ZIPP','TICT'):
        p=f['preview']
        assert p['peers']==[] and o['peers']==0 and p['from']==o['from'] and p['indicated']==o['indicated']
        assert o['status']==('contradicted' if g=='TICT' else 'realized')
        assert 'count of the matching pieces stays unchanged' in c and 'stay in place' not in c
    if g=='GARE':
        assert o['confirmed'] and len(f['transferTrace'])==2 and '2 transfers' in c and 'leftward shift of 2 rail cells' in c
        assert [([a['source']['col'],a['source']['row']],[a['destination']['col'],a['destination']['row']]) for a in f['transferTrace']]==[([3,4],[3,6]),([6,8],[6,6])]
        for start,end in [((20,24),(20,34)),((35,44),(35,34))]:
            assert f'from pixel {start} to the receiver at pixel {end}' in c
            assert f'from pixel {start} into the receiving position at pixel {end}' in t
    if g=='CN04':
        pair,=o['pairs']
        assert pair['start']==[11,23,19,40] and pair['end']==[11,20,19,37]
        assert '(16, 32)' in t and '(16, 29)' in t and '3 pixels above' in t and 'direct effect of Up remains unconfirmed' in t
    if g in ('PIPE','SERI'):
        d=x['changes']
        pixels,box,regions=(152,[11,16,31,28],1) if g=='PIPE' else (52,[2,50,10,58],47)
        assert d['regionCount']==regions and d['samples'][0]['box']==box and d['samples'][0]['pixels']==pixels
        assert f'{pixels} connected pixels changed between pixel ({box[0]+1}, {box[1]+1}) and pixel ({box[2]+1}, {box[3]+1})' in t
        if g=='SERI':
            assert '46 other regions changed' in t and 'Direct control remains unconfirmed' in t
        if g=='PIPE':
            assert x['frameCount']==1


def main():
    root=Path(sys.argv[1])
    here=Path(__file__).resolve().parent
    decisions=json.loads((here/'decisions.json').read_bytes())
    wanted=('GARE','TICT','ZIPP','CN04','PIPE','SERI','FOGW','PORT',*extra)
    expected=json.loads((here/'source.json').read_bytes())['sha']
    data={}
    for archive in sorted(root.glob('*.zip')):
        with ZipFile(archive) as z:
            for g in wanted:
                name=g+'-review.json.gz'
                if name in z.namelist():
                    assert g not in data,('duplicate',g)
                    data[g]=z.read(name)
    counts=Counter()
    for g in wanted:
        path=root/(g+'-review.json.gz')
        raw=path.read_bytes() if path.exists() else data[g]
        packet=json.loads(gzip.decompress(raw))
        assert packet['game']==g and packet['sourceSha']==expected and not packet['sourceDirty']
        for n in extra.get(g,[]):
            check_existing(g,n,packet['rows'][n-1])
            counts['prior']+=1
        for i,ns in enumerate(decisions[g]['add']):
            for n in ns:
                r=packet['rows'][n-1]
                assert r['sequence']==n and r['game']==g and r['sourceSha']==expected
                field=['reason','expectation','result'][i]
                assert r['composed'][field] and r['legacy'][field]!=r['composed'][field]
                check(g,n,r)
                counts[field]+=1
    assert counts=={'expectation':6,'result':23,'prior':11}
    print(expected,dict(counts))
if __name__=='__main__': main()
