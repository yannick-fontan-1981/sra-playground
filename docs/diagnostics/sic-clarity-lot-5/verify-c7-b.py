"""Check the reviewed reasons from the native reader root. --rendered accepts a second Chromium root.
Use --baseline on C6 for a separate check of the commands, frames and earlier premises.
This script never generates a signature or authorizes a field.
"""
import argparse
from collections import Counter
import json
from pathlib import Path
from runpy import run_path

here = Path(__file__).resolve().parent
previous = run_path(str(here / 'verify-c5-b.py'))
coordinates, pack, labels = (previous[k] for k in ('coordinates', 'packed', 'LABEL'))
selected = {
    'SS06': [189, *range(316,325), *range(363,397), *range(401,405)],
    'SS08': [161, *range(184,193), *range(195,200), 206,207,210,211,212],
    'SS09': [*range(315,322),486,487,*range(502,510),*range(529,541)]
}
review = {(g,n) for g,ns in selected.items() for n in ns}

def verify(r, text, seen, previous_action, baseline):
    g, n = r['game'], r['sequence']
    c = r['summary']['choice']
    assert c == r['decision']['resolutionEvidence']['choice']
    f = c['facts']
    cap = c['capturedAt']
    assert (cap['level'],cap['observationRef'],cap['sequence'],cap['stepIndex']) == (
        r['level'],r['decisionRef'],n-1,f['index'])
    step = r['availableDecision']['proposal']['steps'][f['index']]
    assert f['command'] == step['action']['action_ref'] == 'ACTION'+str(r['command']['id'])
    assert step['actor'] == f['actor'] and r['receipt']['nativeCheck']['matched']
    end = f.get('to') or f['target']
    vector = [a-b for a,b in zip(end,f['from'],strict=True)]
    assert sum(map(abs,vector)) == 1
    witness, = [d['evidence'] for d in f['directions'] if d['action']==f['command'] and d['axis']==vector]
    assert witness in c['evidence'] and seen[witness] < n
    if c.get('continuation'):
        cont = c['continuation']
        assert cont['guard'] and cont['matched'] and seen[cont['observationRef']]==cont['action']<n
    # Independent visual reading on these three boards, including the selection notch.
    def tile(cell, after=False):
        frame = r['publicAfter' if after else 'publicBefore']['frame']
        x,y = cell
        return [frame[2+3*y+j//3][2+3*x+j%3] for j in range(9)]
    def body(cell, ink, after=False):
        return [tile(cell,after)[k] for k in [1,3,4,5,7]].count(ink)>=4
    assert body(f['from'],f['actor']) and body(end,f['actor'],True)
    out = dict(level=r['level'],actor=f['actor'],end=end,directionAt=seen[witness])
    coords = coordinates(text)
    if not baseline:
        assert labels[r['command']['id']] in text
        if 'to' in f:
            assert end in coords and 'should move' in text
    if 'relay' in f:
        route, future = f['relay'], f['relay']['future']
        assert not route['addedSupports'] and not route['movedLoads']
        if 'relay' in step:
            model = step['relay']
            k = model['actor']
            assert [model[p]['actors'][k] for p in ('before','after')] == [pack(f['from']),pack(end)]
        else:
            model = step['platform']
            assert [model[p]['actor'] for p in ('before','after')] == [pack(f['from']),pack(end)]
        if not baseline:
            s = f['relayStep']
            moving, = [p for p in s['pieces'] if p['ink']==f['actor']]
            assert (moving['from'],moving['to']) == (f['from'], end)
            remaining = s['remaining']
            assert 0 < remaining['moves'] < route['remaining'] and remaining['goal'] in route['goals']
            assert remaining['goal'] in route['finalActors']
            assert coords[:2] == [end,remaining['goal']] and f"{remaining['moves']} more move" in text
            out.update(remaining)
        if route.get('held'):
            control = route['held']['control']
            assert route['held']['before'] and route['held']['after'] and control not in (end,f['from'])
            if g=='SS08':
                peer, = [p for p in f['actors'] if p['ink']!=f['actor']]
                assert all(model[p]['actors'][1-k]==pack(control) for p in ('before','after'))
                assert peer['cell']==control and body(control,peer['ink']) and body(control,peer['ink'],True)
                if not baseline:
                    assert 'purple piece holds' in text
            else:
                assert all(pack(control) in model[p]['loads'] for p in ('before','after'))
            if not baseline:
                assert coords[2]==control and 'crossing may stay open if' in text
                if 'Space may transfer the load' in text:
                    assert future['objectFrom']==[control] and coords[3:]==[control,*future['objectTo']]
                    assert future['evidence'] in c['evidence'] and seen[future['evidence']]<n
                if 'test the contact' in text:
                    assert future['remaining']==1 and future['at']==end and coords[-1]==future['target']
            out['control']=control
        elif future['kind']=='transfer':
            assert future['evidence'] in c['evidence'] and seen[future['evidence']]<n
            if not baseline:
                t, = s['transfer']['pieces']
                assert t['ink']==f['actor'] and t['from']==future['at'] and t['to']==future['target']
                assert coords[2:]==[t['from'],t['to']] and 'Space may transfer it' in text
        else:
            assert future['remaining']==1 and future['at']==end and f['next']['command']==future['command']
            if not baseline:
                assert coords[2:]==future['objectFrom']+future['objectTo'] and 'Left may move the load' in text
    elif f.get('hydraulic'):
        trial=f['hydraulic']
        assert not trial['release'] and not trial['surfaces'] and not trial.get('responseEvidence')
        assert f['next']['to']==trial['control'] and end!=trial['control']
        if not baseline:
            assert coords==[end,trial['control']] and 'Check whether' in text
    elif f.get('alignment'):
        a, selection = f['alignment'], f['selection']
        assert selection['method']=='revise_repeated_return' and selection['selectedRank']>0
        assert selection['alternatives'][selection['selectedRank']]['kind']==f['kind']
        causes = selection['cause']
        assert all(ref in c['evidence'] and seen[ref]<n for ref in causes)
        assert max(Counter(ref.split(':frame:')[-1] for ref in set(causes)).values())>=3
        distance=lambda p:min(sum(abs(x-y) for x,y in zip(p,t,strict=True)) for t in f['unoccupied'])
        assert distance(a['stance'])-distance(a['destination'])==a['gain']
        assert len(set(tile(a['mirror'])))>1
        if not baseline:
            assert 'SIC revised the plan' in text or (f['index']>0 and '3 identical observations prompted this revision' in text)
            assert coords==[end]+([a['stance']] if end!=a['stance'] else [])+[a['mirror'],a['destination']]
        out['revision']=[seen[ref] for ref in causes]
    else:
        target=f['contact']['at']
        assert target==f['target'] and len(set(tile(target)))>1
        if len(f['actors'])==2:
            peer, = [p for p in f['actors'] if p['ink']!=f['actor']]
            assert peer['cell']==target and body(target,peer['ink'])
            if 'to' not in f:
                assert body([x+y for x,y in zip(target,vector)],peer['ink'],True)
            if not baseline:
                assert 'magenta piece' in text and 'object' not in text and target in coords
            out['partner']=peer['ink']
        else:
            assert f['next']['contact']==target and f['contact']['stance']==end
            if not baseline:
                assert 'pattern' in text and 'may test' in text and coords[-1]==target
                old = previous_action['summary']['choice']['facts'].get('next')
                changed = n>529 and old['command']!=f['command']
                assert bool(f.get('replacedContact'))==changed
                if changed:
                    prior = f['replacedContact']
                    assert prior['at']==old['contact']==coords[0] and prior['command']==old['command']
                    assert prior['evidence']==[previous_action['decisionRef'],r['decisionRef']]
                    assert all(ref in c['evidence'] for ref in prior['evidence'])
                    assert 'earlier plan included' in text
                    out['replaced']=prior['command']
    return out

def locate(root, game, native):
    options=[]
    for candidate in root.rglob(game+'-browser.json'):
        folder=candidate.parent
        if native and not (folder/'run.jsonl.audit.jsonl').is_file():
            continue
        options.append(folder)
    if len(options)!=1:
        raise ValueError((root,game,options))
    return options[0]

def fields_at(folder, game):
    return ({x['n']:x['fields'] for x in json.loads((folder/'fields.json').read_text()) if x['game']==game},
            {x['n']:x['fields'] for x in json.loads((folder/(game+'-browser.json')).read_text())})

def audit(args):
    from types import SimpleNamespace
    c6=run_path(str(here/'verify-c6-b.py'))
    transfers=previous['targets']()
    transfers.update({('SS06',n):{} for n in [*range(88,103),107,115]})
    assert len(transfers)==55 and len(c6['review'])==91
    all_seen=set()
    result={}
    sources=set()
    for g in selected:
        folder=locate(args.root,g,True)
        source=(folder/'source.sha').read_text().strip()
        sources.add(source)
        fields,initial=fields_at(folder,g)
        prev, seen, earlier=None, {}, {}
        if args.rendered:
            panel=locate(args.rendered,g,False)
            assert source==(panel/'source.sha').read_text().strip()
            final,browser=fields_at(panel,g)
        else:
            final,browser=fields,initial
        with (folder/'run.jsonl.audit.jsonl').open('rb') as stream:
            for line in stream:
                r=json.loads(line)
                if r.get('kind')!='action' or r['game']!=g:continue
                n=r['sequence']
                key=(g,n)
                if key in review or key in transfers or key in c6['review']:
                    assert key not in all_seen and r['sourceSha']==source
                    all_seen.add(key)
                    items=fields[n]
                    text=items[0]['options'][0]['text']
                    assert text!=items[0]['legacy']
                    try:
                        if key in review:
                            item=verify(r,text,seen,prev,args.baseline)
                            result.setdefault(g,{})[n]=item
                        elif key in transfers:
                            previous['check'](r,final[n],browser[n],transfers[key],earlier,
                                SimpleNamespace(baseline=False,campaign6=True,published=bool(args.rendered)))
                        else:
                            # A proven route revision can precede the full C6 move. Validate
                            # its two tiles and its timing before checking the unchanged suffix.
                            core=text
                            choice=r['summary']['choice']
                            revision=choice['facts'].get('routeChange')
                            if revision:
                                assert not revision['retry'] and c6['review'][key]=='alignment'
                                start,after,current=revision['evidence']
                                assert all(ref in choice['evidence'] for ref in (start,after,current))
                                assert seen[start]<seen[after]==n-1 and after==current==r['decisionRef']
                                x,y=revision['at']
                                pixels=','.join(str(r['publicBefore']['frame'][2+3*y+i//3][2+3*x+i%3]) for i in range(9))
                                assert pixels==revision['current']==revision['observed']!=revision['expected']
                                oldStep=prev['availableDecision']['proposal']['steps'][prev['summary']['choice']['facts']['index']+1]
                                assert oldStep['tile']==revision['expected'] and oldStep['to']==f'{x},{y}'
                                lead=f'The pattern at row {y+1}, column {x+1} changed, so SIC revised the route. '
                                assert text.startswith(lead)
                                core=text[len(lead):]
                            c6['verify'](r,core,c6['review'][key],seen)
                        if args.rendered:
                            for i,f in enumerate(items):
                                assert f['legacy']==final[n][i]['legacy'] and f['options']==final[n][i]['options']
                                assert browser[n][i][2].removeprefix('Prewritten explanation · ')==final[n][i]['display']['text']
                            assert browser[n][0][1:]==['composed_qualified',text,'rgb(227, 225, 223)']
                    except Exception as e:
                        raise ValueError((g,n)) from e
                native=r['receipt'].get('nativeCheck') or {}
                ref=native.get('observationRef')
                if ref:
                    seen[ref]=n
                    earlier[ref]=n,r['command']['id'],native.get('matched')
                prev=r
    assert len(sources)==1 and all_seen==review | set(transfers) | set(c6['review'])
    assert len(all_seen)==len(review)+146
    if args.out:args.out.write_text(json.dumps(result,separators=(',',':'))+'\n')
    print('Verified', {g:len(a) for g,a in result.items()}, 'and 55 transfers + 91 approaches from C6')

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('root',type=Path)
    parser.add_argument('--out',type=Path)
    mode=parser.add_mutually_exclusive_group()
    mode.add_argument('--baseline',action='store_true')
    mode.add_argument('--rendered',type=Path)
    audit(parser.parse_args())
