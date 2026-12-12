"""Compare S24 to S25 directly from retained readings and S25 native images.
Usage: python3 check-25-pieces.py S24 S25 report.json
Neither the solver nor the display producer is imported.
"""
import hashlib
import json
import re
import sys
import zipfile
from collections import Counter
from pathlib import Path

prior, current, output = map(Path, sys.argv[1:])
here = Path(__file__).parent
channels = ['Why', 'Check', 'Observed']
jumps = {r['action']: r for r in json.loads((here / 'series-24-jumps.json').read_text())['cases']}
manifest = json.loads((here / 'series-24-manifest.json').read_text())
result = {'reference': manifest['strictSource'], 'games': {},
          'strict': json.loads((here / 'series-25-panel.json').read_text())['phase'] == 'strict'}


def sha(value):
    return hashlib.sha256(json.dumps(value, separators=(',', ':'), ensure_ascii=False).encode()).hexdigest()


def archive(root, kind, i):
    prefix = f'{kind}-{i}'
    path = root / (prefix + '.zip')
    if root == prior:
        proof = next(a for a in manifest['strict']['artifacts'] if a['group'] == prefix)
        assert hashlib.sha256(path.read_bytes()).hexdigest() == proof['sha256']
    return zipfile.ZipFile(path)


def read(root, i, game):
    with archive(root, 'readings', i) as z:
        report = json.loads(z.read('report.json'))
        assert report['verified'] and any(g['code'] == game and g['verified'] for g in report['games'])
        native = json.loads(z.read(game + '/native.jsonl'))
        fields = json.loads(z.read(game + '/panel.json'))['fields']
        rows = list(map(json.loads, z.read(game + '/chronological-reading.jsonl').splitlines()))
        assert len(rows) == len(fields) == native['actions']
        return report['sourceSha'], native, rows, fields


def pixels(t):
    return [tuple(map(int, p)) for p in re.findall(r'pixel \((\d+), (\d+)\)', t, re.I)]


def corner(g, p):
    return tuple((v - offset) * g['pitch'] + phase for v, offset, phase in zip(p, g['offset'], g['phase']))


def center(g, p):
    return tuple(v + g['unit'] // 2 + 1 for v in corner(g, p))


def region(rows, pos, n, margin=0):
    x, y = (v - 1 - n // 2 for v in pos)
    assert margin <= x <= len(rows[0]) - n - margin and margin <= y <= len(rows) - n - margin
    return [line[x-margin:x+n+margin] for line in rows[y-margin:y+n+margin]]


def jump(n, f, a, b, check, t):
    case = jumps[n]
    g = f['grid']
    unit = g['unit']
    points = [tuple(case[k]) for k in ['source', 'landing', 'midpoint']]
    assert pixels(t) == points and check['reason'] == 'carrier_and_population_projection_confirmed'
    assert sha([[region(rows, p, unit) for p in points] for rows in [a, b]]) == case['patchHash']
    if case['preserved']:
        assert 'support stayed' in t
        return {'type': 'support'}
    assert 'disappeared' in t
    p, q = map(tuple, [f['source'], f['landing']])
    mid = tuple((v+w)//2 for v, w in zip(p, q))
    assert points == [center(g, v) for v in (p, q, mid)]
    s, e = (set(map(tuple, f[k][0])) for k in ['current', 'expected'])
    assert s - e == {p, mid} and e - s == {q}
    assert len(s) == f['beforePieces'] and len(e) == f['afterPieces']
    ink = a[points[0][1]-1][points[0][0]-1]
    hidden = 0
    for point in s & e:
        x, y = corner(g, point)
        if x < 0 or y < 1 or x + unit > g['width'] or y + unit > g['height']:
            hidden += 1
            continue
        for rows in [a, b]:
            body = region(rows, center(g, point), unit)
            assert all(c == ink for i, row in enumerate(body) for j, c in enumerate(row)
                       if i not in (0, unit-1) or j not in (0, unit-1))
    assert f'tracked group from {len(s)} pieces to {len(e)} piece' in t, (n, t)
    assert ('outside the visible region' in t) == bool(hidden)
    return {'type': 'removal', 'before': len(s), 'after': len(e), 'outside': hidden, 'positions': points}


def rail(f, a, b, check, t):
    g = f['grid']
    unit = g['unit']
    assert not f['reframes'] and check['reason'] == 'carrier_and_population_projection_confirmed'
    start, end = (set(map(tuple, f[k][1])) for k in ['current', 'expected'])
    assert 1 <= len(start) == len(end) <= 2 and not start & end
    coords = pixels(t)
    assert len(coords) == 2 * len(start)
    assert {center(g, p) for p in start} == set(coords[::2])
    assert {center(g, p) for p in end} == set(coords[1::2])
    assert t.count('one cell') == len(start)
    for origin, dest in zip(coords[::2], coords[1::2]):
        assert [y - x for x, y in zip(origin, dest)] == [v*g['pitch'] for v in f['knownVector']]
        cut = region(a, origin, unit, 1)
        assert cut == region(b, dest, unit, 1)
        assert cut != region(b, origin, unit, 1) and cut != region(a, dest, unit, 1)
        assert len(set(cut[0]+cut[-1]+[c for r in cut for c in (r[0], r[-1])])) == 1
        assert any(c != cut[0][0] for r in cut for c in r)
    return {'type': 'rail', 'positions': coords, 'loaded': 'loaded' in t, 'count': len(start)}


def selection(f, a, b, receipt, row):
    assert f['kind'] == 'pair' and receipt['nativeCheck']['reason'] == 'piece_positions_observed'
    assert f['before']['pieces'] == f['expected']['pieces']
    pitch = f['model']['pitch']
    i = f['expected']['selected']
    def address(p):
        return tuple(v + 1 + pitch//2 for v in p)
    p, q = (address(f['before']['pieces'][k]) for k in [i, 1-i])
    assert p == tuple(v+1 for v in receipt['clickPosition'])
    delta = {(x+1, y+1) for y, line in enumerate(a) for x, c in enumerate(line) if c != b[y][x]}
    assert {p, q} <= delta and len(delta) == 3
    third, = delta - {p, q}
    for center_point in (p, q):
        for rows in (a, b):
            ring = region(rows, center_point, pitch)
            assert {v for u, line in enumerate(ring) for k, v in enumerate(line)
                    if (u, k) != (pitch//2, pitch//2)} == {f['model']['color']}
    assert b[p[1]-1][p[0]-1] == a[q[1]-1][q[0]-1]
    next_leg = f['plan'][len(f['plan'])-f['remaining']+1]
    dest = address(next_leg['position']['pieces'][i])
    why, observed = row['candidate']['Why'], row['candidate']['Observed']
    expected = [p] if f['before']['selected'] == -1 else [q, p]
    assert pixels(row['candidate']['Check']) == expected
    assert pixels(why) == [p, dest] and pixels(observed) == [p, q, p, third]
    direction = {'ACTION1': 'Up', 'ACTION2': 'Down', 'ACTION3': 'Left', 'ACTION4': 'Right'}[next_leg['input']]
    assert direction in why and 'outside both pieces' in observed and 'supported the selection' in observed
    return {'type': 'selection', 'centers': [p, q], 'otherPixel': third, 'next': [direction, dest]}


for i, game in enumerate(['LF52', 'KA59']):
    old_source, old, previous, old_fields = read(prior, i, game)
    source, native, rows, fields = read(current, i, game)
    assert old_source == result['reference'] and source == result.setdefault('source', source)
    for key in ['actions', 'trace', 'levels', 'resumes', 'recoveries']:
        assert old[key] == native[key]
    changes = []
    counts = Counter()
    retained = []
    with archive(current, 'proofs', i) as z, z.open(game + '/native.jsonl.audit.jsonl') as stream:
        for e in map(json.loads, stream):
            if e['kind'] != 'action':
                continue
            n = e['sequence']
            prev, row = previous[n-1], rows[n-1]
            assert row['action'] == prev['action'] == n
            assert all(prev[k] == row[k] for k in ('level', 'command', 'family', 'criterion', 'legacy'))
            assert all(prev['proof'][k] == row['proof'][k] for k in ['beforeSha256', 'afterSha256'])
            changed = [k for k in channels if prev['candidate'][k] != row['candidate'][k]]
            for k in channels:
                def white(field):
                    return any(v['status'] == 'composed_qualified' for v in field['channels'][k])
                if white(old_fields[n-1]):
                    renewal = game == 'KA59' and n in (3, 14) and k == 'Check'
                    if not renewal:
                        assert white(fields[n-1]) and k not in changed, (game, n, k)
                    elif result.get('strict'):
                        assert white(fields[n-1]), (game, n, k)
            if game == 'LF52' and n in [155, 156]:
                assert not changed
                retained.append(n)
            if not changed and not (game == 'LF52' and n in jumps):
                continue
            assert e['sourceSha'] == source == row['proof']['sourceSha']
            a, b = [e['public'+side]['frame'] for side in ['Before', 'After']]
            receipt = e['receipt']
            check = receipt['nativeCheck']
            assert check['matched'] and row['decisionRef'] == e['decisionRef']
            assert row['decisionRef'].endswith(':frame:' + sha(a)[:16])
            assert check['boardFingerprint'] == sha(b)[:16]
            c = e['summary']['choice']
            assert c['capturedAt']['observationRef'] == e['decisionRef'] and e['decisionRef'] in c['evidence']
            facts, t = c['facts'], row['candidate']['Observed']
            if game == 'KA59':
                assert changed == (['Why', 'Observed'] if n == 1 else channels)
                details = selection(facts, a, b, receipt, row)
            elif n in jumps:
                details = jump(n, facts, a, b, check, t)
                assert changed == ([] if jumps[n]['preserved'] else ['Observed'])
            else:
                assert row['criterion'].startswith('carriers.move_') and changed == ['Observed']
                details = rail(facts, a, b, check, t)
            counts[details['type']] += 1
            if changed:
                changes.append({'action': n, 'level': row['level'], **details,
                    'channels': {k: {'legacy': row['legacy'][k], 's24': prev['candidate'][k],
                                    's25': row['candidate'][k]} for k in changed}})
    if game == 'KA59':
        assert [x['action'] for x in changes] == [1, 3, 14]
    else:
        assert counts['support'] == 135 and counts['removal'] == 26 and retained == [155, 156]
    print(game, dict(counts), 'changed', len(changes))
    result['games'][game] = {'counts': dict(counts), 'revision': retained, 'changed': changes}

output.write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n')
