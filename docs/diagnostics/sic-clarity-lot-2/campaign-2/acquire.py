"""Read only the listed signed archives. Do not execute anything from the receipts."""
import gzip, concurrent.futures, hashlib, json, pathlib, shutil, subprocess, sys, zipfile

folder = pathlib.Path(sys.argv[1])
folder.mkdir(parents=True, exist_ok=True)
plan = json.loads(pathlib.Path(sys.argv[2]).read_text())
def fetch(url, path):
    with path.open('wb') as f:
        subprocess.run(['gh', 'api', url], stdout=f, check=True)
def unpack(a):
    archive=folder/(str(a['artifact'])+'.zip')
    fetch('repos/{owner}/{repo}/actions/artifacts/'+str(a['artifact'])+'/zip',archive)
    with archive.open('rb') as f:
        assert hashlib.file_digest(f, 'sha256').hexdigest()==a['sha256']
    with zipfile.ZipFile(archive) as z:
        if a['kind']=='v382':
            codes=set(a['games'])
            writers={}
            for code in codes:
                path=folder/'v382'/code
                path.mkdir(parents=True,exist_ok=True)
                writers[code]=gzip.open(path/'native.jsonl.audit.jsonl.gz','wb',compresslevel=1)
            for name in ['candidate.jsonl','candidate.jsonl.audit.jsonl']:
                with z.open(name) as stream:
                    for line in stream:
                        if not line.strip(): continue
                        if not any(('"code":"'+k+'"').encode() in line[:640] for k in codes):continue
                        if name!='candidate.jsonl' and b'"kind":"action"' not in line[:640]:continue
                        row=json.loads(line)
                        code=row.get('code') or row.get('game')
                        if code not in codes: continue
                        if name=='candidate.jsonl':
                            assert row['sourceSha']==a['source']
                            (folder/'v382'/code/'native.jsonl').write_bytes(line)
                        elif row.get('kind')=='action': writers[code].write(line)
            for code,writer in writers.items():
                writer.close()
                assert (folder/'v382'/code/'native.jsonl').is_file(), (code,z.namelist()[:12])
            archive.unlink()
            return
        for game in a['games']:
            path=folder/a['kind']/game
            path.mkdir(parents=True,exist_ok=True)
            for name in ['native.jsonl','native.jsonl.audit.jsonl.gz']:
                names=[n for n in z.namelist() if n.endswith(game+'/'+name) and n.split('/')[-2]==game]
                if len(names)!=1: raise RuntimeError((game,name,names,z.namelist()[:2]))
                with z.open(names[0]) as src, (path/name).open('wb') as dst:
                    shutil.copyfileobj(src,dst)
            record=json.loads((path/'native.jsonl').read_text())
            assert record['sourceSha']==a['source'] and record['code']==game
    archive.unlink()

with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
    list(pool.map(unpack,plan['archives']))
target=folder/'v382'/'field-reviews.json'
with target.open('wb') as out:
    subprocess.run(['gh','api','-H','Accept: application/vnd.github.raw+json',
        'repos/{owner}/{repo}/git/blobs/0f456c92fd526d04357e19d4fa4b804fcba61984'],stdout=out,check=True)
assert hashlib.sha256(target.read_bytes()).hexdigest()=='7e608dd3fcd44efbd61854108cc3168bee7c747d9028a49e491b12d7696d2789'

if '--continuity' in sys.argv:
    target=folder/'continuity'
    target.mkdir(exist_ok=True)
    def get_witness(pair):
        artifact,digest=pair
        archive=folder/(str(artifact)+'.zip')
        fetch('repos/{owner}/{repo}/actions/artifacts/'+str(artifact)+'/zip',archive)
        with archive.open('rb') as f:
            assert hashlib.file_digest(f, 'sha256').hexdigest()==digest
        with zipfile.ZipFile(archive) as z:
            name,=[n for n in z.namelist() if n.endswith('.jsonl')]
            (target/(str(artifact)+'.jsonl')).write_bytes(z.read(name))
        archive.unlink()
    with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
        list(pool.map(get_witness,plan['continuity']))
