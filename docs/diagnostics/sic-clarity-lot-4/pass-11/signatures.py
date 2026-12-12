"""Compare each signed P10 position to its P11 proof and Chromium color."""
import gzip, json, hashlib
from collections import Counter
from matrices import here,old,read,keys,previous,v,history

def certificates(folder,g):
    data=(folder/'certificates'/(g+'.json.gz')).read_bytes()
    q=read(folder/'artifacts.json')['qualification']
    assert hashlib.sha256(data).hexdigest()==q['packSha256'][g]
    records=json.loads(gzip.decompress(data))
    result={(c['sequence'],c['field']):c for c in records}
    assert len(result)==len(records)
    return result

def audit():
    status=Counter()
    changes={}
    summary=read(here/'summary.json')
    for g,t in summary.items():
        a=certificates(old,g)
        b=certificates(here,g)
        assert a.keys()<=b.keys(),g
        historical={(n,k) for group in history(g).values() for k,col in zip(keys,group) for n in col}
        lost={(n,k) for name in ['lostSame','lostEdited'] for k,col in zip(keys,t[name]) for n in col}
        assert not historical&lost and (historical|lost)<=a.keys()
        same=Counter()
        for (n,k),item in b.items():
            signatures=v.registry.get(g,{}).get(k,[])
            signature=signatures[n-1] if n<=len(signatures) else None
            current='current' if item['signature']==signature else 'different' if signature else 'missing'
            status[current]+=1
            if (n,k) in historical:
                status['historical']+=1
                assert current=='different'
            if (n,k) in a:
                earlier=a[n,k]
                for h in ('beforeHash','afterHash'):
                    assert item.get(h)==earlier.get(h),(g,n,k,h)
                if item['signature']==earlier['signature']:same[k]+=1
                if (n,k) in lost:
                    assert earlier['signature']==signature and current=='different'
            else:
                assert current=='missing' or current=='different'
        changes[g]=dict(retained=len(a),stable=[same[k] for k in keys],renewed=len(a)-sum(same.values()),
            added=len(b)-len(a),historical=len(historical),newLosses=len(lost))
    assert sum(x['retained'] for x in changes.values())==10065 and status['historical']==1935
    for name,values in [('registry-status',status),('preservation',changes)]:
        (here/(name+'.json')).write_text(json.dumps(values,separators=(',',':'))+'\n')
    print(dict(status),'renewed',sum(x['renewed'] for x in changes.values()))
if __name__=='__main__':audit()
