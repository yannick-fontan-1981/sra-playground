"""Check the new positions on the raw P11 receipts, after P10 selection.

Arguments are the uncompressed directories containing *-review.json.gz, P11
then the directories of the original P10 and P11 ZIPs. No replays.
"""
from matrices import read, old, here, previous, keys
import json, gzip, sys, zipfile
from pathlib import Path

folder, zip10, zip11 = map(Path,sys.argv[1:])
source=read(here/'source.json')['sha']
decisions=read(here/'decisions.json')
report={'source':source}
def rows(g):
    data=json.load(gzip.open(folder/(g+'-review.json.gz')))
    assert data['sourceSha']==source and not data['sourceDirty']
    index={}
    for n,row in enumerate(data['rows'],1):
        assert row['sequence']==n and row['choice']['capturedAt']['sequence']==n-1
        index[row['decisionRef']]=n-1
        row['prior']=[index[r] for r in row['choice']['evidence']]
        assert max(row['prior'])<n
    return {r['sequence']:r for r in data['rows']}

def patch(board,where):
    x,y=map(int,where.split(','))
    return [value for row in board['frame'][y:y+3] for value in row[x:x+3]]
def coord(p):return [int(x)+1 for x in p.split(',')]

def supports(r):
    evidence=[]
    for n in (84,130,491):
        a,b,c=r[n-1],r[n],r[n+1]
        u=a['choice']['facts']['newSupport']
        v=c['choice']['facts']['newSupport']
        assert u!=v and a['level']==b['level']==c['level']
        assert a['afterSha256']==b['beforeSha256'] and b['afterSha256']==c['beforeSha256']
        # These post-decision images verify the outcome. They cannot enter Why.
        f=b['choice']['facts']
        assert f['step']['pushed'] and u in f['before']['supports'] and u in f['step']['after']['bodies']
        assert u not in f['before']['bodies'] and u==c['choice']['facts']['step']['after']['actor']
        assert {11,13}<=set(a['prior']) and {11,13}<=set(c['prior'])
        water=patch(a['publicBefore'],u)
        support=patch(a['publicAfter'],u)
        block=patch(b['publicAfter'],u)
        actor=patch(c['publicAfter'],u)
        assert len(set(water))==1 and len(set(support))==2
        assert support==patch(b['publicBefore'],u)==patch(c['publicAfter'],v)
        assert block==patch(c['publicBefore'],u) and water==patch(c['publicBefore'],v)
        assert len(set(block[:4]+block[5:]))==1 and block[4]!=block[0]
        assert [k for k in range(9) if actor[k]==support[k]]==[0,2,6,8]
        assert all(x['receipt']['nativeCheck']['matched'] for x in (a,b,c))
        evidence.append(dict(n=n,first=coord(u),next=coord(v),prior=b['prior'],block=block,actor=actor))
    return dict(verified=[x['n'] for x in evidence],witnesses=evidence)

def forecasts(r):
    indices=[*range(123,127),*range(221,225),*range(266,273)]
    assert len(indices)==15 and not previous('LS19')[0].intersection(indices)
    assert not set(decisions['LS19']['add'][0]).intersection(indices)
    counts=[len(r[n]['choice']['facts']['budget']['refills']) for n in indices]
    assert counts==[1]*8+[0]*7
    assert all(len(r[n]['composed']['reason'])>len(r[n]['legacy']['reason']) for n in indices)
    forecast={}
    for n in range(190,195):
        f=r[n]['choice']['facts']
        stops=f['budget']['refills']
        assert [t['steps']-f['index'] for t in stops]==[204-n,211-n]
        assert all(t['after']>t['before'] for t in stops)
        forecast[n]=[[t['steps']-f['index'],t['before'],t['after']] for t in stops]
    return dict(keptOrange=indices,refills=counts,forecast=forecast)

def timing(d,where):
    a,=[v for v in read(d/'artifacts.json')['replays'] if '-0-' in v['name']]
    with zipfile.ZipFile(where/(a['name']+'.zip')) as z:
        game=json.loads(z.read('candidate.jsonl'))
    assert game['sourceSha']==read(d/'source.json')['sha'] and game['code']=='WA30'
    l=game['levelStats'][-1]
    assert l['won'] and l['level']==9 and l['actions']==66 and l['budget']['activeTimeMs']==51000
    return dict(activeMs=l['activeMs'],marginMs=51000-l['activeMs'],costs=l['costs'],prefix=l['prefixHash'])

def tail(r):
    prior=timing(old,zip10)
    current=timing(here,zip11)
    assert prior['prefix']==current['prefix']
    last=[]
    for n in range(608,614):
        a=r[n]
        assert a['level']==9
        last.append([n,a['command'],a['criterion'],a['choice']['capturedAt']['stepIndex'],a['receipt']['nativeCheck']['matched']])
    return dict(P10=prior,P11=current,tail=last,individualTimingsAvailable=False)

report['SS02']=supports(rows('SS02'))
report['LS19']=forecasts(rows('LS19'))
report['WA30']=tail(rows('WA30'))
print(json.dumps(report,separators=(',',':')))
