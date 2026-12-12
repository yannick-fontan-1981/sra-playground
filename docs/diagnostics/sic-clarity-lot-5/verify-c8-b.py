"""Check relay decisions on unzipped reader groups or retained reader/verified ZIPs.
Usage: python verify-c8-b.py native [--rendered native] [--out file.json].
Use --baseline for the C7 comparison only. Never authorizes any field.
"""
import argparse
import json
import re
import zipfile
from collections import Counter
from pathlib import Path

why = {'SS06':[*range(255,261),*range(268,274),309,335,336], 'SS08':[94,95,96,110,128,148]}
poses = {'SS06':[261,262,267,274,275,297,325,326,334,337,338],
         'SS08':[97,98,100,105,106,107,108,109,116,120,121,123,125,130,131,132,138,143,149,150]}
exchanges = {'SS06':[], 'SS08':[111,129]}
pushes = {'SS06':[310,311,312,313], 'SS08':[]}
colors = {8:'red',12:'orange',15:'purple'}
labels = {1:'Up',2:'Down',3:'Left',4:'Right',5:'Space',6:'Click'}


def group(root, g):
    paths = list(root.rglob(g+'-browser.json'))
    if not paths:
        paths = [zipfile.Path(z, g+'/') for z in sorted(root.glob('verified-*.zip'))
                 if g+'/fields.json' in zipfile.ZipFile(z).namelist()]
        if not paths:
            paths = [zipfile.Path(z) for z in root.glob('reader-'+g+'-1.zip')]
    else:
        paths = [p.parent for p in paths]
    folder, = paths
    fields = {r['n']:r['fields'] for r in json.loads((folder/'fields.json').read_bytes()) if r['game']==g}
    browser = {r['n']:r['fields'] for r in json.loads((folder/(g+'-browser.json')).read_bytes())}
    sha = (folder/'source.sha').read_text().strip()
    return folder,fields,browser,sha


def coords(text):
    return [[int(x)-1,int(y)-1] for y,x in re.findall(r'row (\d+), column (\d+)',text)]


def tile(frame,at):
    # Independent registration for these two public boards. Do not copy
    # forecast grid dimensions from the candidate's certificate.
    x,y=at
    assert min(x,y)>=0
    return [frame[2+3*y+k//3][2+3*x+k%3] for k in range(9)]


def body(frame, at, ink, active):
    raw=tile(frame,at)
    return Counter(raw[i] for i in [1,3,4,5,7])==Counter([ink]*4+[0 if active else ink])


def verify(r,fields,seen,prior,baseline):
    g,n=r['game'],r['sequence']
    targets = (0,) if n in why[g] else (1,) if n in pushes[g] else (1,2)
    c=r['summary']['choice']
    assert c==r['decision']['resolutionEvidence']['choice']
    f,cap=c['facts'],c['capturedAt']
    native=r['receipt']['nativeCheck']
    assert native['matched'] is True and native['observationRef'] not in seen
    assert cap['level']==r['level'] and cap['observationRef']==r['decisionRef']
    assert cap['sequence']==n-1 and cap['stepIndex']==f['index']
    assert prior['sequence']==n-1 and prior['publicAfter']['frame']==r['publicBefore']['frame']
    assert f['command']=='ACTION'+str(r['command']['id'])
    steps=r['availableDecision']['proposal']['steps']
    step=steps[f['index']]
    assert step['action']['action_ref']==f['command'] and step['actor']==f['actor']
    if c.get('continuation'):
        cont=c['continuation']
        assert cont['matched'] and cont['guard'] and seen[cont['observationRef']]==cont['action']<n
    before=r['publicBefore']['frame']
    after=r['publicAfter']['frame']
    frames=r['publicAfter']['frames']
    assert frames and frames[-1]==after
    selecting='select' in f
    contact=n in pushes[g] or n in exchanges[g]
    if contact:
        model=step['relay']
        k=model['actor']
        actor=f['actor']
        peer,=[a['ink'] for a in f['actors'] if a['ink']!=actor]
        def unpack(z): return [z%64,z//64]
        pieces=[dict(ink=actor if k==i else peer, **{
            side:unpack(model[when]['actors'][i]) for side,when in [('from','before'),('to','after')]}) for i in range(2)]
    else:
        pieces=f['relayStep']['pieces']
        if selecting:
            # A click records the mark. The next planned displacement is
            # deliberately excluded from this return.
            pieces=[dict(a,to=a['from']) for a in pieces]
    assert len(pieces)==len({a['ink'] for a in pieces})==2
    for a in pieces:
        assert body(before,a['from'],a['ink'],a['ink']==f['actor'])
    recipient=f.get('select',f['actor'])
    def holds(board):
        return all(body(board,a['to'],a['ink'],a['ink']==recipient)
                   and (a['from']==a['to'] or not body(board,a['from'],a['ink'],a['ink']==recipient)) for a in pieces)
    first=next(i for i,frame in enumerate(frames,1) if holds(frame))
    assert holds(after)
    if not contact or (n in exchanges[g] and not baseline):
        proof=native['observationFacts']
        assert proof['beforeRef']==r['decisionRef'] and proof['afterRef']==native['observationRef']
        assert proof['positions']==pieces and proof['mark']==0 and proof['index']+1==first
        assert not proof.get('other')
    out={'level':r['level'],'command':r['command']['id'],'frame':first,'positions':pieces}
    texts=[x['options'][0].get('text','') for x in fields]
    why_text,check,observed=texts
    if not baseline:
        for i in targets:
            assert texts[i] and texts[i]!=fields[i]['legacy']
    if n in why[g]:
        end=f['to']
        axis=[a-b for a,b in zip(end,f['from'])]
        assert sum(map(abs,axis))==1
        ref,=[d['evidence'] for d in f['directions'] if d['action']==f['command'] and d['axis']==axis]
        assert ref in c['evidence'] and seen[ref]<n
        route=f['relay']
        assert not route['addedSupports'] and not route['movedLoads']
        remain=f['relayStep']['remaining']
        assert remain['goal'] in route['goals'] and remain['goal'] in route['finalActors']
        assert 0<remain['moves']<route['remaining']
        assert coords(why_text)[:2]==[end,remain['goal']] and f"{remain['moves']} more moves" in why_text
        assert labels[r['command']['id']]+' should move the '+colors[f['actor']]+' piece' in why_text
        future=route['future']
        if future['kind']=='transfer':
            pose,=f['relayStep']['transfer']['pieces']
            assert pose['ink']==f['actor'] and pose['from']==future['at'] and pose['to']==future['target']
            assert future['remaining']>0 and future['command']=='ACTION5'
            assert future['evidence'] in c['evidence'] and seen[future['evidence']]<n
            assert coords(why_text)[2:]==[pose['from'],pose['to']] and 'Space may transfer it' in why_text
            out['earlierTransfer']=seen[future['evidence']]
        else:
            nxt=f['next']
            assert future['kind']=='contact' and future['remaining']==1 and future['command']==nxt['command']
            assert future['at']==nxt['from']==end and future['objectFrom']==[nxt['to']]==[future['target']]
            if not baseline:
                if future['objectTo']==[end]:
                    assert 'may exchange their positions with '+labels[int(nxt['command'][-1])] in why_text
                    assert coords(why_text)[2:]==[nxt['to']]
                else:
                    assert f['command']==nxt['command']=='ACTION2' and 'repeat Down to move the load' in why_text
                    assert coords(why_text)[2:]==future['objectFrom']+future['objectTo']
            out['proposedContact']=future
    elif contact:
        future=f['relay']['future']
        assert future['remaining']==0 and future['command']==f['command']
        assert future['at']==f['from'] and future['target']==f['to']
        src,=future['objectFrom']
        dst,=future['objectTo']
        assert src==f['to'] and (dst==f['from'])==(n in exchanges[g])
        assert (f['relay'].get('swap')=='object')==(n in exchanges[g])
        lost,gained=[set(model[a]['loads'])-set(model[b]['loads']) for a,b in [('before','after'),('after','before')]]
        assert list(map(unpack,lost))==[src] and list(map(unpack,gained))==[dst]
        pattern=tile(before,src)
        assert len(set(pattern))>1 and pattern!=tile(before,dst)
        assert tile(frames[first-1],dst)==tile(after,dst)==pattern and tile(after,src)!=pattern
        out.update(load=[src,dst],pattern=pattern)
        if not baseline:
            assert f['forecast']['actors']==pieces
            assert coords(check)==[f['from'],src,src,dst,pieces[1-k]['from']]
            assert 'while the load moves' in check and colors[peer]+' piece stays' in check
            if n in exchanges[g]:
                assert coords(observed)[-2:]==[dst,src] and 'matched the earlier pattern' in observed
                assert 'did not confirm that a passage opened' in observed
                assert f'Frame {first} shows' in observed
    elif selecting:
        chosen,=[a['from'] for a in pieces if a['ink']==recipient]
        assert [(i-2)//3 for i in r['receipt']['clickPosition']]==chosen
        assert coords(check)==coords(observed)==[chosen]
        for t in [check,observed]:
            assert 'from the '+colors[f['actor']]+' piece to the '+colors[recipient]+' piece' in t
        assert 'white selection mark moved' in observed and 'Both pieces stayed' in observed
    else:
        expected=[p for a in pieces for p in ([a['from']] if a['from']==a['to'] else [a['from'],a['to']])]
        assert coords(check)==coords(observed)==expected
        assert f'Frame {first} shows' in observed
        for a in pieces:
            assert all(colors[a['ink']]+' piece' in t for t in [check,observed])
        if g=='SS08' and n==106:
            assert pieces[0]['from']==pieces[1]['to'] and pieces[1]['from']==pieces[0]['to']
    return out,targets


def audit(args):
    output={}
    sources=set()
    counts=Counter()
    for g in why:
        root,fields,initial,source=group(args.root,g)
        sources.add(source)
        final,browser=fields,initial
        if args.rendered:
            _,final,browser,sha=group(args.rendered,g)
            assert sha==source
        selected=set(why[g]+poses[g]+pushes[g]+exchanges[g])
        output[g]={}
        seen,prev={},None
        with (root/'run.jsonl.audit.jsonl').open('rb') as stream:
            for line in stream:
                r=json.loads(line)
                if r.get('kind')!='action' or r['game']!=g:continue
                n=r['sequence']
                if n in selected:
                    try:
                        assert r['sourceSha']==source and n not in output[g]
                        record,targets=verify(r,fields[n],seen,prev,args.baseline)
                        output[g][n]=record
                        counts.update(targets)
                        for i,f in enumerate(fields[n]):
                            assert f['legacy']==final[n][i]['legacy'] and f['options']==final[n][i]['options']
                            assert browser[n][i][2].removeprefix('Prewritten explanation · ')==final[n][i]['display']['text']
                            if i in targets and args.rendered:
                                assert browser[n][i][1:]==['composed_qualified',f['options'][0]['text'],'rgb(227, 225, 223)']
                    except Exception as e:
                        raise ValueError((g,n)) from e
                ref=(r['receipt'].get('nativeCheck') or {}).get('observationRef')
                if ref:seen[ref]=n
                prev=r
        assert set(output[g])==selected
    assert len(sources)==1 and counts=={0:21,1:37,2:33}
    print('Relay checks', {g:len(rows) for g,rows in output.items()},dict(counts))
    if args.out:args.out.write_text(json.dumps(output,separators=(',',':'))+'\n')


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('root',type=Path)
    parser.add_argument('--out',type=Path)
    mode=parser.add_mutually_exclusive_group()
    mode.add_argument('--baseline',action='store_true')
    mode.add_argument('--rendered',type=Path)
    audit(parser.parse_args())
