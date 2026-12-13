"""Reconstituer le bilan depuis les reçus GitHub, sans exécuter le moteur."""
import csv
import hashlib
import io
import json
import subprocess
import sys
import zipfile
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime
from pathlib import Path

RUN = 49115530081
SHA = '5833963f6dc3c4fb7fe0dc15bc217fad7efd0cfd'
BASE = '0264e74f7deef5c17f04d5ec8226c73e55968bf2'
ROOT = Path(__file__).parent
FOLDER = Path(sys.argv[1])
FOLDER.mkdir(exist_ok=True, parents=True)
reference = json.loads((ROOT/'reference.json').read_bytes())

def api(path):
    return subprocess.check_output(['gh','api','repos/yannick-fontan-1981/sra-playground/actions/'+path])

def fetch(a):
    name = a['name']
    assert name in {'rs05b-'+lot['label'] for lot in lots}
    p = FOLDER/name
    p.mkdir(exist_ok=True)
    archive = p/'original.zip'
    digest = lambda b: 'sha256:'+hashlib.sha256(b).hexdigest()
    if not archive.exists() or digest(archive.read_bytes()) != a['digest']:
        raw = api('artifacts/'+str(a['id'])+'/zip')
        assert digest(raw) == a['digest']
        archive.write_bytes(raw)
    with zipfile.ZipFile(io.BytesIO(archive.read_bytes())) as z:
        for f in ('source.sha','strict.jsonl','strict.jsonl.levels'):
            (p/f).write_bytes(z.read(f))
    assert (p/'source.sha').read_text().strip() == SHA
    return dict(lot=name,archive=a['id'],sha256=a['digest'],strict=hashlib.sha256((p/'strict.jsonl').read_bytes()).hexdigest())

def stamp(t):
    return datetime.fromisoformat(t.replace('Z','+00:00'))

def stats(times):
    events = [(stamp(a),1) for a,b in times]+[(stamp(b),-1) for a,b in times]
    n = peak = 0
    for _,i in sorted(events):
        n += i
        peak = max(peak,n)
    return dict(pic=peak,cumul_s=sum(int((stamp(b)-stamp(a)).total_seconds()) for a,b in times))

lots = json.loads((ROOT/'lots.json').read_bytes())
url = 'runs/'+str(RUN)
r = json.loads(api(url))
assert r['head_sha'] == SHA
jobs = json.loads(api(url+'/jobs?filter=all&per_page=100'))['jobs']
runs = [j for j in jobs if j['name'].startswith('SIC / ')]
artifacts = sorted(json.loads(api(url+'/artifacts?per_page=100'))['artifacts'],key=lambda a:a['name'])
with ThreadPoolExecutor(3) as pool:
    proofs = list(pool.map(fetch,artifacts))
games = {}
for a in artifacts:
    for g in map(json.loads,(FOLDER/a['name']/'strict.jsonl').read_bytes().splitlines()):
        assert g['code'] not in games
        games[g['code']] = g
print(r['status'],r['conclusion'],len(proofs),'lots',len(games),'jeux',sum(g['levels'] for g in games.values()),'crédits')
records=[]
for code,g in sorted(games.items()):
    if g['reason'] != 'target_levels_completed':
        print(code,g['reason'],g['levels'],g.get('message'))
    for i,l in enumerate(g['levelStats']):
        actions,prefix,cap,ms=reference[code][i]
        delta=l['actions']-actions
        if delta:
            print(code,i+1,actions,l['actions'],delta,l['won'])
        records.append([code,i+1,int(l['won']),actions,l['actions'],delta,cap,l['scoredMs'],ms,int(l['prefixHash']==prefix),l['prefixHash']])
if r['status'] != 'completed' or r['conclusion'] != 'success':
    sys.exit(2)
subprocess.run(['node',str(ROOT/'campagne.mjs'),str(FOLDER),'all',SHA],check=True)
assert len(games)==109 and len(records)==708 and len(proofs)==26
end=max(stamp(j['completed_at']) for j in jobs if j['completed_at'])
meta=dict(sha=SHA,run=RUN,reference=BASE,referenceRun=49044831295,debut=r['created_at'],fin=end.isoformat(),
    duree_s=int((end-stamp(r['created_at'])).total_seconds()),tentatives=len(runs),
    lots=stats([(j['started_at'],j['completed_at']) for j in runs]),
    rejeux=stats([(s['started_at'],s['completed_at']) for j in runs for s in j['steps'] if s['name']=='Rejeu']),
    credits=sum(row[2] for row in records),avant=sum(row[3] for row in records),apres=sum(row[4] for row in records),
    memes_prefixes=sum(row[9] for row in records),
    jeux_identiques=sum(g['levelStats'][-1]['prefixHash']==reference[c][-1][1] for c,g in games.items()))
print(meta)
meta['archives']=proofs
(ROOT/'campagne.json').write_text(json.dumps(meta,indent=2)+'\n',newline='\n')
with (ROOT/'niveaux.csv').open('w',newline='') as f:
    w=csv.writer(f,lineterminator='\n')
    w.writerow('jeu niveau credit avant apres delta plafond_gestes temps_ms plafond_ms prefixe_identique empreinte_prefixe'.split())
    w.writerows(records)
