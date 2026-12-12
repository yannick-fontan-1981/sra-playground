"""Compare the already recorded SS07 predictions from the two independent producers.
From the repository root, give the ZIPs of 16539490157 and 16537583499 in that order.
"""
import gzip
import hashlib
import json
import sys
from pathlib import Path
from zipfile import ZipFile


def digest(data):
    return hashlib.sha256(data).hexdigest()


def archive(path, expected):
    assert digest(Path(path).read_bytes()) == expected, path
    return ZipFile(path)


def read(z, name):
    return json.loads(z.read(name))


assert __debug__, "Keep Python assertions enabled"
c13 = archive(sys.argv[1], '4e790c51279b39d21496fdf700db785de55e9d3541b0e5701d41c9e6a5a24a02')
other = archive(sys.argv[2], 'f3b06fd342071f1bbdf9e3cbae7d3d03a147cbffa1a786a4f5fc62da27a61921')
folder = Path('docs/diagnostics/sic-clarity-lot-2')
overlap = json.loads((folder / 'campaign-13/checks/overlap.json').read_bytes())
shared = set(overlap['lot5SharedChecks'])
assert len(shared) == 219
registry = json.loads(Path('src/sic/exact-field-reviews.json').read_bytes())['SS07']
assert registry == read(c13, 'field-reviews.json')['SS07']
levels = json.loads(gzip.decompress(c13.read('field-review-viewer/SS07.json.gz')))['levels']
timeline = {t['action']: t for level in levels for t in level['timeline']}
cases = {t['sequence']: t['expected']['expectation'] for t in
         read(c13, 'field-review-viewer.json')['cases'] if t['game'] == 'SS07'}
dom = {t['action']: t['fields']['expectation'] for t in
       read(c13, 'browser/viewer.json')['cases'] if t['game'] == 'SS07'}
checks = {t['n']: t['fields'][1]['display'] for t in read(other, 'fields.json')}
browser = {t['n']: t['fields'][1] for t in read(other, 'SS07-browser.json')}
assert len(timeline) == len(cases) == len(dom) == len(checks) == len(browser) == 549
assert {n for n in checks if checks[n]['status'] == 'composed_qualified'
        and checks[n]['variant'] != cases[n].get('variant')} >= shared
chains = overlap['lot5RebindingEvidence']['chains']
assert len(chains) == 26
for chain in chains:
    first, second = chain['links']
    assert first['signature'] == second['before']
    display = checks[chain['action']]
    assert 'exact-' + second['signature'] == display['variant']
    assert first['identicalTextSha256'] == second['identicalTextSha256'] == digest(display['text'].encode())

seen, criteria, records = set(), [], []
with other.open('run.jsonl.audit.jsonl') as stream:
    for line in stream:
        row = json.loads(line)
        n = row.get('sequence')
        if row.get('kind') != 'action' or n not in shared:
            continue
        assert n not in seen
        seen.add(n)
        a, b = timeline[n], row['summary']
        for key in ('command', 'execution', 'proof', 'decisionBoard', 'evidence', 'check', 'result'):
            assert a[key] == b[key], (n, key)
        for key in ('goal', 'expected', 'evidenceRef'):
            assert a['reasoning'][key] == b['reasoning'][key], (n, key)
        x, y = a['choice'], b['choice']
        for key in ('expected', 'capturedAt', 'evidence'):
            assert x[key] == y[key], (n, key)
        assert x['clause'] != y['clause']
        assert x['criterion'] == 'actors.follow_required_route'
        if x['criterion'] != y['criterion']:
            assert y['criterion'] == 'actors.relay_alignment'
            criteria.append(n)
        f, g = dict(x['facts']), dict(y['facts'])
        leg, step = f.pop('routeLeg'), g.pop('relayStep')
        assert f == g and step['pieces'] == f['forecast']['actors'], n
        assert leg['actor'] == f['actor'] and leg['from'] == f['from'], n
        assert leg.get('assigned') == step.get('remaining', {}).get('goal'), n
        assert cases[n]['variant'] == 'exact-' + registry['expectation'][n - 1]
        assert cases[n]['variant'] != checks[n]['variant']
        field, status, text, color = browser[n]
        assert field == 'expectation' and text == cases[n]['text'] == checks[n]['text']
        assert status == cases[n]['status'] == checks[n]['status'] == dom[n]['status'] == 'composed_qualified'
        assert dom[n]['textSha256'] == digest(text.encode()) and dom[n]['color'] == color
        records.append([n, a['command'], a['proof'], x['expected'], x['capturedAt'],
                        x['evidence'], f, cases[n], checks[n], dom[n]])
assert seen == shared
old = json.loads((folder / 'campaign-6/checks/overlap.json').read_bytes())
assert criteria == sorted(t['sequence'] for t in old['sharedReviews'])
assert len(criteria) == 23
print(json.dumps(dict(shared=len(seen), changedCriteria=criteria, rebindings=len(chains) * 2,
                      recordsSha256=digest(json.dumps(records, sort_keys=True, separators=(',', ':')).encode()))))
