"""Independent retrospective checks on the public boards and displayed fields.
Usage: python proofs.py /path/to/fresh /path/to/unzipped-viewer
"""
import gzip, hashlib, json, sys
from collections import Counter, defaultdict
from pathlib import Path

here = Path(__file__).resolve().parents[1]
fresh, viewer = map(Path,sys.argv[1:3])
def read(path):
    return json.loads(path.read_bytes())
def digest(data):
    return hashlib.sha256(data).hexdigest()
def frame_digest(frame):
    return digest(json.dumps(frame,separators=(',',':')).encode())
def tile(field, frame, cell):
    w,u = field['width'],field['unit']
    x,y = field['origin']
    x += cell%w*u
    y += cell//w*u
    return tuple(frame[j][i] for j in range(y,y+u) for i in range(x,x+u))

def separation(r, samples):
    f = r['summary']['choice']['facts']
    b = f['field']
    assert f['samples']==samples
    cmd = 'ACTION'+str(r['command']['id'])
    assert f['untested'][0]==f['input']==cmd and cmd not in samples
    assert r['summary']['check']['matched'] is None
    frames = [r[k]['frame'] for k in ('publicBefore','publicAfter')]
    maps = [[tile(b,grid,i) for i in range(b['width']*b['height'])] for grid in frames]
    assert sum(a!=z for a,z in zip(*maps))==4
    gates,plates = [[i for relation in b['relations'] for i in relation[key]] for key in ('gates','plates')]
    assert gates and plates and all(maps[0][i]==maps[1][i] for i in gates+plates)
    pair = lambda m: [[i%b['width'],i//b['width']] for i,t in enumerate(m) if set(t)=={b['paint']}]
    before,after = map(pair,maps)
    assert len(before)==len(after)==2 and before==f['sites']['pieces']
    assert all(p[0][1]==p[1][1] for p in [before,after])
    motions = [[u-x,v-y] for (x,y),(u,v) in zip(before,after)]
    assert all(abs(dx)+abs(dy)==1 for dx,dy in motions)
    samples[cmd]=motions
    return dict(gap=[p[1][0]-p[0][0] for p in [before,after]],motion=motions,
                gateCells=len(gates),plateCells=len(plates))

def preview(r,known):
    p = r['summary']['choice']['facts']['preview']
    w = p['witness']
    n,level,command,after = known[w['before']]
    assert w['after']==after and level==w['epoch']<r['level'] and n<r['sequence']
    assert p['command']==w['command']=='ACTION'+str(command)=='ACTION'+str(r['command']['id'])
    def covers(box):
        x,y=w['indicated']
        return 2*box[0]<=x<=2*box[2] and 2*box[1]<=y<=2*box[3]
    assert covers(w['arrivedBox']) and not covers(w['fromBox'])
    assert p['peers']==[] and w['peers']==[]
    assert r['summary']['check']['experimentVerdict']=='refuted'
    a,z = r['publicBefore'],r['publicAfter']
    assert a['frame']==z['frame']==z['frames'][-1]
    assert a['availableActionIds']==z['availableActionIds']
    # Independently count the components in the first transient image.
    frame = z['frames'][0]
    cells = {(x,y) for y,row in enumerate(frame) for x,v in enumerate(row) if v!=a['frame'][y][x]}
    regions=[]
    while cells:
        group={cells.pop()}
        queue=list(group)
        for x,y in queue:
            for k in [(x+1,y),(x-1,y),(x,y+1),(x,y-1)]:
                if k in cells:
                    group.add(k)
                    cells.remove(k)
                    queue.append(k)
        regions.append(group)
    largest=max(regions,key=len)
    X,Y=zip(*largest)
    assert (len(regions),len(largest),min(X),min(Y),max(X),max(Y))==(3,160,0,0,40,40)
    return dict(witnessAction=n,witnessLevel=level,mark=[i//2+1 for i in p['indicated']],
                frames=len(z['frames']),settledUnchanged=True,firstRegions=sorted(map(len,regions),reverse=True))

ledger = read(here/'verdicts.json')
rows = defaultdict(list)
for v in ledger:
    rows[v['game'],v['sequence']].append(v)
assert len(rows)==11 and len(ledger)==33
result={}
for game in ['M0R0','CGWL']:
    archive = fresh/game/'native.jsonl.audit.jsonl.gz'
    known,samples,checks={},{},{}
    for line in gzip.open(archive):
        r=json.loads(line)
        if r['kind']!='action':continue
        s,n,level=r['summary'],r['sequence'],r['level']
        if (game,n) in rows:
            fields=rows.pop((game,n))
            assert {v['channel'] for v in fields}=={'reason','expectation','result'}
            for v in fields:
                assert v['beforeHash']==frame_digest(r['publicBefore']['frame'])
                assert v['sourceSha']==r['sourceSha']
                if v['channel']=='result':
                    assert v['afterHash']==frame_digest(r['publicAfter']['frame'])
                    assert v['animationHash']==frame_digest(r['publicAfter']['frames'])
                else: assert 'afterHash' not in v and 'animationHash' not in v
            checks[n]=preview(r,known) if game=='CGWL' else separation(r,samples.setdefault(level,{}))
        known[r['decisionRef']]=(n,level,r['command']['id'],s['reasoning']['evidenceRef'])
    result[game]=dict(archiveSha256=digest(archive.read_bytes()),checks=checks)
assert not rows
cases=read(viewer/'field-review-viewer.json')['cases']
orange={(r['game'],r['sequence']):[k for k,x in r['expected'].items() if x['status']=='prewritten'] for r in cases}
assert len(orange)==3888 and sum(map(len,orange.values()))==1489
def decisive(stage):
    traces=json.loads(gzip.decompress((viewer/f'reviews-c{stage}.json.gz').read_bytes()))['traces']
    moments=[(g,t) for g,steps in traces.items() for t in steps]
    assert len(moments)==1120 and all(t['hasDynamicTriplet'] and t['sourceChoiceRetained'] and t['priorEvidenceLinked'] for _,t in moments)
    if stage==11:
        assert all(t['allChannelsQualified']==(not orange[g,t['sequence']]) for g,t in moments)
    return sum(t['allChannelsQualified'] for _,t in moments)
remaining=defaultdict(list)
for (g,n),fields in orange.items():
    if len(fields)==3:remaining[g].append(n)
result['display']=dict(decisiveWhiteC10=decisive(10),decisiveWhiteC11=decisive(11),
                       orangeFieldsPerAction=dict(sorted(Counter(map(len,orange.values())).items())),
                       fullyOrange=remaining)
print(json.dumps(result,indent=2))
