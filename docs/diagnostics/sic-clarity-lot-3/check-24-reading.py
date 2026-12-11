"""Compare the chosen editorial fields and retain their actual evidence addresses."""
import importlib,sys,re
from pathlib import Path
m=importlib.import_module('compare-24')
base,root,out=map(Path,sys.argv[1:])
report=m.read(m.here/'votes-24.json')
votes={(v['game'],i,v['channel']):v['reason'] for v in report['votes'] for i in v['actions']}
baseline=m.read(m.here/'series-24-baseline.json')
result=[]
for g in baseline:
 for before,after in zip(m.rows(base,g),m.rows(root,g),strict=True):
  n=after['action']
  assert before['legacy']==after['legacy'] and n==before['action']
  for field in m.channels:
   key=g,n,field
   x,y=m.version(before,field),m.version(after,field)
   if x==y and key not in votes:continue
   original=n in baseline[g]['fields'][field]['white']
   reason=votes.pop(key,None)
   assert not (original and reason)
   if original:assert n in report['rechecked'][g][field]
   if g=='SS05' and field=='Check':
    # An ordered comparison is important when an object takes another's old place.
    sites=lambda text: re.findall(r'row \d+, column \d+',text)
    assert sites(x[0])==sites(y[0]) and len(y[0])<len(x[0])
    assert x[0].replace('The piece at','Follow the piece at').replace('The support at','Follow the support at').replace(
     'The pattern at','Follow the pattern at').replace('should reach','to').replace('remain occupied','stay occupied')==y[0]
   if g=='SS01' and n in (191,269,298) and field=='Observed':
    assert 'did not advance' in y[0] and 'does not confirm' in y[0]
   result.append(dict(game=g,action=n,level=after['level'],channel=field,legacy=after['legacy'][field],
    previous=x,current=y,decision='retained' if original else 'new' if reason else 'reserve',
    review=reason or (report['renewals'][g][field] if original else report['reserves'][g][field]),
    before=after['proof']['beforeSha256'],after=after['proof']['afterSha256']))
assert not votes
m.write(out,dict(reference=m.read(m.here/'series-23-manifest.json')['strictSource'],
 sources={g:m.read(m.directory(root,g)/'report.json')['sourceSha'] for g in baseline},fields=result))
print({s:sum(x['decision']==s for x in result) for s in ['retained','new','reserve']})
