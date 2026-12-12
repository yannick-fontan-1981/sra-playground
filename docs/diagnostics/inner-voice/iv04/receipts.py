"""Read the compact certificates, or extract them from the four CI artifacts."""
import argparse
from hashlib import sha256
import json
from pathlib import Path
import shutil

HERE = Path(__file__).resolve().parent
GAMES = ['SS11','PRSM','life','ss10']
TITLES = dict(question='Question',answer='Answer',revision='Proposed revision',usedAt='Used at')


def load(path):
    return json.loads(path.read_text())


def save(name, value):
    (HERE / name).write_text(json.dumps(value, ensure_ascii=False, indent=1)+'\n')


def collect(root):
    from browser import check
    for game in GAMES:
        source = root / ('iv04-'+game)
        if game.islower():
            save(game+'.json',load(source / (game+'.json')))
            save(game+'-projection.json',load(source / 'projection.json'))
            continue
        reports = load(source / 'browser.json')
        entries = []
        for report in reports:
            raw = load(source / (game+'-'+report['mode']+'.json'))
            assert check(raw) == report
            if report['mode'] == 'dialogue':
                for row in raw['rows']:
                    if row['voice'] or row['links']:
                        entries.append({key:row[key] for key in ('n','voice','links','order')})
        save(game.lower()+'-browser.json',dict(sessions=reports,entries=entries))
    for filename in ['SS11-A36-before.png','SS11-A54.png']:
        shutil.copyfile(root/'iv04-SS11'/filename,HERE/filename)


def check_browser(game, actions, credits, plans, links):
    receipt = load(HERE/(game.lower()+'-browser.json'))
    live, plain, closed = receipt['sessions']
    assert [s['mode'] for s in receipt['sessions']] == ['dialogue','plain','closed']
    for s in receipt['sessions']:
        assert s['game'] == game and s['errors'] == []
        assert (s['actions'],s['credits'],s['prefixes']) == (actions,credits,plans)
        for field in ('source','budget','trace','observations','closures'):
            assert s[field] == live[field]
    assert 'fields' not in closed and not plain['voice']
    assert live['fields'] == plain['fields']
    for s in [live,plain]:
        assert s['originalChecked'] == actions*3 and s['frozenChecked'] == actions*2
        assert s['coverage'] == [[k,'0',str(actions),'0'] for k in ['Why','Check','Observed']]
        if game == 'SS11':
            assert s['approachPlans'] == 21
    assert all(not item['fields'] and not item['selected'] for session in [plain,closed] for item in session['prepared'])
    entries = {e['n']:e for e in receipt['entries']}
    assert len(entries) == len(receipt['entries'])
    for pre in live['prepared']:
        assert len(pre['selected']) == 2
        assert [v[3] for v in entries[pre['n']]['voice'] if v[0]=='before'] == pre['fields']
    uses, sources = [], []
    for n,e in entries.items():
        for phase,field,status,text in e['voice']:
            assert field in TITLES and status == 'prewritten' and text.startswith('Prewritten explanation · ')
            assert phase in ('before','after','used') and ('used' == phase) == ('usedAt' == field)
        for label in e['links']:
            if label.startswith('Used at A'):
                uses.append((n,int(label[9:])))
            else:
                assert label.startswith('Evidence · A')
                sources.append((int(label.split('· A')[1]),n))
    assert sorted(uses) == sorted(sources) == links
    for key,title in TITLES.items():
        present = sum(any(v[1]==key for v in e['voice']) for e in entries.values())
        amount = sum(v[1]==key for e in entries.values() for v in e['voice'])
        assert live['voice'].get(key,0) == amount
        assert live['voiceCoverage'][key] == f'{title} · {present} prewritten · {actions-present} absent'
    if game == 'SS11':
        assert all('after' in entries[n]['order'] for n in [16,61,70])
        assert all(term in str(entries[n]['voice']) for n,term in [(17,'Left'),(18,'Left'),(36,'A27'),(54,'Space')])
        assert not entries[61]['links']
    else:
        assert live['trace'] == load(HERE/'../iv03/prsm.json')['result']['report'][0]['trace']
        assert not entries[24]['links']
    print(game,actions,credits,plans,live['voiceCoverage'])


def verify():
    check_browser('SS11',80,0,20,[(17,18)])
    check_browser('PRSM',29,6,29,[(1,5),(5,9),(9,13),(13,17)])
    for game,actions,links in [('life',46,[[37,38],[45,46]]),('ss10',307,[[244,245],[295,296]])]:
        real = load(HERE/(game+'.json'))
        prior = load(HERE/('../iv03/'+game+'.json'))
        view = load(HERE/(game+'-projection.json'))
        assert real['actions'] == view['actions'] == actions and real['links'] == links
        assert real['acquired'] == real['attached'] and sum(real['byLevel']) == actions
        assert view['keyboard'] == [pair for a,b in links for pair in [[a,b],[b,a]]]
        for key,title in TITLES.items():
            present = real['additions'][key]['prewritten']
            assert real['additions'][key]['absent'] == actions-present
            assert f'{title} · {present} prewritten · {actions-present} absent' in view['counts']
        if game == 'life':
            assert real['series'] == prior['series'] and real['fields'] == prior['fieldDigest']
            assert len(view['pauses']) == 2 and real['credits'] == 3
            assert all(s.startswith('No action issued · Conclusion suspended') for s in view['pauses'])
        else:
            assert all(real[k] == prior['modes']['off'][k] for k in ['credits','resets','tickets','trajectory','summary'])
            assert real['coverage'] == dict(reviewed=63,boundaries=31,silent=31,absent=[],differences=[])
        print(game,actions,real['credits'],view['counts'])


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--extract',type=Path,help='Directory containing the four expanded iv04-* artifacts')
    args = parser.parse_args()
    if args.extract:
        collect(args.extract)
    verify()
    files = sorted([*HERE.glob('*.png'),*HERE.glob('*.json')])
    assert len(files) == 8
    hashes = ''.join(sha256(p.read_bytes()).hexdigest()+'  '+p.name+'\n' for p in files)
    if args.extract:
        (HERE/'SHA256SUMS').write_text(hashes)
    assert hashes == (HERE/'SHA256SUMS').read_text()
