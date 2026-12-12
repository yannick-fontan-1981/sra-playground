"""Audit the two reader ZIPs, optionally comparing two directories of Chromium snapshots.

python verify-c5-c.py reader-LS20.zip reader-GLOB.zip [browser-c4 browser-c5]
The snapshot directories contain <code>-browser.json, extracted from verified ZIPs.
"""
from collections import Counter
import json
from pathlib import Path
import re
import runpy
import sys
from zipfile import ZipFile

HERE = Path(__file__).parent
checks = runpy.run_path(str(HERE / 'verify-c4-shapes.py'))
regions = runpy.run_path(str(HERE / 'verify-c4-regions.py'))
ROUTE = (370, 374, *range(378, 393))
SLOTS = (2, 3, 4, 5, 7, 11, 12, 13, 15)
WHY = {'LS20': ROUTE, 'TR87': (27, 28, 29), 'GMAP': (13, 14, 15), 'TRIA': SLOTS}
WINDOW = {'LS20': range(346, 394), 'TR87': range(27, 31), 'GMAP': range(13, 21), 'TRIA': range(1, 16)}
CHOICES = ('reason', 'expectation', 'result')


def box_pixels(frame, box):
    l, t, r, b = box
    return [row[l:r+1] for row in frame[t:b+1]]


def opening_counts(row, facts):
    # A pair of horizontal edges and a pair of vertical edges can describe
    # exactly the same site. Count a rectangle only once in each image.
    boxes = Counter(tuple(b) for b in facts['openings'])
    assert sum(boxes.values()) == facts['slots'] == 460
    assert Counter(boxes.values()) == {1: 74, 2: 193}
    assert len({((l+r)//2, (t+b)//2) for l,t,r,b in boxes}) == len(boxes) == 267
    before, after = row['publicBefore']['frame'], row['publicAfter']['frame']
    if row['sequence'] == 15:
        return None  # The after image need not describe the same board.
    assert row['publicAfter']['frames'] == [after]
    assert row['receipt']['nativeCheck']['observationFacts']['sameBoard'] == (before == after)
    changed = [b for b in boxes if box_pixels(before,b) != box_pixels(after,b)]
    changed_count = len(changed)
    assert changed_count == (0 if row['sequence'] == 7 else 2 if row['sequence'] in (12,13) else 1)
    assert sum(boxes[b] for b in changed) == (3 if changed_count == 2 else changed_count)
    return [changed_count, len(boxes) - changed_count]


def probe(row, facts, offset):
    assert facts['sites']['matchingAppearance'] and len(facts['previous']) == 2
    assert facts['untested'] == ['ACTION'+str(i) for i in range(offset+1,5)]
    assert facts['input'] == facts['untested'][0] == 'ACTION'+str(row['command']['id'])
    assert facts['samples'] == [dict(first=[0,0], second=[0,0], input='ACTION'+str(i)) for i in range(1,offset+1)]
    # The paired probe stores [top,left,bottom,right], unlike a cavity box.
    before = row['publicBefore']['frame']
    boxes = [(l,t,r,b) for t,l,b,r in facts['previous']]
    assert facts['sites']['pieces'] == [[l,t] for l,t,r,b in boxes]
    crops = [box_pixels(before, box) for box in boxes]
    assert crops[0] == crops[1]
    for frame in [*row['publicAfter']['frames'], row['publicAfter']['frame']]:
        assert [box_pixels(frame, box) for box in boxes] == crops


def navigation(row, facts):
    model, step = facts['model'], facts['step']
    key = lambda xy: ','.join(map(str,xy))
    assert step['need'] == 'exit' and step['distance'] > 1
    assert model['glyph'] == model['target']['glyph']
    assert set(model['refs']) <= set(row['summary']['choice']['evidence'])
    assert model['atlas'][key(step['target'])] == 'exit'
    assert all(model['atlas'][key(step[k])] != 'wall' for k in ('entry', 'to'))
    if step.get('refills'):
        assert step['refills'] == [[49,5]] and model['units'] < step['distance']
        assert step['units'] == 8
    else:
        assert model['units'] - step['distance'] == step['units']
    if step['effect'] == 'transport':
        assert model['landings'][key(step['entry'])] == step['to']
        assert model['landingEvidence'][key(step['entry'])] == step['transferEvidence']
        assert re.search(r':revision:298:', step['transferEvidence'])


def transfer_trace(row):
    model = row['summary']['choice']['facts']['model']
    memory = model['carry']['memory']
    assert model['at'] == [39,35] and row['command']['id'] == 1
    def samples(x, y):
        pitch = memory['pitch']
        return [i for i,im in enumerate(row['publicAfter']['frames'], 1)
                if [v for line in im[y:y+pitch] for v in line[x:x+pitch]] == memory['actor']]
    assert samples(39,30) == [1,2,3] and samples(29,30) == list(range(7,18))


def audit(paths):
    prior = {}
    result = {}
    sources = set()
    for path, games in zip(paths, [('LS20', 'TR87'), ('GMAP', 'TRIA')]):
        with ZipFile(path) as z:
            source = z.read('source.sha').decode().strip()
            sources.add(source)
            with z.open('run.jsonl.audit.jsonl') as stream:
                for raw in stream:
                    match = re.search(rb'"code":"(\w+)".*?"kind":"action".*?"sequence":(\d+)', raw[:512])
                    if not match:
                        continue
                    game, n = match[1].decode(), int(match[2])
                    if game == 'LS20' and n in (295,297):
                        witness = json.loads(raw)
                        assert witness['sourceSha'] == source and witness['level'] == 7
                        prior[n] = witness['receipt']['nativeCheck']['observationRef']
                        if n == 297:
                            transfer_trace(witness)
                        continue
                    if game not in games or n not in WINDOW[game]:
                        continue
                    x = json.loads(raw)
                    assert x['sourceSha'] == source and (game,n) not in result
                    f = checks['choice'](x)
                    for ref in x['summary']['choice']['evidence']:
                        assert int(re.search(r':revision:(\d+):',ref)[1]) <= int(re.search(r':revision:(\d+):',x['decisionRef'])[1])
                    measurement = {}
                    if game == 'LS20' and n < 393:
                        movement = checks['navigation'](x)
                        assert movement == ('turned' if 368 <= n <= 377 else 'missed' if n in (365,366) else 'steady')
                        if n in ROUTE:
                            navigation(x, f)
                            assert f['model']['target']['evidence'] == prior[295]
                            if n == 389:
                                assert f['step']['transferEvidence'] == prior[297]
                                transfer_trace(x)
                            measurement['budget'] = [f['model']['units'], f['step']['distance'], f['step']['units']]
                    if game in ('GMAP','TR87') and n in WHY[game]:
                        probe(x,f,n-WHY[game][0])
                    if game == 'GMAP' and n >= 17:
                        measurement['regions'] = sorted(regions['components'](x['publicBefore']['frame'], x['publicAfter']['frame']), reverse=True)
                    if game == 'TRIA' and n in SLOTS:
                        measurement['sites'] = opening_counts(x,f)
                        cmp = f['frontier']['comparison']
                        assert cmp['probe'] == f['command'] == 'ACTION'+str(x['command']['id'])
                        assert cmp['witnessedReturns'] <= cmp['alternativeReturns']
                        assert (cmp['criterion']=='encounter_order') == (cmp['witnessedReturns']==cmp['alternativeReturns'])
                    result[game,n] = measurement
    assert len(sources) == 1
    assert set(result) == {(g,n) for g,ns in WINDOW.items() for n in ns}
    return result, sources.pop()


def browser(before, after, measurements):
    counts = Counter()
    for game, actions in WINDOW.items():
        get = lambda folder: {x['n']: x['fields'] for x in json.loads((Path(folder)/(game+'-browser.json')).read_text()) if x['n'] in actions}
        first, last = get(before), get(after)
        for n in actions:
            for i, field in enumerate(CHOICES):
                old, new = first[n][i], last[n][i]
                assert old[0] == new[0] == field
                if new != old:
                    assert new[1] == 'composed_qualified'
                    counts[field, old[1]] += 1
                if i == 0 and n in WHY[game]:
                    assert new[1] == 'composed_qualified'
                    text = new[2]
                    if game == 'TRIA':
                        assert '267 possible openings' in text
                    elif game == 'LS20':
                        initial, length, projected = measurements[game,n]['budget']
                        assert 'remembered map' in text and f'route of {length} moves' in text
                        assert f'{initial} remaining moves' in text and f'Expect {projected} remaining moves' in text
                    else:
                        assert 'each piece' in text and 'untested directions' in text
                if game == 'TRIA' and n in SLOTS[:-1] and i == 2 and new[1] == 'composed_qualified':
                    changed, stable = measurements[game,n]['sites']
                    assert f'{stable} candidate openings stayed unchanged' in new[2]
                    if changed:
                        assert f'{changed} candidate opening' in new[2]
    return {'/'.join(k): v for k,v in counts.items()}


if __name__ == '__main__':
    assert len(sys.argv) in (3,5), __doc__
    data, source = audit(sys.argv[1:3])
    out = {'source': source, 'actions': len(data), 'sites': {n: m['sites'] for (g,n),m in data.items() if 'sites' in m}}
    if len(sys.argv) == 5:
        out['changes'] = browser(*sys.argv[3:], data)
    print(json.dumps(out))
