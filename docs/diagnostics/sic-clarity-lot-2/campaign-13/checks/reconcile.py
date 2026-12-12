"""Post-sync check. Inputs are the three unzipped artifacts of C12 then the three of C13.
In each group, supply viewer, contacts and retained, in that order.
"""
from pathlib import Path
from collections import Counter
import re, json, hashlib, sys, gzip, subprocess

root=Path(__file__).resolve().parents[1]
old,old_contact,old_retained,new,contact,retained=map(Path,sys.argv[1:])
def read(p): return json.loads(p.read_bytes())
def sha(p): return hashlib.sha256(Path(p).read_bytes()).hexdigest()
def call(*args): return subprocess.check_output(args).decode().strip()
def source(p): return (p/'source.sha').read_text().strip()

previous=read(root.parent/'campaign-12/checks/qualification.json')
assert source(old)==source(old_retained)==previous['code']
assert sha(old/'reviews-c12.json.gz')==previous['reviewsSha256']
code=source(new)
assert code==source(retained)
assert not call('git','diff','--name-only',code,'--','src','scripts','.github/workflows')
account=read(root/'account-c13.json')
assert sha(new/'field-reviews.json')==account['registry']==sha('src/sic/exact-field-reviews.json')
for name in ['account-c13.json','verdicts.json','quality-c13.json']:
    assert (root/name).read_bytes()==(new/name).read_bytes()
assert (old_retained/'campaign-12.json').read_bytes()==(new/'retention-c12.json').read_bytes()
assert (old_retained/'decisions.json').read_bytes()==(retained/'decisions.json').read_bytes()
assert read(old_retained/'index.log')==read(retained/'index.log')
assert (old/'quality-c12.json').read_bytes()==(new/'quality-c12.json').read_bytes()
for n in range(5,13):
    a,b=[json.loads(gzip.decompress((p/f'reviews-c{n}.json.gz').read_bytes())) for p in [old,new]]
    if n>5: assert a.pop('sourceSha')==previous['code'] and b.pop('sourceSha')==code
    assert a==b,('corpus changed',n)
approval=json.loads(call('node',str(root/'supplement/retention.mjs')))
assert approval==read(retained/'campaign-13.json')
traces=json.loads(call('node',str(root/'checks/compare-dom.mjs'),str(old),str(new)))
assert traces==read(new/'dom-c13.json') and traces['verified']
viewer=read(new/'browser/viewer.json')
assert viewer['git']==code and viewer['colors']==dict(composed_qualified=10369,prewritten=1295)
assert len({(r['game'],r['level']) for r in viewer['cases']})==143
assert len(set(r['game'] for r in viewer['cases']))==22
assert viewer['images']==11656
passages=read(new/'browser/passages.json')
assert passages==read(old/'browser/passages.json') and passages['verified'] and not passages['errors']
w1,w2=[read(p/'viewer/viewer.json') for p in (old_contact,contact)]
assert w1.pop('git')==previous['code'] and w2.pop('git')==code
assert w1.pop('registry')==previous['registry'] and w2.pop('registry')==account['registry']
assert w1==w2 and w2['verified'] and not w2['errors']
pics=[f"viewer/{v['game']}-{v['action']}.png" for v in w2['cases']]
shots=sum(sha(old_contact/p)==sha(contact/p) for p in pics)
assert shots==read(contact/'contact-delta.json')['identicalShots']==len(pics)==11
def continuity(p):
    return [row for row in (p/'continuity.log').read_text().splitlines() if re.match(r'│\s*\d+\s*│',row)]
rows=continuity(new)
assert rows==continuity(old)
by_game=Counter()
for row in rows:
    _,idx,g,level,commands,*_=row.split('│')
    by_game[g.strip()]+=int(commands)
assert (len(rows),len(by_game),sum(by_game.values()))==(175,27,8551)
controls=(new/'controls.log').read_text()
tests=int(re.search(r'ℹ tests (\d+)',controls)[1])
assert f'ℹ pass {tests}' in controls and 'ℹ fail 0' in controls and tests>=633
live=read(new/'live/static-solve.json')
assert live['verified'] and not live['errors'] and live['start']['actions']=='0'
assert live['start']['levels']=='0' and live['game']=='R11L' and live['end']['plan']=='sic'
assert live['end']['actions']=='97' and live['end']['levels']=='6' and 'WIN' in live['end']['message']
native=json.loads((new/'joint.log').read_text().splitlines()[-1])
assert [(r['actions'],r['signed'],r['changes']) for r in native]==[(3339,9040,92),(549,1329,18)]
assert set(row['sha'] for row in native)=={x['source'] for x in read(root.parent/'campaign-4/sources.json')['archives']}
assert sha('src/sic/choice-rationale-reviewed.json')==previous['browserIndexSha256']
print(json.dumps(dict(code=code,registry=account['registry'],tests=tests,retention=approval,
    continuity=dict(games=len(by_game),levels=len(rows),commands=sum(by_game.values()),identicalRows=True),
    historicalCorporaIdenticalApartFromSource=list(range(5,13)),nativeReplayed=[],nativeSources=native,
    live=dict(game=live['game'],fromLevel=1,levels=6,actions=97,won=True),
    browser={k:viewer[k] for k in ['fields','images','links','jumps','captures','destinations','errors']},
    passages=dict(images=passages['images'],actions=[x['action'] for x in passages['cases']]),
    joint=dict(fields=w2['fields'],images=w2['images'],links=w2['links'],errors=w2['errors'],identicalShots=shots),
    dom=traces,reviewsSha256=sha(new/'reviews-c13.json.gz'),scriptIndexSha256=sha('scripts/sic-choice-rationale-reviewed.json'),
    browserIndexSha256=sha('src/sic/choice-rationale-reviewed.json')),indent=2))
