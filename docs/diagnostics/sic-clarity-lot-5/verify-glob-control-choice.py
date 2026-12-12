"""Read pre-execution certificates before looking at public outcomes. No English as input."""
import argparse
import copy
import hashlib
import importlib.util
import json
from pathlib import Path
from zipfile import ZipFile

spec = importlib.util.spec_from_file_location('prior', Path(__file__).with_name('verify-glob-rechecks.py'))
prior = importlib.util.module_from_spec(spec)
spec.loader.exec_module(prior)


def certificate(ready, decision_ref, n, previous):
    assert ready['phase'] == 'authorised_not_executed' and ready['sequence'] == n-1
    p = ready['proposal']
    assert p['kind'] == prior.FAMILY and p['binding']['observation_ref'] == decision_ref
    step = p['steps'][0]
    c = step['resolutionExplanation']['choice']
    f = c['facts']
    graph, comparison = f['frontier'], f['comparison']
    assert graph['scope'] == 'level_recheck' and graph['source'] == p['source']
    assert f['depth'] == 0 and p['sicSrcDecision']['situation']['eligibleProbe']
    assert graph['targetOrder'] == 'non_solid'
    order = graph['order']['probes']
    assert [x['action'] for x in order] == p['candidates'] and len(order) == 31
    assert graph['excludedHere'] == [] and all(not item['deferred'] for item in order)
    assert graph['states'] == n-74 and graph['returns'] == previous
    assert [x['returns'] for x in order] == [n-74] + [0]*30
    assert all(edge['evidence'] in c['evidence'] for edge in previous)
    assert set(c['evidence']) == set(p['sicSituationCard']['evidence']) and decision_ref in c['evidence']
    assert comparison['criterion'] == 'encounter_order' and comparison['otherInputs'] == len(order)-1
    assert (comparison['witnessedReturns'], comparison['alternativeReturns']) == (0,0)
    ranked = sorted(order, key=lambda item: (item['deferred'], item['returns']))
    assert [comparison['probe'], comparison['alternative']] == [x['action'] for x in ranked[:2]]
    assert [x['action'] for x in comparison['nearestAlternatives']] == [x['action'] for x in ranked[1:4]]
    assert step['action'] == p['actions'][0]
    assert comparison['probe'] == prior.command({'command':dict(id=int(step['action']['action_ref'][6:]), data=step['action']['data'])})
    if n == 74:
        assert [comparison['probe'],comparison['alternative']] == ['ACTION5','ACTION6:2,44']
        assert f['target'] is None and 'site' not in json.dumps(c['expected'])
        assert 'ACTION6' not in json.dumps(c['expected'])
    else:
        assert [comparison['probe'],comparison['alternative']] == ['ACTION6:2,44','ACTION6:12,44']
        binding = step['point_binding']
        assert binding['observation_ref'] == decision_ref and binding['point'] == [2,44]
        assert binding['bbox'] == f['target']['box'] == [2,40,10,48]
        assert f['target']['shape'] == f['peer']['shape'] == dict(area=32,color=4)
    return c


def run(path, sha):
    with ZipFile(path) as z:
        assert z.read('source.sha').decode().strip() == sha
        pairs = json.loads(z.read('series-glob.jsonl.pairs.json'))['pairs']
        rows = {}
        with z.open('series-glob.jsonl.audit.jsonl') as stream:
            for n in [35,36,39,61,69,72,73,74,75,76]:
                e = pairs[n-1]['evidence']
                stream.seek(e['offset'])
                line = stream.read(e['bytes'])
                assert prior.digest(line) == e['sha256']
                row = json.loads(line)
                assert row['sourceSha'] == sha and row['sequence'] == n and row['level'] == 6
                assert row['decisionRef'] == e['beforeRef']
                assert row['receipt']['nativeCheck']['observationRef'] == e['afterRef']
                rows[n] = row
    previous, out = [], []
    for n in (74,75):
        row = rows[n]
        available = copy.deepcopy(row['availableDecision'])
        explanation = available['proposal']['steps'][0]['resolutionExplanation']
        for field in ['why','expected','alternatives','purpose']:
            explanation.pop(field, None)
        c = certificate(available,row['decisionRef'],n,previous)
        assert c == row['rawChoice']
        captured = row['summary']['choice']
        assert captured['capturedAt']['sequence'] == n-1
        assert captured['capturedAt']['observationRef'] == row['decisionRef']
        assert all(captured[k] == v for k,v in c.items())
        if n == 74:
            previous.append(dict(action='ACTION5', source=available['proposal']['source'], evidence=rows[75]['decisionRef']))
        for key in ('witnessedReturns','alternativeReturns','otherInputs'):
            fake = copy.deepcopy(available)
            fake['proposal']['steps'][0]['resolutionExplanation']['choice']['facts']['comparison'][key] += 1
            try:
                certificate(fake,row['decisionRef'],n,previous if n == 75 else [])
            except AssertionError:
                continue
            raise AssertionError('undetected change to ' + key)
        measured = prior.measure(row['publicBefore'],row['publicAfter'])
        returned = row['receipt']['nativeCheck']['observationFacts']
        assert returned['beforeRef'] == row['decisionRef'] and returned['afterRef'] == pairs[n-1]['evidence']['afterRef']
        assert returned['commandsBefore'] == returned['commandsAfter'] == ['ACTION5','ACTION6','ACTION7']
        assert returned['sameCommands'] and measured['sameCommands']
        assert returned['changedPixels'] == measured['changedPixels'] and returned['changedRegions'] == measured['regions']
        assert returned['frames'] == measured['frames']
        assert returned['changedFrames'] == sum(im != row['publicBefore']['frame'] for im in row['publicAfter']['frames'])
        assert returned['command'] == c['facts']['comparison']['probe']
        if n == 74:
            assert returned['recheck']['largest'] == dict(box=[2,40,10,48],pixels=55)
            sample = returned['recheck']['sample']
            assert (sample['x'],sample['y'],sample['before'],sample['settled']) == (2,44,0,4)
            assert sample['changes'] == [[9,4],[62,12],[66,4],[70,12],[74,4]]
            assert prior.color_steps(row['publicBefore'],row['publicAfter'],[2,44]) == [
                [0,'#FFFFFF'],[9,'#333333'],[62,'#FF851B'],[66,'#333333'],[70,'#FF851B'],[74,'#333333']]
        else:
            assert returned['frames'] == 1 and not returned['changedFrames'] and not returned['changedPixels']
            assert returned['target']['regionChanges'] == 0
        out.append(dict(action=n, capturedAt=captured['capturedAt'], cited=c['evidence'], facts=c['facts'],
                        acquired=returned, locator=pairs[n-1]['evidence']))
    for i,j in ((69,74),(35,75),(36,75)):
        assert rows[i]['family'] != prior.FAMILY
        assert rows[i]['publicBefore']['frame'] == rows[j]['publicBefore']['frame']
        assert rows[i]['publicBefore']['availableActionIds'] == rows[j]['publicBefore']['availableActionIds']
    for n in range(72,76):
        assert rows[n]['publicAfter'] == rows[n+1]['publicBefore']
    assert rows[74]['publicBefore']['frame'] == rows[76]['publicAfter']['frame']
    assert rows[74]['publicAfter']['frame'] == rows[76]['publicBefore']['frame']
    assert all(prior.measure(rows[i]['publicBefore'],rows[i]['publicAfter'])['changedPixels'] == 312 for i in (74,76))
    trial = rows[76]['rawChoice']['facts']['trial']
    assert trial['evidence'] == [pairs[i-1]['evidence']['afterRef'] for i in (39,61)]
    assert (trial['from'],trial['expected'],trial['target']) == ('00','10','11')
    assert [[prior.pixel(rows[n]['publicAfter']['frame'],p) for p in ([34,17],[31,12])] for n in (74,75,76)] == [[5,5],[5,5],[6,5]]
    prior.negative_controls(rows)
    return dict(schema='sic.lot5-control-recheck.v2', sourceSha=sha, archiveSha256=hashlib.sha256(path.read_bytes()).hexdigest(),
                observations=out, reverse=dict(actions=[74,76],pixels=312,restored=True,earlierEvidence=[39,61]),
                controls='Removed inherited explanations, altered each count, tested stale binding, command loss and a transient flash.')


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('zip', type=Path)
    parser.add_argument('sha')
    if not __debug__:
        parser.error('assertions required')
    args = parser.parse_args()
    print(json.dumps(run(args.zip,args.sha), indent=2))
