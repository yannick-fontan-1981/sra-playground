"""Read native reader ZIPs. Use --rendered for the corresponding verified ZIPs. Verify actual decisions before checking the panel.
--baseline checks the 36 exclusions and two additional cases in campaign 4.
--published requires the new Why to be displayed by Chromium for all requested decisions.
"""
import argparse
from collections import Counter
import json
from pathlib import Path
import re
from runpy import run_path
import zipfile

HERE = Path(__file__).resolve().parent
VERIFY_FRAMES = run_path(str(HERE/'verify-relay-c4.py'))['verify']
LABEL = {1: 'Up', 2: 'Down', 3: 'Left', 4: 'Right', 5: 'Space'}


def coordinates(text):
    return [[int(x)-1, int(y)-1] for y,x in re.findall(r'row (\d+), column (\d+)',text)]


def packed(p):
    return p[0]+64*p[1]


def targets():
    rows = json.loads((HERE/'campagne-4-positions.json').read_text())['route']
    selected = {(g,int(n)):r for g,group in rows.items() for n,r in group.items() if not r['samePremises']}
    assert Counter(g for g,_ in selected) == {'SS08':9,'SS09':27}
    return {**selected,('SS06',87):{},('SS06',116):{}}



def counterchecks(row, fields):
    # Re-read the two masks in public images independently of the HTML.
    # A matched frame alone cannot confirm a load, a pattern or a gate.
    check, observed = [f['options'][0]['text'] for f in fields[1:]]
    evidence = VERIFY_FRAMES(row, [observed], False)
    addresses = [p for a in evidence['positions'] for p in
                 ([a['from']] if a['from']==a['to'] else [a['from'],a['to']])]
    assert coordinates(check)[:3] == addresses
    assert coordinates(observed)[:3] == addresses
    assert f"Frame {evidence['frame']} shows" in observed
    f = row['summary']['choice']['facts']['forecast']
    changed = [g for g in f['groups'] if sorted(g['before'])!=sorted(g['after'])]
    switches = [g for g in f['fields'] if g['before']!=g['after']]
    if changed:
        group, = changed
        old, = [p for p in group['before'] if p not in group['after']]
        new, = [p for p in group['after'] if p not in group['before']]
        assert coordinates(check)[3:] == [old,new]
        assert {'subject':'pattern','reflector':'reflector'}[group['kind']]+' moves from' in check
        grid = row['receipt']['nativeCheck']['observationFacts']['grid']
        p = grid['pitch']
        dx, dy = grid['phase']
        def tile(board,cell):
            x,y = cell
            assert x>=0 and y>=0
            return tuple(board[dy+p*y+i//p][dx+p*x+i%p] for i in range(p*p))
        pattern = tile(row['publicBefore']['frame'],old)
        def shifted(board):
            return tile(board,new)==pattern and tile(board,old)!=pattern
        assert tile(row['publicBefore']['frame'],new)!=pattern and shifted(row['publicAfter']['frame'])
        assert next(i for i,a in enumerate(row['publicAfter']['frames'],1) if shifted(a))==evidence['frame']
    if switches:
        assert evidence['gates']==14 and evidence['firstGate']==4
        for direction,opened in [('open',True),('close',False)]:
            cells = sorted(s['at'] for s in switches if s['after']==opened)
            assert len(cells)==7 and cells==[[cells[0][0],i] for i in range(7,14)]
            assert f'7 passages {direction} in column {cells[0][0]+1}, rows 8–14' in check
    return dict(frame=evidence['frame'], matched=evidence['matched'], changes=[q['kind'] for q in changed],
                switches=len(switches))


def check(row, fields, browser, initial, seen, args):
    choice = row['summary']['choice']
    assert choice == row['decision']['resolutionEvidence']['choice']
    f = choice['facts']
    step = row['availableDecision']['proposal']['steps'][f['index']]
    t = choice['capturedAt']
    assert t['observationRef']==row['decisionRef'] and t['sequence']+1==row['sequence'] and t['stepIndex']==f['index']
    assert step['actor']==f['actor'] and step['relay']['action']==f['command']=='ACTION'+str(row['command']['id'])
    who = step['relay']['actor']
    assert step['relay']['before']['actors'][who]==packed(f['from'])
    assert step['relay']['after']['actors'][who]==packed(f['to'])
    assert f['to']!=f['from']
    assert [k['field'] for k in fields]==['reason','expectation','result']
    for field,shown in zip(fields,browser,strict=True):
        panel = field['display']
        assert shown[:2]==[field['field'],panel['status']]
        assert shown[2].removeprefix('Prewritten explanation · ')==panel['text']
    reason = fields[0]
    old = reason['legacy']
    alignment = re.search(r'later reflection needs the ([a-z ]+?) piece aligned at',old)
    assert alignment and len(coordinates(old))==1
    origin, = coordinates(old)
    record = dict(level=row['receipt']['fromLevel'], nextCell=f['to'], origin=origin,
                  display=[j[1] for j in browser], actor=f['actor'])
    if initial is not None:
        record.update(counterchecks(row, fields))
    step_facts = f.get('relayStep',{})
    if initial:
        assert initial['to']==f['to'] and initial['level']==record['level']
        assert step_facts['remaining']==dict(goal=initial['goal'],moves=initial['moves'])
    if args.baseline:
        assert browser[0][1]=='prewritten'
        text, = (o['text'] for o in reason['options'] if o.get('text'))
        if initial:
            assert coordinates(text)==[initial['to'],initial['goal']]
        return record
    future = step_facts['laterTransfer']
    body = future['piece']
    assert f['forecast']['actors']==step_facts['pieces'] and len(step_facts['pieces'])==2
    current = step_facts['pieces'][who]
    assert current=={'ink':f['actor'],'from':f['from'],'to':f['to']}
    partner = step_facts['pieces'][1-who]
    assert partner['ink']!=f['actor'] and partner['from']==partner['to']
    assert body['ink']==current['ink'] and body['from']==origin and body['to']!=origin
    route = f['relay']
    offset = future['offset']
    assert 0 < offset < route['remaining']
    assert future['evidence'] in choice['evidence']
    earlier, trigger, matched = seen[future['evidence']]
    assert matched is True and earlier<row['sequence'] and future['command']=='ACTION'+str(trigger)
    # Only the executable prefix is archived in availableDecision. If the
    # transfer lies inside that prefix, independently compare the named body.
    suffix = row['availableDecision']['proposal']['steps'][f['index']:]
    prefix = [s['relay'] for s in suffix if 'relay' in s]
    if offset < len(prefix):
        projected = prefix[offset]
        assert projected['action']==future['command'] and packed(body['to']) in projected['projected']
        assert projected['before']['actors'][who]==packed(origin) and projected['after']['actors'][who]==packed(body['to'])
    moves,goal = step_facts['remaining']['moves'], step_facts['remaining']['goal']
    assert 0<moves<route['remaining'] and goal in route['goals'] and route['finalActors'][who]==goal
    # Distinguish a transfer onto the final goal from a visit followed by
    # a departure. The first projected event in the group may concern a load.
    assert origin != goal
    if body['to']==goal:
        assert offset == route['remaining']-1
    assert all(part['after']['actors'][who]!=packed(goal) for part in prefix[:-1])
    assert len(prefix)==route['remaining'] or prefix[-1]['after']['actors'][who]!=packed(goal)
    if args.campaign6:
        option, = (o for o in reason['options'] if ' may transfer it from ' in o.get('text',''))
        text = option['text']
        assert LABEL[row['command']['id']]+' should move the '+alignment[1]+' piece to ' in text
        assert f'It needs {moves} more move' in text
        assert LABEL[trigger]+' may transfer it from ' in text
        assert coordinates(text)==[current['to'],goal,origin,body['to']]
    else:
        option, = (o for o in reason['options'] if ' may transfer the piece to ' in o.get('text',''))
        text = option['text']
        assert LABEL[row['command']['id']]+' should move the '+alignment[1]+' piece to ' in text
        assert f'It needs {moves} remaining move' in text
        assert LABEL[trigger]+' may transfer the piece to ' in text and ' if it is at ' in text
        assert coordinates(text)==[current['to'],goal,body['to'],origin]
    if args.published:
        assert browser[0][1:] == ['composed_qualified',text,'rgb(227, 225, 223)']
    return dict(record, moves=moves,goal=goal,triggerAt=earlier,offset=offset,landing=body['to'],
                inPrefix=offset<len(prefix),key=option['key'])


def rendered(paths,requested):
    panels = {}
    for path in paths:
        with zipfile.ZipFile(path) as z:
            for game in {g for g,_ in requested}:
                root = game+'/'
                if root+'fields.json' not in z.namelist():
                    continue
                assert game not in panels
                panels[game] = (z.read(root+'source.sha'),
                    {r['n']:r['fields'] for r in json.load(z.open(root+'fields.json'))},
                    {r['n']:r['fields'] for r in json.load(z.open(root+game+'-browser.json'))})
    return panels


def audit(path,args,requested,panels):
    with zipfile.ZipFile(path) as z:
        paths = [name for name in z.namelist() if Path(name).name=='run.jsonl.audit.jsonl']
        assert paths
        for name in paths:
            root = name[:-len('run.jsonl.audit.jsonl')]
            fields = {(r['game'],r['n']):r['fields'] for r in json.load(z.open(root+'fields.json'))}
            codes = {g for g,_ in fields}.intersection(g for g,_ in requested)
            browser = {(g,r['n']):r['fields'] for g in codes for r in json.load(z.open(root+g+'-browser.json'))}
            if args.rendered:
                for game in codes:
                    source, assessed, shown = panels[game]
                    assert source.strip() == z.read(root+'source.sha').strip()
                    for n,group in assessed.items():
                        for earlier,final in zip(fields[game,n],group,strict=True):
                            assert earlier['legacy']==final['legacy'] and earlier['options']==final['options']
                        fields[game,n] = group
                        browser[game,n] = shown[n]
            seen = {g:{} for g in codes}
            for line in z.open(name):
                row = json.loads(line)
                if row['kind']!='action' or row['code'] not in codes:
                    continue
                key = g,n = row['code'], row['sequence']
                choice = row['summary'].get('choice') or {}
                later = choice.get('facts',{}).get('relayStep',{}).get('laterTransfer')
                if key in requested or (later and not args.baseline and args.extend):
                    try:
                        yield key,check(row,fields[key],browser[key],requested.get(key),seen[g],args)
                    except Exception as exc:
                        raise ValueError(key) from exc
                receipt = row['receipt'].get('nativeCheck') or {}
                if receipt.get('observationRef'):
                    seen[g][receipt['observationRef']] = n,row['command']['id'],receipt.get('matched')


if __name__=='__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('files',nargs='+')
    parser.add_argument('--out')
    parser.add_argument('--rendered',nargs='+')
    parser.add_argument('--campaign6',action='store_true')
    parser.add_argument('--extend',action='store_true')
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument('--baseline',action='store_true')
    mode.add_argument('--published',action='store_true')
    args = parser.parse_args()
    requested = targets()
    if args.extend:
        requested.update({('SS06',n):{} for n in [*range(88,103),107,115]})
    panels = rendered(args.rendered or [],requested)
    results = {}
    for path in args.files:
        for (game,n),review in audit(path,args,requested,panels):
            results.setdefault(game,{})[n] = review
    for game,items in results.items():
        missing = [n for g,n in requested if game==g and n not in items]
        assert not missing, missing
        print(game,len(items),dict(Counter(x['display'][0] for x in items.values())))
    assert results
    if args.out:
        Path(args.out).write_text(json.dumps(results,separators=(',',':'))+'\n')
