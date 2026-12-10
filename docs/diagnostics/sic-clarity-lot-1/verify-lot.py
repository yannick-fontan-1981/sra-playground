"""Reconcile published lot counts with each independent receipt and installed field. No replay."""
import gzip
import hashlib
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
PUBLIC = HERE.parents[2] / 'public/sic-lot-1-review'
CHANNELS = ('reason', 'expectation', 'result')


def digest(source):
    return hashlib.sha256(source.read_bytes()).hexdigest()


def verify(entry):
    game, source = entry['game'], entry['sourceSha']
    short = source[:8]
    catalog = HERE / f'reviews-{short}/{game}-editorial-{short}.json'
    proof = HERE / f'native-{short}/{game}-source-proof.json.gz'
    installed = PUBLIC / f'viewer/{game.lower()}.json.gz'
    assert digest(catalog) == entry['reviewSha256'] == digest(PUBLIC / f'{game}-editorial.json')
    assert digest(proof) == entry['proofSha256'] == digest(PUBLIC / proof.name)
    data = json.loads(gzip.decompress(installed.read_bytes()))
    review = json.loads(catalog.read_bytes())
    assert review['sourceSha'] == data['sourceSha'] == source
    assert review['game'] == data['code'] == game
    index = {row['id']: row for row in review['examples']}
    assert len(index) == len(review['examples']) == entry['fields']
    counts = dict.fromkeys(CHANNELS, 0)
    operations, recoveries, levels, triplets = 0, [], set(), 0
    for sequence, action in enumerate(data['actions'], 1):
        assert action['sequence'] == sequence
        levels.add(action['level'])
        for item in [action, *action.get('recoveries', [])]:
            operations += 1
            if item is not action:
                assert item['operationIndex'] == operations
                recoveries.append([sequence, item['operation'], item['occurrence']])
            approved = 0
            for channel in CHANNELS:
                field = item['fields'][channel]
                row = index.pop(field['id'])
                assert (row['level'], row['sequence'], row['channel'], row['sourceSha']) == (action['level'], sequence, channel, source)
                assert row.get('operation') == item.get('operation')
                assert row['verdict'] == field['verdict'] in ('approved', 'rejected')
                assert row['composedText'] == field['candidate'] and row['legacyText'] == field['legacy']
                assert row['reviewNotes'] == field['reviewNotes']
                if row['verdict'] == 'approved':
                    assert hashlib.sha256(field['candidate'].encode()).hexdigest() == row['composedTextSha256']
                    counts[channel] += 1
                    approved += 1
                else:
                    assert field['legacy']
            triplets += int(approved == 3)
    assert not index
    for key, total in counts.items():
        assert entry['counts'][key] == {'approved': total, 'rejected': operations-total, 'pending': 0}
    assert levels == set(range(1, data['totals']['levels']+1))
    return dict(game=game, sourceSha=source, levels=len(levels), commands=len(data['actions']),
                operations=operations, recoveries=recoveries, fields=3*operations, **counts, white=sum(counts.values()),
                orange=3*operations-sum(counts.values()), triplets=triplets,
                reviewSha256=digest(catalog), proofSha256=digest(proof), viewerSha256=digest(installed))


def main():
    manifest = json.loads((PUBLIC / 'viewer/manifest.json').read_bytes())
    games = [verify(entry) for entry in manifest['games']]
    assert len(games) == len({x['game'] for x in games}) == 21
    totals = {k: sum(x[k] for x in games) for k in ('levels','commands','operations','fields',*CHANNELS,'white','orange','triplets')}
    assert totals['fields'] == totals['white'] + totals['orange']
    print(json.dumps(dict(games=games, totals=totals), indent=2))


if __name__ == '__main__':
    main()
