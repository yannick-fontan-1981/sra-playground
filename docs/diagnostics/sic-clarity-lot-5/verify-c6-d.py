"""Campaign 6 D. Pass the four extracted groups, or their common parent.
Optional --rendered directory compares actual Chromium texts with campaign 5.
"""
import argparse
import json
from pathlib import Path
from runpy import run_path

here = Path(__file__).parent
components = run_path(str(here / 'verify-c4-regions.py'))['components']
p = argparse.ArgumentParser(description=__doc__)
p.add_argument('sources', nargs='+', type=Path)
p.add_argument('--rendered', type=Path)
args = p.parse_args()
cases = {"GRAV":[19,20,21,22,23],"TRIA":[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15],"GMAP":[13,14,15,16,17,18,19,20],"DICO":[26,27,32,33],"TR87":[27,28,29,165],"CASC":[67,68],"RSWP":[34,44,52,55,56,75,89,106]}
wanted = {(g, n) for g, ns in cases.items() for n in ns}
games = set(cases)
seen = {}
c5 = json.loads((here / 'campagne-5-positions.json').read_text())['other']
regions = json.loads((here / 'campagne-4-positions.json').read_text())['regions']
paths = {f for source in args.sources for f in source.rglob('run.jsonl.audit.jsonl')}
for path in sorted(paths):
    with path.open('rb') as fp:
        for line in fp:
            if not any(('"code":"' + code + '"').encode() in line[:120] for code in games):
                continue
            row = json.loads(line)
            if row['kind'] != 'action':
                continue
            key = row['code'], row['sequence']
            if key not in wanted and not (key[0] == 'GRAV' and key[1] < 19):
                continue
            assert key not in seen, (key, 'duplicate source')
            seen[key] = row
assert not wanted - seen.keys(), sorted(wanted - seen.keys())
assert len({seen[key]['sourceSha'] for key in wanted}) == 1
changes = {}
for g, n in sorted(wanted):
    r = seen[g, n]
    before, after = (r[k]['frame'] for k in ('publicBefore', 'publicAfter'))
    choice = r['rawChoice'] or {}
    facts = choice.get('facts', {})
    diff = sorted(components(before, after), reverse=True)
    if g == 'GRAV':
        if n != 21:
            assert r['receipt']['command'] == 6 and before == after
            continue
        assert r['receipt']['command'] == 2 and sum(x[0] for x in diff) == 139
        source = facts['source']
        memory = source['recalledDirection']
        ref = memory['refs'][memory['inputs'].index('ACTION2')]
        assert ref in choice['evidence']
        prior = [seen[g, i] for i in range(1, 19) if seen[g, i+1]['decisionRef'] == ref]
        assert len(prior) == 1 and prior[0]['level'] < r['level'] and prior[0]['receipt']['command'] == 2
        assert prior[0]['publicBefore']['frame'] != prior[0]['publicAfter']['frame']
        assert seen[g, 19]['publicAfter']['frame'] == seen[g, 20]['publicBefore']['frame'] == before
        if 'stationaryClickRefs' in source:
            assert set(source['stationaryClickRefs']) == {seen[g, i]['decisionRef'] for i in (20, 21)}
            assert set(source['stationaryClickRefs']) <= set(choice['evidence'])
            assert choice['expected']
        first, last = [{(x, y) for y, row in enumerate(board) for x, ink in enumerate(row) if ink == 14}
                       for board in (before, after)]
        assert len(first - last) == 15 and {(x-28, y+32) for x, y in first-last} == last-first
    if g == 'TRIA' and n in (2,3,4,5,7,11,12,13,15):
        boxes = set(map(tuple, facts['openings']))
        assert len(boxes) == 267 and len(facts['openings']) == facts['slots'] == 460
        if n in (12,13):
            changed = {b for b in boxes if any(before[y][x] != after[y][x]
                for x in range(b[0], b[2]+1) for y in range(b[1], b[3]+1))}
            assert len(changed) == 2 and len(boxes - changed) == 265
    if g == 'GMAP' and n >= 17:
        assert diff == regions[f'{g}/{n}']
    if g == 'TR87' and n == 165:
        assert diff == c5[g][str(n)] and [a[0] for a in diff] == [7]*4
        assert all(before[y][x] == after[y][x] for l,t,u,b in facts['model']['pair']['sites']
                   for y in range(t,b+1) for x in range(l,u+1))
    if g == 'CASC':
        masks = [[after[y][x] for y in range(37,40) for x in range(4*(col-1),4*(col-1)+3)] for col in (7,8,9)]
        assert masks == c5[g][str(n)] and masks[0] == [4]*9
        if n == 68:
            assert masks[1] == c5[g]['67'][2] and masks[1] != c5[g]['67'][1]
    if g == 'DICO':
        check = r['receipt']['nativeCheck']['observationFacts']
        assert not check['feedback']['modelRefuted']
        assert (check['candidatesBefore'], check['candidatesAfter']) == {
            26:(13,12),27:(12,1),32:(32,16),33:(16,15)}[n]
        if n in (27,32):
            assert check['feedback']['response'] == 'GLOBAL'
            assert (check['feedback']['firstFrame'],check['feedback']['lastFrame']) == (2,8)
        else:
            assert check['feedback']['response'] == 'LOCAL'
        if n in (27,33):
            assert facts['posterior']['ref'] == seen[g,n-1]['receipt']['nativeCheck']['observationFacts']['afterRef'] == r['decisionRef']
    if g == 'RSWP':
        req = facts['requirements']
        stock = req['stock']
        counts = list(map(sum, stock['stock']))
        moves = []
        for worker, job in enumerate(req['jobs']):
            if not job:
                continue
            start = stock['workers'][worker]
            assert stock['stock'][start][job['input']] > 0
            if job['kind'] == 'burn':
                assert not stock['hot'][start]
            if job['kind'] in ('move','burn'):
                counts[start] -= 1
            if job['kind'] == 'move':
                moves.append(job['target'])
                counts[job['target']] += 1
        assert [moves, counts, stock['hot']] == c5[g][str(n)]
        assert counts == list(map(sum, req['projectedStock']['stock']))
        assert all(counts[c['room']] == c['occupied'] <= c['slots'] for c in facts.get('capacities', []))

if args.rendered:
    old = {(r['game'], r['action']): r['fields'] for r in json.loads(
        (here / 'campagne-6-reference-d.json').read_text())['actions'] if (r['game'],r['action']) in wanted}
    for g, ns in cases.items():
        browser, = args.rendered.rglob(f'{g}-browser.json')
        rows = {r['n']: r for r in json.loads(browser.read_text()) if r['n'] in ns}
        for n in ns:
            assert len(rows[n]['fields']) == 3
            for field, baseline in zip(rows[n]['fields'], old[g,n]):
                label, status, text, color = field
                assert label == baseline['field']
                text = text.removeprefix('Prewritten explanation · ')
                if (status, text) == (baseline['status'], baseline['displayed']):
                    continue
                assert status == 'composed_qualified' and color == 'rgb(227, 225, 223)'
                if g == 'TRIA':
                    assert label == 'reason' and '267 possible openings' in text
                    assert text.replace(' The matching borders do not establish a passage.', '') == baseline['displayed']
                else:
                    assert (g, n) == ('GRAV', 21) and label in ('reason', 'expectation')
                    assert 'stationaryClickRefs' in seen[g,n]['rawChoice']['facts']['source']
                    assert 'Down' in text and ('unchanged' in text or 'stays in place' in text)
                changes[f'{g}/{n}/{label}'] = text
print(json.dumps({'actions': len(wanted), 'levels': len({(g, seen[g,n]['level']) for g,n in wanted}),
    'source': seen['GRAV',21]['sourceSha'], 'rendered': bool(args.rendered), 'changes': changes}, ensure_ascii=False))
