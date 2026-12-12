"""Recompute the local color and the whole-board region counts from the signed viewer."""
import argparse
import gzip
import json
from pathlib import Path


def clusters(coords):
    parts = []
    while coords:
        q = [coords.pop()]
        for x, y in q:
            for p in [(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)]:
                if p in coords:
                    q.append(p)
                    coords.remove(p)
        parts.append(q)
    return parts


def verify(archive):
    viewer = json.loads(gzip.decompress(archive.read_bytes()))
    assert viewer['game'] == 'UPST'
    assert viewer['sourceSha'] == 'bdb3c184bbfdb9cd1a26e931571075f5c1c4da31'
    assert [viewer['palette'][i] for i in (13, 4)] == ['#86513A', '#1B2028']
    steps = [t for level in viewer['levels'] for t in level['timeline']]
    for n, col, count in [(15, 22, 8), (18, 43, 10)]:
        s, t = steps[n - 1:n + 1]
        assert (s['action'], t['action']) == (n, n + 1)
        assert s['reasoning']['evidenceRef'] == t['choice']['capturedAt']['observationRef']
        before, after = [u['decisionBoard']['rows'] for u in (s, t)]
        assert list(map(len, before)) == list(map(len, after))
        pix = {(x, y) for y, row in enumerate(before) for x in range(len(row))}
        target = tuple(s['reasoning']['goal']['object']['of']['point'])
        assert target == (col - 1, 11)
        colors = next(q for q in clusters({(x, y) for x, y in pix if before[y][x] == 13}) if target in q)
        assert set(colors) == {target, (col - 1, 12)}
        assert all(after[y][x] == 4 for x, y in colors)
        changed = clusters({(x, y) for x, y in pix if before[y][x] != after[y][x]})
        focal = next(q for q in changed if target in q)
        assert len(changed) == count and len(focal) == 11 and set(colors) <= set(focal)
        print(f'UPST A{n} · column {col}, rows 12–13 · 2 brown pixels now dark gray · {count} regions')


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('archive', type=Path, help='field-review-viewer/UPST.json.gz')
    verify(parser.parse_args().archive)
