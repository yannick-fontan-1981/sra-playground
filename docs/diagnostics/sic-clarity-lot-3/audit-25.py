"""Cross-check installed decisions against S24, the strict receipts and the real rendered fields."""
import json,sys,subprocess,hashlib,re,importlib
from pathlib import Path
from collections import Counter
compare=importlib.import_module('compare-25')
read,write,here=compare.read,compare.write,compare.here
archive=Path(sys.argv[1])
manifest=read(here/'series-25-manifest.json')
source=manifest['strictSource']
def before(p):return subprocess.check_output(['git','show',manifest['resumedHead']+':'+p])
def total(p):return hashlib.sha256(Path(p).read_bytes()).hexdigest()
def document(n):return read(here/('series-25-'+n+'.json'))
basis=document('baseline')
votes=read(here/'votes-25.json')
assert manifest['strict']['status']=='verified'
assert votes['source']==manifest['review']['source']
assert document('results')['source']==source
assert len(manifest['strict']['artifacts'])==45
assert len(manifest['review']['artifacts'])==17
for a in manifest['strict']['artifacts']:
 assert a['source']==source
 f=archive/(a['group']+'.zip') if a['group'].startswith(('ss','proofs-','readings-')) else archive/'continuity'/(str(a['id'])+'.zip')
 assert f.stat().st_size==a['bytes'] and total(f)==a['sha256'],a['group']
h='src/sic/choice-rationale-reviewed.json'
assert before(h)==Path(h).read_bytes()
hist=read(Path(h))['criteria']
p='scripts/sic-choice-rationale-reviewed.json'
a=json.loads(before(p));b=read(Path(p))
pa,pb=a.pop('pending'),b.pop('pending')
assert a==b and set(pa)==set(pb)
notices=0
for k in pa:
 for old,new in zip(pa[k],pb[k],strict=True):
  if old==new:continue
  x,y=old.pop('reasons'),new.pop('reasons')
  assert old==new and 'reviewed_source_changed' not in x and x==[t for t in y if t!='reviewed_source_changed']
  notices+=1
assert notices==202
reg='src/sic/exact-field-reviews.json'
def positions(r):
 return {(g,k,i):v for g,fields in r.items() for k,z in fields.items() for i,v in enumerate(z,1) if v}
original=positions(json.loads(before(reg)))
now=positions(read(Path(reg)))
assert original.keys()<=now.keys()
extra={(v['game'],compare.channels[v['channel']],n) for v in votes['votes'] for n in v['actions']}
assert now.keys()-original.keys()==extra
changes={p for p,v in original.items() if v!=now[p]}
rechecked={(g,compare.channels[c],n) for g,fields in votes['rechecked'].items() for c,ns in fields.items() for n in ns}
reference=document('field-comparison')
assert reference['sources']==votes['sources']
assert manifest['review']['panelSource']==votes['panelSource'] and manifest['review']['centerSource']==votes['sources']['KA59']
strict=read(archive/'comparison.json')
assert strict['source']==source and strict['games']==reference['games']
assert not any(v['legacyChanged'] or v['noSignatureForPrior'] for f in strict['games'].values() for v in f.values())
assert changes=={(g,compare.channels[c],n) for g,fields in strict['games'].items() for c,stats in fields.items() for n in stats['signatureReview']}
changed_text={(g,k,n) for g,k,n in changes for c,key in compare.channels.items() if k==key and n in strict['games'][g][c]['changedVsS24']}
assert changed_text==rechecked
different=len(changed_text)
signatures=document('signatures')
assert signatures['source']==source
results=document('results')
assert results['totals']['white']==signatures['live']
channels={}
for c in compare.channels:
 fields=[z[c] for z in strict['games'].values()]
 colors=[r['counts'][c] for r in results['games']]
 channels[c]={k:sum(z[k] for z in colors) for k in ('before','white','orange')}
 channels[c].update({k:sum(len(z[k]) for z in fields) for k in ('changedVsS24','legacyChanged','missing','recovered','priorLong','over45Words','containsLegacy')})
 channels[c]['differentFromLegacy']=sum(z['distinctFromLegacy'] for z in fields)
for row in results['games']:
 g=row['game']
 assert row['resumes']==basis[g]['resumes']
 for c in compare.channels:assert row['counts'][c]['white']==signatures['actual'][g][c]
logs=archive/'ss'/'validation'
tests={}
for path in sorted(logs.glob('*tests.log')):
 def count(kind):
  matches=re.findall(r'^(?:ℹ|#) '+kind+r' (\d+)\s*$',path.read_text(),re.M)
  assert len(matches)==1,path
  return int(matches[0])
 assert count('tests')==count('pass') and count('fail')==count('skipped')==count('cancelled')==0
 tests[path.stem]=count('tests')
assert len(tests)==10
assert 'tsc' in (logs/'typescript.log').read_text()
viewers=[read(folder/'viewer'/'viewer.json') for folder in [archive/'ss',*sorted(archive.glob('readings-?'))] if folder.is_dir()]
assert len(viewers)==9 and all(v['verified'] and v['git']==source and not v['errors'] for v in viewers)
cases=[(e['game'],e['action']) for v in viewers for e in v['cases']]
assert len(cases)==len(set(cases)) and set(g for g,n in cases)==set(basis)
browser={k:sum(v[k] for v in viewers) for k in ('fields','links','images')}
browser.update(cases=len(cases),colors=dict(sum((Counter(v['colors']) for v in viewers),Counter())))
assert browser['fields']==3*len(cases)==sum(browser['colors'].values())
out=dict(source=source,review=reference['source'],previous=manifest['previousSource'],channels=channels,
 exact=dict(before=len(original),after=len(now),digest=total(reg),lost=0,replaced=len(changes),
   replacedWithNewText=different,added=len(extra),active=signatures['live'],inactive=len(signatures['dormant'])),
 history=dict(digest=total(h),counts=a['counts'],unchanged=True,diagnosticAdditions=notices,
  recoveryCriteria=sorted(k for k in hist if k.startswith('recovery.reset.'))),
 resumed=sum(v['resumes'] for v in basis.values()),tests=tests,passed=sum(tests.values()),browser=browser,
 negative=signatures['withdrawn'],artifacts=45)
write(here/'series-25-validation.json',out)
print(json.dumps(out,ensure_ascii=False))
