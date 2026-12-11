"""Compare retained screen text with native evidence, then count gestures separately from fields."""
from collections import Counter
from hashlib import sha256
from pathlib import Path
import json,sys,zipfile

here=Path(__file__).resolve().parent
def load(name):
    return json.loads((here/name).read_text())

channels={'Why':'reason','Check':'expectation','Observed':'result'}
basis=load('series-25-baseline.json')
old={(g,n,k) for g,b in basis.items() for k,f in b['fields'].items() for n in f['white']}
added={(v['game'],i,v['channel']) for v in load('votes-25.json')['votes'] for i in v['actions']}
current=old|added
assert not old&added

def rendered(root,series,selected):
    m=load(f'series-{series}-manifest.json')
    seen={}
    for a in m['strict']['artifacts']:
        if not (a['group']=='ss' or a['group'].startswith('readings-')):continue
        path=root/(a['group']+'.zip')
        assert sha256(path.read_bytes()).hexdigest()==a['sha256']
        with zipfile.ZipFile(path) as z:
            viewer=json.loads(z.read('viewer/viewer.json'))
            if series==25 and a['group']=='ss' and 'chromiumContinuation' in m:
                assert sha256((root/'chromium.zip').read_bytes()).hexdigest()==m['chromiumContinuation']['artifact']['sha256']
                with zipfile.ZipFile(root/'chromium.zip') as extra:
                    assert z.read('viewer/viewer.json')==extra.read('prefix.json')
                    viewer=json.loads(extra.read('viewer.json'))
            assert viewer['verified'] and not viewer['errors'] and viewer['git']==m['strictSource']
            rows={}
            for case in viewer['cases']:
                g,n=case['game'],case['action']
                if g not in rows:
                    rows[g]=[json.loads(line) for line in z.read(g+'/chronological-reading.jsonl').splitlines()]
                r=rows[g][n-1]
                assert r['action']==n and r['level']==case['level']
                for k,field in channels.items():
                    key=g,n,k
                    assert key not in seen
                    f=case['fields'][field]
                    if key in selected:
                        status,color,text='composed_qualified','rgb(227, 225, 223)',r['candidate'][k]
                    else:
                        status,color,text='prewritten','rgb(232, 149, 56)','Prewritten explanation · '+r['legacy'][k]
                    assert (f['status'],f['color'])==(status,color),key
                    assert f['textSha256']==sha256(text.encode()).hexdigest(),key
                    seen[key]=f['textSha256']
    assert {key[0] for key in seen}==set(basis)
    return seen

def counts(g,selected):
    return {i:sum((g,i,k) in selected for k in channels) for i in range(1,basis[g]['actions']+1)}

def histogram(data):
    return [data.count(i) for i in range(4)]

def check(base,strict):
    previous=rendered(base,24,old)
    live=rendered(strict,25,current)
    common=previous.keys()&live.keys()
    edited={(x['game'],x['action'],x['channel']):x['decision'] for x in load('series-25-reading.json')['fields']}
    assert {k for k,v in edited.items() if v=='new'}==added
    changed={key for key in common if previous[key]!=live[key]}
    assert changed=={key for key in common if key in edited and key in current}
    byGame={}
    totals=[Counter(),Counter()]
    for g in basis:
        a,b=counts(g,old),counts(g,current)
        assert all(a[i]<=b[i] for i in a)
        for tally,data in zip(totals,[a,b]):tally.update(data.values())
        byGame[g]=dict(before=histogram(list(a.values())),after=histogram(list(b.values())),
            firstWhite=[i for i in a if not a[i] and b[i]],
            stillAllOrange=[i for i in a if b[i]==0],
            newlyAllWhite=[i for i in a if a[i]<3 and b[i]==3],
            checkedInBrowser=sum(k[0]==g for k in live))
    summary=[[c[i] for i in range(4)] for c in totals]
    for row,selected in zip(summary,[old,current]):
        assert sum(row)==3909 and sum(i*n for i,n in enumerate(row))==len(selected)
    result=dict(source=load('series-25-manifest.json')['strictSource'],
        whiteFieldsPerGesture=[0,1,2,3],before=summary[0],after=summary[1],
        browser=dict(previousFields=len(previous),currentFields=len(live),commonFields=len(common),
            changedInCommon=len(changed),addedInCommon=len(common&added),
            previouslyWhiteEditedInCommon=len(changed&old),
            sampledEdits=dict(Counter(edited[k] for k in live if k in edited)),
            textHashMismatches=0,colorMismatches=0),games=byGame)
    (here/'series-25-display.json').write_text(json.dumps(result,indent=2)+'\n')
    print('Gestures',summary,'Browser',result['browser'])

if __name__=='__main__':check(*map(Path,sys.argv[1:]))
