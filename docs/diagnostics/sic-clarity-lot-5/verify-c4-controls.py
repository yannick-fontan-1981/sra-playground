"""Recheck SS07 with verified-relay-1 of campaign 3 and reader-SS07-1 of campaign 4."""
from pathlib import Path
import json
import sys
from zipfile import ZipFile

def rows(z, prefix):
    result = {}
    for line in z.open(prefix+'run.jsonl.audit.jsonl'):
        row = json.loads(line)
        if row['kind'] == 'action':
            result[row['sequence']] = row['summary'].get('choice')
    return result

def read(z, name):
    return json.loads(z.read(name))

with ZipFile(sys.argv[1]) as earlier, ZipFile(sys.argv[2]) as current:
    old = rows(earlier, 'SS07/')
    new = rows(current, '')
    before = read(earlier, 'SS07/fields.json')
    after = read(current, 'fields.json')
    assert len(before) == len(after) == len(old) == len(new)
    retained = [e for e in json.loads((Path(__file__).parent/'reader-admissions.json').read_bytes())['entries']
                if e['game'] == 'SS07' and e.get('retained')]
    count = 0
    for a, b in zip(before, after):
        n = a['n']
        assert n == b['n']
        for key in ('before', 'after', 'command', 'level', 'criterion'):
            assert a.get(key) == b.get(key), (n, key)
        f, g = a['fields'][1], b['fields'][1]
        if f['display']['status'] != 'composed_qualified' or g['display']['status'] == 'composed_qualified':
            continue
        assert f['legacy'] == g['legacy'] and f['display']['text'] == g['options'][0]['text']
        for key in ('expected', 'capturedAt', 'evidence', 'criterion'):
            assert old[n][key] == new[n][key], (n, key)
        facts = dict(new[n]['facts'])
        assert facts.pop('relayStep')['pieces']
        assert facts == old[n]['facts'], n
        count += 1
    assert count == 196
    protected = [e for e in retained if e.get('source') != current.read('source.sha').decode().strip()]
    assert len(protected) == 23
    for e in protected:
        entry = after[e['action']-1]['fields'][1]['display']
        assert entry['variant'] == 'exact-'+e['signature'] and entry['text'] == e['text']
    print('Unchanged checks', count, 'protected', len(protected))
