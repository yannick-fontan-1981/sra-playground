"""Read PR 353 receipts only after verification against the committed manifest."""
from pathlib import Path
import json,hashlib,sys,tempfile,zipfile,shutil
from archives import evaluate,init
from concurrent.futures import ProcessPoolExecutor
here=Path(__file__).resolve().parent
I=here.parent/'sic-raisonnement-symbolique'/'rs05i'
def collect(folder):
    m=json.loads((I/'lots.json').read_text('utf8'))
    ref=json.loads((I/'audit.json').read_text('utf8'))
    assert m['sha']==ref['sha']=='16918e2f347e6867402e1969d451fb6fcb2ab640'
    hashes={x['code']:x for x in ref['report']}
    result={}
    for lot in m['lots']:
        d=folder/('rs05b-'+lot['label'])
        raw=(d/'strict.jsonl').read_bytes()
        assert (d/'source.sha').read_text().strip()==m['sha']
        assert hashlib.sha256(raw).hexdigest()==lot['sha256']
        for line in raw.splitlines():
            r=json.loads(line)
            c=r['code']
            assert c not in result and r['mode']=='sic' and r['parallelWorkers']==1
            assert r['levels']==r['target']==hashes[c]['levels']
            assert r['actions']==len(r['effects'])==hashes[c]['actions']==r['authority']
            assert r['trace']==hashes[c]['trace']==r['levelStats'][-1]['prefixHash']
            assert [l['actions'] for l in r['levelStats']]==hashes[c]['perLevel']
            assert all(l['won'] for l in r['levelStats'])
            result[c]=r
    assert len(result)==111 and sum(r['actions'] for r in result.values())==19650
    return result
def job(r):
    assert not any(r['recoveries'].values())
    seq=[]
    for l in r['levelStats']:
        for _ in range(l['actions']):
            e=r['effects'][len(seq)]
            seq.append(dict(niveau=l['level'],commande={'id':e[0],**({'data':e[1]} if e[1] is not None else {})}))
    return r['code'],seq,{l['level']:l['prefixHash'] for l in r['levelStats']}
if __name__=='__main__':
    base=Path(sys.argv[1])
    r=collect(base/'receipts')
    jobs=[job(x) for x in sorted(r.values(),key=lambda x:-x['actions']) if x['code'] not in ('RLAI','RSRV') and not x['code'].startswith('SS')]
    assert len(jobs)==100
    with tempfile.TemporaryDirectory() as t:
        for f in ['game_bridge','custom_level_navigation','official_adapter']:
            shutil.copy('public/python/'+f+'.py',t)
        for f in ['custom','official']:
            with zipfile.ZipFile('public/python/'+f+'-games.zip') as z:z.extractall(t)
        with ProcessPoolExecutor(4,initializer=init,initargs=(t,)) as pool, (base/'I.jsonl').open('w') as out:
            for row in pool.map(evaluate,jobs):
                print(json.dumps(row,separators=(',',':')),file=out,flush=True)
                if row.get('base',{}).get('stop')!='ok':print(row,flush=True)
