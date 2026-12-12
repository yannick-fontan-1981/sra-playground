"""Compare three independent display modes for each of the four witnesses.

Pass either a JSON array of the twelve reports or the parent directory of
the six expanded CI artifacts. The latter also rechecks every raw session.
"""
import argparse
import json
from pathlib import Path
import runpy

HERE = Path(__file__).resolve().parent
GAMES = ['SS11', 'PRSM', 'LIFE', 'SS10']
MODES = ['dialogue', 'plain', 'closed']


def read(path):
    return json.loads(path.read_text())


def old(name):
    return read(HERE.parent / 'iv04' / (name + '.json'))


def collect(root):
    full = runpy.run_path(str(HERE / 'browser-full.py'))['check']
    from browser import check
    reports = []
    for path in sorted(root.rglob('browser.json')):
        for report in read(path):
            game, mode = report['game'], report['mode']
            raw = read(path.with_name(f'{game}-{mode}.json'))
            verified = check(raw) if game in GAMES[:2] else full(
                raw, old(game.lower()), old(game.lower() + '-projection'))
            assert verified == report, (path, game, mode)
            reports.append(report)
    return reports


def compare(reports):
    index = {(r['game'], r['mode']): r for r in reports}
    assert len(reports) == len(index) == len(GAMES) * len(MODES)
    for game in GAMES:
        group = [index[game, mode] for mode in MODES]
        live, plain, closed = group
        for key in ('game', 'source', 'budget', 'observations', 'actions', 'credits', 'prefixes', 'closures'):
            assert all(s[key] == live[key] for s in group), (game, key)
        assert all(not s['errors'] for s in group)
        assert live['coverage'] == plain['coverage'] and live['fields'] == plain['fields']
        assert 'fields' not in closed and not plain.get('voice') and not plain.get('keyboard')
        if game in GAMES[:2]:
            original = old(game.lower() + '-browser')['sessions'][0]
            for key in ('trace', 'observations', 'fields', 'coverage', 'voiceCoverage', 'keyboard', 'voice'):
                assert live[key] == original[key], (game, key)
            if game == 'SS11':
                assert live['approachPlans'] == plain['approachPlans'] == 21
        else:
            native = old(game.lower())
            displayed = old(game.lower() + '-projection')
            for s in group:
                for key in ('trajectory', 'credits', 'actions'):
                    assert s[key] == native[key], (game, key)
                assert s['recoveries'] == live['recoveries']
            for key in ('voice', 'coverage', 'counts', 'keyboard'):
                assert live[key] == displayed[key], (game, key)
            assert live['sameFieldsAsIsolatedProjection'] == (live['fields'] == displayed['fields'])
            if game == 'SS10':
                assert len(live['recoveries']) == 1 and live['recoveries'][0]['after'] == 254
                for s in (live, plain):
                    assert s['T254']['status'] == 'contradicted'
                    assert s['T254']['recovery'] == ['reset:254:1']
        print(game, live['actions'], live['credits'], live['prefixes'],
              [s['executionMs'] for s in group], 'ms, same physical trace across modes')


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('receipts', type=Path)
    args = parser.parse_args()
    compare(collect(args.receipts) if args.receipts.is_dir() else read(args.receipts))
