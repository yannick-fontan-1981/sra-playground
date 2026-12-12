"""Compare the two qualification packets and explain apparent reversions."""
import gzip, hashlib, json
from verify import old,here,read,rebuild,read_delta

def records(folder):
    for g in read(folder/'decisions.json'):
        path=folder/'certificates'/(g+'.json.gz')
        for item in json.loads(gzip.decompress(path.read_bytes())):
            yield (g,item['sequence'],item['field']),item

def compare():
    source=read(here/'artifacts.json')['qualification']
    for g,expected in source['packSha256'].items():
        assert hashlib.sha256((here/'certificates'/(g+'.json.gz')).read_bytes()).hexdigest()==expected
    assert set(source['packSha256'])==set(read(here/'decisions.json'))
    a,b=dict(records(old)),dict(records(here))
    retained=a.keys() & b.keys()
    assert len(a)==9551 and not a.keys()-b.keys() and len(b)==9634
    same=sum(a[k]['signature']==b[k]['signature'] for k in retained)
    assert same==7156
    summary=read(here/'summary.json')
    assert sum(sum(t['registered']) for t in summary.values())==4727
    for g,t in summary.items():
        prev,now=rebuild(g,read_delta(here,g))
        assert not any(t['lostSame'][::2]) and not any(t['lostEdited'][1:])
        for i in t['lostSame'][1]:
            key=(g,i,'expectation')
            assert prev[i-1][3][0][1]!=now[i-1][3][0][1]
            assert prev[i-1][3][1]==now[i-1][3][1]
            assert all(a[key][k]==b[key][k] for k in ['clauseShape','cited','beforeHash'])
            assert a[key]['signature']!=b[key]['signature']
    print(f'{same} certificates unchanged, {len(a)-same} changed, {len(b)-len(a)} newly proposed.')
if __name__=='__main__':compare()
