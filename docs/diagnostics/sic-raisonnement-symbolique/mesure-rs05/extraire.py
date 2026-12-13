"""Extraire les seules observations publiques précédant les gestes archivés."""
from pathlib import Path
from zipfile import ZipFile
import hashlib
import json
import sys

racine, sortie = map(Path, sys.argv[1:])
identité = '4f9d2632957dfafcb9752a870435ca91d6ac4bc4'
total = {}
with sortie.open('wb') as out:
    for f in sorted(racine.glob('*.zip')):
        with ZipFile(f) as lot:
            if 'receipt.json' not in lot.namelist():
                continue
            reçu = json.load(lot.open('receipt.json'))
            assert reçu['candidateSha'] == identité and str(reçu['runId']) == '48395000648'
            liste = reçu['sides']['candidate']['files']
            manifest = lot.read('candidate.jsonl')
            assert hashlib.sha256(manifest).hexdigest() == liste['candidate.jsonl']['sha256']
            attendu = {v['code']:v['actions'] for v in map(json.loads, manifest.splitlines())}
            assert not set(total).intersection(attendu)
            compte = dict.fromkeys(attendu, 0)
            fichier = 'candidate.jsonl.audit-events.jsonl'
            sha = hashlib.sha256()
            with lot.open(fichier) as entrées:
                for ligne in entrées:
                    sha.update(ligne)
                    if b'"kind":"executed"' not in ligne[:450]:
                        continue
                    ss = b'"before":{"gameCode":' in ligne
                    début = ligne.index(b'"before":{"gameCode":' if ss else b'"before":{"code":') + len(b'"before":')
                    fin = ligne.index(b',"after":', début)
                    # Éviter de décoder toutes les images d'animation intermédiaires.
                    a = ligne.index(b',"frames":', début, fin)
                    b = ligne.index(b',"state":' if ss else b',"frameDurationsMs":', a, fin)
                    public = ligne[début:a] + ligne[b:fin]
                    code = json.loads(public.split(b',"frame":',1)[0]+b'}')['gameCode' if ss else 'code']
                    compte[code] += 1
                    out.write(public+b'\n')
            assert sha.hexdigest() == liste[fichier]['sha256']
            assert attendu == compte, (attendu, compte)
            total.update(compte)
            print(reçu['label'],len(total),sum(total.values()),flush=True)
assert len(total)==109
