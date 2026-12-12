"""Measure prior evidence and returned frames separately for the five priority families.

Argument: directory of the immutable review files. Pixel coordinates in reports
are one-based. The WA30 track and LS20 text hashes are in witness.mjs.
"""
from pathlib import Path
import gzip,json,sys

here=Path(__file__).resolve().parent
source=json.loads((here/'source.json').read_bytes())['sha']
prior=json.loads((here.parent/'pass-10'/'source.json').read_bytes())['sha']
def read(folder,g):
    pack=json.load(gzip.open(folder/(g+'-review.json.gz')))
    assert pack['sourceSha'] in (prior,source) and not pack['sourceDirty'] and pack['game']==g
    rows={r['sequence']:r for r in pack['rows']}
    history={}
    for n,r in rows.items():
        history[r['decisionRef']]=n-1
        r['prior']=[history[ref] for ref in r['choice']['evidence']]
        assert all(k<n for k in r['prior'])
        assert r['choice']['capturedAt']['sequence']==n-1
    return rows

def square(frame,ink,x):
    # Require a full isolated 4 x 4 patch, including the two vertical edges.
    starts=[]
    for y in range(1,len(frame)-4):
        if frame[y][x]!=ink or frame[y-1][x]==ink:continue
        if all(row[x:x+4]==[ink]*4 and row[x-1]!=ink and row[x+4]!=ink for row in frame[y:y+4]) and all(
                frame[k][j]!=ink for k in (y-1,y+4) for j in range(x,x+4)):
            starts.append(y+1)
    assert len(starts)==1,(ink,x,starts)
    return starts[0]

def slides(rows):
    result={}
    for n,columns,ys in [(19,[9],[39]),(126,[39,47],[23,39]),(127,[39,47],[15,39])]:
        r=rows[n]
        first=r['publicBefore']['frame']
        frames=r['publicAfter']['frames']
        ink=first[ys[0]-1][columns[0]-1]
        table=[[square(frame,ink,x-1) for frame in [first,*frames,r['publicAfter']['frame']]] for x in columns]
        assert [row[0] for row in table]==ys
        assert all(row[-1]==row[-2] for row in table)
        if len(columns)==2: assert set(table[1])=={39}
        result[n]=dict(x=columns,yFromStartThroughFinal=table)
    assert result[19]['yFromStartThroughFinal'][0][5:7]==[51,7]
    assert result[126]['yFromStartThroughFinal'][0][8:11]==[47,11,15]
    assert set(result[127]['yFromStartThroughFinal'][0])=={15}
    return result

def rotations(rows):
    turns=[122,124,126,195,197,199,224,270,272]
    for n in turns:
        r=rows[n]
        display=r['choice']['facts']['model']['layout']['display']
        x,y=display['point']
        side=display['side']*display['scale']
        assert side==9
        a,b=[[row[x:x+side] for row in r[key]['frame'][y:y+side]] for key in ('publicBefore','publicAfter')]
        assert len(a)==len(b)==9 and all(len(row)==9 for row in a+b)
        assert [list(col) for col in zip(*a[::-1])]==b
        assert [list(col) for col in zip(*b[::-1])]!=a
        assert r['receipt']['nativeCheck']['reason']=='rotation_preserved_shape_and_color'
    proof={}
    for n in range(189,200):
        earlier=sorted(set(turns)&set(rows[n]['prior']))
        assert earlier and max(earlier)<n
        proof[n]=earlier
    return dict(clockwise=turns,pixelsPerDisplay=81,witnesses=proof)

def supports(rows):
    cases=[n for n,r in rows.items() if r['criterion']=='push.create_required_foothold']
    assert len(cases)==18 and {83,129,390,392,490}<=set(cases)
    assert rows[11]['level']==rows[13]['level']
    # The exploration receipt A11 has no prediction to confirm. Measure
    # the 3 x 3 water patch and its replacement, then the actor at A13.
    def patch(board,x,y):
        return ','.join(str(v) for row in board['frame'][y:y+3] for v in row[x:x+3])
    water=patch(rows[11]['publicBefore'],29,29)
    support=patch(rows[11]['publicAfter'],29,29)
    actor=patch(rows[13]['publicBefore'],26,29)
    assert len(set(water.split(',')))==1 and len(set(support.split(',')))==2
    # The four corners show the substrate. Only the five pixels of the
    # cross belong to the actor, including the one-pixel heading.
    entered=patch(rows[13]['publicAfter'],29,29).split(',')
    assert entered==[actor.split(',')[i] if i in (1,3,4,5,7) else support.split(',')[i] for i in range(9)]
    assert entered!=support.split(',')
    assert rows[13]['receipt']['nativeCheck']['matched']
    for n in cases:
        r=rows[n]
        assert {11,13}<=set(r['prior']) and r['choice']['facts']['newSupport']
        proof=r['receipt']['nativeCheck']['observationFacts']['foothold']
        assert proof['at']==r['choice']['facts']['newSupport']
        assert proof['ref']==rows[11]['receipt']['nativeCheck']['observationRef']
        assert proof['crossingRef']==rows[13]['receipt']['nativeCheck']['observationRef']
        x,y=map(int,proof['at'].split(','))
        assert proof['water']==water==patch(r['publicBefore'],x,y)
        assert proof['support']==support==patch(r['publicAfter'],x,y)
        if r['sourceSha']==source: assert 'matching foothold' in r['composed']['reason']
    return dict(proof=[11,13],candidates=cases)

def timing(rows):
    r=rows[60]
    f=r['choice']['facts']
    t=f['timing']
    data=[]
    for x in t['excluded']:
        n,=[i for i in r['prior'] if rows[i]['receipt']['nativeCheck']['observationRef']==x['evidence']]
        data.append([n,*[p+1 for p in x['site']],x['tick']])
    assert data==[[48,47,35,5],[54,43,35,6]]
    a,b=[rows[n]['publicAfter'] for n in (48,54)]
    assert {k for k,v in a.items() if b[k]!=v}=={'frames'} and a['frame']==b['frame']
    test=[60,*[p+1 for p in f['to']],t['tick']+1]
    assert test==[60,47,35,6] and r['receipt']['nativeCheck']['matched']
    return dict(excluded=data,test=test)

def rail(rows):
    r=rows[51]
    f=r['choice']['facts']
    grid=f['grid']
    def center(p):
        return [grid[axis]+p[k]*grid['pitch']+grid['pitch']//2+1 for axis,k in [('x','col'),('y','row')]]
    filled,=[center(x['destination']) for x in f['transferTrace'] if x['fills']]
    exposed,=[center(x['source']) for x in f['transferTrace'] if x['exposes']]
    assert [filled,exposed]==[[40,44],[35,44]]
    assert f['prediction']['transfers']==len(f['transferTrace'])==7
    assert f['prediction']['disturbed']==0 and f['move']['travel']==1
    return dict(filled=filled,exposed=exposed,transfers=7,checkLength=len(r['composed']['expectation']))

if __name__=='__main__':
    folder=Path(sys.argv[1])
    result={}
    for g,test in [('AS66',slides),('GARE',rail),('SS02',supports),('LS19',rotations),('FOGW',timing)]:
        r=read(folder,g)
        assert result.setdefault('source',r[1]['sourceSha'])==r[1]['sourceSha']
        result[g]=test(r)
        del r
    print(json.dumps(result,separators=(',',':')))
