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


def verify_table(games, totals):
    """Check every count, the 21 linked notes and the five axes on the new receipts."""
    headings = ('levels', 'commands', *CHANNELS, 'orange')
    evidence = {g['game']: g for g in json.loads((HERE / 'cross-check-07-08/verified.json').read_bytes())}
    assert len(evidence) == 6
    by_name = {g['game']: g for g in games}
    table = (HERE / 'BILAN-21.md').read_text(encoding='utf8').splitlines()

    def cells(line):
        return [c.strip().strip('*') for c in line.strip('|').split('|')]

    for line in table:
        if not line.startswith('| ['):
            continue
        link, *values, grade, gap = cells(line)
        name, path = link[1:-1].split('](')
        game = by_name.pop(name)
        assert path.startswith('reviews-' + game['sourceSha'][:8] + '/' + name + '-')
        detail = (HERE / path).read_text(encoding='utf8')
        assert [int(x) for x in values] == [game[key] for key in headings], name
        assert grade + '/5' in detail and gap, name
        game.update(review=path, grade=float(grade.replace(',', '.')), remaining=gap)
        if name in evidence:
            item = evidence.pop(name)
            assert item['sourceSha'] == game['sourceSha']
            rating = detail.split('[Note dynamique]')[-1]
            scores = {}
            for key in ('Clarté', 'Fidélité', 'Enchaînement', 'Preuves', 'Couverture'):
                value = rating.split(key + ' ')[1].split()[0]
                scores[key] = float(value.replace(',', '.'))
            covered, selected = item['coverage']
            assert scores['Couverture'] == item['score'] == round(5 * covered / selected, 1)
            assert game['grade'] == round(sum(scores.values()) / 5, 1)
            game['axes'] = scores
    assert not by_name and not evidence
    summed, = [cells(line) for line in table if line.startswith('| **Total**')]
    assert [int(x.replace(' ', '')) for x in summed[1:7]] == [totals[key] for key in headings]
    assert int(summed[-1].split(' blancs')[0].replace(' ', '')) == totals['white']


def main():
    manifest = json.loads((PUBLIC / 'viewer/manifest.json').read_bytes())
    games = [verify(entry) for entry in manifest['games']]
    assert len(games) == len({x['game'] for x in games}) == 21
    totals = {k: sum(x[k] for x in games) for k in ('levels','commands','operations','fields',*CHANNELS,'white','orange','triplets')}
    assert totals['fields'] == totals['white'] + totals['orange']
    verify_table(games, totals)
    print(json.dumps(dict(games=games, totals=totals), indent=2, ensure_ascii=False))


if __name__ == '__main__':
    main()
