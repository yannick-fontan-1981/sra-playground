"""Verify public RGBA samples against strict native frames for the 50 C9 differences.

python3 verify-delivery-crops.py reference.json ordinary/ 16599181421.zip 16598816464.zip
Use the C9 reference emitted by ordinary.py, a directory of extracted *-ordinary.json
reports for one build, and the two native Actions artifacts from d4f3d6b4.
Add --details for all 50 rectangles, frame hashes and RGBA digests.
"""
import argparse
import hashlib
import json
from collections import Counter
from pathlib import Path
from zipfile import ZipFile

SOURCE = 'd4f3d6b469d2098228b60f97eb5bb8e0861c1876'
CASES = {'TR87': {1}, 'SS01': {13, 24, 69}, 'LS20': {
    103, 104, 105, 106, 107, 109, 110, 111, 112, 114, 115, 116, 117, 118, 119,
    121, 124, 125, 126, 129, 130, 146, 147, 148, 149, 150, 151, 152, 153, 155,
    156, 157, 158, 159, 160, 163, 164, 165, 166, 167, 168, 169, 170, 171, 173, 174}}


def sha(data):
    return hashlib.sha256(data).hexdigest()


def frame_hash(rows):
    return sha(json.dumps(rows, separators=(',', ':')).encode())[:16]


def bitmap(rows, palette):
    colors = [bytes.fromhex(c[1:] + 'ff') for c in palette]
    return sha(b''.join(colors[ink] for row in rows for ink in row))


def crop(rows, box, stride=1):
    x, y, r, b = box
    assert 0 <= y <= b < len(rows) and 0 <= x <= r < len(rows[0])
    return [row[x:r+1:stride] for row in rows[y:b+1:stride]]


def residual(before, after, movement):
    # Reproduce the four-neighbour components independently from public pixels.
    # LS20 and SS01 A69 have a translated motif, which the receipt accounts for separately.
    ignored = set()
    if movement:
        origin, destination = movement['from'], movement['to']
        sprite = movement['sprite']
        assert crop(before, origin) == sprite == crop(after, destination)
        assert crop(before, destination) == movement['targetBefore'] != sprite
        assert crop(after, origin) != sprite
        for x, y, r, b in [origin, destination]:
            ignored.update((j, i) for j in range(y, b + 1) for i in range(x, r + 1))
    changes = {(j, i) for j, line in enumerate(before) for i, value in enumerate(line)
               if value != after[j][i] and (j, i) not in ignored}
    total = len(changes)
    parts = []
    while changes:
        queue = [min(changes)]
        changes.remove(queue[0])
        for y, x in queue:
            for pixel in ((y-1, x), (y+1, x), (y, x-1), (y, x+1)):
                if pixel in changes:
                    changes.remove(pixel)
                    queue.append(pixel)
        ys, xs = zip(*queue)
        box = [min(xs), min(ys), max(xs), max(ys)]
        stride = (max(max(xs)-min(xs), max(ys)-min(ys)) + 20) // 20
        parts.append(dict(box=box, pixels=len(queue), stride=stride,
                          before=crop(before, box, stride), after=crop(after, box, stride)))
    parts.sort(key=lambda part: -part['pixels'])
    return dict(totalPixels=total, regionCount=len(parts), samples=parts[:3])


def check(row, proof, c9):
    step, receipt = row['summary'], row['receipt']
    n, game = row['sequence'], row['code']
    assert row['sourceSha'] == SOURCE and row['level'] == proof['level'] == c9['level']
    assert n == step['action'] == receipt['sequence'] == c9['n']
    before, after = (row[name]['frame'] for name in ('publicBefore', 'publicAfter'))
    palette = row['publicBefore']['palette']
    assert palette == row['publicAfter']['palette']
    assert before == step['decisionBoard']['rows']
    assert len(before) == len(after) and all(len(line) == len(before[0]) for line in before + after)
    assert step['choice']['capturedAt']['observationRef'].endswith(':frame:' + frame_hash(before))
    assert step['reasoning']['evidenceRef'].endswith(':frame:' + frame_hash(after))
    assert not receipt.get('restart') and receipt['fromLevel'] == receipt['toLevel']
    # src/main.ts::retainResolutionReturn retains a decision sprite only for
    # a click with an explicit Clicked area. Other ordinary returns that left
    # the 96-entry queue use the first residual component in these 49 cases.
    assert receipt['command'] != 6 or not any(s['label'] == 'Clicked area' for s in row['decision']['subjects'])
    # C9 used the first decision sprite, even when its two crops were identical.
    sprite = receipt['decision']['sprites'][0]
    box = row['decision']['subjects'][0]['box']
    assert crop(before, box) == sprite['before'] and crop(after, box) == sprite['after']
    assert c9['pixels'] == [bitmap(b, palette) for b in (before, sprite['before'], sprite['after'])]
    motion = receipt.get('translation')
    assert bool(motion) == (game == 'LS20' or (game, n) == ('SS01', 69)), (game, n, motion)
    changes = residual(before, after, motion)
    assert changes == receipt['changes']
    if (game, n) == ('SS01', 69):
        assert changes == dict(totalPixels=0, regionCount=0, samples=[])
        a, b = motion['from'], motion['to']
        rectangle = [min(a[0],b[0]),min(a[1],b[1]),max(a[2],b[2]),max(a[3],b[3])]
        sample = dict(box=rectangle, before=crop(before,rectangle),after=crop(after,rectangle))
    else:
        sample = changes['samples'][0]
    assert sample['before'] != sample['after']
    labels = ['Board before the command', f'Changed area before action {n}', f'Changed area after action {n}']
    if (game, n) == ('SS01',69):
        labels = [item.replace('Changed area','Pattern comparison') for item in labels]
    expected = [dict(label=label, width=len(rows[0]), height=len(rows), rgba=bitmap(rows, palette), visible=True)
                for label, rows in zip(labels, (before, sample['before'], sample['after']))]
    assert proof['canvases'] == expected, (game, n, proof['canvases'], expected)
    return dict(game=game, action=n, level=row['level'], originalBox=box,
                originalStill=sprite['before'] == sprite['after'], box=sample['box'],
                frames=[frame_hash(before), frame_hash(after)], rgba=[c['rgba'] for c in expected],
                motion=[motion['from'], motion['to']] if motion else None)


def main():
    if not __debug__:
        raise SystemExit('Run without Python optimization so assertions stay active.')
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('reference', type=Path)
    parser.add_argument('ordinary', type=Path)
    parser.add_argument('artifacts', nargs=2, type=Path)
    parser.add_argument('--details', action='store_true')
    args = parser.parse_args()
    reference = json.loads(args.reference.read_bytes())
    proofs, shas = {}, set()
    for game, numbers in CASES.items():
        path, = args.ordinary.rglob(game + '-ordinary.json')
        report = json.loads(path.read_bytes())
        assert report['game'] == game and report['verified'] and not report['errors']
        shas.add(report['sha'])
        mismatches = set()
        for proof in report['proofs']:
            n = proof['sequence']
            old = reference[game][n-1]['pixels']
            visible = {c['rgba'] for c in proof['canvases'] if c['visible']}
            lost = [p for p in old if p not in visible]
            if lost:
                assert lost == old[1:] and len(lost) == 2
                assert n <= report["actions"] - 96
                mismatches.add(n)
                proofs[game, n] = proof
        assert mismatches == numbers, (game, sorted(numbers ^ mismatches))
    assert len(shas) == 1
    results = []
    for path in args.artifacts:
        with ZipFile(path) as archive:
            assert archive.read('source.sha').decode().strip() == SOURCE
            with archive.open('run.jsonl.audit.jsonl') as stream:
                for line in stream:
                    if not any(name.encode() in line[:120] for name in CASES):
                        continue
                    row = json.loads(line)
                    g, n = row['code'], row.get('sequence')
                    if row['kind'] == 'action' and n in CASES.get(g, ()):
                        results.append(check(row, proofs.pop((g, n)), reference[g][n-1]))
    assert not proofs and len(results) == 50
    results.sort(key=lambda result: (result['game'], result['action']))
    stats = dict(source=SOURCE, chromium=next(iter(shas)), boardCount=len(results), cropCount=2 * len(results),
                 actions=Counter(r['game'] for r in results), verifiedTranslations=sum(bool(r['motion']) for r in results),
                 identicalC9Pairs=sum(r['originalStill'] for r in results),
                 ls20Rows=Counter(str(r['box'][1::2]) for r in results if r['game'] == 'LS20'),
                 evidenceSha256=sha(json.dumps(results, sort_keys=True, separators=(',', ':')).encode()))
    if args.details:
        stats['proofs'] = results
    assert stats['evidenceSha256'] == '413053fb43135b125efe53fb603cd639bc6ea0dbeb18b55b78ab09990abc27bd'
    print(json.dumps(stats, indent=2))


if __name__ == '__main__':
    main()

