"""Verify stored review decisions. Run next to pass-2-index.json with Python 3."""
from pathlib import Path
import gzip,json,hashlib
root=Path(__file__).resolve().parent
fields=['reason','expectation','result']
names=['Why','Check','Observed']

def verify(index):
    first={v['game']:v for v in json.loads((root/'review-index.json').read_text())['games']}
    assert set(first)==set(index['games'])
    totals=[0,0,0]
    actions=levels=native=levels_native=games_native=0
    linked=0
    for g,e in index['games'].items():
        old=first[g]
        assert e['actions']==old['totalActions'] and e['levels']==old['levels']
        assert (root/e['review']).is_file()
        assert e['admittedByThisPass'] is False
        actions+=e['actions']
        levels+=e['levels']
        if not e.get('matrix'):
            assert e['score'] is None and e['proposed']==[0,0,0] and e['status']=='shared-review'
            counts=e['historical']['perLevel']
            assert len(counts)==e['levels'] and sum(counts)==e['actions']
            for l,n,i in e['playground']:
                assert n==sum(counts[:l-1])+i and 1<=i<=counts[l-1]
            continue
        receipt=e['native']
        assert receipt['sourceSha']==e['source'] and not receipt['sourceDirty']
        assert receipt['startLevel']==receipt['workers']==1
        assert receipt['levels']==len(receipt['prefixes'])==e['levels']
        assert receipt['prefixes'][-1]==receipt['trace']
        assert receipt['actions']==sum(receipt['perLevel'])==e['actions']
        assert all(receipt[k] for k in ['sameTrace','samePhysicalEffects','sameLevelPrefixes','sameBudgets','validationPassed'])
        data=(root/e['matrix']).read_bytes()
        assert hashlib.sha256(data).hexdigest()==e['matrixSha256'],g
        obj=json.loads(gzip.decompress(data))
        rows=obj['rows']
        assert len(rows)==e['actions']
        current=0
        counts=[0,0,0]
        if 'review' in obj:
            assert not obj['productionAdmission']
            assert obj['review']['source']==e['source']==obj['native']['sourceSha']
            assert int(obj['runId'])==e['run'] and obj['review']['score']==e['score']
            n=obj['native']
            assert n['startLevel']==n['workers']==1 and not n['sourceDirty']
            assert all(n[k] for k in ['sameTrace','samePhysicalEffects','sameLevelPrefixes','sameBudgets'])
            assert n['actions']==e['actions'] and n['levels']==e['levels']
        else:
            assert obj['sourceSha']==e['source'] and int(obj['run'])==e['run']
            assert obj['score']==e['score'] and not obj['sourceDirty']
        for i,r in enumerate(rows,1):
            assert r['sequence']==i
            if r['level']!=current:
                assert r['level']==current+1
                current+=1
                local=0
            local+=1
            assert r.get('local',r.get('levelAction'))==local,(g,i)
            for j,k in enumerate(fields):
                if 'fields' in r:
                    field=r['fields'][k]
                    selected=field['review']=='propose'
                    assert selected==(i in obj['review']['candidates'][k])
                    composed=field['composed']
                else:
                    selected=r['channels'][names[j]]['decision']=='eligible_white'
                    composed=r['composed'][k]
                assert not selected or composed,(g,i,k)
                counts[j]+=selected
        assert current==e['levels'] and counts==e['proposed'],(g,counts)
        native+=len(rows)
        games_native+=1
        levels_native+=current
        totals=[a+b for a,b in zip(totals,counts)]
        for l,n,i in e['playground']:
            r=rows[n-1]
            assert (r['level'],r['sequence'],r.get('local',r.get('levelAction')))==(l,n,i)
        for n,t in e.get('primary',[]):
            assert t<n and rows[t-1]['after'] in rows[n-1]['evidence']
            linked+=1
    assert linked==8
    assert totals==index['proposed'] and actions*3-sum(totals)==index['orange']
    assert [actions,levels,len(first)]==[3882,136,21]
    assert [native,levels_native,games_native]==[2843,111,18]
    print(json.dumps(dict(games=len(first),actions=actions,levels=levels,native=native,nativeLevels=levels_native,
        nativeGames=games_native,proposals=totals,orange=index['orange'],links=linked,
        playground=sum(len(g['playground']) for g in index['games'].values()),admissions=0)))

if __name__=='__main__':
    verify(json.loads((root/'pass-2-index.json').read_text()))
