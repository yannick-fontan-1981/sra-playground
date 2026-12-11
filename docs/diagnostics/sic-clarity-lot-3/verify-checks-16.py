"""Independent image and timing assertions for the archived steps of series 16."""
from pathlib import Path
import json, gzip, hashlib, re
from collections import Counter

d = Path(__file__).resolve().parent
manifest = json.loads((d/'series-16-manifest.json').read_bytes())

def load(game):
    files = [x for x in manifest['files'] if x['path'].startswith('series-16-'+game+'-')]
    def unpack(entry):
        raw = (d/entry['path']).read_bytes()
        assert hashlib.sha256(raw).hexdigest() == entry['sha256']
        return json.loads(gzip.decompress(raw))
    timeline = unpack(files[0])
    packets = [p for f in files[1:] for p in unpack(f)]
    assert len(packets)==len(timeline['reading'])==timeline['native']['actions']
    assert sum(len(p['after']['frames']) for p in packets)==manifest['games'][game]['frames']
    return packets,timeline['reading']

def crop(frame, box):
    x,y,u,v = box
    return [row[x:u+1] for row in frame[y:v+1]]

def program(p, facts, text, row):
    first = p['before']['frame']
    if facts['phase']=='demonstrator':
        main = facts['mainPiece']
        x,y = main['at']
        assert first[y][x] == main['ink']
        assert all(crop(first,main['box']) == crop(frame,main['box']) for frame in p['after']['frames'])
        assert f'row {y+1}, column {x+1}' in text
        return 'example'
    assert facts['phase']=='edit'
    x,y = facts['selected']
    left,top,right,bottom = facts['settingBox']
    assert left<=x<=right and top<=y<=bottom
    assert first[y][x]!=p['after']['frame'][y][x]
    assert f"Count {facts['bit']+1} setting" in text and f"from the top at step {facts['column']+1}" in text
    assert f"row {y+1}, column {x+1} becomes " + ('active' if facts['nextOn'] else 'inactive') in text
    return 'edit'

def carry(p, facts, text, row):
    before,after = facts['before'],facts['step']['after']
    frames=[p['before']['frame'],*p['after']['frames'][:3]]
    assert len(frames)==4
    def point(cell):
        return tuple(map(int,cell.split(',')))
    def slide(source,target):
        x,y = point(source)
        u,v = point(target)
        dx,dy = (u-x)//3,(v-y)//3
        assert abs(dx)+abs(dy)<=1
        return [frame[y+1+j*dy][x+1+j*dx] for j,frame in enumerate(frames)]
    assert slide(before['actor'],after['actor'])==[6]*4
    bodies = list(zip(before['bodies'],after['bodies'],strict=True))
    if before['actor']==after['actor']:
        moved = [(a,b) for a,b in bodies if a!=b]
        assert len(moved)==1
        a,b = moved[0]
        def tile(cell):
            x,y=point(cell)
            return x,y,x+2,y+2
        assert crop(frames[0],tile(a))==crop(p['after']['frame'],tile(b))
        assert crop(frames[0],tile(a))!=crop(p['after']['frame'],tile(a))
        return 'reflection'
    for a,b in bodies:
        assert len(set(slide(a,b)))==1
    if row['completed']:
        assert facts['exit']==after['actor'] and p['receipt']['nativeCheck']['reason']=='official_boundary'
    return 'translation'

def contact(p, f, text, row):
    s,w = f['step'],f['width']
    a,b = s['from'],s['to']
    assert f['priorContact'] in row['evidence']
    assert f['offset']==row['capturedAt']['stepIndex']
    def cells(sentence):
        return [(int(y)-1)*w+int(x)-1 for y,x in re.findall(r'row (\d+), column (\d+)',sentence)]
    assert set(cells(row['legacy']['Check'])).issubset(cells(text))
    def mask(frame, cell):
        x,y = 3*(cell%w),3*(cell//w)
        return [v for line in crop(frame,(x-1,y-1,x+1,y+1)) for v in line]
    before,after = p['before']['frame'],p['after']['frame']
    if s.get('select'):
        assert (s['peerFrom'],s['peerTo'])==(b,a)
        assert mask(before,b).count(12)==mask(after,a).count(12)==5
        return 'selection'
    if s.get('passenger'):
        source,dest = s['passenger']['source'],s['placed']
        assert a==b and len({a,source,dest})==3
        assert mask(before,a)==mask(after,b) and mask(before,source)==mask(after,dest)
        assert cells(text)==[source,dest,a]
        return 'transfer'
    if s.get('role'):
        dest=s['placed']
        assert dest-b==b-a and a!=b
        assert cells(text)[:3]==[b,dest,b]
        assert all(x==y or {x,y}<={3,10,13} for x,y in zip(mask(before,b),mask(after,dest)))
        return 'push'
    assert a!=b and cells(text)[:2]==[a,b]
    return 'walk'

for game,old,verify,expected in [
    ('TN36','13',program,{'example':22,'edit':62}),
    ('SS05','12',carry,{'translation':233,'reflection':3}),
    ('SS01','14',contact,{'walk':184,'selection':1,'push':94,'transfer':5}),
]:
    packets,reading=load(game)
    prior=json.load(gzip.open(d/f'series-{old}-{game}-timeline.json.gz'))['reading']
    results=Counter()
    gaps=[]
    for i,(p,a,b) in enumerate(zip(packets,prior,reading,strict=True),1):
        assert i==b['action']==p['action']
        for k in ('command','level','legacy','continuation','decisionRef','evidence','completed'):
            assert a.get(k)==b.get(k),(game,i,k)
        for k in ('beforeSha256','afterSha256'):
            assert a['proof'][k]==b['proof'][k]
        if i>1 and packets[i-2]['after']['frame']!=p['before']['frame']:
            gaps.append(i)
        assert a['candidate']['Observed']==b['candidate']['Observed']
        assert (a['candidate']['Why'] or '').replace('All switchs','All switches')==(b['candidate']['Why'] or '')
        text=b['candidate']['Check']
        if a['candidate']['Check']!=text:
            assert not a['candidate']['Check'] and text
            results[verify(p,p['summary']['choice']['facts'],text,b)]+=1
    assert gaps==([280] if game=='SS01' else [])
    assert results==expected
    print(game,len(packets),dict(results))
