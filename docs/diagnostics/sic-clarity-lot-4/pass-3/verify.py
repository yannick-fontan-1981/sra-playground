"""Run from the checkout. Uses the committed comparisons, no network or solver."""
from pathlib import Path
from hashlib import sha256
import json,gzip
here=Path(__file__).resolve().parent
index=json.loads((here/'index.json').read_text())
base=json.loads((here.parent/'pass-2-index.json').read_text())
assert set(index['games'])==set(base['games'])
totals=[0,0,0]
actions=levels=0
for game,info in index['games'].items():
    raw=gzip.decompress((here/(game+'.json.gz')).read_bytes())
    assert sha256(raw).hexdigest()==info['sha256']
    rows=json.loads(raw)
    old=base['games'][game]
    receipt=info['receipt']
    assert len(rows)==old['actions']==receipt['actions']
    assert receipt['startLevel']==receipt['workers']==1 and not receipt['sourceDirty']
    assert all(receipt[k] for k in ['sameTrace','samePhysicalEffects','sameLevelPrefixes','sameBudgets'])
    assert receipt['levels']==old['levels']==receipt['target']
    assert receipt['trace']==receipt['perLevel'][-1]['prefixHash']
    assert receipt['trace']==json.loads((here.parent.parent/'sic-choice-rationale-109'/'candidate-f-native-receipts'/(game+'.json')).read_text())['trace']
    assert info['prior']==old['proposed']
    perLevel=[0]*old['levels']
    fields=[set(s) for s in info['candidates']]
    assert len(fields)==3 and [len(s) for s in fields]==info['proposed']
    assert all(len(s)==len(a) for s,a in zip(fields,info['candidates']))
    for n,(level,local,criterion,pairs,evidence,proof,matched) in enumerate(rows,1):
        perLevel[level-1]+=1
        assert local==perLevel[level-1] and n==sum(perLevel[:level])
        assert len(proof)==64 and all(0<=i<n for i in evidence)
        assert len(pairs)==3
        for k,(legacy,composed) in enumerate(pairs):
            if n in fields[k]:
                assert criterion and evidence and composed and composed!=legacy,(game,n,k)
                totals[k]+=1
    assert perLevel==[x['actions'] for x in receipt['perLevel']]
    for level,n,local in info['focus']:
        assert rows[n-1][:2]==[level,local]
    assert all(s<=set(range(1,len(rows)+1)) for s in fields)
    assert abs(sum(info['axes'])/5-info['score'])<.051
    actions+=len(rows)
    levels+=len(perLevel)
assert actions==3882 and levels==136 and totals==index['proposed']
print(len(index['games']),levels,actions,totals,sum(totals),3*actions-sum(totals))

import re
def matrix(game):
    return json.loads(gzip.decompress((here/(game+'.json.gz')).read_bytes()))
def coords(sentence):
    result=[]
    for axis,line,other,start,end in re.findall(r'(row|column) (\d+), (columns?|rows?) (\d+)(?:–(\d+))?',sentence):
        for v in range(int(start),int(end or start)+1):
            result.append((int(line),v) if axis=='row' else (v,int(line)))
    return sorted(result)
gaba=json.loads(gzip.decompress((here.parent/base['games']['GABA']['matrix']).read_bytes()))['rows']
checked=0
for a,b in zip(gaba,matrix('GABA')):
    if '–' not in b[3][2][1]: continue
    assert coords(a['fields']['result']['composed'])==coords(b[3][2][1])
    checked+=1
assert checked==150
p=matrix('PIPE')
uses=0
for n,(level,local,criterion,pairs,refs,*_) in enumerate(p,1):
    if criterion=='ports.measure_rotation': first=n
    if criterion=='ports.reuse_rotation':
        witness=p[first-1]
        assert first<n and first in refs and witness[0]==level
        click=re.search(r'Click at pixel (\(.*?\))',witness[3][0][1]).group(1)
        assert 'earlier click at pixel '+click in pairs[0][1]
        assert 'clockwise' in witness[3][2][1]
        uses+=1
assert uses==77
s=matrix('SS02')
assert [n for n,r in enumerate(s,1) if 'passage at pixel' in r[3][2][1] and 'opened.' in r[3][2][1]]==[93,179,295,401,454,525]
assert 'remained closed' in s[225][3][2][1] and 'remained occupied' in s[226][3][2][1]
for n,moves,commands in [(227,25,86),(243,9,70)]:
    why=s[n-1][3][0][1]
    assert str(moves)+' moves' in why and str(commands)+' commands' in why
    assert '(15, 39)' in why and '(15, 42)' in why and '(15, 45)' in why
assert 'from pixel (15, 39) to pixel (15, 42)' in s[251][3][2][1]
assert 'from pixel (15, 42) to pixel (15, 45)' in s[251][3][2][1]
assert 'remained unconfirmed' in matrix('AS66')[126][3][2][1]
assert 'different pattern moved' in matrix('LS19')[173][3][2][1]
print('150 cell groups, 77 rotation references and synchronous observations verified')

viewer=json.loads((here/'viewer.json').read_text())
seen={}
for game,info in index['games'].items():
    group=viewer['groups'][str(info['job'])]
    assert group['source']==group['viewer']==info['receipt']['sourceSha']
    assert group['errors']==[] and group['run']==info['run']
    for code,n,local,bits in group['visits']:
        if code!=game: continue
        assert len(bits)==3 and set(bits)<=set('01')
        assert seen.setdefault((code,n),(local,bits))==(local,bits)
    assert sorted((n,local) for (g,n),(local,_) in seen.items() if game==g)==sorted((n,k) for _,n,k in info['focus'])
assert len(seen)==303
assert [sum(bits[k]=='1' for _,bits in seen.values()) for k in range(3)]==[100,122,0]
assert [sum(n in index['games'][g]['candidates'][k] for g,n in seen) for k in range(3)]==[241,278,246]
print('303 distinct steps, 222 rendered white fields, 765 proposed')
