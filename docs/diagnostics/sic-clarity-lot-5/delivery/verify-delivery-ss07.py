"""Audit SS07 on combined native and browser receipts. Supply the GitHub
artifacts 16539490157, 16598581029, 16587298838 and 16599136936 as ZIPs,
in that order from the root of the repository. Compare C13 and C9 first
with docs/diagnostics/sic-clarity-lot-2/delivery/ss07-shared.py."""
import gzip,hashlib,json,pathlib,re,sys,zipfile
assert __debug__
lot2,native,previous,ordinary=sys.argv[1:]
for path,expected in zip(sys.argv[1:],[
 '4e790c51279b39d21496fdf700db785de55e9d3541b0e5701d41c9e6a5a24a02',
 'b6da72aa013af49e88f3c9c150a88bf26787427d3b1f3e9d343a14d5cab1771e',
 'f5ffc43032152ef351b44bec2f25a9996f50cb6b2c8516463bd87f4ec3a0d62d',
 'dc7fd70f8453d6c46bab86fba46625efa4ca7b640286c920e028f1e86739089f'
]):
 assert hashlib.sha256(pathlib.Path(path).read_bytes()).hexdigest()==expected
z=zipfile.ZipFile(ordinary)
get=lambda name:json.loads(z.read(name+'.json'))
c=get('ordinary-comparison')
assert c['sha']=='d4f3d6b469d2098228b60f97eb5bb8e0861c1876'
r=get('SS07-ordinary')
s2=json.loads(zipfile.ZipFile(previous).read('SS07-ordinary.json'))
reg=json.loads(pathlib.Path('src/sic/exact-field-reviews.json').read_bytes())['SS07']
shared=set(json.loads(pathlib.Path('docs/diagnostics/sic-clarity-lot-2/campaign-13/checks/overlap.json').read_bytes())['lot5SharedChecks'])
assert len(shared)==219 and r['verified'] and s2['verified']
assert r['actions']==s2['actions']==len(r['rows'])==len(s2['rows'])==549
for a,b in zip(s2['rows'],r['rows']):
 assert a['sequence']==b['sequence'] and a['command']==b['command'] and a['level']==b['level']
 assert len(a['fields'])==len(b['fields'])==3
 for x,y in zip(a['fields'],b['fields']):
  assert not y['recovery'] and x=={k:v for k,v in y.items() if k!='recovery'},(a['sequence'],x,y)
 if a['sequence'] in shared:
  f=b['fields'][1]
  assert f['variant']=='exact-'+reg['expectation'][a['sequence']-1] and f['composed'] and not f['orange'] and f['color']=='rgb(227, 225, 223)'
print('all 1647 fields match 16587298838, 219 shared verified')
with zipfile.ZipFile(lot2) as ref:
 levels=json.loads(gzip.decompress(ref.read('field-review-viewer/SS07.json.gz')))['levels']
 timeline={t['action']:t for level in levels for t in level['timeline']}
seen=set()
proofs=0
with zipfile.ZipFile(native).open('run.jsonl.audit.jsonl') as stream:
 for line in stream:
  if b'"kind":"action"' not in line[:250]:continue
  row=json.loads(line)
  if row.get('kind')!='action' or row['sequence'] not in shared: continue
  assert row['sourceSha']==c['sha'] and row['code']=='SS07'
  n=row['sequence']; a,b=timeline[n],row['summary']
  for key in ('command','execution','proof','decisionBoard','evidence','check','result'):
   assert a[key]==b[key]
  for key in ('goal','expected','evidenceRef'):
   assert a['reasoning'][key]==b['reasoning'][key]
  assert a['choice']==b['choice']
  indexed=[(int(re.search(r'action (\d+)',x['label'],re.I).group(1)),x['title'].split(':frame:')[-1]) for x in r['rows'][n-1]['links'] if x.get('title') and ':frame:' in x['title']]
  source=[(e.get('beforeAction') or e.get('action'),e['observationRef'].split(':frame:')[-1]) for e in b['evidence']]
  assert indexed==source,(n,len(indexed),len(source))
  for link in r['rows'][n-1]['links']:
   if link.get('title') and ':frame:' in link['title']:
    target=int(re.search(r'action (\d+)', link['label'],re.I).group(1))
    assert any(e['observationRef'].split(':frame:')[-1]==link['title'].split(':frame:')[-1] and (e.get('beforeAction') or e.get('action'))==target for e in a['evidence']), (n,link)
    proofs+=1
  seen.add(n)
assert seen==shared,(len(seen), len(shared))
print('Compared',len(seen),'choices and', proofs,'DOM references')
assert proofs==2682 and len(r['links'])==314 and all(x['verified'] for x in r['links'])

