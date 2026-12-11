"""Chronological guard audit. Usage: verify-c9-a.py SS09 [--rendered|--baseline].
The native check and the next captured choice are distinct witnesses. No approvals.
"""
import argparse,json,re,zipfile
from pathlib import Path
p=argparse.ArgumentParser(description=__doc__)
p.add_argument('folder',type=Path)
p.add_argument('--rendered',action='store_true')
p.add_argument('--baseline',action='store_true')
a=p.parse_args()
z=zipfile.ZipFile(a.folder) if a.folder.is_file() else None
read=lambda n:z.open(n) if z else (a.folder/n).open('rb')
source=read('source.sha').read().decode().strip()
fields={r['n']:r['fields'] for r in json.load(read('fields.json'))}
panels={r['n']:r['fields'] for r in json.load(read('SS09-browser.json'))}
starts={85,93,101,109}
second={x+1 for x in starts}
walk=starts|second|{112}
trial={45,111,*range(529,541)}
touch={485,488,527,555}
focus={*walk,*trial,*touch,*range(85,113),303,313,*range(315,322),*range(466,477),
       *range(481,486),487,488,509,*range(520,542),554,555,716,717}
planned={529:1,530:1,531:5,532:5,533:5,534:5,535:4,536:5,537:4,538:5,539:4,540:5,45:5,111:3}
name={1:'Up',2:'Down',3:'Left',4:'Right',5:'Space'}
def pos(t):return f'row {t[1]+1}, column {t[0]+1}'
def at(s):return list(map(int,s.split(',')))
def pixels(p,frame):
    x,y=p
    return [frame[2+y*3+i//3][2+x*3+i%3] for i in range(9)]
def body(p,ink,frame):
    tile=pixels(p,frame)
    return tile[4]==ink and sum(tile[i]==ink for i in [1,3,4,5,7])>=4
def glyph(p,frame):return ','.join(map(str,pixels(p,frame)))
seen,stale,details=set(),{},[]
last=None
for raw in read('run.jsonl.audit.jsonl'):
    m=re.search(rb'"kind":"action".*?"sequence":(\d+)',raw[:700])
    if not m:continue
    n=int(m[1])
    if n>max(focus):break
    row=json.loads(raw)
    assert row['code']=='SS09' and row['sourceSha']==source and n==len(seen)+1
    seen.add(n)
    receipt=row['receipt']['nativeCheck']
    prior=last
    last=receipt['observationRef']
    if n not in focus:continue
    fs=fields[n]
    c=row['summary'].get('choice')
    if c:
        assert c==row['decision']['resolutionEvidence']['choice'] and c['capturedAt']['observationRef']==row['decisionRef']
    if a.rendered:
        for field,panel in zip(fs,panels[n],strict=True):
            status=field['display']['status']
            assert panel[:3]==[field['field'],status,('Prewritten explanation · ' if status=='prewritten' else '')+field['display']['text']]
        if n in second|{111}:assert panels[n][0][1]=='prewritten'
    if n not in walk|trial|touch|{87,95,103,528,541}:continue
    assert c and row['decisionRef']==prior and prior!=last
    f=c['facts']
    if n in (87,95,103,111):
        assert f['command']==('ACTION3' if n==111 else 'ACTION1')
        assert len(f['actors'])==(1 if n in (95,111) else 2)
        if n in (95,111):assert f['actors'][0]['ink']==f['actor']
        if n!=111:continue
    if n in (528,541):
        assert f['command']=='ACTION6' and f.get('select') is not None
        if a.rendered:assert panels[n][2][1]=='prewritten'
        continue
    before,after=row['publicBefore']['frame'],row['publicAfter']['frame']
    steps=row['availableDecision']['proposal']['steps']
    k=f['index']
    assert steps[k]['action']['action_ref']==f['command']=='ACTION'+str(row['command']['id'])
    assert body(f['from'],f['actor'],before)
    def candidate(i):
        val=fs[i]['options'][0]
        if a.rendered:assert panels[n][i][1:]==['composed_qualified',val['text'],'rgb(227, 225, 223)'],(n,i)
        return val['text']
    check=candidate(1) if not a.baseline else ''
    if n in touch:
        other,=[p for p in f['actors'] if p['ink']!=f['actor']]
        assert other['cell']==f['contact']['at'] and body(other['cell'],other['ink'],before)
        if not a.baseline:
            assert pos(other['cell']) in check and pos(f['from']) in check
            if n in (488,555):assert check.count('Space moves')==2
            else:
                v=[2*x-y for x,y in zip(f['from'],other['cell'])]
                assert pos(v) in check and 'follows' in check and body(v,f['actor'],after)
        continue
    assert body(f['to'],f['actor'],after) and not body(f['from'],f['actor'],after)
    j=(2 if n in starts|second else k+1)
    later=steps[j]
    target=at(later['to'] if n in walk else later['contact'])
    original=later['tile']
    old= glyph(target,before)
    new= glyph(target,after)
    assert len(set(original.split(',')))>1 and original!=new
    assert all(glyph(at(s['to']),before)==s['tile']==glyph(at(s['to']),after) for s in steps[k+1:j])
    if n in second:assert stale[n-1]==(original,old) and old==new
    else:assert original==old
    stale[n]=original,new
    assert receipt['matched']==(n not in (94,110))
    if n in trial:
        assert len(f['actors'])==1 and f['contact']['at']==target
        assert later['action']['action_ref']=='ACTION'+str(planned[n])
    if n in second:
        peer,=[p for p in f['actors'] if p['ink']!=f['actor']]
        assert all(body(peer['cell'],peer['ink'],b) for b in (before,after))
        changes=[i for i,(x,y) in enumerate(zip(pixels(peer['cell'],before),pixels(peer['cell'],after))) if x!=y]
        assert changes=={94:[0,6],110:[0,2,6]}.get(n,[])
        assert all(pixels(peer['cell'],after)[i]==f['actor'] for i in changes)
    if not a.baseline:
        obs=candidate(2)
        guards=f['premise']['guards']
        assert len(guards)==j-k and guards[-1]['tile']==original and guards[-1]['at']==target
        assert all(pos(pt) in value for pt in [target,f['to']] for value in (check,obs)) and pos(f['from']) in obs
        assert 'verify the' in obs and 'disappear' not in obs
        if n in walk:
            assert pos(f['alignment']['destination']) in check and pos(f['alignment']['stance']) in check
            assert 'step '+str(j+1) in check and 'step '+str(j+1) in obs
        else:assert name[planned[n]] in check and 'planned test of '+name[planned[n]] in obs
        if n in second:
            assert 'before Left' in obs
            if changes:
                assert pos(peer['cell']) in obs and f'{len(changes)} corners became magenta' in obs
                assert 'contradicted the wider prediction' in obs
            else:assert 'first check confirmed the move' in obs
        else:assert 'changed' in obs
    details.append([n,j+1,target,old,new,receipt['matched']])
assert focus<=seen and len(details)==len(walk|trial)
print(json.dumps(dict(source=source,review=len(focus),premises=details,peerTests=sorted(touch))))
