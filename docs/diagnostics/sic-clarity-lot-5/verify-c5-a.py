"""Check the seven refused boards and their successors in reader ZIPs.

Pass SS06, SS08 and SS09 ZIPs. --browser points to a directory containing the
admitted *-browser.json files, --out saves measurements and the three variants
of each field. --baseline accepts campaign 4 receipts without a group reading.
All coordinates in machine records use zero-based x,y.
"""
import argparse
import json
from pathlib import Path
import re
import runpy
import zipfile

verify = runpy.run_path(str(Path(__file__).with_name('verify-relay-c4.py')))['verify']
targets = {'SS06': [188,315], 'SS08': [160,381,390,391], 'SS09': [716]}
controls = {'SS06': [], 'SS08': [218,337,338], 'SS09': [303,313,*range(466,477)]}


def measure(r, successor, texts, baseline):
    game, n = r['code'], r['sequence']
    data = verify(r, texts, False)
    before = r['publicBefore']['frame']
    frames = r['publicAfter']['frames']
    final = r['publicAfter']['frame']
    proof = r['receipt']['nativeCheck']['observationFacts']
    assert proof['afterRef'] == successor['decisionRef']
    assert frames[-1] == final == successor['publicBefore']['frame']
    assert len(frames) == data['frame'] == 3
    assert any('Both positions matched' in t and 'revise the route' in t for t in texts)
    fc = r['summary']['choice']['facts']['forecast']
    g = proof['grid']
    pitch, (x,y) = g['pitch'], g['phase']
    images = [before,*frames]

    def patch(image, u, v):
        return tuple(tuple(row[u:u+pitch]) for row in image[v:v+pitch])

    def tiles(cell):
        i,j = cell
        return [patch(image,x+i*pitch,y+j*pitch) for image in images]

    def spots(image, imprint):
        return [[i,j] for j in range(len(image)-pitch+1)
                for i in range(len(image[j])-pitch+1) if patch(image,i,j) == imprint]

    groups = {s['kind']: s['after'] for s in fc['groups']}
    assert all(f['before'] == f['after'] for f in fc['fields'])
    assert all(len(set(tiles(f['at']))) == 1 for f in fc['fields'])
    data['fields'] = fc['fields']
    data['controlsChanged'] = [f['control'] for f in fc['fields']
                               if f.get('control') and len(set(tiles(f['control']))) > 1]
    assert bool(data['controlsChanged']) == (game == 'SS08' and n == 381)
    data['forecast'] = groups
    data['mark'] = proof['mark']
    data['reading'] = proof.get('reading')
    diff = []
    if data['reading']:
        seen = data['reading']
        assert seen['actors'] == [a['to'] for a in fc['actors']]
        for role, wanted in groups.items():
            assert len(set(map(tuple, seen[role]))) == len(seen[role])
            for cell in wanted:
                if cell not in seen[role]:
                    diff.append([role, cell, 'missing'])
            for cell in seen[role]:
                if cell not in wanted:
                    diff.append([role, cell, 'extra'])
    data['difference'] = diff
    if len(diff) == 1:
        role, cell, change = diff[0]
        path = tiles(cell)
        data['firstTileChange'] = next((i for i,t in enumerate(path) if t != path[0]), None)
        if path[-1] != path[0] and (game,n) != ('SS09',716):
            head = {'support':'foothold','subject':'pattern','load':'object','reflector':'reflector'}[role]
            phrase = ('expected ' if change == 'missing' else 'unexpected ') + head
            location = f' at row {cell[1]+1}, column {cell[0]+1}'
            assert any(phrase + location in t for t in texts), (game,n,diff)
    if game == 'SS09':
        assert groups['subject'] == [[9,8]]
        assert next(s for s in fc['groups'] if s['kind']=='subject')['before'] == [[9,8]]
        assert groups['load'] == [[4,13]]
        imprint = tiles([9,8])[0]
        track = [spots(image, imprint) for image in images]
        assert track == [[[29,26]], [[29,25]], [[29,24]], []]
        assert tiles([11,4])[0] == tiles([11,4])[-1]
        assert len(set(tiles([5,7]))) == 1
        data['exactPatternOrigins'] = track
        if not baseline:
            assert any('stationary pattern at row 9, column 10' in t
                       and 'Frame 1 shows an upward shift of 1 pixel' in t
                       and 'Frame 3 shows no matching pattern' in t for t in texts)
    data['successor'] = {'action': n+1, 'command': successor['receipt']['command'],
                         'criterion': successor['summary']['choice']['criterion']}
    return data


def check(z, out, args):
    rows = json.load(z.open('fields.json'))
    game = rows[0]['game']
    assert game in targets and game not in out
    review = set(targets[game]) | {n+1 for n in targets[game]}
    wanted = review | set(controls[game])
    rows = {a['n']:a for a in rows if a['game']==game and a['n'] in wanted}
    if args.browser:
        path = list(args.browser.rglob(game+'-browser.json'))
        assert len(path)==1
        rendered = json.loads(path[0].read_text())
    else:
        rendered = json.load(z.open(game+'-browser.json'))
    browser = {a['n']:a['fields'] for a in rendered if a['n'] in wanted}
    records = {}
    for line in z.open('run.jsonl.audit.jsonl'):
        event = re.search(rb'"sequence":(\d+)',line)
        if event is None or int(event[1]) not in wanted:
            continue
        r = json.loads(line)
        if r['kind']=='action' and r['code']==game:
            records[r['sequence']] = r
    assert records.keys() == rows.keys() == browser.keys() == wanted
    results = out[game] = {}
    for n in sorted(wanted):
        r = records[n]
        fields = {}
        assert len(rows[n]['fields']) == len(browser[n]) == 3
        for field,(name,status,shown,rgb) in zip(rows[n]['fields'],browser[n]):
            assert field['field'] == name
            texts = [o['text'] for o in field['options'] if o.get('text')]
            legacy = field['legacy']
            if status == 'prewritten':
                assert shown == 'Prewritten explanation · ' + legacy and rgb == 'rgb(232, 149, 56)'
            else:
                assert status == 'composed_qualified' and shown in texts and rgb == 'rgb(227, 225, 223)'
            fields[name] = dict(legacy=legacy,options=texts,display=shown,status=status)
        item = results[n] = dict(level=r['receipt']['fromLevel'],fields=fields)
        if n in targets[game]:
            item['measurement'] = measure(r,records[n+1],fields['result']['options'],args.baseline)
            if args.browser:
                assert fields['result']['status']=='composed_qualified'
        if n in controls[game] and n != 218:
            verify(r, fields['result']['options'], False)
    print(game, len(review), 'decisions,',len(controls[game]),'controls,',
          sum(bool(results[n]['measurement']['difference']) for n in targets[game]),'readings with differences')


if __name__=='__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('reader',nargs='+')
    parser.add_argument('--out',type=Path)
    parser.add_argument('--browser',type=Path)
    parser.add_argument('--baseline',action='store_true')
    args = parser.parse_args()
    out = {}
    for source in args.reader:
        with zipfile.ZipFile(source) as z:
            check(z,out,args)
    if args.out:
        args.out.write_text(json.dumps(out,separators=(',',':'))+'\n')
