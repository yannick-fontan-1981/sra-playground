"""Scope for a future reading. Count simple returns without changing a single verdict."""
import gzip
import json
import pathlib
import sys


def measured(a):
    if a['kind'] != 'action':
        return
    step = a['summary']
    choice = step['choice']
    facts = choice['facts']
    receipt = a['receipt']['nativeCheck']
    observation = receipt.get('observationFacts') or {}
    if observation.get('kind') != 'relay_pair' or receipt['reason'] != 'actor_outcome_observed':
        return
    if observation.get('beforeRef') != a['decisionRef'] or observation.get('afterRef') != step['reasoning']['evidenceRef']:
        return
    relay = facts.get('relay') or {}
    if (relay.get('held') or relay.get('addedSupports') or facts.get('reflection') or observation.get('shift') or relay.get('movedLoads')
            or facts.get('select') is not None or not facts.get('routeLeg')):
        return
    actor = facts['actor']
    before, after = [{p['ink']: p['cell'] for p in observation[k]} for k in ('prior','pieces')]
    if len(before) != 2 or before.keys() != after.keys() or actor not in before:
        return
    other = next(ink for ink in before if ink != actor)
    if before[actor] == after[actor] or before[other] != after[other] or after[actor] == after[other]:
        return
    if before[actor] != facts.get('from') or after[actor] != facts.get('to'):
        return
    if any(gate['before'] != gate['after'] for gate in observation['gates']):
        return
    return a['sequence']


if __name__ == '__main__':
    root, folder = map(pathlib.Path, sys.argv[1:3])
    pending = {r['sequence'] for r in json.loads((folder/'field-review-viewer.json').read_text())['cases']
               if r['game']=='SS07' and r['expected']['result']['status']=='prewritten'}
    matches = []
    with gzip.open(root/'SS07/native.jsonl.audit.jsonl.gz') as data:
        for action in map(json.loads, data):
            n = measured(action)
            if n in pending:
                matches.append(n)
    print(json.dumps(dict(orange=len(pending), eligibleForReview=len(matches), sequences=matches, approvals=0)))
