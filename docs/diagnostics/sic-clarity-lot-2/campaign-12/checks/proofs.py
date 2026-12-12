"""Read public frames, signed decisions and display receipts, independently of the English readers.
python proofs.py FRESH VIEWER
"""
import gzip, hashlib, json, sys
from collections import Counter, defaultdict
from pathlib import Path

here=Path(__file__).resolve().parents[1]
fresh,viewer=map(Path,sys.argv[1:])
def read(p): return json.loads(p.read_bytes())
def sha(b): return hashlib.sha256(b).hexdigest()
def digest(v): return sha(json.dumps(v,separators=(',',':')).encode())
def corpus(n): return json.loads(gzip.decompress((viewer/f'reviews-c{n}.json.gz').read_bytes()))
def one(p): return [i+1 for i in p]
def rect(grid,x,y,w,h): return [row[x:x+w] for row in grid[y:y+h]]
def point(r): return list(map(r['command']['data'].get,('x','y')))

def squares(frame,ink):
    # Exact connected components, not every two by two subwindow in a larger region.
    todo={(x,y) for y,row in enumerate(frame) for x,v in enumerate(row) if v==ink}
    found=[]
    while todo:
        group=set()
        work=[todo.pop()]
        while work:
            x,y=work.pop()
            group.add((x,y))
            for p in ((x+1,y),(x-1,y),(x,y+1),(x,y-1)):
                if p in todo:
                    todo.remove(p)
                    work.append(p)
        x,y=min(group)
        if group=={(x,y),(x+1,y),(x,y+1),(x+1,y+1)}: found.append([x+1,y+1])
    return sorted(found)

def remote(r,f,b,a):
    facts=r['receipt']['nativeCheck']['observationFacts']
    assert facts['kind']=='relay_pair'
    def poses(key): return {p['ink']:p['cell'] for p in facts[key]}
    old,new=poses('prior'),poses('pieces')
    actor=f['actor']
    assert old[actor]==f['from'] and new[actor]==f['to'] and set(old)==set(new)
    partner,=set(old)-{actor}
    # Find the unique alignment of all four crosses in the two public images.
    def tile(frame,p,u,v): return sum(rect(frame,3*p[0]+u,3*p[1]+v,3,3),[])
    def cross(t,i):
        return len(t)==9 and t[4]==i and sum(t[j]==i for j in (1,3,5,7))>=3 and all(t[j]!=i for j in (0,2,6,8))
    offset,=[(u,v) for u in range(3) for v in range(3)
             if all(cross(tile(frame,pos,u,v),ink) for frame,ps in ((b,old),(a,new)) for ink,pos in ps.items())]
    def at(frame,p): return tile(frame,p,*offset)
    e=f['relay']['future']
    assert not e['remaining'] and e['command']==f['command']=='ACTION'+str(r['command']['id'])
    push=e['kind']=='support'
    target=e['at'] if push else f['reflection']['landings'][0]
    t,z=at(b,target),at(a,target)
    assert len(t)==len(z)==9 and t!=z
    gates=[]
    for gate in facts['gates']:
        g=gate['cell']
        changed=gate['before']!=gate['after']
        assert changed==(at(b,g)!=at(a,g))
        gates.append([one(g),gate['before'],gate['after']])
    if push:
        assert target==[2*j-i for i,j in zip(old[actor],new[actor])]
        assert old[partner]==new[partner] and len(set(t))==1 and len(set(z))==2
        assert all(v==z[i%2] for i,v in enumerate(z))
        effect='checkerboard, bearing capacity untested'
    else:
        assert old[actor]==new[actor] and r['command']['id']==5
        assert r['summary']['reasoning']['expected']==dict(kind='action',verb='reach',
            object=dict(kind='site',column=f['from'][0]+1,row=f['from'][1]+1,unit='cell'))
        if 'shift' in facts:
            assert at(b,facts['shift']['from'])==z and facts['shift']['to']==target
            effect='transferred pattern'
        elif old[partner]!=new[partner]:
            assert new[partner] in f['reflection']['landings']
            effect='partner moved' if target==new[partner] else 'partner moved, reciprocal identity unknown'
        else:
            assert len(gates)==1 and not gates[0][1] and t[4]!=z[4]
            effect='opened' if gates[0][2] else 'still closed'
    return dict(actor=[one(old[actor]),one(new[actor])],partner=[one(old[partner]),one(new[partner])],
                target=one(target),gates=gates,effect=effect)

def check(game,r,context):
    n=r['sequence']
    f=r['summary']['choice']['facts']
    b,a=[r[k]['frame'] for k in ('publicBefore','publicAfter')]
    frames=r['publicAfter']['frames']
    assert a==frames[-1] and len(frames)==r['receipt']['frameCount']
    if game=='RECR':
        prev=context[n-1]
        assert prev['publicBefore']['frame']==prev['publicAfter']['frame']==b
        x,y=point(r)
        assert r['receipt']['clickPosition']==[x,y] and f['target']['box']==[x,y,x+1,y+1]
        ink=f['target']['shape']['color']
        assert one([x,y]) in squares(b,ink) and frames==[b]
        assert r['publicBefore']['availableActionIds']==r['publicAfter']['availableActionIds']
        cmp=f['comparison']
        assert cmp['witnessedReturns']==cmp['alternativeReturns']==0
        alt=[f['peer']['command']['data'][k] for k in ('x','y')]
        assert cmp['alternative']=='ACTION6:%d,%d'%tuple(alt)
        assert b[alt[1]][alt[0]]==f['peer']['shape']['color']
        # Chronological check only. Never an input to Why or Check.
        assert point(context[n+1])==alt
        return dict(click=one([x,y]),oppositeCorner=[x+2,y+2],nextClick=one(alt),
                    otherArea=f['peer']['shape']['area'],unchanged=True)
    if game=='SS07': return remote(r,f,b,a)
    if game=='BP35':
        proof=r['receipt']['nativeCheck']['observationFacts']
        assert not proof['inverted'] and not proof['opened'] and proof['shift']==2
        window=rect(b,1,37,5,11)
        starts=[i for i in range(len(a)) if rect(a,1,i,5,11)==window]
        assert starts==[27] and proof['start']-proof['end']==proof['shift']*proof['width']
        return dict(pixelShift=starts[0]-37,logicalRowsUp=proof['shift'],reversalConfirmed=False)
    if game=='COLM':
        ink=b[2][37]
        initial=squares(b,ink)
        assert initial==[[38,3],[44,3]] and squares(a,ink)==[[35,9],[41,3],[47,3]]
        assert context[n-1]['command']['id']==1 and squares(context[n-1]['publicBefore']['frame'],ink)==initial
        return dict(before=initial,after=squares(a,ink),unique=False)
    if game=='CWSE':
        witness=f['preview']['witness']
        prior=context[8]
        assert prior['decisionRef']==witness['before'] and prior['summary']['reasoning']['evidenceRef']==witness['after']
        assert prior['level']==2 and r['level']==3
        assert point(prior)==[61,55] and point(r)==[55,49]
        def patch(frame,x,y): return rect(frame,x-1,y-1,3,3)
        assert patch(b,49,55)==patch(a,55,49)!=patch(b,55,49)==patch(a,49,55)
        return dict(witness=8,firstClick=one(point(prior)),click=one(point(r)),exchangedPatches=True)
    assert game=='CATR' and point(r)==[10,47] and len(frames)==8
    for x in [10,31]:
        assert all(rect(frame,x,53,1,5)==[[10]]*5 for frame in [b,*frames])
    assert rect(b,10,45,1,5)==[[12]]*5 and rect(a,10,45,1,5)==[[10]]*5
    return dict(click=one(point(r)),targetRows=[46,50],lowerColumns=[11,32],verifiedFrames=len(frames))

ledger=read(here/'verdicts.json')
planned=read(here.parent/'campaign-11/checks/proofs.json')['display']['fullyOrange']
cases=read(viewer/'field-review-viewer.json')['cases']
by_id={(r['game'],r['sequence']):r for r in cases}
rows=defaultdict(list)
for item in ledger: rows[item['game'],item['sequence']].append(item)
assert len(ledger)==84 and len(rows)==28 and len(by_id)==3888
result={'coordinates':'one-based column, row'}
for game,actions in planned.items():
    archive=fresh/game/'native.jsonl.audit.jsonl.gz'
    context={}
    for line in gzip.open(archive):
        r=json.loads(line)
        if r['kind']!='action': continue
        n=r['sequence']
        if n in actions or n-1 in actions or n+1 in actions or (game=='CWSE' and n==8): context[n]=r
        if n>max(actions):break
    checks={}
    for n in actions:
        r=context[n]
        fields=rows.pop((game,n))
        assert {v['channel'] for v in fields}=={'reason','expectation','result'}
        for v in fields:
            assert v['beforeHash']==digest(r['publicBefore']['frame']) and v['sourceSha']==r['sourceSha']
            displayed=by_id[game,n]['expected'][v['channel']]
            assert displayed['variant']=='exact-'+v['signature'] and v['composedHash']==sha(displayed['text'].encode())
            if v['channel']=='result':
                assert v['afterHash']==digest(r['publicAfter']['frame']) and v['animationHash']==digest(r['publicAfter']['frames'])
            else:
                assert all(k not in v for k in ('after','afterHash','animationHash'))
        checks[n]=check(game,r,context)
    result[game]=dict(archiveSha256=sha(archive.read_bytes()),checks=checks)
assert not rows
orange={k:[f for f,x in v['expected'].items() if x['status']=='prewritten'] for k,v in by_id.items()}
hist=Counter(map(len,orange.values()))
assert hist=={0:2673,1:1025,2:190} and sum(map(len,orange.values()))==1405
def decisive(stage):
    moments=[(g,t) for g,steps in corpus(stage)['traces'].items() for t in steps]
    assert len(moments)==1120 and all(t['hasDynamicTriplet'] and t['sourceChoiceRetained'] and t['priorEvidenceLinked'] for _,t in moments)
    if stage==12: assert all(t['allChannelsQualified']==(not orange[g,t['sequence']]) for g,t in moments)
    return sum(t['allChannelsQualified'] for _,t in moments)
decisions={(g,t['sequence']) for g,steps in corpus(12)['traces'].items() for t in steps}
double=[dict(game=g,sequence=n,level=by_id[g,n]['level'],fields=fs,decisive=(g,n) in decisions)
        for (g,n),fs in orange.items() if len(fs)==2]
result['display']=dict(decisiveWhiteC11=decisive(11),decisiveWhiteC12=decisive(12),
                       orangeFieldsPerAction={i:hist[i] for i in range(4)},fullyOrange={},
                       doubleOrangeDecisive=sum(row['decisive'] for row in double),doubleOrange=double)
print(json.dumps(result,indent=2))
