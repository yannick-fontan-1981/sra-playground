"""Post hoc pixel audit for the G50T 296-action itinerary only. No engine import.
Usage: python verify-effects.py result.jsonl.audit.jsonl
Only settled observations are tested. No inference of necessity or independent transfer.
"""
from hashlib import sha256
from pathlib import Path
import json
import sys

if not __debug__:
    raise RuntimeError('Python assertions must be enabled')

# L3 and L5 checkpoints from the archived experiment. Never inputs to a decision.
windows = {3: (60, 89), 5: (155, 200)}
facts, checks, before, after = {}, {}, {}, {}
digest = sha256()
sources, families = set(), set()
with Path(sys.argv[1]).open('rb') as stream:
    for line in stream:
        digest.update(line)
        row = json.loads(line)
        if row['kind'] != 'action':
            continue
        assert row['code'] == 'G50T'
        n, level = row['sequence'], row['level']
        if level not in windows or not windows[level][0] <= n <= windows[level][1]:
            continue
        sources.add(row['sourceSha'])
        assert n not in facts
        choice = row['summary']['choice']
        assert choice['capturedAt']['sequence'] == n - 1 and row['receipt']['sequence'] == n, n
        facts[n], checks[n] = choice['facts'], row['receipt']['nativeCheck']
        families.add(checks[n]['family'])
        before[n], after[n] = row['publicBefore']['frame'], row['publicAfter']['frame']
        if n != windows[level][0]:
            assert before[n] == after[n-1], ('frame discontinuity', n)
            assert choice['capturedAt']['observationRef'] == checks[n-1]['observationRef'], ('prefix', n)
        assert facts[n]['kind'] == 'recorded' and checks[n]['matched'] is not False, n
assert len(sources) == 1 and len(facts) == sum(b-a+1 for a,b in windows.values())

def region(point, offsets):
    x, y = point
    return {(x+dx, y+dy) for dx,dy in offsets}

def colors(frame, points):
    return {frame[y][x] for x,y in points}

def verify(changes, frame, side, n):
    for change in changes:
        x,y = change['pixel']
        assert frame[y][x] == change[side], ('pixel', n, x, y, side)

def measured(n, changes, count):
    assert checks[n]['matched'] is True, n
    assert len(changes) == len({tuple(c['pixel']) for c in changes}) == count, n
    assert all(c['before'] != c['after'] for c in changes), n
    verify(changes, before[n], 'before', n)
    verify(changes, after[n], 'after', n)

def preparations(n):
    h = facts[n]['history']
    return h['preparations'] if 'preparations' in h else [h['preparation']]

def inspect(level, shifts, commit, uses, hold_use, second=None):
    start, end = windows[level]
    scene = facts[start]['history']['scene']
    body = scene['body']
    mask, floor, actor = body['mask'], body['floor'], body['palette']
    box = [(x,y) for y in range(body['size'][1]) for x in range(body['size'][0])]
    assert len(mask) == 24 and len(box) == 25
    # Confirm every measured pose independently of the announced routes.
    for n in range(start, end+1):
        assert colors(before[n], region(facts[n]['current'], mask)) == {actor}, ('origin', n)
        assert colors(after[n], region(facts[n]['expected'], mask)) == {actor}, ('arrival', n)
    pending = facts[commit]['history']['pending']
    measured(commit-1, pending, 23)
    events = []
    for i, n in enumerate(shifts):
        p = preparations(n)[i]
        event = preparations(n+1)[i]['event']
        assert not p['event'] and event['ref'] == checks[n]['observationRef'], n
        assert event['tick'] == n-start+1 and facts[n]['expected'] == p['node']['position'], n
        assert checks[n]['reason'] == 'remote_block_shift_observed', n
        changes = event['changes']
        measured(n, changes, 45)
        origin = region(p['block'], box)
        assert colors(before[n], origin) == {p['ink']} and colors(after[n], origin) == {floor}, n
        x,y = p['block']
        moved = [region((x+dx,y+dy), box) for dx,dy in facts[n]['controls'].values()]
        assert sum(colors(before[n], b) != {p['ink']} and colors(after[n], b) == {p['ink']} for b in moved) == 1, n
        assert facts[n+1]['expected'] != facts[n]['expected'] and checks[n+1]['matched'] is True, n
        assert not event['retained'] and preparations(n+2)[i]['event']['retained'], n
        for k in range(n+1, commit):
            verify(changes, after[k], 'after', k)
        events.append(changes)
    resets = [commit] + ([second] if second else [])
    for n in resets:
        assert checks[n]['reason'] == 'rewind_restored_obstructions_and_recorded_contributions', n
        assert checks[n]['matched'] is True and facts[n]['expected'] == body['start'], n
        for changes in [*events, pending]:
            verify(changes, before[n], 'after', n)
            verify(changes, after[n], 'before', n)
        slots = [(x,y) for l,t,r,b in scene['slots'] for x in range(l,r+1) for y in range(t,b+1)]
        assert sum(before[n][y][x] != after[n][y][x] for x,y in slots) == 17, n

    def replay(n, source, changes, shift):
        measured(n, changes, 45 if shift else 23)
        assert facts[n]['replayTick'] == source-start+1, n
        due = facts[n]['projection']['due']
        assert sorted(due, key=lambda c:c['pixel']) == sorted(changes, key=lambda c:c['pixel']), n
        if shift:
            assert checks[n]['reason'] == 'persistent_shift_reproduced_at_recorded_tick', n
        # Ink 2 is measured on these archived replay silhouettes, separate from the actor.
        assert colors(after[n], region(facts[source]['expected'], mask)) == {2}, ('replay', n)

    def entry(n, source, changes, since):
        support = facts[n]['support']
        assert support['index'] == 0 and support['landing'] == facts[n]['expected'], n
        assert support['ref'] == checks[source]['observationRef'] and support['atStep'] == source-start+1, n
        assert checks[n]['matched'] is True and support['tick'] == facts[n]['replayTick'], n
        opened = {tuple(c['pixel']) for c in changes if c['after'] == floor and c['before'] != floor}
        for k in range(since+1,n):
            assert not opened.intersection(region(facts[k]['expected'], mask)), ('earlier entry', k)
        verify(changes, before[n], 'after', n)
        assert colors(before[n], region(support['landing'], box)) == {floor}, ('not open', n)
        covered = opened.intersection(region(support['landing'], mask))
        assert len(covered) >= 22 and colors(after[n], covered) == {actor}, n

    reproductions = []
    for reset in resets:
        repeated = [reset+n-start+1 for n in shifts]
        for source, n, use, changes in zip(shifts, repeated, uses, events, strict=True):
            replay(n, source, changes, True)
            target = reset+use-commit
            entry(target, source, changes, reset)
            for k in range(n, target):
                verify(changes, after[k], 'after', k)
        hold = reset+commit-start
        replay(hold, commit-1, pending, False)
        reproductions.append(dict(reset=reset, shifts=repeated, entries=[reset+u-commit for u in uses], hold=hold))
    entry(hold_use, commit-1, pending, commit)
    assert colors(after[hold_use], region(facts[commit-1]['expected'], mask)) == {2}, hold_use
    return dict(level=level, shifts=shifts, persisted=[n+1 for n in shifts], contact=commit-1,
                recorded=commit, reproductions=reproductions, firstContactEntry=hold_use)

print(json.dumps(dict(source=next(iter(sources)), sha256=digest.hexdigest(), families=sorted(families),
    shiftPixels=45, contactPixels=23, slotDelta=17, actorPixels=24, levels=[
        inspect(3, [67], 71, [82], 89),
        inspect(5, [155,161], 164, [170,176], 200, 180)]), separators=(',',':')))
