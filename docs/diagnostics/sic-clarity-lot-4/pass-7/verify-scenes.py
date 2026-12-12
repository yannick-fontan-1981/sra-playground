"""Cross-check observations in the review source against its two public frames.
The label/palette mappings below are ground truth for the reviewed journeys only.
Run python3 verify-scenes.py PATH --source SHA, optionally with --games AS66 WA30.
Place the requested GAME-review.json.gz files from the run in PATH.
These assertions check specific measurements. They never authorize admissions.
"""
import argparse
from pathlib import Path
from collections import Counter
import gzip, json, re


def read(folder, game, source):
    with gzip.open(folder / f'{game}-review.json.gz') as stream:
        doc = json.load(stream)
    assert doc['sourceSha'] == source and (not doc['sourceDirty'])
    assert doc['game'] == game
    rows = doc['rows']
    assert all((r['game'] == game and r['sequence'] == n and (r['sourceSha'] == source) for n, r in enumerate(rows, 1)))
    return rows


def mask(f, ink):
    return {(x + 1, y + 1) for y, row in enumerate(f) for x, c in enumerate(row) if c == ink}


def comps(mask):
    pool = set(mask)
    groups = []
    while pool:
        a = pool.pop()
        todo = [a]
        part = {a}
        while todo:
            x, y = todo.pop()
            for b in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
                if b in pool:
                    pool.remove(b)
                    part.add(b)
                    todo.append(b)
        groups.append(part)
    return groups


def center(mask):
    return tuple(((min(items) + max(items)) * 0.5 for items in zip(*mask)))


def shift(mask, dx, dy):
    return {(x + dx, y + dy) for x, y in mask}


def ss02(rows):
    """Match complete four-connected components. Exclude static copies."""
    counts = Counter()
    bad = []
    for r in rows:
        n = r['sequence']
        a, b = [r[k]['frame'] for k in ('publicBefore', 'publicAfter')]
        text = r['composed']['result'] or ''
        coords = re.findall('A matching (red|brown) shape(?: at pixel \\((\\d+), (\\d+)\\))? shifted (\\d+) pixels (left|right|up|down)', text)
        if not coords:
            continue
        counts['actions'] += 1
        counts['two' if len(coords) == 2 else 'one'] += 1
        for col, x, y, stride, d in coords:
            ink = {'red': 8, 'brown': 13}[col]
            dx, dy = {'up': (0, -1), 'down': (0, 1), 'right': (1, 0), 'left': (-1, 0)}[d]
            dx *= int(stride)
            dy *= int(stride)
            old = comps(mask(a, ink))
            new = comps(mask(b, ink))
            pairs = [s for s in old if shift(s, dx, dy) in new and s not in new and (shift(s, dx, dy) not in old)]
            if not (len(pairs) == 1 and (not x or tuple(map(min, zip(*pairs[0]))) == (int(x), int(y)))):
                bad.append([n, col, x, y, [center(m) for m in pairs]])
                continue
            counts[col] += 1
        if 'Direct control of ' not in text or 'remains unconfirmed' not in text:
            bad.append([n, 'uncertainty'])
    print('SS02', dict(counts))
    assert not bad and counts == Counter(actions=258, one=242, two=16, red=242, brown=32)


def frames(row):
    return tuple((row[k]['frame'] for k in ('publicBefore', 'publicAfter')))


def changed(row):
    a, b = frames(row)
    return {(x, y) for y, (left, right) in enumerate(zip(a, b), 1) for x, (u, v) in enumerate(zip(left, right), 1) if u != v}


def sc25(rows):
    """A local change does not identify the contact."""
    row = rows[152]
    observed = row['composed']['result']
    assert changed(row) == {(x, y) for x in range(34, 38) for y in range(14, 18)}
    assert row['receipt']['nativeCheck']['reason'] == 'official_boundary'
    assert all((k in observed for k in ['16 pixels', '(34, 14)', '(37, 17)', '(35.5, 10.5)', '(35.5, 11)', 'unconfirmed', 'rule remains unknown']))
    print('SC25 A153: 16 changed pixels, contact unresolved')


def gaba(rows):
    """Check the two refuted tests, then the common movement of the attached load."""
    for n in (346, 347):
        row = rows[n - 1]
        check = row['receipt']['nativeCheck']
        assert not changed(row) and check['experimentVerdict'] == 'refuted' and (check['observationFacts']['peers'] == 0)
    row = rows[356]
    assert len(changed(rows[355])) == 24 and len(changed(row)) == 100
    assert row['receipt']['translation']['from'] == [12, 6, 16, 15] and row['receipt']['translation']['to'] == [7, 6, 11, 15]
    assert row['receipt']['nativeCheck']['reason'] == 'cargo_translation_confirmed'
    assert all((t in row['composed']['reason'] for t in ['9 moves with Left', '9 moves to the same position with Right', '91 commands', '4 remaining groups']))
    print('GABA A346–347: 0 changed pixels twice. A357: translated 5 by 10 footprint')


def ls19(rows):
    """The motif occupies the lower-left corner. Include its blue anchor in the count."""
    known = {r['receipt']['nativeCheck']['observationRef']: r['sequence'] for r in rows}
    refs = lambda n: {known.get(r) for r in rows[n - 1]['choice']['evidence']}
    assert refs(175) == {173, 174} and all((272 in refs(n) for n in range(315, 321)))
    assert next((r['sequence'] for r in rows if r['receipt']['nativeCheck']['reason'] == 'color_changed_with_shape_preserved')) == 42

    def part(f, c):
        return {(x, y) for x, y in mask(f, c) if x <= 10 and y > 54}
    for n, old, new in [(42, 0, 10), (44, 10, 8), (46, 8, 12)]:
        a, b = frames(rows[n - 1])
        assert len(part(a, old)) == 36 and part(a, old) == part(b, new)
    for n in (57, 59, 61, 63, 65):
        a, b = frames(rows[n - 1])
        assert part(a, 12) != part(b, 12) and rows[n - 1]['receipt']['nativeCheck']['reason'] == 'shape_changed_with_color_preserved'
    for n, n1, n2 in [(289, 7, 6), (291, 6, 5), (293, 5, 5), (295, 5, 5)]:
        a, b = frames(rows[n - 1])
        assert 278 in refs(n)
        assert part(a, 9) == part(b, 9) and len(part(a, 9)) == 9
        assert part(a, 10) != part(b, 10)
        assert (len(part(a, 10)), len(part(b, 10))) == ((n1 - 1) * 9, (n2 - 1) * 9)
    print('LS19 A42,44,46: 36 pixels preserve shape. A175 cites only 173,174. A289–295: 7,6,5,5,5 squares')


def as66(rows):
    """Separate transient frames, final images and revisits in the same level."""
    assert changed(rows[0]) == {(x, 6) for x in range(9, 57)}
    for n, idx, ink in [(4, 4, 8), (13, 4, 11), (29, 11, 11)]:
        row = rows[n - 1]
        stats = row['receipt']['nativeCheck']['observationFacts']
        assert stats['schema'] == 'sic.slide-overlap.v1' and stats['frameIndex'] == idx
        assert f'Frame {idx + 1} shows' in row['composed']['result']
        left, top, right, bottom = stats['target']

        def target(f):
            return Counter((c for line in f[top:bottom + 1] for c in line[left:right + 1]))
        assert target(frames(row)[0]) == Counter({15: 16})
        assert target(row['publicAfter']['frames'][idx]) == Counter({ink: 15, 0: 1})
    for n, movements in [(8, [(14, 49, 0), (11, -32, 0)]), (19, [(14, 0, 49), (12, -4, 0), (13, -4, 0), (11, 0, -4)])]:
        row = rows[n - 1]
        a, b = frames(row)
        assert 'remains unconfirmed' in row['composed']['result']
        for ink, dx, dy in movements:
            old = comps(mask(a, ink))
            new = comps(mask(b, ink))
            matches = [m for m in old if m not in new and shift(m, dx, dy) in new]
            assert len(matches) == 1
            for part in (matches[0], shift(matches[0], dx, dy)):
                assert str(tuple(map(int, center(part)))) in row['composed']['result']
    print('AS66 A1: 48 pixels. A4,13,29: overlap on frames 5,5,12. A8,19: 2 and 4 shifts')
    previous = {38: 35, 46: 43, 48: 41, 52: 37, 55: 52, 56: 38, 69: 62, 72: 65}
    for n, prior in previous.items():
        row = rows[n - 1]
        before, after = frames(row)
        assert before != after and after == frames(rows[prior - 1])[0]
        assert row['level'] == rows[prior - 1]['level']
        assert 'known arrangement' in row['composed']['result']
    for n in (*range(65, 76), *range(117, 121), *range(130, 139)):
        row = rows[n - 1]
        facts = row['receipt']['nativeCheck']['observationFacts']
        box, = facts['boxes']
        left, top, right, bottom = box
        target = ((left + right) // 2 + 1, (top + bottom) // 2 + 1)
        check = row['composed']['expectation']
        assert str(target) in check and 'stops in it, or stays outside' in check
    row = rows[136]
    assert not changed(row)
    a = frames(row)[0]
    b = row['publicAfter']['frames'][0]
    assert {(x, y) for y in range(64) for x in range(64) if a[y][x] != b[y][x]} == {(49, y) for y in range(12, 48)}
    print('AS66: 8 revisits, 24 localized checks. A137: temporary column 50')


def wa30(rows):
    """Each measured tile spans 4 by 4 pixels. Grid coordinates start at zero."""

    def tile(f, cx, cy):
        return {(x, y): f[cy * 4 + y][cx * 4 + x] for x in range(4) for y in range(4)}
    validated = Counter()
    rejected = []
    for r in rows:
        n = r['sequence']
        facts = r.get('receipt', {}).get('nativeCheck', {}).get('observationFacts') or {}
        if facts.get('schema') != 'sic.carrier-contact.v1':
            continue
        for f, side in zip(frames(r), ['old', 'actual']):
            record = facts[side]
            cx, cy = record['pose']
            dx, dy = record['face']
            for (x, y), ink in tile(f, cx, cy).items():
                face = dx * (2 * x - 3) + dy * (2 * y - 3) == 3
                if ink != record['face_value' if face else 'actor_color']:
                    rejected.append([n, 'actor', side, record['pose']])
                    break
            for loc, ink in record['boxes'].items():
                u, v = map(int, loc.split(','))
                edge = tile(f, u, v)
                rim = {c for (x, y), c in edge.items() if x in [0, 3] or y in [0, 3]}
                if rim != {ink}:
                    rejected.append([n, 'rim', side, loc, list(rim), ink])
            validated['borders'] += len(record['boxes'])
            validated['poses'] += 1
        validated['actions'] += 1
    print('WA30', dict(validated))
    assert not rejected, rejected[:1]
    assert validated == Counter(actions=263, poses=526, borders=3864)

    def facts(n):
        return rows[n - 1]['receipt']['nativeCheck']['observationFacts']
    for n in range(74, 81):
        f = facts(n)
        assert len(f['pairs']) == 4 and 'temporary' not in f
        assert f['changed'] == -1 and (not f['same'])
        a, b = frames(rows[n - 1])
        for pair in f['pairs']:

            def piece(image, box):
                x, y, x2, y2 = box
                return {(u - x, v - y) for v in range(y, y2 + 1) for u in range(x, x2 + 1) if image[v][u] == pair['ink']}
            m = piece(a, pair['start'])
            assert m and m == piece(b, pair['end'])
            assert sum((abs(u - v) for u, v in zip(pair['start'][:2], pair['end'][:2]))) == 4
    for n, expected in [(379, [[13, 8]]), (380, [[13, 7]]), (381, [])]:
        assert [v['point'] for v in facts(n)['finalPeers']] == expected
    f = facts(612)
    targets = {tuple(t) for t in f['targets']}
    assert len(targets) == 13 and f['resting'] == 4

    def resting(image):

        def at(x, y):
            parts = tile(image, x, y)
            return all((ink == (4 if u in (0, 3) or v in (0, 3) else 9) for (u, v), ink in parts.items()))
        return {p for p in targets if at(*p)}

    def occupied(side):
        return {(x, y) for x, y in targets if f'{x},{y}' in f[side]['boxes']}
    assert len(occupied('old')) == 8 and len(occupied('actual')) == 9
    assert occupied('actual') - occupied('old') == {(7, 5)}
    assert f['actual']['boxes']['7,5'] == 5
    before, after = frames(rows[612])
    assert before == frames(rows[611])[1]
    assert len(resting(before)) == 8 and len(resting(after)) == 9
    assert resting(after) - resting(before) == {(7, 5)}
    print('WA30 A612: 9 of 13 occupied, 8 at rest. A613: 9 at rest, added row 6 column 8.')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('folder', type=Path, help='Directory with GAME-review.json.gz files')
    parser.add_argument('--source', help='Replay SHA. By default use source.json or the first archive')
    parser.add_argument('--games', nargs='+', choices=['SS02', 'SC25', 'GABA', 'LS19', 'AS66', 'WA30'])
    args = parser.parse_args()
    if not __debug__:
        raise RuntimeError('Run without -O to enable evidence assertions')
    checks = {fn.__name__.upper(): fn for fn in (ss02, sc25, gaba, ls19, as66, wa30)}
    games = args.games or list(checks)
    source = args.source
    summary = Path(__file__).with_name('source.json')
    if not source and summary.is_file():
        source = json.loads(summary.read_text())['sha']
    if not source:
        with gzip.open(args.folder / f'{games[0]}-review.json.gz') as stream:
            source = json.load(stream)['sourceSha']
    print('Source', source)
    for game in games:
        checks[game](read(args.folder, game, source))
if __name__ == '__main__':
    main()
