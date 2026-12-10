"""Offline witnesses for the two reviewed F sequences. No game execution."""
import argparse
from copy import deepcopy
from hashlib import sha256
import json
from pathlib import Path
from zipfile import ZipFile

SOURCE = '4f9d2632957dfafcb9752a870435ca91d6ac4bc4'
MEMBER = 'candidate.jsonl.audit.jsonl'
SOURCES = {
    'RSWP': (16332965130, '79b431e5cad0f14b55787c17899d6030db0aed75e49bd887fb1ca59db8879a76',
             [*range(61, 69), 109, 110]),
    'REWI': (16331785330, 'b535aea14f706652319c73c68d514761a46ed0f0e43fe5c67b610d435c0c80be',
             [1, 2, 3, *range(27, 32)]),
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
            rows[n] = d
            refs.append(dict(action=n, offset=start, bytes=len(raw), sha256=sha256(raw).hexdigest(),
                             before=d['decisionRef'], after=returned, command=d['command']))
    verify(list(rows) == actions, 'Coverage')
    return rows, dict(artifact=artifact, sha256=digest, audit=refs)


def crop(frame, x, y, width, height):
    cut = [row[x:x+width] for row in frame[y:y+height]]
    verify(len(cut) == height and all(len(row) == width for row in cut), 'Incomplete crop')
    return cut


def locate(frame, part):
    h, w = len(part), len(part[0])
    return [[x, y] for y in range(len(frame)-h+1) for x in range(len(frame[0])-w+1)
            if frame[y][x:x+w] == part[0] and
            all(frame[y+i][x:x+w] == line for i, line in enumerate(part))]


def inventory(frame, layout):
    u, colors = layout['unit'], layout['materials']
    counts, receivers = [], []
    for room in layout['rooms']:
        stock = [0]*len(colors)
        for pt in room['places']:
            pixels = sum(crop(frame, *pt, u, u), [])
            if pixels[0] in colors and len(set(pixels)) == 1:
                stock[colors.index(pixels[0])] += 1
            else:
                edge = [c for i, c in enumerate(pixels) if i // u in (0, u-1) or i % u in (0, u-1)]
                if edge[0] not in room['slots'] or len(set(edge)) != 1:
                    return None
        counts.append(stock)
        receivers.append(sum(crop(frame, *room['furnace'], u, u), []))
    # Locations of the 2x2 panel tags on the archived workshop only.
    markers = [r['marker'] for r in layout['rooms']]
    workers = []
    for y in (16, 34, 52):
        tag = sum(crop(frame, 34, y, 2, 2), [])
        if len(set(tag)) != 1 or tag[0] not in markers:
            return None
        workers.append(markers.index(tag[0]))
    return dict(stock=counts, workers=workers,
                hot=[tile != r['cold'] for tile, r in zip(receivers, layout['rooms'])])


def workshop(rows):
    out = {}
    for n, d in rows.items():
        p, facts = d['availableDecision']['proposal'], d['rawChoice']['facts']
        layout = p['local']['workshop']
        before, after = d['publicBefore']['frame'], d['publicAfter']
        seen = inventory(before, layout)
        verify(seen is not None and seen == facts['requirements']['stock'], 'Initial stocks')
        verify(facts['requirements']['jobs'] == p['local']['workshopTurn']['jobs'], 'Job assignments')
        if n not in (67, 110):
            verify(facts['editing'] and inventory(after['frame'], layout) == seen, 'Edit consumed stock')
            continue
        verify(not facts['editing'] and d['command']['id'] == 5, 'Joint turn')
        frames = after['frames']
        if n == 110:
            proof = d['summary']['proof']
            verify(proof['afterLabel'] == 'Animation frame 18 from the winning action', 'Proof label')
            where = locate(frames[17], proof['after'])
            verify(len(where) == 1 and where == locate(before, proof['before']), 'Paired public crops')
            verify(after['levelsCompleted'] == d['publicBefore']['levelsCompleted'] + 1, 'Counter')
            out['proofOrigin0'] = where[0]
            index = 17
        else:
            index = len(frames)-1
            verify(frames[index] == after['frame'], 'Unsettled return')
        measured = inventory(frames[index], layout)
        expected = p['workshopAction']['expected']
        verify(measured is not None and measured == expected == facts['requirements']['projectedStock'],
               'Projection mismatch')
        verify(measured != seen, 'Before/after distinction')
        if n == 110:
            verify(not any(inventory(f, layout) == measured for f in frames[:index]), 'Premature witness')
        out[str(n)] = dict(before=seen, jobs=facts['requirements']['jobs'], search=facts['search'],
                           frame1=index+1, frames=len(frames), measured=measured)
        if n == 67:
            zero = deepcopy(expected)
            zero['stock'] = [[0]*len(row) for row in expected['stock']]
            verify(inventory(frames[index], layout) != zero, 'Zero projection used as stock')
    rooms = layout['rooms']
    verify(len(frames) == 28 and len(rooms) == 3, 'Animation')
    ready = rooms[0]['cold']
    flash = [8, 11, 8, 11, 11, 8, 11, 11, 11]
    dark = [2, 3, 2, 3, 5, 2, 3, 3, 3]
    for i, frame in enumerate(frames, 1):
        pattern = ready if i < 18 else flash if i in (18, 20) else dark
        verify(all(sum(crop(frame, *room['furnace'], 3, 3), []) == pattern for room in rooms), 'Receiver timeline')
    early = inventory(frames[1], layout)
    verify(early and early['stock'] == measured['stock'] and early['hot'] == seen['hot']
           and early != measured, 'Earlier empty stock assumed sufficient')
    verify(inventory(frames[-1], layout) == measured, 'Final frame')
    out['receiverTiles'] = dict(origins0=[r['furnace'] for r in rooms], ready=ready, flash=flash, dark=dark)
    return out


def windows(frame, facts):
    x, y, r, b = facts['reference']
    sample = crop(frame, x+1, y+1, r-x-1, b-y-1)
    l, t, r, b = facts['image']
    view = crop(frame, l+1, t+1, r-l-1, b-t-1)
    verify((len(view)-len(sample)+1)*(len(view[0])-len(sample[0])+1) == facts['examined'] == 1749,
           'Window count')
    matches = [[x+l+1, y+t+1] for x, y in locate(view, sample)]
    return sample, view, matches


def search(rows):
    result = {}
    for n, d in rows.items():
        facts, after = d['rawChoice']['facts'], d['publicAfter']
        first = d['publicBefore']['frame']
        sample, view, hits = windows(first, facts)
        checked = facts['checked']
        verify([v['ref'] for v in checked] == [rows[j]['decisionRef'] for j in range(n-len(checked)+1, n+1)]
               and len({v['key'] for v in checked}) == len(checked)
               and [v['matches'] for v in checked] == [0]*(len(checked)-1)+[len(hits)], 'Distinct views')
        info = dict(beforeMatches0=hits, views=len(checked))
        if n in (3, 31):
            data = d['command']['data']
            verify(len(hits) == 1 and d['command']['id'] == 6, 'Unique match')
            x, y = hits[0]
            verify(facts['window'] == [x, y, x+7, y+7] and [data['x'], data['y']] == [x+4, y+4],
                   'Window origin vs actual command')
            verify(after['levelsCompleted'] == d['publicBefore']['levelsCompleted']+1, 'Official acceptance')
            info.update(click0=[data['x'], data['y']], completed=after['levelsCompleted'],
                        missingDirectRefs=[v['ref'] for v in checked if v['ref'] not in d['rawChoice']['evidence']])
            twice = deepcopy(first)
            for j, line in enumerate(sample):
                twice[28+j][45:53] = line
            verify(len(windows(twice, facts)[2]) > 1, 'Duplicated match')
        else:
            verify(not hits and d['command']['id'] == 3 and facts['repeat'] == (n not in (1, 27)),
                   'Pre-command search')
            returned, changed, found = windows(after['frame'], facts)
            l, t, r, b = facts['reference']
            verify(crop(first, l, t, r-l+1, b-t+1) == crop(after['frame'], l, t, r-l+1, b-t+1),
                   'Framed sample changed')
            verify(returned == sample and view != changed and len(found) == int(n in (2, 30))
                   and after['levelsCompleted'] == d['publicBefore']['levelsCompleted'], 'View return')
            info.update(afterMatches0=found)
        result[str(n)] = info
    return result


if __name__ == '__main__':
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument('rswp', type=Path)
    args.add_argument('rewi', type=Path)
    paths = args.parse_args()
    report = dict(source=SOURCE, run=48395000648, member=MEMBER, replay=False, admissionsChanged=False)
    for game, verify_game in (('RSWP', workshop), ('REWI', search)):
        actions, entry = read(getattr(paths, game.lower()), game)
        entry['measures'] = verify_game(actions)
        report[game] = entry
    print(json.dumps(report, indent=2))
