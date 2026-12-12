"""Emit only candidate changes. No automatic approval or signature update."""
import json, sys
from pathlib import Path
root = Path(__file__).parent
native, old = map(Path,sys.argv[1:])
prior = {(x['game'],x['action'],x['field']):x for x in json.loads((root/'reader-admissions.json').read_text())['entries']}
focus = json.loads((root/'campagne-9-actions.json').read_text())
for a,b in zip(json.loads((native/'fields.json').read_text()),json.loads((old/'fields.json').read_text()),strict=True):
    g,n = a['game'],a['n']
    assert all(a[k]==b[k] for k in ('game','n','level','command','before','after')), (g,n)
    for f,v in zip(a['fields'],b['fields'],strict=True):
        key = (g,n,f['field'])
        x = prior.get(key)
        if not f['options']:
            assert not x, key
            continue
        o = f['options'][0]
        if not o.get('key') or not o.get('text'):
            assert not x, key
            continue
        if x and o['key']==x['signature']:
            assert o.get('text')==x['text'],key
            continue
        if not x and (n not in focus.get(g,[]) or v['options']==f['options']):
            continue
        print('CANDIDATE',json.dumps([g,n,a['level'],f['field'],a['criterion'],o['key'],o.get('text'),f.get('legacy')],separators=(',',':')))
