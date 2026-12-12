"""Audit each proposed landing against its own two images and the inherited reading."""
import hashlib,json,re,sys,zipfile
from pathlib import Path
root=Path(sys.argv[1])
rows=list(map(json.loads,(root/'readings-0/LF52/chronological-reading.jsonl').read_text().splitlines()))
out=[]
with zipfile.ZipFile(root/'proofs-0.zip') as z,z.open('LF52/native.jsonl.audit.jsonl') as stream:
 for e in map(json.loads,stream):
  if e['kind']!='action':continue
  n=e['sequence']
  r=rows[n-1]
  assert e['decisionRef']==r['decisionRef'] and e['sourceSha']==r['proof']['sourceSha']
  t=r['candidate']['Observed']
  if not t or not t.startswith('The selected piece moved from pixel '):continue
  c=e['summary']['choice']
  if c['criterion'] not in ['carriers.reuse_preserved_support','carriers.remove_crossed_piece']:continue
  f=c['facts']
  coords=[tuple(map(int,p)) for p in re.findall(r'pixel \((\d+), (\d+)\)',t)]
  start,end,mid=coords
  assert all(a+b==2*m for a,b,m in zip(start,end,mid))
  size=f['grid']['unit']
  assert end==tuple(v+1 for v in e['receipt']['clickPosition'])
  assert e['receipt']['nativeCheck']['matched'] and e['level']==r['level']
  assert e['receipt']['nativeCheck']['observationRef']==e['summary']['reasoning']['evidenceRef']
  assert c['capturedAt']['observationRef']==e['decisionRef']
  def region(side,point):
   x,y=(v-1-size//2 for v in point)
   view=e['public'+side]['frame']
   assert 0<=y<=len(view)-size and 0<=x<=len(view[y])-size
   return [a[x:x+size] for a in view[y:y+size]]
  def body(a):return [v for i,row in enumerate(a) for j,v in enumerate(row)
                        if i not in (0,size-1) or j not in (0,size-1)]
  old,new=[list(map(lambda p:region(side,p),coords)) for side in ['Before','After']]
  ink=body(old[0])[0]
  assert {ink}==set(body(old[0]))==set(body(new[1]))
  assert ink not in body(old[1])+body(new[0])
  inherit=r['legacy']['Observed']
  assert f'row {end[1]}, column {end[0]}' in inherit
  preserved=c['criterion']=='carriers.reuse_preserved_support'
  if preserved:
   assert 'stayed in place' in inherit and 'support stayed' in t and old[2]==new[2]
  else:
   assert 'disappeared' in inherit and 'disappeared' in t and {ink}==set(body(old[2])) and ink not in body(new[2])
  out.append(dict(action=n,level=e['level'],preserved=preserved,source=start,landing=end,midpoint=mid,
    patchHash=hashlib.sha256(json.dumps([old,new],separators=(',',':')).encode()).hexdigest()))
assert len(out)==161 and sum(x['preserved'] for x in out)==135
Path(sys.argv[2]).write_text(json.dumps(dict(source=rows[0]['proof']['sourceSha'],cases=out),indent=2)+'\n')
print('161 pairs of images compared, 135 supports preserved, 26 pieces removed')
