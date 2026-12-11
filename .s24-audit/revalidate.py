from pathlib import Path
import os,subprocess,hashlib,json,zipfile,concurrent.futures
root=Path(os.environ['RUNNER_TEMP'])/'verify'
d=Path('docs/diagnostics/sic-clarity-lot-3')
versions=[('s23',23),('strict',24)]
def gh(path):
 return subprocess.check_output(['gh','api','repos/'+os.environ['GITHUB_REPOSITORY']+'/actions/'+path])
def download(item):
    name,artifact=item
    group=artifact['group']
    read=group=='ss' or group.startswith('readings-')
    if name=='s23' and not read:return
    p=root/name
    f=p/(group+'.zip') if read or group.startswith('proofs-') else p/'continuity'/(str(artifact['id'])+'.zip')
    buf=gh('artifacts/'+str(artifact['id'])+'/zip')
    assert hashlib.sha256(buf).hexdigest()==artifact['sha256'] and len(buf)==artifact['bytes']
    f.write_bytes(buf)
    if read:
        with zipfile.ZipFile(f) as z:
            for n in z.namelist():
                if n.endswith(('.json','.jsonl','.log')) and not n.endswith('.audit.jsonl'):z.extract(n,p/group)
queue=[]
for label,number in versions:
    m=json.loads((d/f'series-{number}-manifest.json').read_text())['strict']
    (root/label/'continuity').mkdir(parents=True,exist_ok=True)
    if number==24:
        data=[]
        for run in (m['targetedRun'],m['panelRun']):
            data.extend(json.loads(gh('runs/'+str(run)+'/artifacts?per_page=100'))['artifacts'])
        assert len(data)==45
        (root/label/'continuity'/'artifacts.json').write_text(json.dumps(data))
    queue.extend((label,a) for a in m['artifacts'])
with concurrent.futures.ThreadPoolExecutor(4) as ex:list(ex.map(download,queue))
subprocess.run(['python',str(d/'reconcile-24.py'),str(root/'s23'),str(root/'strict')],check=True)
