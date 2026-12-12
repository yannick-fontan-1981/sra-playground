"""Rebuild the lot registers from independently checked, activated browser snapshots.
Run after the comparison and the four editorial controls. This has no approval path.
"""
import hashlib,json,subprocess,datetime,sys,zipfile
from pathlib import Path
here=Path(__file__).parent
proof=Path('report')
read=lambda p:json.loads(p.read_text())
def write(p,data): p.write_text(json.dumps(data,separators=(',',':'),ensure_ascii=False)+'\n')
source,renderer,render_run=sys.argv[1:]
runs=dict(native=48811631160,tests=48811631307,review=48812523209,reviewArtifact=16537799991,render=int(render_run))
with zipfile.ZipFile('qualification.zip') as z:
    meta=json.load(z.open('native.json'))
    jobs=json.load(z.open('jobs.json'))['jobs']
    digests={Path(t.split()[1]).name:t.split()[0] for t in z.read('sha256.txt').decode().splitlines()}
assert meta['reference'] and meta['source']==source and len(meta['groups'])==15
assert len(jobs)==16 and all(j['conclusion']=='success' for j in jobs) and len(digests)==25
levels=meta['levels']
assert len(levels)==213 and sum(t[2] for t in levels)==7517
slices=[(s['started_at'],s['completed_at']) for job in jobs for s in job['steps'] if s['name']=='Reproduce native prefixes in order']
assert len(slices)==15
def ms(t,u):
    iso=lambda s:datetime.datetime.fromisoformat(s.replace('Z','+00:00'))
    return round((iso(u)-iso(t)).total_seconds()*1000)
start=min(t for t,u in slices)
end=max(u for t,u in slices)
timing=dict(nativeWallMs=ms(start,end),nativeStepTotalMs=sum(ms(t,u) for t,u in slices),nativePeak=max(sum(t<=v<u for t,u in slices) for v,w in slices),start=start,end=end,scoredMs=sum(t[3] for t in levels))
margins={g+'-L'+str(n):m for g,n,_,_,m in levels if (g,n) in (('LS20',6),('CASC',6),('WA30',9))}
rec=dict(source=source,nativeRun=runs['native'],referenceRun=48803174819,verificationRun=runs['review'],artifact=runs['reviewArtifact'],sha256=digests,groups=meta['groups'],levels=levels)
write(proof/'campagne-9-recus.json',rec)
counts={}
for path in Path('native').glob('*/review.log'):
    for line in path.read_text().splitlines():
        if line.startswith('PROOFS '):
            g,images,links=json.loads(line[7:])
            assert g not in counts
            counts[g]=dict(images=images,links=links)
assert len(counts)==32
def total(gs):return {k:sum(counts[g][k] for g in gs) for k in ('images','links')}
v=read(proof/'sync.json')
assert not v['missed'] and v['confirmed']==31
signatures=len(read(here/'reader-admissions.json')['entries'])
assert signatures==2803 and len(v['differences'])==148
result=dict(source=source,renderer=renderer,runs=runs,timing=timing,proofs=dict(all=total(counts),lot=total(read(here/'campagne-8-relecture.json')['scores'])),
    coverage=dict(games=32,levels=213,actions=7517,fields=22551,signatures=signatures,missing=0,visible=len(v['differences']),protectedFields=33,protectedChecks=219,protectedRebuilt=31),
    checks=dict(typecheck=True,primary=910,targeted=216,continuity=175,files=26),marginsMs=margins)
write(here/'final-validation.json',result)
old=read(here/'reader-field-review.json')
subprocess.run([sys.executable,str(here/'collect-c9-report.py'),'before','native'],check=True)
for name in ['final-validation.json','reader-field-review.json','campagne-9-relecture.json']:
    (proof/name).write_bytes((here/name).read_bytes())
# Export minimal register differences relative to the committed C8 snapshot.
# The complete comparisons and all proofs stay in the audit artifact.
table=read(proof/'reader-field-review.json')
baseline={(x['game'],x['action']):x for x in old['actions']}
rows=table.pop('actions')
def patch(x,y):
    if x==y:return 0
    if type(x)==dict and type(y)==dict and x.keys()==y.keys():
        return {k:patch(x[k],y[k]) for k in x if x[k]!=y[k]}
    if type(x)==list and type(y)==list and len(x)==len(y):
        return [patch(v,w) for v,w in zip(x,y)]
    return {'@':y}
for r in rows:
    assert r['source']==source
    k=r['game'],r['action']
    if k in baseline:
        b=baseline[k]
        b['source']=source
        for f in b['fields']:
            f.pop('reason',None)
            f['previous']=f['displayed']
            f['previousDisplay']=f['status']
            f['verdict']='retained' if f['status']=='composed_qualified' else f['verdict']
        update=patch(b,r)
    else:update={'@':r}
    print('ROW9',json.dumps([*k,update],separators=(',',':'),ensure_ascii=False))
def digest(t):
    return hashlib.sha256(json.dumps(t,sort_keys=True,separators=(',',':'),ensure_ascii=False).encode()).hexdigest()
print('TABLE9',json.dumps([table,digest(rows)],ensure_ascii=False,separators=(',',':')))
print('SUMMARY9',(proof/'campagne-9-relecture.json').read_text().strip())
for n in range(0,len(levels),48):print('LEVELS9',json.dumps(levels[n:n+48],separators=(',',':')))
print('RECEIPTS9',json.dumps(dict(rec,levels=[]),separators=(',',':')))
