"""Offline regression fixture for the common control producer, without replay or text parsing.
python3 verify-glob-rechecks.py artifact-16368867565.zip [--emit]
"""
import argparse
import copy
import hashlib
import json
from pathlib import Path
import zipfile

SOURCE = '7f8293b2ffd15077414e98a827f1f7c50bc97ba4'
ARCHIVE = '271f38d18ab88c3d77ae0eba30b33d19622369cb83a34b61e3b54bc249957e90'
RAW = 'series-2b.jsonl.audit.jsonl'
CASE = Path(__file__).with_name('glob-rechecks-7f8293b2.json')
FAMILY = 'sic_recheck_directional_controls'
SCOPE = (35, 36, 39, 61, 69, 72, 73, 74, 75, 76)


def digest(data):
    return hashlib.sha256(data).hexdigest()


def frame_id(frame):
    return digest(json.dumps(frame, separators=(',', ':')).encode())[:16]


def pixel(frame, point):
    return frame[point[1]][point[0]]


def archive_rows(path):
    assert digest(path.read_bytes()) == ARCHIVE
    with zipfile.ZipFile(path) as z:
        assert z.read('source.sha').decode().strip() == SOURCE
        data = json.loads(z.read('series-2b.jsonl.pairs.json'))
        assert data['sourceSha'] == SOURCE
        pairs = {r['action']: r for r in data['pairs'] if r['game'] == 'GLOB'}
        rows, locators = {}, {}
        with z.open(RAW) as stream:
            for n in SCOPE:
                p = pairs[n]
                ev = p['evidence']
                assert ev['file'] == 'lot5-artifacts/' + RAW
                stream.seek(ev['offset'])
                line = stream.read(ev['bytes'])
                assert line.endswith(b'\n') and digest(line) == ev['sha256']
                r = json.loads(line)
                assert (r['game'], r['level'], r['sequence'], r['kind']) == ('GLOB', 6, n, 'action')
                assert r['sourceSha'] == SOURCE and r['family'] == p['family'] and r['command'] == p['command']
                assert r['decisionRef'] == ev['beforeRef']
                assert r['receipt']['nativeCheck']['observationRef'] == ev['afterRef']
                for side in ['before', 'after']:
                    frame = r['public' + side.title()]['frame']
                    assert frame_id(frame) == ev[side + 'Ref'].split(':')[-1]
                locators[str(n)] = {k: ev[k] for k in ('offset', 'bytes', 'sha256', 'beforeRef', 'afterRef')}
                rows[n] = r
    return rows, locators, pairs


def command(r):
    a = r['command']
    point = a.get('data')
    return 'ACTION' + str(a['id']) + ((':%d,%d' % (point['x'], point['y'])) if point else '')


def before(r):
    """Use only the proposal released before execution, never a later return or summary."""
    ready = r['availableDecision']
    p = ready['proposal']
    assert ready['phase'] == 'authorised_not_executed' and ready['sequence'] + 1 == r['sequence']
    assert p['kind'] == FAMILY and p['binding']['observation_ref'] == r['decisionRef']
    assert p['steps'][0]['action'] == p['actions'][0]
    assert p['sicSrcDecision']['situation']['stage'] == p['stage']
    assert p['sicSrcDecision']['situation']['eligibleProbe'] and not p['sicSrcDecision']['situation']['routeSupported']
    candidates = p['candidates']
    assert len(candidates) == len(set(candidates)) == 31
    pick = p['actions'][0]
    key = pick['action_ref']
    if pick['data']:
        key += ':%d,%d' % (pick['data']['x'], pick['data']['y'])
    order = candidates.index(key)
    # Position in the raw catalog does not certify the active comparator or its two counters.
    out = dict(stage=p['stage'], catalogIndex=order, selected=key, nextCatalogEntry=candidates[order + 1],
               otherCatalogEntries=len(candidates)-1, order=p['shapeSearch']['order'],
               refs=p['sicSituationCard']['evidence'], activeComparator=None, selectedTests=None, alternativeTests=None)
    if p['stage'] == 'click':
        b = p['steps'][0]['point_binding']
        assert b['observation_ref'] == r['decisionRef'] and b['evidence'] == out['refs']
        assert b['point'] == [pick['data']['x'], pick['data']['y']]
        assert b['bbox'] == p['sicSituationCard']['addressedRegion']
        assert pixel(r['publicBefore']['frame'], b['point']) == b['palette_value']
        out['point'] = b['point']
        out['bbox'] = b['bbox']
    return out


def components(before_frame, after_frame):
    changed = {(x, y) for y, row in enumerate(before_frame) for x, color in enumerate(row)
               if after_frame[y][x] != color}
    regions = []
    while changed:
        start = changed.pop()
        group, todo = [start], [start]
        while todo:
            x, y = todo.pop()
            for point in ((x-1, y), (x+1, y), (x, y-1), (x, y+1)):
                if point in changed:
                    changed.remove(point)
                    group.append(point)
                    todo.append(point)
        xs, ys = zip(*group)
        regions.append((len(group), [min(xs), min(ys), max(xs), max(ys)]))
    return sorted(regions, reverse=True)


def measure(b, a):
    frames = a['frames']
    assert frames and frames[-1] == a['frame'] and a['palette'] == b['palette']
    patches = components(b['frame'], a['frame'])
    return dict(changedPixels=sum(size for size, _ in patches), regions=len(patches),
                largest=({'pixels': patches[0][0], 'bbox': patches[0][1]} if patches else None),
                frames=len(frames), transientOrSettled=any(f != b['frame'] for f in frames),
                commandsBefore=b['availableActionIds'], commandsAfter=a['availableActionIds'],
                sameCommands=set(b['availableActionIds']) == set(a['availableActionIds']))


def color_steps(b, a, point):
    result = []
    for frame, image in enumerate([b['frame']] + a['frames']):
        color = a['palette'][pixel(image, point)]
        if not result or result[-1][1] != color:
            result.append([frame, color])
    return result


def extract(path):
    rows, locators, pairs = archive_rows(path)
    answer = dict(schema='sic.lot5-glob-rechecks.v1', game='GLOB', level=6, sourceSha=SOURCE,
                  runId=48476838310, artifactId=16368867565, archiveSha256=ARCHIVE, file=RAW,
                  convention='Raw [x,y] and inclusive boxes are zero-based. Frame 0 precedes the gesture. Other frame indexes are one-based.',
                  locators=locators, steps=[])
    for n in range(72, 77):
        r = rows[n]
        b, a = r['publicBefore'], r['publicAfter']
        if n > 72:
            assert locators[str(n-1)]['afterRef'] == r['decisionRef']
            assert rows[n-1]['publicAfter']['frame'] == b['frame']
        m = measure(b, a)
        reported = r['receipt']['changes']
        assert (m['changedPixels'], m['regions']) == (reported['totalPixels'], reported['regionCount'])
        assert m['frames'] == r['receipt']['frameCount']
        entry = dict(action=n, gesture=n-31, family=r['family'], command=command(r), measured=m)
        if n in (74, 75):
            p = pairs[n]
            assert not r.get('rawChoice') and not r['decision']['resolutionEvidence'].get('choice')
            assert p['criterion'] is None and p['choiceFacts'] is None and not p['evidence']['cited']
            assert all(p['composed'][k] is None for k in ['why','check'])
            assert p['observationFacts'] is None
            entry['preDecision'] = before(r)
            assert entry['preDecision']['selected'] == entry['command']
            entry['texts'] = dict(inherited=p['inherited'], composed=p['composed'])
            entry['verdicts'] = {field:'retain_orange' for field in ['why','check','observed']}
        answer['steps'].append(entry)
    x, y, z, click, trial = answer['steps']
    assert all(s['measured']['sameCommands'] and s['measured']['commandsBefore'] == [5,6,7] for s in answer['steps'])
    assert all(not s['measured']['transientOrSettled'] for s in [x,y,click])
    assert [x['command'],y['command']] == ['ACTION6:31,50','ACTION6:31,37']
    assert [z['command'], click['command']] == ['ACTION5', 'ACTION6:2,44']
    assert [s['preDecision']['catalogIndex'] for s in (z,click)] == [0,1]
    assert [s['preDecision']['nextCatalogEntry'] for s in (z,click)] == ['ACTION6:2,44','ACTION6:12,44']
    assert z['preDecision']['refs'] == [locators['73']['afterRef']]
    assert click['preDecision']['refs'] == [locators['74']['afterRef'], locators['73']['afterRef']]
    patch, locus = z['measured']['largest'], click['preDecision']
    assert patch == {'pixels':55,'bbox':locus['bbox']}
    assert (z['measured']['changedPixels'], z['measured']['regions'], z['measured']['frames']) == (312,13,78)
    assert click['measured']['frames'] == 1
    steps = color_steps(rows[74]['publicBefore'], rows[74]['publicAfter'], locus['point'])
    assert steps == [[0,'#FFFFFF'],[9,'#333333'],[62,'#FF851B'],[66,'#333333'],[70,'#FF851B'],[74,'#333333']]
    answer['retrospectiveLink'] = dict(point=locus['point'], transitions=steps,
        limit='A75 tests a point on the boundary of the largest A74 patch. Overlap does not prove that the change caused this target to rank first.')
    for old, new, key in [(69,74,'selected'),(35,75,'selected'),(36,75,'nextCatalogEntry')]:
        a, b = rows[old], rows[new]
        assert a['family'] != FAMILY and command(a) == before(b)[key]
        assert a['publicBefore']['frame'] == b['publicBefore']['frame']
        assert a['publicBefore']['availableActionIds'] == b['publicBefore']['availableActionIds']
    answer['counterexample'] = 'Space at A69 and clicks at A35 and A36 used the same respective boards and available commands under another family. Never interpret zero local tests as never tried. The two scoped counts and comparator must be captured in the shared producer.'
    f = rows[76]['rawChoice']['facts']
    t = f['trial']
    assert t['evidence'] == [locators[str(i)]['afterRef'] for i in [39,61]]
    assert (t['from'],t['expected'],t['target']) == ('00','10','11')
    sites = [item['site'] for item in f['factors']]
    assert sites == [[34,17],[31,12]]
    observed = [[pixel(rows[n]['publicAfter']['frame'], point) for point in sites] for n in (74,75,76)]
    assert observed == [[5,5],[5,5],[6,5]]
    # Equal pixel counts can describe opposite transitions.
    assert rows[74]['publicAfter']['frame'] == rows[76]['publicBefore']['frame']
    assert rows[74]['publicBefore']['frame'] == rows[76]['publicAfter']['frame']
    assert z['measured']['changedPixels'] == trial['measured']['changedPixels'] == 312
    trial['priorMeasurements'] = dict(actions=[39,61], sites=sites, inksAfter74To76=observed, trial=t,
        restoresSettledBoardBeforeAction=74,
        limit='The two earlier control measurements support the A76 trial. The A75 click did not establish this rule.')
    return answer, rows


def negative_controls(rows):
    b, a = rows[75]['publicBefore'], rows[75]['publicAfter']
    changed = copy.deepcopy(a)
    changed['availableActionIds'] = [5,6]
    assert not measure(b,changed)['sameCommands'] and not measure(b,changed)['changedPixels']
    blink = copy.deepcopy(a)
    blink['frames'].insert(0,copy.deepcopy(b['frame']))
    blink['frames'][0][44][2] = 12
    assert measure(b,blink)['transientOrSettled'] and not measure(b,blink)['changedPixels']
    for n in [74,75]:
        r = rows[n]
        stripped = {'publicBefore':r['publicBefore'], 'decisionRef':r['decisionRef'], 'sequence':n,
                    'availableDecision':copy.deepcopy(r['availableDecision'])}
        del stripped['availableDecision']['proposal']['steps'][0]['resolutionExplanation']
        assert before(stripped) == before(r)
    stale = copy.deepcopy(stripped)
    stale['availableDecision']['proposal']['steps'][0]['point_binding']['observation_ref'] = rows[74]['decisionRef']
    try:
        before(stale)
    except AssertionError:
        return
    raise AssertionError('accepted a stale point witness')


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Do not disable assertions')
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('archive', type=Path)
    cli.add_argument('--emit', action='store_true', help='Regenerate the adjacent fixture from its authenticated ZIP')
    options = cli.parse_args()
    expected, rows = extract(options.archive)
    negative_controls(rows)
    if options.emit:
        CASE.write_text(json.dumps(expected, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
    assert json.loads(CASE.read_text(encoding='utf-8')) == expected
    print('GLOB A72–76 verified. Ten original rows, five transitions and five negative controls. No new admissions.')
