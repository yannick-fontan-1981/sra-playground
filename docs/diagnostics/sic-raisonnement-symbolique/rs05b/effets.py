"""Séparer les empreintes cumulatives des effets observés à chaque niveau."""
import hashlib
import json
import sys
from pathlib import Path

root = Path(__file__).parent
meta = json.loads((root / 'campagne.json').read_bytes())

def read(folder, pattern, sha):
    games = {}
    for f in Path(folder).glob(pattern + '/strict.jsonl'):
        assert (f.parent / 'source.sha').read_text().strip() == sha
        for g in map(json.loads, f.read_bytes().splitlines()):
            assert g['code'] not in games
            games[g['code']] = g
    assert len(games) == 109
    return games

def split(game):
    start = 0
    for level in game['levelStats']:
        end = start + level['actions']
        # Commande, paramètres, nombre et cadre des pixels modifiés,
        # nombre de trames et crédits. Ignorer le texte de la décision.
        yield [row[:6] for row in game['effects'][start:end]]
        start = end
    assert start == len(game['effects']) == game['actions']

def digest(rows):
    return hashlib.sha256(json.dumps(rows,sort_keys=True,separators=(',',':')).encode()).hexdigest()

old = read(sys.argv[1], 'mechanical-*', meta['reference'])
new = read(sys.argv[2], 'rs05b-*', meta['sha'])
changes = []
levels = 0
for code in sorted(old):
    a,b = old[code],new[code]
    assert a['levels'] == b['levels'] == b['target']
    assert a['recoveries'] == b['recoveries']
    for i,(before,after) in enumerate(zip(split(a),split(b),strict=True)):
        levels += 1
        if before != after:
            changes.append(dict(jeu=code,niveau=i+1,avant=len(before),apres=len(after),
                                empreinteAvant=digest(before),empreinteApres=digest(after)))
assert levels == 708
summary = dict(niveaux=levels,changements=changes,
               reprises={k:v['recoveries'] for k,v in sorted(new.items()) if any(v['recoveries'].values())},
               jeuxIdentiques=sum(old[c]['trace']==new[c]['trace'] for c in old))
(root/'effets.json').write_text(json.dumps(summary,indent=2)+'\n',newline='\n')
