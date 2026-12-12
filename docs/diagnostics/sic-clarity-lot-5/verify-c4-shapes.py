"""Verify series C directly on native reader ZIPs. Supply the KATA and LS20 groups, in order."""
import json
import sys
from collections import Counter
from zipfile import ZipFile


def rows(path, games):
    with ZipFile(path) as z:
        source = z.read('source.sha').decode().strip()
        with z.open('run.jsonl.audit.jsonl') as stream:
            for line in stream:
                if not any(game.encode() in line[:200] for game in games):
                    continue
                row = json.loads(line)
                if row['kind'] == 'action' and row['code'] in games:
                    assert row['sourceSha'] == source
                    yield row


def choice(row):
    c = row['summary']['choice']
    assert c == row['decision']['resolutionEvidence']['choice']
    assert c['capturedAt']['sequence'] == row['sequence'] - 1
    assert c['capturedAt']['observationRef'] == row['decisionRef']
    assert row['receipt']['nativeCheck']['observationRef'] != row['decisionRef']
    return c['facts']


def preview(row, f):
    pitch = f['pitch']
    y, x = f['offset']
    assert f['input'] == 'ACTION' + str(row['command']['id'])
    assert row['receipt']['nativeCheck']['matched'] is True
    assert f['measuredControl']['kind'] == 'translation'
    assert f['predictedFits'] is False

    def silhouette(board, pose):
        # Collect every pixel of each preview ink over the entire screen.
        a, b = pose['anchor']
        cells = {(a + i, b + j) for i, j in pose['mask']}
        inks = {board[y + i*pitch][x + j*pitch] for i, j in cells}
        pixels = Counter(((r-y)//pitch, (c-x)//pitch)
                         for r, line in enumerate(board) for c, ink in enumerate(line) if ink in inks)
        assert set(pixels) == cells and set(pixels.values()) == {pitch**2}
        return cells

    before = silhouette(row['publicBefore']['frame'], f['currentPose'])
    after = silhouette(row['publicAfter']['frame'], f['predictedPose'])
    shifts = [(di,dj) for di,dj in [(0,1),(0,-1),(1,0),(-1,0)]
              if {(i+di,j+dj) for i,j in before} == after]
    assert shifts == [tuple(f['measuredControl']['delta'])]


def contact(row):
    f = choice(row)
    step = f['step']
    actor = row['receipt']['translation']['sprite']
    before, after = row['publicBefore']['frame'], row['publicAfter']['frame']

    def crop(frame, cell):
        i, j = divmod(cell, f['width'])
        return [line[4*j:4*j+3] for line in frame[4*i+1:4*i+4]]

    assert crop(before, step['from']) == actor == crop(after, step['to'])
    if 'placed' in step:
        part = crop(before, step['to'])
        assert part == [[14,14,14],[14,14,14],[14,0,14]]
        blank = crop(before, step['placed'])
        assert blank == [[4]*3]*3
        assert crop(after, step['placed']) == blank
        frames = row['publicAfter']['frames']
        assert frames and all(crop(image, step['placed']) == blank for image in frames)


def navigation(row):
    f = choice(row)
    m, s = f['model'], f['step']
    mem = m['carry']['memory']
    disp = m['carry']['display']
    assert m['target']['evidence'] in row['summary']['choice']['evidence']
    assert m['carry']['rotation']['evidence'] in row['summary']['choice']['evidence']

    def locate(frame):
        p = mem['pitch']
        return [[x,y] for y in range(len(frame)-p+1) for x in range(len(frame[0])-p+1)
                if frame[y][x] == mem['actor'][0] and
                [v for line in frame[y:y+p] for v in line[x:x+p]] == mem['actor']]

    def read(frame, where):
        assert locate(frame) == [where]
        gauge = mem['reserve']
        cells = frame[gauge['row']][gauge['left']:gauge['right']]
        assert set(cells) <= {gauge['active'], gauge['depleted']}
        units, rem = divmod(cells.count(gauge['active']), gauge['cost'])
        assert rem == 0
        left, top, right, bottom = disp['box']
        scale = disp['scale']
        points = set()
        for y in range(top,bottom+1,scale):
            for x in range(left,right+1,scale):
                inks = {ink for line in frame[y:y+scale] for ink in line[x:x+scale]}
                assert len(inks) == 1
                if inks != {m['hiddenInk']}:
                    assert inks == {m['glyph']['ink']}
                    points.add(((x-left)//scale-1,(y-top)//scale-1))
        return units, points

    before, initial = read(row['publicBefore']['frame'], m['at'])
    after, observed = read(row['publicAfter']['frame'], s['to'])
    assert before == m['units']
    assert initial == {tuple(map(int,t.split(','))) for t in m['glyph']['mask'].split(';')}
    if s['effect'] == 'transport':
        assert s['transferEvidence'] in row['summary']['choice']['evidence']
        assert s['entry'] != s['to']
        assert any(locate(im) == [s['entry']] for im in row['publicAfter']['frames'])
    if s['effect'] == 'charge':
        assert after > before and s['units'] != after
    else:
        assert after == before - 1
    if initial != observed:
        assert m['carry']['rotation']['delta'] == 1
        assert {(2-y,x) for x,y in initial} == observed
        return 'turned'
    return 'missed' if s['effect'] == 'rotation' else 'steady'


def verify(shape, route):
    moved, outcomes, contacts = {}, {}, []
    for row in rows(shape, ['KATA','CASC']):
        n = row['sequence']
        if row['code'] == 'CASC' and n in (67,68):
            contact(row)
            contacts.append(n)
        if row['code'] == 'KATA' and not row['receipt']['nativeCheck'].get('observationFacts'):
            preview(row, choice(row))
            moved[n] = row['level']
    for row in rows(route, ['LS20']):
        n = row['sequence']
        if 346 <= n <= 392:
            outcomes[n] = navigation(row)
    assert contacts == [67,68]
    assert len(moved) == 92 and set(range(21,28)) <= moved.keys()
    assert list(outcomes) == list(range(346,393))
    assert [n for n,v in outcomes.items() if v == 'turned'] == list(range(368,378))
    assert [n for n,v in outcomes.items() if v == 'missed'] == [365,366]
    return dict(KATA=moved,CASC=contacts,LS20=outcomes)


if __name__ == '__main__':
    print(json.dumps(verify(*sys.argv[1:])))
