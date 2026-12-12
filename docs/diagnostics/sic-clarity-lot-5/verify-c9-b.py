"""Read two complete native streams from L1, with optional Chromium comparison.
Same interface as verify-c8-b.py. Use --baseline on C8 to check visual
premises before composing. This audit never generates or accepts signatures.
"""
import argparse
from collections import Counter
import json
from pathlib import Path
from runpy import run_path

old = run_path(str(Path(__file__).with_name('verify-c8-b.py')))
group, coords, tile, body, colors, labels = (old[k] for k in ('group','coords','tile','body','colors','labels'))
review = {'SS06':[188,189,*range(255,261),*range(268,274),*range(309,317),325,326,*range(334,339)],
          'SS08':[*range(94,112),*range(116,133),*range(138,151),160,218,337,338,381,390,391,392]}
align = {'SS06':{325,337}, 'SS08':{97,102,120,149}}
pushes = {310,311,312,313}
swap = {119,122}
failed = {102,117,139}
reflection = {108,131}


def actor_check(before, after, frames, pieces, active):
    for p in pieces:
        assert body(before,p['from'],p['ink'],p['ink']==active)
    def both(board):
        return all(body(board,p['to'],p['ink'],p['ink']==active) and
                   (p['from']==p['to'] or not body(board,p['from'],p['ink'],p['ink']==active)) for p in pieces)
    assert both(after) and frames[-1]==after
    assert next(i for i,frame in enumerate(frames,1) if both(frame))==3


def verify(r, fields, seen, baseline):
    g,n = r['game'],r['sequence']
    c = r['summary']['choice']
    assert c==r['decision']['resolutionEvidence']['choice']
    f,cap = c['facts'],c['capturedAt']
    a = r['receipt']['nativeCheck']
    assert cap['sequence']==n-1 and cap['observationRef']==r['decisionRef']
    assert cap['level']==r['level'] and cap['stepIndex']==f['index']
    assert f['command']=='ACTION'+str(r['command']['id'])
    step = r['availableDecision']['proposal']['steps'][f['index']]
    assert step['actor']==f['actor'] and step['action']['action_ref']==f['command']
    if c.get('continuation'):
        prev = c['continuation']
        assert prev['matched'] and prev['guard'] and seen[prev['observationRef']]==prev['action']<n
    before, after, frames = r['publicBefore']['frame'],r['publicAfter']['frame'],r['publicAfter']['frames']
    proof = a.get('observationFacts') or {}
    fc = f.get('forecast',{})
    groups = {item['kind']:item for item in fc.get('groups',[])}
    why,check,observed = (x['options'][0].get('text','') for x in fields)
    out = dict(level=r['level'],criterion=c['criterion'],matched=a['matched'],command=r['command']['id'])
    targets = set()
    if (g,n) in {('SS06',188),('SS06',315),('SS08',160)}:
        report = proof['recheckedSupport']
        at = report['at']
        assert not a['matched'] and cap['stepIndex']>0
        assert at==f['to'] and report['pattern']==tile(before,at)
        assert report['later']==groups['support']['after']
        assert report['first']==[p for p in report['later'] if p!=at] and at in report['later']
        actor_check(before,after,frames,proof['positions'],f['actor'])
        assert 'Both positions matched' in observed and 'identified it from the recorded pattern' in observed
        out['rechecked']=at
    if (g,n)==('SS06',189):
        future=f['relay']['future']
        assert future['kind']=='contact' and future['remaining']>0
        assert future['objectFrom']!=[f['to']] and 'Left may move the load' in why and 'exchange' not in why
    if n in align[g] or g=='SS08' and n in reflection:
        move,=f['relayStep']['transfer']['pieces']
        future=f['relay']['future']
        assert future['kind']=='transfer' and future['command']==f['relayStep']['transfer']['command']=='ACTION5'
        assert future['evidence'] in c['evidence'] and seen[future['evidence']]<n
        out['transferProof']=seen[future['evidence']]
        if n in align[g]:
            assert c['criterion']=='actors.relay_alignment' and move['ink']==f['actor']
            assert f['to']==move['from'] and future['remaining']==1
            axis=[z-y for z,y in zip(f['to'],f['from'],strict=True)]
            ref,=[d['evidence'] for d in f['directions'] if d['action']==f['command'] and d['axis']==axis]
            assert seen[ref]<n and ref in c['evidence']
            assert coords(why)==[move['from'],f['from'],move['from'],move['to']]
            assert labels[r['command']['id']]+' should move the '+colors[f['actor']]+' piece' in why
            assert 'Space may project' in why
            if n!=102:
                assert a['matched'] and future['at']==f['to'] and future['target']==move['to']
                actor_check(before,after,frames,fc['actors'],f['actor'])
            else:
                # Space was only planned. Its selected body is not the
                # projected body. Do not invent a second immediate landing.
                assert future['at']==future['target']==[13,14] and move['to']==[14,11]
        else:
            assert a['matched'] and future['remaining']==0 and f['reflection']['visible']
            assert move['ink']!=f['actor'] and move in fc['actors']
            assert f['reflection']['evidence']==future['evidence'] and move['to'] in f['reflection']['landings']
            assert tile(before,move['to'])==[3,1,3,1,1,1,3,1,3]
            assert coords(why)==[move['to'],move['from'],move['to'],future['at']]
            assert 'visible outline' in why and 'orange piece stays' in why
            actor_check(before,after,frames,fc['actors'],f['actor'])
        targets.add(0)
    if g=='SS08' and n in failed:
        assert not a['matched'] and a['reason']=='actor_outcome_contradicted'
        peer,actor=fc['actors']
        assert peer['from']==peer['to'] and actor['ink']==f['actor']
        one,=groups['reflector']['before']
        two,=groups['reflector']['after']
        assert actor['to']==one and coords(check)==[peer['to'],actor['from'],one,one,two]
        assert 'orange piece stays' in check and 'purple piece moves' in check and 'reflector moves' in check
        assert len(set(tile(before,one)))>1 and tile(before,one)==tile(after,one)!=tile(after,two)
        targets.add(1)
        if n==102:
            pieces=[dict(peer,to=actor['from']),dict(actor,to=peer['from'])]
            actor_check(before,after,frames,pieces,actor['ink'])
            assert tile(frames[0],one)!=tile(before,one) and tile(frames[2],one)==tile(before,one)
            if not baseline:
                assert proof['positions']==pieces and proof['index']==2
                assert proof['detail']==dict(kind='reversed',expected=one)
                assert coords(observed)==[one,peer['from'],peer['from'],actor['from'],one]
                assert 'Frame 3 shows that both pieces exchanged their positions' in observed
                assert 'earlier pattern of the reflector' in observed and 'must revise' in observed
            targets.add(2)
            out['positions']=pieces
        else:
            assert before==after and 'Its predicted position' in fields[2]['legacy']
    if g=='SS06' and n in pushes or g=='SS08' and n in swap:
        assert a['matched']
        pieces=fc['actors']
        actor,=[p for p in pieces if p['ink']==f['actor']]
        peer,=[p for p in pieces if p['ink']!=f['actor']]
        assert peer['from']==peer['to']
        actor_check(before,after,frames,pieces,actor['ink'])
        loads=groups['load']
        src,=[p for p in loads['before'] if p not in loads['after']]
        dst,=[p for p in loads['after'] if p not in loads['before']]
        assert actor['to']==src and coords(check)==[actor['from'],src,src,dst,peer['from']]
        pattern=tile(before,src)
        assert len(set(pattern))>1 and pattern!=tile(before,dst)
        assert pattern==tile(after,dst)==tile(frames[2],dst) and tile(after,src)!=pattern
        if n in pushes:
            assert src==[12,n-305] and dst==[12,n-304]
            x,y=2+3*src[0],2+3*src[1]
            for j,frame in enumerate(frames,1):
                assert [v for row in frame[y+j:y+j+3] for v in row[x:x+3]]==pattern
                assert body(frame,peer['from'],peer['ink'],False)
            gates=[[10,9],[15,13]]
            assert [p['at'] for p in fc['fields'] if p['kind']=='passage' and p['before'] and p['after']]==gates
            for board in [before,*frames,after]:
                assert tile(board,gates[0])==[7,3,7,0,3,0,7,0,7]
                assert tile(board,gates[1])==[7,10,7,3,3,10,7,10,7]
            if not baseline:
                assert proof['positions']==pieces and proof['index']==2
                assert proof['detail']==dict(kind='push',**{'from':src},to=dst,passages=gates)
                assert coords(observed)==[actor['from'],src,src,dst,peer['from'],*gates]
                assert 'Frame 3 shows' in observed and 'pattern of the load moved' in observed
                assert 'red piece stayed' in observed and 'stayed open' in observed
            out['passages']=gates
        else:
            assert actor['from']==dst and f['relay']['swap']=='object'
            assert proof['positions']==pieces and proof['index']==2 and coords(observed)[-2:]==[dst,src]
            assert 'Frame 3 shows' in observed and 'did not confirm that a passage opened' in observed
            targets.add(1)
        out['load']=[src,dst]
        targets.add(2)
    if 2 in targets and not baseline:
        assert proof['beforeRef']==r['decisionRef'] and proof['afterRef']==a['observationRef']
    out['fields']=sorted(targets)
    return out


def audit(args):
    output, sources, counts = {},set(),Counter()
    for g,selected in review.items():
        root,fields,browser,sha=group(args.root,g)
        final=fields
        if args.rendered:
            _,final,browser,other=group(args.rendered,g)
            assert other==sha
        sources.add(sha)
        output[g]={}
        seen,prev={},None
        with (root/'run.jsonl.audit.jsonl').open('rb') as stream:
            for line in stream:
                r=json.loads(line)
                if r.get('kind')!='action' or r['game']!=g:continue
                n=r['sequence']
                if n in selected:
                    try:
                        assert n not in output[g] and r['sourceSha']==sha
                        assert prev['sequence']==n-1 and prev['publicAfter']['frame']==r['publicBefore']['frame']
                        record=verify(r,fields[n],seen,args.baseline)
                        output[g][n]=record
                        counts.update(record['fields'])
                        assert len(fields[n])==len(final[n])==len(browser[n])==3
                        for i,f in enumerate(fields[n]):
                            assert f['legacy']==final[n][i]['legacy'] and f['options']==final[n][i]['options']
                            assert browser[n][i][2].removeprefix('Prewritten explanation · ')==final[n][i]['display']['text']
                            if i in record['fields'] and args.rendered:
                                assert browser[n][i][1:]==['composed_qualified',f['options'][0]['text'],'rgb(227, 225, 223)']
                    except Exception as exc:
                        raise ValueError((g,n)) from exc
                ref=(r['receipt'].get('nativeCheck') or {}).get('observationRef')
                if ref:seen[ref]=n
                prev=r
        assert list(output[g])==selected
    assert len(sources)==1 and counts=={0:8,1:5,2:7}
    print('Relay review', {g:len(rows) for g,rows in output.items()},dict(counts))
    if args.out:args.out.write_text(json.dumps(output,separators=(',',':'))+'\n')


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('root',type=Path)
    parser.add_argument('--out',type=Path)
    mode=parser.add_mutually_exclusive_group()
    mode.add_argument('--baseline',action='store_true')
    mode.add_argument('--rendered',type=Path)
    audit(parser.parse_args())
