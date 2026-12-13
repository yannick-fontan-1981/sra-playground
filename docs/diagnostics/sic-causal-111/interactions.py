import csv,json,sys,gzip,html
from collections import Counter, defaultdict
from pathlib import Path
from campagne import collect,here
from bilan import emit,compress
base=Path(sys.argv[1])
raw=collect(base/'receipts')
h=[json.loads(l) for f in ('handoffs','sshandoffs') for l in (base/(f+'.jsonl')).read_text().splitlines()]
assert len(h)==len({(p['code'],p['level']) for p in h})==107
for p in h:
    r=raw[p['code']]
    assert r['levelStats'][p['level']-1]['prefixHash']==p['prefix']
    p['delta']=[e[2] for e in r['effects'][p['start']:p['stop']]]
h.sort(key=lambda p:(p['code'],p['level']))
subs=json.loads((base/'substitution.json').read_bytes())
cuts=json.loads((base/'cuts.json').read_bytes())
ss=defaultdict(list)
for p in map(json.loads,(base/'sscuts.jsonl').read_text().splitlines()):
    ss[p['level']].append(p)
for level,rs in ss.items():
    assert rs[0]['trace']==rs[0]['prefix']
    cuts.append(dict(code=rs[0]['code'],level=level,candidate=rs[0]['candidate'],answers=[[p['stop']-p['start'],p['credit'],p['trace']] for p in rs]))
for t in cuts:
    print(t['code'],t['level'],t['candidate'],[i for i,v,_ in t['answers'] if v])
assert len(cuts)==7 and len(subs['result'])==111
compress('interactions.json.gz',dict(handoffs=h,cuts=cuts,substitution=subs))
emit('relais.csv',[dict(jeu=p['code'],niveau=p['level'],premiere=p['first'],suivante=p['second'],longueur=p['stop']-p['start'],
    gestes_avec_changement=sum(bool(x) for x in p['delta']),credit_sans_bloc=int(p['credit']),empreinte=p['trace']) for p in h])

