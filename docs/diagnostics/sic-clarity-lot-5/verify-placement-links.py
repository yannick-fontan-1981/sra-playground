"""Check the named causal links on the lot 5 VALV and VOIS receipt, without replay.
Run python3 verify-placement-links.py path/to/artifact.zip
The optional second argument is the expected SHA-256 of that archive.
"""
import hashlib
import json
from pathlib import Path
import sys
import zipfile

if not __debug__:
    raise RuntimeError("Run without -O to enforce the evidence checks")
path = Path(sys.argv[1])
digest = hashlib.sha256(path.read_bytes()).hexdigest()
if len(sys.argv) > 2:
    assert digest == sys.argv[2]
with zipfile.ZipFile(path) as z:
    pairs = json.loads(z.read('series-concise.jsonl.pairs.json'))
    source = z.read('source.sha').decode().strip()
    assert pairs['sourceSha'] == source
    by_id = {(r['game'], r['action']): r for r in pairs['pairs']}
    assert len(by_id) == len(pairs['pairs']) == 253
    links, known, visited = [], [], set()
    with z.open('series-concise.jsonl.audit.jsonl') as audit:
        for raw in audit:
            row = json.loads(raw)
            if row['kind'] != 'action':
                continue
            code, n = row['code'], row['sequence']
            pair = by_id[code, n]
            assert (code, n) not in visited
            visited.add((code, n))
            assert row['sourceSha'] == source
            assert hashlib.sha256(raw).hexdigest() == pair['evidence']['sha256']
            facts = row['rawChoice']['facts']
            assert facts == pair['choiceFacts']
            if code != 'VOIS':
                continue
            local = row['availableDecision']['proposal']['local']
            if 'nextPiece' in facts:
                plan = local['ordered']
                select, move, follow = plan[:3]
                assert select['placementOrder'] == follow['placementOrder'] == 'move_vacancy'
                assert select['cell'] == move['cell'] == follow['slot'] == facts['cell']
                assert select['slot'] == move['expected'] == facts['slot']
                assert follow['cell'] == facts['nextPiece']
                cursor = follow['cell']
                length = 0
                for step in plan[3:]:
                    if step['command']['action_ref'] == 'ACTION6':
                        break
                    assert step['cell'] == cursor and step['slot'] == follow['slot']
                    cursor = step['expected']
                    length += 1
                assert length and cursor == facts['cell']
                links.append(dict(action=n, cleared=facts['cell'], neededBy=follow['cell'],
                                  plannedSteps=length, rawSha256=pair['evidence']['sha256']))
            if n <= 180:
                assert not facts.get('witnessedColors')
            else:
                witness, = facts['witnessedColors']
                assert witness['mask'] == 11 and witness['appearance'] == 15
                ref = by_id['VOIS', 180]['evidence']['afterRef']
                assert local['neighborhood']['11'] == dict(ref=ref, appearance=15)
                assert witness['evidenceRef'] == ref and ref in pair['evidence']['cited']
                assert not facts['unknownMasks'] and not facts['unconfirmedColors']
                known.append(n)
assert len(visited) == 253
assert [link['action'] for link in links] == [115,116,151,152,159,160,169,170,181,182,183,184]
assert known == list(range(181, 197))

def choice(game, action):
    return by_id[game, action]['choiceFacts']

def outcome(game, action):
    return by_id[game, action]['observationFacts']

def center(n):
    return next((b['appearance'] for b in outcome('VOIS', n)['after'] if b['cell'] == [4, 9]), None)

assert [center(n) for n in [180,182,184,196]] == [15,12,None,15]
assert choice('VOIS', 180)['unconfirmedColors'][0]['projectedMask'] == 11
assert choice('VOIS', 182)['witnessedColors'][0]['projectedMask'] == 3
assert choice('VOIS', 196)['witnessedColors'][0]['projectedMask'] == 11
assert [n for (g, n), r in by_id.items() if g == 'VOIS' and n >= 126 and 'with purple' in r['composed']['check']] == [180,196]
assert all('purple' not in by_id['VOIS', n]['composed']['why'] for n in [127,134,139])
assert choice('VALV',4)['gate'] is None and choice('VALV',4)['other'] is None
assert 'align' not in by_id['VALV',4]['composed']['why']
assert 'keep a field unchanged' in by_id['VALV',4]['composed']['why']
assert by_id['VOIS',115]['composed']['why'].count('row 4, column 6') == 1
alignment = outcome('VALV', 4)['alignedControl']
isolation = choice('VALV', 5)
assert alignment['point'] == isolation['target']['point']
assert [f['bbox'] for f in isolation['fields'] if f['id'] == isolation['other']] == [alignment['field']]
assert 'preserve the field at pixel (51, 24)' in by_id['VALV', 4]['proposedObserved']
assert all(by_id['VALV',2]['composed']['check'].count(site) == 1 for site in ['(15, 25)','(51, 24)','(51, 61)'])
a25 = outcome('VALV', 25)
assert [(c['role'], c['from'], c['to']) for c in a25['contents']] == [
    ('source',14,8), ('compartment',18,9)] + [('receiver',81,81)]*3
assert a25['releaseLimit'] == choice('VALV', 26)['storage']['limit'] == 9
assert choice('VALV', 26)['previousReturn']['afterRef'] == a25['afterRef']
assert choice('VALV', 26)['kind'] == 'test_release'
assert [(c['from'],c['to']) for c in outcome('VALV',26)['contents'] if c['role'] == 'receiver'] == [(81,63)] * 3
print(json.dumps(dict(sourceSha=source,archiveSha256=digest,rawChoicesVerified=253,
    coordinates='Zero-based [row,column] for VOIS. VALV raw points are zero-based [x,y].',
    planPath='/availableDecision/proposal/local/ordered',links=links,
    neighborhoodPath='/availableDecision/proposal/local/neighborhood/11',
    witnessedAt=180,alreadyKnownAtChoice=known, purpleChecks=[180,196],
    centerAfter={'180':15,'182':12,'184':None,'196':15},alignedControl=alignment,
    releaseTrial={'charge':25,'limit':9,'test':26}),indent=2))
