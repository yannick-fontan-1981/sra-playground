"""Reconstituer les faits de F sans relancer le moindre jeu. Python 3.10+."""
from pathlib import Path
import collections, csv, gzip, hashlib, io, json, sys, zipfile
sys.path.insert(0,str(Path(__file__).resolve().parent))
from extraire import F, ROOT, HERE, read

def digest(b):
    return hashlib.sha256(b).hexdigest()

def encode(d):
    return (json.dumps(d,ensure_ascii=False,separators=(',',':'))+'\n').encode()

def segment(z, offsets, which):
    locs=sorted(((op['locations'][k],op,k) for op in offsets for k in which),key=lambda x:x[0]['offset'])
    filename=locs[0][0]['member']
    with z.open(filename) as raw, io.BufferedReader(raw,buffer_size=2**20) as file:
        for loc,op,k in locs:
            delta=loc['offset']-file.tell()
            F.check(delta>=0 and loc['member']==filename,loc)
            if delta:file.read(delta)
            b=file.read(loc['bytes'])
            F.check(digest(b)==loc['sha256'],loc)
            if k=='detail':yield op,json.loads(b)

def extract(path,part):
    archive=digest(path.read_bytes())
    F.check(all(x['locations'][k]['artifactSha256']==archive for x in part for k in ['detail','executed','acquired']),path)
    with zipfile.ZipFile(path) as z:
        list(segment(z,part,['executed','acquired']))
        for op,d in segment(z,part,['detail']):
            F.check(d['sourceSha']==F.ENGINE and d['code']==op['game'] and
                all(op[k]==d[k] for k in ('level','sequence','decisionRef')),op['decisionRef'])
            choice=d.get('rawChoice') or {}
            decision=d.get('decision') or {}
            receipt=d['receipt']
            ctrl=receipt.get('nativeCheck') or {}
            F.check(choice.get('criterion')==op['criterion'],(d['code'],d['sequence'],choice.get('criterion'),op['criterion']))
            yield dict(jeu=d['code'],niveau=d['level'],geste=d['sequence'],critere=op['criterion'],
                famille=d.get('family'),question=decision.get('question'),faits=choice.get('facts'),
                but=choice.get('goal'),commande=d['command'],attente_resume=d['summary'].get('expected'),
                controle=ctrl.get('matched'),motif=ctrl.get('reason'),retour=ctrl.get('observed'),
                pixels=(receipt.get('changes') or {}).get('totalPixels'),niveau_apres=receipt.get('toLevel'),
                preuve=op['locations']['executed']['sha256'])

def ingest(folder):
    report,index=(F.read_source(ROOT,k) for k in ('official-report','projection-exact-proof'))
    games,ops,_,crit=F.index_f(report,index)
    groups=collections.defaultdict(list)
    for op in ops.values():groups[op['locations']['detail']['artifact']].append(op)
    files=json.loads((folder/'index.json').read_text())
    F.check(len(groups)==26,'lots')
    for entry in files:
        if entry['name'] not in groups:continue
        p=folder/(str(entry['id'])+'.zip')
        out=p.with_suffix('.jsonl.gz')
        F.check(p.exists(),p)
        if '--reprendre' in sys.argv and out.exists():continue
        rows=list(extract(p,groups[entry['name']]))
        tmp=out.with_suffix('.tmp')
        tmp.write_bytes(gzip.compress(b''.join(map(encode,rows)),compresslevel=5,mtime=0))
        tmp.replace(out)
        print(entry['id'],len(rows),out.stat().st_size,flush=True)
    parts=[folder/(str(e['id'])+'.jsonl.gz') for e in files if e['name'] in groups]
    F.check(len(parts)==26 and all(p.exists() for p in parts),'archives manquantes')
    rows=[json.loads(b) for p in parts for b in gzip.open(p,'rb')]
    rows.sort(key=lambda r:(r['jeu'],r['geste']))
    F.check([(r['jeu'],r['geste'],r['preuve']) for r in rows]==
        [(k[0],k[1],ops[k]['locations']['executed']['sha256']) for k in sorted(ops)],'exhaustivité')
    (HERE/'faits-f.jsonl.gz').write_bytes(gzip.compress(b''.join(map(encode,rows)),compresslevel=7,mtime=0))

def fetch(folder):
    import subprocess
    def api(path):
        return subprocess.check_output(['gh','api','repos/yannick-fontan-1981/sra-playground/actions/'+path])
    folder.mkdir(exist_ok=True,parents=True)
    entries=json.loads(api(f'runs/{F.RUN}/artifacts?per_page=100'))['artifacts']
    files=[{k:a[k] for k in ['id','name','size_in_bytes','digest']} for a in entries
           if a['name'].startswith('choice-rationale-lot-')]
    F.check(len(files)==26,'archives GitHub indisponibles')
    (folder/'index.json').write_text(json.dumps(files))
    for a in files:
        target=folder/(str(a['id'])+'.zip')
        if not target.exists():
            data=api('artifacts/'+str(a['id'])+'/zip')
            F.check('sha256:'+digest(data)==a['digest'],a['id'])
            target.write_bytes(data)

if __name__=='__main__':
    folder=Path(sys.argv[1])
    if '--telecharger' in sys.argv:fetch(folder)
    ingest(folder)
