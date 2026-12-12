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
assert len(seen)==310
assert [sum(bits[k]=='1' for _,bits in seen.values()) for k in range(3)]==[100,122,0]
assert [sum(n in index['games'][g]['candidates'][k] for g,n in seen) for k in range(3)]==[248,285,251]
print('310 distinct steps, 222 rendered white fields, 784 proposed')

# Compare every legacy field and count changed candidates independently.
changed=0
prior=[0,0,0]
for game,info in index['games'].items():
    old=base['games'][game].get('matrix') or ('series-13/'+game+'-full-4f9d2632.json.gz')
    before=json.loads(gzip.decompress((here.parent/old).read_bytes()))['rows']
    now=matrix(game)
    assert len(before)==len(now)
    assert info['missing']==[sum(not row[3][k][1] for row in now) for k in range(3)]
    assert info['decisive']['score']==info['axes'][4]
    prior=[a+b for a,b in zip(prior,info['prior'])]
    delta=0
    for n,(a,b) in enumerate(zip(before,now),1):
        assert a['sequence']==n and a['level']==b[0]
        for k,key in enumerate(['reason','expectation','result']):
            oldpair=[a['fields'][key].get(c) if 'fields' in a else a[c].get(key) for c in ['legacy','composed']]
            legacy,composed=b[3][k]
            assert legacy==oldpair[0],(game,n,key,'legacy')
            if oldpair[1]==composed: continue
            delta+=1
            if game=='S5I5':
                assert key=='reason'
                fixed=re.sub(r'leave the (.+? mark) at pixel \(\d+, \d+\) at pixel',r'leave this \1 at pixel',oldpair[1])
                assert fixed==composed
    assert delta==info['changed'],(game,delta,info['changed'])
    changed+=delta
assert prior==index['prior'] and changed==3571
print(changed,'changed candidates. All legacy fields preserved.')

changes=json.loads((here/'delta.json').read_text())
assert changes['added']==[500,890,845] and changes['withdrawn']==[0,0,0]
for code,review in changes['games'].items():
    info=index['games'][code]
    assert review['v382']==base['games'][code]['published']
    assert review['before']==info['prior'] and review['proposed']==info['proposed']
    for k in range(3):
        assert len(review['added'][k])==info['proposed'][k]-info['prior'][k]
        assert set(review['added'][k])<=set(info['candidates'][k])
        assert review['orange'][k]==info['receipt']['actions']-info['proposed'][k]
        assert not review['withdrawn'][k]
assert [sum(x['v382'][k] for x in changes['games'].values()) for k in range(3)]==[2126,2578,23]
protected=json.loads((here/'continuity.json').read_text())
previous=json.loads((here.parent/'continuity-pass-2.json').read_text())
assert protected['byGame']==previous['byGame']
assert protected['success']==protected['checks']==30
assert len(protected['byGame'])==27
protectedRows=[r for rows in protected['byGame'].values() for r in rows]
assert [len(protectedRows),sum(r[1] for r in protectedRows),sum(r[2] for r in protectedRows)]==[175,8551,4945]
source=json.loads((here/'sync.json').read_text())['ref']
previous=json.loads((here/'sync-before-320.json').read_text())['ref']
assert previous['behind']==0 and previous['main']==changes['publishedRef']
assert source['behind']==0
merged=json.loads((here/'merged/replays.json').read_text())
assert merged['main']==source['main'] and merged['source']==source['head']
assert set(merged['games'])==set(index['games'])
refs={}
for file in sorted((here/'merged').glob('refs-*.json')):
    data=json.loads(file.read_text())
    assert not set(refs).intersection(data)
    refs.update(data)
assert set(refs)==set(merged['games'])
channels=json.loads((here/'merged/registry.json').read_text())
assert channels['sameLot4'] and set(channels['changedGames'])=={'SS01','SS05'}
assert channels['totals']==[2126,2578,23]
regfile=here.parents[3]/'src/sic/exact-field-reviews.json'
if regfile.is_file():
    registry=json.loads(regfile.read_text())
    for game,v in changes['games'].items():
        assert [sum(bool(item) for item in registry.get(game,{}).get(name,[])) for name in ['reason','expectation','result']]==v['v382']
mergedChanges=[]
for game,result in merged['games'].items():
    info=index['games'][game]
    old=info['receipt']
    received=result['receipt']
    assert received['sourceSha']==merged['source']
    assert not received['sourceDirty'] and received['workers']==received['startLevel']==1
    assert all(received[k] for k in ['sameTrace','samePhysicalEffects','sameLevelPrefixes','sameBudgets'])
    assert all(received[k]==old[k] for k in ['game','actions','levels','trace','target','proofCountsChanged'])
    assert [(x['level'],x['actions'],x['prefixHash']) for x in received['perLevel']]==[(x['level'],x['actions'],x['prefixHash']) for x in old['perLevel']]
    assert not any(received['nativeCounts'][key] for key in ['missingChoice','foreignEvidence','untraceableEvidence','futureEvidence'])
    job=merged['jobs'][str(result['job'])]
    assert all(check['exitCode']==0 for check in job['checks'])
    assert job['viewer']['source']==job['viewer']['viewer']==merged['source'] and not job['viewer']['errors']
    assert [r for r in job['visits'] if r[0]==game]==[r for r in viewer['groups'][str(info['job'])]['visits'] if r[0]==game]
    rows=matrix(game)
    assert len(refs[game])==64*len(rows)
    for i,row in enumerate(rows):
        row[5]=refs[game][64*i:64*i+64]
        assert re.fullmatch('[0-9a-f]{64}',row[5])
    for n,part,k,wording in result['changes']:
        assert part==3 and n not in info['candidates'][k]
        assert wording!=rows[n-1][part][k][1]
        rows[n-1][part][k][1]=wording
        mergedChanges.append((game,n,k))
    rebuilt=json.dumps(rows,ensure_ascii=False,separators=(',',':')).encode()
    assert sha256(rebuilt).hexdigest()==result['hash'],game
assert sorted(mergedChanges)==[('GABA',346,0),('GABA',347,0)]
print('21 merged matrices reconstructed from 3882 new audit hashes. Two orange texts changed, no changed admission.')

syncCont=json.loads((here/'merged/continuity.json').read_text())
assert syncCont['source']==merged['source']
assert syncCont['checks']==syncCont['success']==30
assert syncCont['byGame']==protected['byGame']
assert all(t['conclusion']=='success' for t in syncCont['timings'])
assert source['main']==merged['main']
print('Post-merge continuity agrees on all 175 protected levels.')
import os
if os.environ.get('GITHUB_STEP_SUMMARY'):
    import subprocess
    def git(*args):
        return subprocess.check_output(['git',*args],text=True).strip()
    head=git('rev-parse','HEAD')
    assert head==os.environ['GITHUB_SHA']
    with open(os.environ['GITHUB_STEP_SUMMARY'],'a') as report:
        report.write('## Remise du lot 4\n\nCommit vérifié `'+head+'`\n\nMain inclus lors de la remise `'+source['main']+'`\n\n21 jeux, 136 niveaux, 3 882 commandes. 9 267 propositions et 2 379 champs orange.\n')
