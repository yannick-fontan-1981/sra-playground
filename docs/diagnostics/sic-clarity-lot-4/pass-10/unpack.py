"""Rebuild per-game certificates from a successful qualification ZIP.

Arguments: ZIP, metadata file with run, job, source, artifact, zip and the
SHA-256 of candidates.json.gz collected independently in the job log.
"""
from matrices import here,read,keys,json,gzip,hashlib
from zipfile import ZipFile
from pathlib import Path
import sys

def sha(data):
    return hashlib.sha256(data).hexdigest()

def main(archive,metadata):
    q=read(metadata)
    assert 'sha256:'+sha(archive.read_bytes())==q['zip']
    with ZipFile(archive) as z: data=z.read('candidates.json.gz')
    assert sha(data)==q['sha256']
    review=json.loads(gzip.decompress(data))
    assert review['source']==read(here/'source.json') and review['pending']==[]
    rows=review['linked']
    assert len(rows)==review['total']==read(here/'qualify-request.json')['proposed']
    assert len({(r['game'],r['field'],r['sequence']) for r in rows})==len(rows)
    fields=[sum(r['field']==k for r in rows) for k in keys]
    assert fields==read(here/'totals.json')['proposals']
    q.update(total=len(rows),linked=len(rows),pending=0,byField=fields,
             historical=sum(bool(r['historicalLoss']) for r in rows),
             orange=sum(r['prewritten'] for r in rows))
    keep=['sequence','field','signature','clauseShape','before','beforeHash','cited','after','afterHash']
    games=read(here/'summary.json')
    assert set(games)=={r['game'] for r in rows}
    folder=here/'certificates'
    folder.mkdir(exist_ok=True)
    for g in games:
        items=[{k:r[k] for k in keep if k in r} for r in rows if r['game']==g]
        assert len(items)==sum(games[g]['proposals'])
        with ZipFile(archive) as z: packed=z.read(g+'.json.gz')
        assert q['packSha256'][g]==sha(packed)
        assert json.loads(gzip.decompress(packed))==items
        (folder/(g+'.json.gz')).write_bytes(packed)
    manifest=read(here/'artifacts.json')
    manifest['qualification']=q
    (here/'artifacts.json').write_text(json.dumps(manifest,separators=(',',':'))+'\n')
    print('Qualified',fields,'historical',q['historical'],'still orange',q['orange'])

if __name__=='__main__':main(*map(Path,sys.argv[1:]))
