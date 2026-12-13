"""S26 · independent reading of visible coordinates in the projected fields.
Run with the path containing the three *-fields.json files from project-26.mjs.
No product module or solver is imported.
"""
import json
import re
import sys
from pathlib import Path

root = Path(sys.argv[1])


def load(game):
    rows = json.loads((root / (game + '-fields.json')).read_text())
    return {(n, channel): (text, prior, legacy, criterion)
            for code, n, channel, white, signature, text, prior, legacy, criterion, *_ in rows
            if code == game and signature and text and text != prior}


def pixels(t):
    return [tuple(map(int, pair)) for pair in re.findall(r'pixel \((\d+), (\d+)\)', t)]


def cells(t):
    return [(int(col), int(row)) for row, col in re.findall(r'row (\d+), column (\d+)', t)]


lf = load('LF52')
jumps = []
rails = []
vectors = {'left': (-1, 0), 'right': (1, 0), 'down': (0, 1), 'up': (0, -1)}
for (n, k), (text, previous, legacy, criterion) in lf.items():
    if k == 'Why' and criterion == 'carriers.select_reachable_jump' and text.startswith('Select the piece at pixel'):
        p, q, middle = pixels(text)
        assert cells(legacy)[:2] == [p, q]
        assert tuple(a + b for a, b in zip(p, q)) == tuple(2 * x for x in middle)
        assert (p[0] == q[0]) != (p[1] == q[1])
        compared = re.search(r'(\d+) modeled commands', legacy)
        if compared:
            assert compared[1] + ' commands' in text
        jumps.append(n)
    elif k == 'Observed' and text.startswith('The rail outline carried'):
        p, q = pixels(text)[:2]
        assert cells(legacy)[:2] == [p, q]
        direction = re.search(r'one cell (left|right|down|up)', text)[1]
        assert '1 square ' + direction in legacy
        assert tuple(b - a for a, b in zip(p, q)) == tuple(6 * z for z in vectors[direction])
        assert ('red auxiliary piece' if n == 368 else 'green piece') in text
        if n == 46:
            assert 'initial position of the planned jump' in text
        else:
            left = {29: 17, 348: 7, 368: 8}.get(n, 46 - n)
            assert f'{left} rail move' in text
        rails.append(n)
assert len(jumps) == 177
assert rails == [29, *range(31, 47), 348, 368]

ka = load('KA59')
selections, steps = [], []
for (n, k), (text, previous, legacy, criterion) in ka.items():
    if k != 'Observed' or not text.startswith(('The central mark moved', 'The selected piece moved')):
        continue
    old = re.search(r'\((\d+), (\d+)\)', legacy)
    assert pixels(text)[1] == tuple(int(x) + 1 for x in old.groups())
    if text.startswith('The central mark moved'):
        assert 'All 4 pieces stayed in place' in text
        if len(pixels(text)) == 3:
            assert 'changed outside all 4 pieces' in text
        selections.append(n)
    else:
        assert '3 other pieces stayed in place' in text
        steps.append(n)
assert selections == [17, 20, 26, 30, 34, 39, 43, 47, 53] and len(steps) == 20
for n in [4, 5, 21, 22, 23, 31, 40, *range(59,69), *range(70,77), 96, 97, 98]:
    text, _, legacy, _ = ka[n, 'Why']
    points = pixels(text)
    assert 'planned contact' in text and len(points) == len(set(points))
    original = re.findall(r'\((\d+), (\d+)\)', legacy)
    assert all((int(x) + 1, int(y) + 1) in points for x, y in original[:2])

elas = load('ELAS')
moves, reference, scores = [], [], []
for (n, k), (text, previous, legacy, criterion) in elas.items():
    if k != 'Observed' or not text.startswith('The selected '):
        continue
    p, q, vacated = cells(text)
    assert vacated == p and sum(abs(a - b) for a, b in zip(p, q)) == 1
    assert q in cells(legacy)
    if 'different pattern' in text:
        assert 'different pattern' in legacy and 'stopped the sequence' in text
        reference.append(n)
    if 'required cells matched' in text:
        score = re.search(r'(\d+) of (\d+)', text)
        assert score.groups() == re.search(r'(\d+) of the (\d+)', legacy).groups()
        scores.append(n)
    moves.append(n)
assert len(moves) == 114 and reference == [5, 6, 10] and len(scores) == 19
print(dict(jumps=len(jumps), rails=len(rails), selections=len(selections), steps=len(steps),
           moves=len(moves), reference=reference, scores=len(scores)))
