"""python extraire-gaba.py répertoire-des-zip > gaba.json"""
from hashlib import sha256
from pathlib import Path
from zipfile import ZipFile
import json
import sys

def read(number, name):
    data = Path(sys.argv[1], str(number) + '.zip')
    with ZipFile(data) as archive:
        body = archive.read(name)
        if name == 'cargo-transport.jsonl':
            result = next(x for x in json.loads(archive.read('group-3-manifest.json'))['results'] if x['codes'] == ['GABA'])
            assert result['passed'] and result['receiptSha256'] == sha256(body).hexdigest()
    proofs[str(number)] = dict(zip=sha256(data.read_bytes()).hexdigest(), member=name, sha256=sha256(body).hexdigest())
    return json.loads(body)

proofs = {}
r, c = (read(n, 'cargo-transport.jsonl') for n in (16488205018, 16488371005))
report = read(16487961876, 'continuity.json')
summary = next(x for x in report['results'] if x['code'] == 'GABA')
def ticket(t):
    o = t['outcome']
    return (t['level'], t['action'], t['actionIndex'], t['resets'], t['outcomeCount'], t['sealCount'], t['sealed'],
            o['family'], o['index'], o['matched'], o['seal_prefix'], o['reason'], o['observation_ref'].split(':frame:')[-1])
def compact(x, n):
    t = x['executedTickets'][n-1]
    s = x['steps'][n-1]
    return dict(action=n, command=t['action'], reason=t['outcome']['reason'], before=s['from'], after=s['to'], pixels=s['pixels'])
def preview(p):
    item = p['witnessedPreview']
    f, w = item['forecast'], item['forecast']['witness']
    return dict(action=p['actionIndex'], actor=f['actor'], indicator=f['indicator'], interface=json.loads(f['productionInterface']),
                command=f['command'], basis=f['basis'], witness=[w[k].split(':epoch:')[1] for k in ('before','after')],
                source=f['from'], indicated=f['indicated'], actual=item['actual'], status=item['status'],
                previousMiss=f['calibration']['lastMiss'].split(':epoch:')[1], misses=f['calibration']['miss'])
for name, x in [('reference', r), ('candidate', c)]:
    assert x['trajectory'] == summary[name]['trajectory'] and x['code'] == 'GABA' and x['solver'] == 'sic'
    assert all(l['won'] for l in x['levels']) and not x['resets']
    assert x['start'] == x['parallelWorkers'] == 1 and x['cap'] == 128
assert preview(r['preparation'][0]) == preview(c['preparation'][0])
assert len(c['preparation']) == 1 and len(r['preparation']) == 2
offset = next(i for i, (a,b) in enumerate(zip(r['steps'],c['steps'])) if a!=b)
assert offset == 346 and r['steps'][:offset]+r['steps'][offset+1:] == c['steps']
assert list(map(ticket,r['executedTickets'][:offset]+r['executedTickets'][offset+1:])) == list(map(ticket,c['executedTickets']))
assert all(t['outcome']['family']=='sic_pivot_cargo' for t in c['executedTickets'][offset:])
print(json.dumps(dict(source=report['source'], run=report['replayRun'], consolidation=48716157006,
    proofs=proofs, commonPrefix=offset, identicalSuffix=len(c['steps'])-offset,
    normalizedTickets=len(c['executedTickets']), previewsReference=list(map(preview,r['preparation'])),
    reference=[compact(r,n) for n in (242,346,347,348)], candidate=[compact(c,n) for n in (346,347,355,365,366,446)]),indent=2))
