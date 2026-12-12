"""Bind the C9 delta to the two reviewed parents, retaining SS07 from lot 2."""
import hashlib, json, subprocess, sys
from pathlib import Path
folder=Path(__file__).parent.parent
registry=Path('src/sic/exact-field-reviews.json')
main='0831c47de2efed3467355569a24bf52a3ac141e9'
branch='967759ce09ab477871d52d7cfac154a56109024f'
base='1e48ce6c03513fe87ef14be3f751fe5031a7fd01'
def at(commit):
    return json.loads(subprocess.check_output(['git','show',f'{commit}:{registry}']))
def fields(x):
    return {(g,i+1,k):s for g,t in x.items() for k,a in t.items() for i,s in enumerate(a) if s}
def read(path):
    return json.loads(path.read_bytes())
out=at(main)
m,b,o=map(fields,[out,at(base),at(branch)])
entries=read(folder/'reader-admissions.json')['entries']
delta={(e['game'],e['action'],e['field']):e['signature'] for e in entries}
assert len(entries)==len(delta)==2803 and all(o[k]==v for k,v in delta.items())
overlap=read(folder.parent/'sic-clarity-lot-2/campaign-13/checks/overlap.json')
receipt=read(folder.parent/'sic-clarity-lot-2/delivery/ss07.json')
shared={('SS07',i,'expectation') for i in overlap['lot5SharedChecks']}
assert {(e['game'],e['action'],e['field']) for e in entries if e.get('retained')}==shared
assert len(shared)==receipt['shared']==219 and receipt['recordsSha256']=='6fc69c53c3f14e825504560c0d659a99b20a2c91606c887607c4bd21b1f268e8'
assert {k for k in delta if m.get(k)!=b.get(k)}==shared
assert all(k in m and m[k]!=o[k] for k in shared)
assert b.keys()<=o.keys() and {k for k in o if o[k]!=b.get(k)}-delta.keys()=={('SS01',37,'expectation'),('SS01',37,'result')}
assert ('SS01',37,'reason') not in m and ('SS01',376,'reason') in m
for (g,n,f),v in delta.items():
    if (g,n,f) in shared:continue
    a=out.setdefault(g,{}).setdefault(f,[])
    a.extend([None]*max(n-len(a),0))
    a[n-1]=v
result=fields(out)
assert len(result)==len(m)+2315 and m.keys()<=result.keys()
assert all(result[k]==v for k,v in m.items() if k not in delta or k in shared)
for g in ('SS07','SS01','SS05'):
    assert out[g]==at(main)[g]
data=(json.dumps(out,separators=(',',':'))+'\n').encode()
print(json.dumps(dict(main=len(m),added=len(result)-len(m),replaced=sum(m[k]!=result[k] for k in m),shared=len(shared),total=len(result),sha256=hashlib.sha256(data).hexdigest())))
if '--write' in sys.argv:registry.write_bytes(data)
else:assert registry.read_bytes()==data
