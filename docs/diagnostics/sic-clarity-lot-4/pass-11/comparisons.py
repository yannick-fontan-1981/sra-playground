"""python3 comparisons.py DIRECTORY   (raw *-review.json.gz from P9, P10 or P11).

All pixel and cell pairs in the report are one-based [x,y]. Counts of possible
answers and rules come from the choices. They are not read from the pixels.
"""
import gzip
import hashlib
import json
from math import isqrt
from pathlib import Path
import sys

P9 = 'a6be06c85be40ba108a79012b4ace676c2a197ef'
FIELDS = ('reason', 'expectation', 'result')
SIZES = dict(MIND=93, HANO=60, TICT=58, S5I5=252, PIPE=84, PORT=116)


def require(ok, where):
    if not ok:
        raise ValueError(where)


def encode(value):
    return json.dumps(value, separators=(',', ':'), ensure_ascii=False).encode()


def sha(data):
    return hashlib.sha256(data).hexdigest()


def xy(point):
    return [v+1 for v in point]


def facts(a):
    return a['choice']['facts']


def observed(a):
    check = a['receipt']['nativeCheck']
    o = check['observationFacts']
    require(o.get('beforeRef', o.get('beforeObservationRef')) == a['decisionRef']
            and o.get('afterRef', o.get('observationRef')) == check['observationRef'],
            (a['game'], a['sequence'], 'unbound return'))
    return o


def differences(before, after):
    require(list(map(len, before)) == list(map(len, after)), 'image dimensions')
    return [[x+1, y+1] for y, row in enumerate(after) for x, v in enumerate(row) if before[y][x] != v]


def mind(r, edits):
    rejected, over = 0, {}
    for n, a in r.items():
        if a['receipt']['nativeCheck'].get('observationFacts', {}).get('kind') != 'feedback':
            continue
        b, o = r[n+1], observed(a)
        prior, f = facts(a), facts(b)
        row = f['feedbackRows'][-1]
        require(prior['trial'] == prior['prefix'] == o['values'] == row['values']
                and o['marks'] == row['marks'] and not f['prefix']
                and o['beforeRef'] == row['before'] and o['afterRef'] == row['ref'] == b['decisionRef']
                and {row['before'], row['ref']} <= set(b['choice']['evidence']), ('MIND', n, 'history'))
        rejected += 1
        bound, count, rules = prior['worstResidual'], f['candidates'], f['feedbackRuleCount']
        if count > bound:
            require(not prior['feedbackRows'] and len(f['feedbackRows']) == 1 and rules > 1, ('MIND', n))
            over[n+1] = [bound, rules, count, f['worstResidual']]
            why = b['composed']['reason']
            require(f'{rules} possible rules' in why and f'{count} distinct answers remain' in why, ('MIND', n+1))
            if edits:
                require(f.get('openingForecast') == dict(beforeRef=row['before'], afterRef=row['ref'],
                        values=row['values'], bound=bound) and why.startswith(
                        f'The model predicted at most {bound} remaining answers with 1 rule.'), ('MIND', n+1, 'bound'))
    require(rejected == 12 and set(over) == {13, 37}, 'MIND counts')
    require([n for n, a in r.items() if 'openingForecast' in facts(a)] == (list(over) if edits else []), 'MIND scope')
    return dict(rejected=rejected, previousBound_rules_distinct_nextBound=over)


def hano(r, edits):
    occupied, exposed, other, final, temporary = [], [], [], [], []
    for n, a in r.items():
        f = facts(a)
        if f['selection']:
            continue
        o, s, d = observed(a), f['source'], f['destination']
        stacks = [list(stack) for stack in f['configuration']]
        require(stacks[s].pop() == f['extent'] and f['supportPoints'][s] != f['supportPoints'][d], ('HANO', n))
        stacks[d].append(f['extent'])
        require(o['kind'] == 'placed' and stacks == o['configuration'] == f['expected'], ('HANO', n, 'stacks'))
        if f['receiving'] is not None:
            occupied.append(n)
        elif f['nextExposed'] is not None:
            exposed.append(n)
        elif d != f['target']:
            other.append(n)
        elif any(step['extent'] == f['extent'] and step['source_support_index'] == d for step in f['route'][1:]):
            temporary.append(n)
        else:
            final.append(n)
    total = sum(map(len, (occupied, exposed, other, final, temporary)))
    require(total == 30, 'HANO placements')
    return dict(placements=total, occupied=len(occupied), newlyExposed=len(exposed), emptyOffTarget=other,
                emptyTargetTemporary=temporary, emptyTargetRetained=final)


def tict(r, edits):
    repeats = []
    for i, j in [(4, 8), (5, 9)]:
        a, b = r[i], r[j]
        require(a['command'] == b['command'] and a['afterSha256'] == b['afterSha256'], ('TICT', i, j))
        repeats.append([i, j, a['afterSha256'][:12]])
    require(all(r[i]['receipt']['nativeCheck']['reason'] == 'observed_return_to_initial_arrangement'
                for i in (7, 11)), 'TICT restoration')
    f, o = facts(r[10]), observed(r[10])
    left, right = [next(c for c in f['candidates'] if c['point'] == facts(r[i])['selected']['point']) for i in (6, 10)]
    require(r[6]['beforeSha256'] == r[10]['beforeSha256'] and f['restoredRef'] == r[8]['decisionRef']
            and left['value'] == right['value'] and left['windows'] == right['windows']
            and left['attempts'] > right['attempts'] and right['point'] == o['placed'], 'TICT A10')
    return dict(repeatedClicksAndImages=repeats, tiedWindows=left['windows'], attempts=[left['attempts'], right['attempts']],
                predicted=xy(f['strongestReply']), reply=xy(o['reply']))


def s5i5(r, edits):
    f = facts(r[7])
    x, y = f['origin'][:2]
    spans, reverse = [], {}
    for phase in ('publicBefore', 'publicAfter'):
        line = r[7][phase]['frame'][y]
        end = x
        while end < len(line) and line[end] == f['color']:
            end += 1
        spans.append([x+1, end, [i+1 for i in range(end, len(line)) if line[i] == f['color']]])
    require(spans == [[29, 51, []], [29, 52, [54]]], 'S5I5 A7 contiguous run')
    for n in (16, 19):
        a, f = r[n], facts(r[n])
        images = []
        for phase, key in [('publicBefore', 'before'), ('publicAfter', 'expected')]:
            frame, state = a[phase]['frame'], f[key]
            x, y = state['marker']
            i = f['selectedBody']
            l, t, u, d = state['bodies'][i]
            ink = f['colors'][i]
            require(frame[y][x] == f['markerInk'] and 0 < l <= u < len(frame[0])-1 and 0 < t <= d < len(frame)-1
                    and all(row[l:u+1] == [ink]*(u-l+1) and ink not in (row[l-1], row[u+1]) for row in frame[t:d+1])
                    and all(ink not in frame[k][l:u+1] for k in (t-1, d+1)), ('S5I5', n, phase))
            images.append(dict(size=[u-l+1, d-t+1], marker=xy([x, y])))
        diff = differences(r[n-1]['publicBefore']['frame'], a['publicAfter']['frame'])
        require(len(diff) == 1 and diff[0][1] == 64, ('S5I5', n, 'restoration'))
        reverse[n] = dict(images=images, differenceFromPriorStart=diff)
    return dict(contiguousAndIsolated=spans, reverse=reverse)


def pipe(r, edits):
    first = {}
    for n, a in r.items():
        if a['criterion'] != 'ports.measure_rotation':
            continue
        f, o = facts(a), observed(a)
        cells, side = f['unmatchedCells'], isqrt(f['tileCount'])
        require(f['turn'] is None and f['projected'] is False and f['scanOrder'] == 'rows_then_columns'
                and side*side == f['tileCount'] and cells == sorted(set(cells)) and cells[-1] < side*side
                and cells[0] == f['selectedCell'] == f['grid'][1]*side+f['grid'][0] == o['selectedCell']
                and o['before'] == f['before'] and o['otherTilesUnchanged'] and o['possibleQuarterTurns'] == [1]
                and o['after'] == sorted((v+1)%4 for v in f['before']), ('PIPE', n))
        x, y = cells[1] % side + 1, cells[1] // side + 1
        require((f'The next mismatch is at row {y}, column {x}.' in a['composed']['reason']) == edits, ('PIPE', n, 'why'))
        first[n] = [xy(f['grid']), [x, y], len(cells)]
    diff = differences(r[13]['publicBefore']['frame'], r[13]['publicAfter']['frame'])
    l, t, u, d = observed(r[14])['focus']['bbox']
    require(len(first) == 6 and len(diff) == 152 and all(not (l < x <= u+1 and t < y <= d+1)
            for x, y in diff), 'PIPE A13/A14')
    return dict(first_next_count=first, changesOutsideA14=len(diff), clockwise=len(first))


def port(r, edits):
    for n in (80, 81):
        o = observed(r[n])
        require(o['status'] == 'contradicted' and o['actual'] == o['from'] != o['indicated']
                and o['counts'] == {'before': 1, 'after': 1}, ('PORT', n))
    step = observed(r[82])
    require(not facts(r[82])['confirmedPair'] and not step['crossing'] and not step['indicatorsChanged'], 'PORT A82')
    arrivals = {}
    for n, a in r.items():
        if a['level'] != 5 or facts(a).get('kind') != 'cross':
            continue
        o, plan = observed(a), facts(a)['route'][0]
        require(not facts(a)['confirmedPair'] and a['receipt']['nativeCheck']['matched'] and o['landed']
                and o['indicatorsChanged'] and o['indicatorsConfirmed'] and o['landing'] == plan['point']
                and all(o['crossing'][k] == plan['crossing'][k]['point'] for k in ('from', 'to')), ('PORT', n))
        arrivals[n] = [xy(o['crossing']['from']), xy(o['crossing']['to']), xy(o['landing'])]
    require(list(arrivals) == [85, 87, 91], 'PORT crossings')
    return dict(contradicted=[80, 81], firstStep=xy(step['landing']), entry_exit_landing=arrivals)


def review(directory):
    out, checks = {}, dict(MIND=mind, HANO=hano, TICT=tict, S5I5=s5i5, PIPE=pipe, PORT=port)
    digests = {key: hashlib.sha256() for key in ('trajectory', *FIELDS)}
    for game, size in SIZES.items():
        with gzip.open(directory / f'{game}-review.json.gz') as stream:
            pack = json.load(stream)
        source = out.setdefault('source', pack['sourceSha'])
        require(pack['game'] == game and not pack['sourceDirty'] and pack['sourceSha'] == source
                and len(pack['rows']) == size, (game, 'pack'))
        rows = dict(enumerate(pack['rows'], 1))
        for n, a in rows.items():
            require(a['game'] == game and a['sourceSha'] == source and n == a['sequence']
                    and a['choice']['capturedAt']['observationRef'] == a['decisionRef']
                    and sha(encode(a['publicAfter'])) == a['afterSha256']
                    and (sha(encode(a['publicBefore'])) == a['beforeSha256'] if n == 1 else
                         a['publicBefore'] == rows[n-1]['publicAfter'] and a['beforeSha256'] == rows[n-1]['afterSha256']
                         and a['decisionRef'] == rows[n-1]['receipt']['nativeCheck']['observationRef']), (game, n, 'link'))
            digests['trajectory'].update(encode([game, n, a['level'], a['command'], a['beforeSha256'], a['afterSha256']]))
            for key in FIELDS:
                h = sha(a['composed'][key].encode())
                require(h == a['fieldHashes'][key]['composed'], (game, n, key))
                digests[key].update(h.encode())
        out[game] = checks[game](rows, source != P9)
    out['sha256'] = {k: d.hexdigest() for k, d in digests.items()}
    return out


if __name__ == '__main__':
    print(encode(review(Path(sys.argv[1]))).decode())
