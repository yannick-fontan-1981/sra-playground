"""Recheck the C7 and C6 evidence, never their superseded display text.
Usage: python verify-c8-d.py native [--rendered native]. No admissions.
"""
import argparse
import json
import subprocess
import sys
from pathlib import Path

here = Path(__file__).parent
p = argparse.ArgumentParser(description=__doc__)
p.add_argument('native', type=Path)
p.add_argument('--rendered', type=Path)
args = p.parse_args()
read = lambda path: json.loads(path.read_text())
prior = json.loads(subprocess.check_output([sys.executable, str(here/'verify-c7-d.py'), str(args.native)]))
assert (prior['decisions'], prior['regionalControls']) == (96, 46)
scope = read(here/'campagne-8-actions.json')
games = ('GMAP', 'CASC', 'DICO', 'RSWP')
wanted = {(g, n) for g in games for n in scope[g]}
records, images, initial, previous = {}, {}, {}, {}

def tile(frame, x, y):
    return tuple(frame[j][i] for j in range(y, y+3) for i in range(x, x+3))

def receivers(frame):
    # Upper left corners of the three public 3x3 receivers in both recorded layouts.
    return [tile(frame, 28, y) for y in (16, 31, 49)]

for path in sorted(args.native.rglob('run.jsonl.audit.jsonl')):
    for line in path.open('rb'):
        if not any(('"code":"'+g+'"').encode() in line[:115] for g in games):
            continue
        r = json.loads(line)
        if r['kind'] != 'action':
            continue
        g, n, level = r['code'], r['sequence'], r['level']
        if g == 'RSWP' and n in (31, 61):
            initial[level] = receivers(r['publicBefore']['frame'])
        if (g, n) not in wanted:
            continue
        assert r['sourceSha'] == prior['source'] and (g, n) not in records
        before, after = r['publicBefore']['frame'], r['publicAfter']['frame']
        rec = records[g, n] = dict(level=level)
        step = r['receipt']
        check = step['nativeCheck']
        obs = check.get('observationFacts') or {}
        choice = r.get('rawChoice') or {}
        f = choice.get('facts') or {}
        if g in ('GMAP', 'CASC'):
            images[g,n] = (before, after)
            if (g,n-1) in images:
                assert images[g,n-1][1] == before
        if g == 'DICO':
            pool = f['possible']
            assert len(set(pool)) == len(pool)
            rec.update(basis=f['basis'], candidates=len(pool))
            if f['basis'] == 'first_candidate':
                selected, options = f['selected'], f['compared']
                assert all(o['mode'] == 'candidate' and len(o['group']) == 1 for o in options)
                assert sorted(o['group'][0] for o in options) == sorted(pool)
                order = [(y,x) for x,y in (o['point'] for o in options)]
                assert order == sorted(set(order)) and selected == options[0] and f['knownSplits'] == 0
                assert f['hypothesis'] == 'one_member_causes_global_response'
                assert selected['point'] == step['clickPosition'] == obs['feedback']['example']
                assert selected['outside'] == len(pool)-1 and selected['inside'] == 1
                if n == 62:
                    assert not f.get('posterior') and len(pool) == 37
                else:
                    last = previous[g]
                    assert f['posterior']['ref'] == last['afterRef'] == r['decisionRef']
                    assert f['posterior']['response'] == last['feedback']['response']
                    assert f['posterior']['previousCount'] == last['candidatesBefore']
                    assert len(pool) == last['candidatesAfter']
                rec.update(point=selected['point'], outside=selected['outside'], total=f['totalSites'],
                           actual=obs['candidatesAfter'], response=obs['feedback']['response'])
            previous[g] = obs
        if g == 'RSWP':
            f0 = f['requirements']['stock']
            assert check['matched'] and obs['beforeRef'] == r['decisionRef'] and obs['afterRef'] == check['observationRef']
            assert [a != b for a,b in zip(initial[level], receivers(before))] == f0['hot']
            if f['edit']:
                assert step['command'] == 6 and step['clickPosition'] == f['edit']['point']
                assert f0 == obs['measured']
                if f['edit']['pause']:
                    assert f['requirements']['jobs'][f['edit']['panel']] is None
            else:
                assert step['command'] == 5 and f['requirements']['projectedStock'] == obs['measured']
            # At a level boundary use the joint proof, not the next level.
            witness = after
            if obs['completed'] is not None:
                t = obs['timeline']
                frames = r['publicAfter']['frames']
                assert t['last'] == len(frames) and t['stockFrame'] <= t['proofFrame']
                witness = frames[t['proofFrame']-1]
                if t['flashes']:
                    pulses = [i for i in range(t['proofFrame'], t['last']+1)
                              if receivers(frames[i-1]) == receivers(witness)]
                    assert pulses == t['flashes'] == [18,20]
                    assert all(receivers(frame) == receivers(frames[-1]) for frame in frames[t['steadyFrom']-1:])
                    assert t['steadyFrom'] == 21 and t['last'] == 28
                rec.update(timeline=t)
            assert [a != b for a,b in zip(initial[level], receivers(witness))] == obs['measured']['hot']
            rec.update(edit=bool(f['edit']), hot=obs['measured']['hot'], completed=obs['completed'])
assert set(records) == wanted
assert sum('outside' in rec for rec in records.values()) == 28

# Match the full sets and the direction of every colour change, never a bounding box alone.
def differences(n):
    a,b = images['GMAP',n]
    return {(x,y):(c,d) for y,(row,other) in enumerate(zip(a,b,strict=True))
            for x,(c,d) in enumerate(zip(row,other,strict=True)) if c != d}

changes = {}
for n, x in zip(range(17,21), (54,52,50,48)):
    delta = differences(n)
    cue = delta.pop((x,59))
    if n == 17:
        first = cue
    assert cue == first
    changes[n] = delta
assert len(changes[17]) == 1218 and not changes[18]
for n,size in ((19,1196),(20,22)):
    delta = changes[n]
    assert len(delta) == size and all(changes[17][p] == (b,a) for p,(a,b) in delta.items())
assert changes[19].keys().isdisjoint(changes[20])
assert changes[19].keys() | changes[20].keys() == changes[17].keys()
a,b = images['CASC',67]
c = images['CASC',68][1]
floor, part, actor = tile(a,24,37), tile(a,28,37), tile(b,32,37)
assert len(set(floor)) == 1 and tile(b,24,37) == tile(c,24,37) == tile(c,32,37) == floor
assert tile(b,28,37) == part and part == (14,14,14,14,14,14,14,0,14)
assert tile(c,28,37) == actor and actor == (10,10,10,10,6,10,10,10,10)

if args.rendered:
    delta = read(here/'campagne-8-signatures.json')
    assert delta['source'] == prior['source']
    for g in games:
        path, = args.rendered.rglob(g+'-browser.json')
        panels = {r['n']:r for r in read(path)}
        for c in delta['changes']:
            if c['game'] != g:
                continue
            n, field, text = c['action'], c['field'], c['text']
            rec = records[g,n]
            row, = [r for r in panels[n]['fields'] if r[0] == field]
            assert row[1:] == ['composed_qualified',text,'rgb(227, 225, 223)']
            if text == c['previousText']:
                continue
            if g == 'DICO':
                x,y = rec['point']
                assert f'pixel ({x+1}, {y+1})' in text and 'single-trigger hypothesis' in text
                if field == 'reason':
                    assert 'row-then-column' in text and 'first untested cell' in text
                    if n == 62:
                        assert '37 candidates' in text and 'response' not in text
                else:
                    assert field == 'expectation' and f"all {rec['total']} cells" in text
                    assert f"{rec['outside']} of {rec['candidates']} candidates" in text and 'game advances' in text
            elif g == 'RSWP' and rec['edit']:
                assert field == 'result' and 'unchanged' in text
                if n == 55:
                    assert 'pause' in text and 'worker locations' in text and 'receiver states' in text
                else:
                    assert n == 34 and 'Space' in text and 'can move' in text
            else:
                assert g == 'RSWP' and field in ('expectation','result')
                if field == 'result' and rec['completed']:
                    t = rec['timeline']
                    assert f"frame {t['stockFrame']}" in text and f"Frame {t['proofFrame']}" in text
                    assert f"completion of level {rec['completed']}" in text
                    if t['flashes']:
                        assert 'frame 18 and frame 20' in text and 'frame 21 through frame 28' in text
                        continue
                hot = rec['hot']
                assert text.lower().count('panel ') == 3
                assert text.lower().count('changed pattern') == text.count('cooling') == sum(hot)
                assert text.lower().count('initial pattern') == text.count('ready') == len(hot)-sum(hot)
print(json.dumps(dict(source=prior['source'], decisions=len(records), priorControls=prior['decisions'],
                      regionalControls=prior['regionalControls'], reversedRegions=[1196,22],
                      partMask=part, actorMask=actor, floorMask=floor,
                      records={f'{g}/{n}':v for (g,n),v in sorted(records.items())}, rendered=bool(args.rendered))))
