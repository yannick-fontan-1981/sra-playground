"""Restore the compact review packets from a verified Actions artifact.

Run after aggregate.py. The SHA passed as --source identifies the qualification
workflow commit. The immutable replay source must match source.json separately.
No token is installed by this script.
"""
import argparse
from collections import Counter,defaultdict
import gzip, hashlib, json, subprocess, zipfile
from pathlib import Path
from qualification import here, read, export, v


def dump(obj):
    return json.dumps(obj,ensure_ascii=False,separators=(',',':'))


def digest(data):
    return hashlib.sha256(data).hexdigest()


def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('archive',type=Path)
    ap.add_argument('--run',required=True,type=int)
    ap.add_argument('--source',required=True)
    ap.add_argument('--job',required=True,type=int)
    ap.add_argument('--artifact',required=True,type=int)
    ap.add_argument('--digest',required=True,help='sha256:... from the GitHub artifact listing')
    args=ap.parse_args()
    assert 'sha256:'+digest(args.archive.read_bytes())==args.digest
    with zipfile.ZipFile(args.archive) as z:
        raw=z.read('candidates.json.gz')
        proof=json.loads(gzip.decompress(raw))
    source=read(here/'source.json')
    request=read(here/'qualify-request.json')
    assert proof['source']==source and source['sha']==request['source'] and source['run']==request['run']
    assert proof['total']==len(proof['linked'])==request['proposed'] and proof['pending']==[]
    fields=('reason','expectation','result')
    key=lambda r:(r['game'],r['sequence'],r['field'])
    expected={key(r):r for r in export()}
    assert len(expected)==proof['total']
    certs=defaultdict(list)
    status=Counter()
    byField=Counter()
    for row in proof['linked']:
        g,n,f=key(row)
        original=expected.pop((g,n,f))
        assert original=={k:row[k] for k in original},(g,n,f)
        compact={k:row[k] for k in ('sequence','field','signature','clauseShape','before','beforeHash','cited','after','afterHash') if k in row}
        certs[g].append(compact)
        registry=v.registry.get(g,{}).get(f,[])
        prior=registry[n-1] if n<=len(registry) else None
        state='current' if prior==row['signature'] else 'different' if prior else 'missing'
        assert row['prewritten']==(state!='current')
        status[state]+=1
        status['historical']+=bool(row['historicalLoss'])
        byField[f]+=1
    assert not expected and set(certs)==set(read(here/'decisions.json'))
    assert status['historical']==request['historic']
    artifacts=read(here/'artifacts.json')
    out=here/'certificates'
    out.mkdir(exist_ok=True)
    packs={}
    # Use the same JSON serialization and gzip parameters as prepare.mjs.
    pack="const z=require('node:zlib');const fs=require('node:fs');process.stdout.write(z.gzipSync(fs.readFileSync(0),{level:9}))"
    for g,rows in certs.items():
        packet=subprocess.check_output(['node','-e',pack],input=dump(rows).encode())
        assert json.loads(gzip.decompress(packet))==rows
        packs[g]=digest(packet)
        (out/(g+'.json.gz')).write_bytes(packet)
    info=dict(total=proof['total'],linked=len(proof['linked']),pending=0,byField=[byField[f] for f in fields],
              historical=status['historical'],orange=status['different']+status['missing'],sha256=digest(raw),
              run=args.run,source=args.source,artifact=args.artifact,zip=args.digest,job=args.job,packSha256=packs)
    artifacts['qualification']=info
    (here/'artifacts.json').write_text(dump(artifacts)+'\n')
    (here/'registry-status.json').write_text(dump(status)+'\n')
    print('Linked',info['linked'],'by field',info['byField'],'registry',dict(status),'artifact',info['sha256'])


if __name__=='__main__':main()
