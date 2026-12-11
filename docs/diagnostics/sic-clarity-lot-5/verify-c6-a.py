"""Campaign 6. Compare the forecast, return and three versions of each field.

Pass the three reader ZIPs, optionally --browser DIR for the admitted Chromium
snapshots. Alternatively, pass the three verified ZIPs with --rendered.
--baseline checks campaign 5 as the negative text control.
"""
import argparse
import json
from pathlib import Path
import re
import runpy
import zipfile

previous = runpy.run_path(str(Path(__file__).with_name('verify-c5-a.py')))
cases = {'SS06': {188: ('red', [9, 13, 10]), 315: ('orange', [7, 9, 10])},
         'SS08': {160: ('orange', [7, 9, 10])}, 'SS09': {}}


def occlusion(r, review, args):
    proof = r['receipt']['nativeCheck']['observationFacts']
    fc = r['summary']['choice']['facts']['forecast']
    assert 'reading' not in proof and proof['index'] == 2
    assert all(g['before'] == g['after'] for g in fc['groups'])
    [active] = [a for a in fc['actors'] if a['from'] != a['to']]
    source, dest = active['from'], active['to']
    assert [g['kind'] for g in fc['groups'] if dest in g['after']] == ['support']
    assert all(dest not in [f['at'], f.get('control')] for f in fc['fields'])
    grid = proof['grid']
    p, (x0, y0), mask = grid['pitch'], grid['phase'], set(grid['mask'])
    start = r['publicBefore']['frame']
    frames = r['publicAfter']['frames']
    counts = []
    for image in frames:
        assert len(image) == len(start) and all(len(a) == len(b) for a, b in zip(start, image))
        delta = [(x, y) for y, row in enumerate(image)
                 for x, value in enumerate(row) if start[y][x] != value]
        assert all([(x-x0)//p, (y-y0)//p] in [source, dest] for x, y in delta)
        counts.append(len(delta))
    x, y = dest
    def tile(image):
        return [image[y0+p*y+j][x0+p*x+i] for j in range(p) for i in range(p)]
    before, after = tile(start), tile(frames[-1])
    assert len(set(before)) > 1
    assert {i for i in range(p*p) if before[i] != after[i]} == mask
    assert [after[i] for i in mask if after[i] != active['ink']] == [proof['mark']]
    color, changes = cases[r['code']][r['sequence']]
    assert counts == changes
    claim = f'The {color} piece covers the pattern of the expected foothold at row {y+1}, column {x+1}.'
    fields = review['fields']['result']
    assert claim not in fields['legacy']
    assert any(claim in s for s in fields['options']) == (not args.baseline)
    if args.browser or args.rendered:
        assert fields['status'] == 'composed_qualified'
        assert (claim in fields['display']) == (not args.baseline)
        assert 'did not confirm the predicted board' in fields['display']
    review['overlap'] = dict(expectedSupport=dest, changedPixels=counts,
                             coveredPixels=len(mask), roleReading=False)


class Reader:
    """Expose a single game directory from a verified ZIP without extracting."""
    def __init__(self, archive, folder):
        self.archive, self.folder = archive, folder

    def open(self, path):
        return self.archive.open(self.folder + path)


def main(check_overlap=occlusion):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('reader', nargs='+')
    parser.add_argument('--out', type=Path)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument('--browser', type=Path)
    mode.add_argument('--rendered', action='store_true')
    parser.add_argument('--baseline', action='store_true')
    args = parser.parse_args()
    out = {}
    for path in args.reader:
        with zipfile.ZipFile(path) as archive:
            root = ''
            if args.rendered:
                [root] = [g+'/' for g in cases if g+'/fields.json' in archive.namelist()]
            z = Reader(archive, root)
            previous['check'](z, out, args)
            game = next(reversed(out))
            pending = set(cases[game])
            if not pending:
                continue
            for line in z.open('run.jsonl.audit.jsonl'):
                m = re.search(rb'"sequence":(\d+)', line)
                if m is None or int(m[1]) not in pending:
                    continue
                r = json.loads(line)
                if r['kind'] != 'action' or r['code'] != game:
                    continue
                n = r['sequence']
                check_overlap(r, out[game][n], args)
                pending.remove(n)
                if not pending:
                    break
            assert not pending
    assert out.keys() == cases.keys()
    if args.out:
        args.out.write_text(json.dumps(out, separators=(',', ':')) + '\n')


if __name__ == '__main__':
    main()
