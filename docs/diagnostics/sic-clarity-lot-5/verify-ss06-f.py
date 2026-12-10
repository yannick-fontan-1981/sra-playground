"""Verify four archived SS06 observations on F. No game execution."""
import argparse
from copy import deepcopy
from hashlib import sha256
import json
from pathlib import Path
from zipfile import ZipFile

SOURCE = '4f9d2632957dfafcb9752a870435ca91d6ac4bc4'
MEMBER = 'candidate.jsonl.audit.jsonl'
SOURCES = {
    'SS06': (16332696343, 'c1f59bc758387c0475aecda57cde9d2449b9045ebfb30cd1a7a026aa617c195c',
             [103, 104, 105, 405]),
}


def verify(test, label):
    if not test:
        raise ValueError(label)


def read(path, game):
    artifact, digest, actions = SOURCES[game]
    verify(sha256(path.read_bytes()).hexdigest() == digest, 'Unexpected archive')
    rows, refs, offset = {}, [], 0
    with ZipFile(path) as archive, archive.open(MEMBER) as stream:
        for raw in stream:
            start, offset = offset, offset + len(raw)
            if game.encode() not in raw[:500]:
                continue
            d = json.loads(raw)
            n = d.get('sequence')
            if d['code'] != game or d['kind'] != 'action' or n not in actions:
                continue
            choice = d['summary']['choice']
            returned = d['summary']['reasoning']['evidenceRef']
            verify(d['sourceSha'] == SOURCE and n not in rows, 'Source or sequence')
            verify(choice['capturedAt']['observationRef'] == d['decisionRef']
                   and choice['capturedAt']['sequence'] == n - 1
                   and choice['facts'] == d['rawChoice']['facts']
                   and returned not in choice['evidence'], 'Before/after references')
            if n - 1 in rows:
                prev = rows[n - 1]
                verify(prev['publicAfter']['frame'] == d['publicBefore']['frame']
                       and prev['summary']['reasoning']['evidenceRef'] == d['decisionRef'], 'Continuity')
            check = d['receipt']['nativeCheck']
            verify(check['matched'] and check['observationRef'] == returned, 'Native check')
            trace = d['acquiredState']['trace']
            matches = [(i, j) for i, event in enumerate(trace)
                       for j, item in enumerate(event.get('recorded_returns', []))
                       if item['action'] == n and item['before'] == d['decisionRef'] and item['after'] == returned]
            verify(len(matches) == 1, 'Missing or ambiguous publication')
            i, j = matches[0]
            verify(trace[i]['through_action'] == n, 'Delayed result')
            rows[n] = d
            refs.append(dict(action=n, offset=start, bytes=len(raw), sha256=sha256(raw).hexdigest(),
                             before=d['decisionRef'], after=returned, command=d['command'],
                             publication=f"/acquiredState/trace/{i}/recorded_returns/{j}",
                             whyF=d["audit"]["why"], legacy=[d["summary"][k] for k in ("rationale", "expected", "result")]))
    verify(list(rows) == actions, 'Coverage')
    return rows, dict(artifact=artifact, sha256=digest, audit=refs)


def crop(frame, x, y, width, height):
    cut = [row[x:x+width] for row in frame[y:y+height]]
    verify(len(cut) == height and all(len(row) == width for row in cut), 'Incomplete crop')
    return cut


# Archived grid only. Coordinates in this diagnostic start at one.
def tile(frame, col, row):
    return crop(frame, 2+3*(col-1), 2+3*(row-1), 3, 3)


def cross(ink, mark=None, bg=3):
    points = [[bg, ink, bg], [ink, ink, ink], [bg, ink, bg]]
    if mark == 'top':
        points[0][1] = 0
    if mark == 'right':
        points[1][2] = 0
    return points


def changes(first, last):
    return [[x+1, y+1, ink, last[y][x]] for y, row in enumerate(first)
            for x, ink in enumerate(row) if last[y][x] != ink]


def selection(first, last):
    return (tile(first, 4, 6) == cross(8) and tile(last, 4, 6) == cross(8, 'right')
            and tile(first, 4, 9) == cross(12, 'top') and tile(last, 4, 9) == cross(12)
            and changes(first, last) == [[14, 19, 8, 0], [13, 27, 0, 12]])


def verify_steps(rows):
    start = {n: d['publicBefore']['frame'] for n, d in rows.items()}
    frames = {n: d['publicAfter']['frames'] for n, d in rows.items()}
    facts = {n: d['rawChoice']['facts'] for n, d in rows.items()}
    origins = {103: (11, 17), 104: (11, 17), 105: (11, 17), 405: (38, 47)}
    verify([d['command']['id'] for d in rows.values()] == [1, 6, 5, 4], 'Execution order')
    verify([len(f) for f in frames.values()] == [3, 1, 3, 3], 'Frame counts')
    for n, d in rows.items():
        proof = d['summary']['proof']
        for label, image in [('before', start[n]), ('after', frames[n][-1])]:
            stamp = proof[label]
            verify(stamp == crop(image, *origins[n], len(stamp[0]), len(stamp)), 'Proof crop')
        verify(d['publicAfter']['frame'] == frames[n][-1], 'Last public frame')
    mirror = [[5, 5, 0], [5, 0, 3], [0, 3, 3]]
    verify(facts[103]['actor'] == 12 and facts[103]['to'] == [3, 8]
           and tile(start[103], 4, 10) == cross(12, 'top') and tile(start[103], 4, 9) == mirror
           and tile(start[104], 4, 8) == mirror and tile(start[103], 4, 6) == cross(8),
           'Up and reflector')
    select, space = facts[104], facts[105]
    verify(select['kind'] == 'select_actor_for_relay_plan' and select['actor'] == 12
           and select['select'] == select['next']['actor'] == space['actor'] == 8
           and select['next']['command'] == space['command'] == 'ACTION5'
           and select['reflection']['landings'] == space['reflection']['landings'] == [[4, 7]]
           and space['knownSelection'] == rows[105]['decisionRef'], 'Selection and subsequent plan')
    verify(rows[104]['command']['data'] == {'x': 12, 'y': 18} and selection(start[104], start[105]),
           'Click location and selection')
    altered = deepcopy(start[105])
    altered[27][12] = 3
    verify(not selection(start[104], start[104]) and not selection(start[104], altered),
           'Unchanged mark or damaged orange piece')
    verify(tile(start[105], 5, 8) == cross(1), 'Visible preview')
    landed = [i for i, frame in enumerate(frames[105], 1)
              if tile(frame, 5, 8) == cross(12) and tile(frame, 4, 9) == cross(1)
              and tile(frame, 4, 6) == cross(8, 'right')]
    verify(landed == [3] and all(tile(f, 4, 6) == cross(8, 'right') for f in frames[105]),
           'Space landing and fixed red actor')
    last = facts[405]
    verify(last['index'] == 4 and last['planned'] == 5 and last['from'] == [12, 15]
           and last['goals'] == [last['to']] == [[13, 15]]
           and tile(start[405], 13, 16) == cross(8, 'right')
           and tile(start[405], 14, 16) == [[11, 11, 11], [11, 3, 11], [11, 11, 11]],
           'Final step and visible goal')
    goal = [i for i, frame in enumerate(frames[405], 1)
            if tile(frame, 14, 16) == cross(8, 'right', 11)]
    verify(goal == [3] and rows[405]['publicBefore']['levelsCompleted'] == 7
           and rows[405]['publicAfter']['levelsCompleted'] == 8
           and rows[405]['publicAfter']['state'] == 'WIN', 'Destination and official completion')
    return dict(selectionChangesXYBeforeAfter1=changes(start[104], start[105]), spaceLandingFrames1=landed,
                finalGoalFrames1=goal, levelsCompleted=[7, 8])


if __name__ == '__main__':
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument('archive', type=Path)
    records, receipt = read(args.parse_args().archive, 'SS06')
    receipt.update(source=SOURCE, run=48395000648, member=MEMBER, replay=False,
                   newAdmissions=0, measurements=verify_steps(records))
    print(json.dumps(receipt, indent=2))
