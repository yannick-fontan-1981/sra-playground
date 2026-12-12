"""Check retained runner artifacts, then run the repository's native continuity contract."""
from pathlib import Path
from tempfile import TemporaryDirectory
import hashlib, json, subprocess, sys, zipfile

root = Path(__file__).resolve().parent
evidence = root / ('continuity-' + (sys.argv[1] if len(sys.argv)>1 else '16'))
manifest = json.loads((evidence/'index.json').read_bytes())
sha, run = manifest['source'], str(manifest['run'])
files, codes, actors = [], [], set()
h = lambda raw: hashlib.sha256(raw).hexdigest()
levels = actions = actor_actions = 0
assert len(manifest['artifacts']) == 28
with TemporaryDirectory() as tmp:
    for artifact in manifest['artifacts']:
        path = evidence / (str(artifact['id']) + '.zip')
        assert path.stat().st_size == artifact['size'] and h(path.read_bytes()) == artifact['sha256']
        with zipfile.ZipFile(path) as z:
            if sorted(z.namelist()) == ['result.jsonl','result.jsonl.levels']:
                r = json.loads(z.read('result.jsonl'))
                assert artifact['name'] == f"observed-actor-{sha}-{r['code']}"
                assert r['mode']=='sic' and r['reason']=='target_levels_completed' and r['parallelWorkers']==1
                assert r['levels']==8 and r['actions']==r['authority']
                assert [l['level'] for l in r['levelStats']] == list(range(1,9))
                assert all(l['won'] and l['actions']<=l['budget']['actions'] and l['activeMs']<=l['budget']['activeTimeMs'] for l in r['levelStats'])
                actors.add(r['code'])
                actor_actions += r['actions']
                continue
            name = artifact['name'].removeprefix(f'sic-continuity-{sha}-')
            assert name != artifact['name'] and name.replace('-','').isalnum()
            assert sorted(z.namelist())==[name+'.jsonl',name+'.manifest.json']
            raw, m = z.read(name+'.jsonl'),json.loads(z.read(name+'.manifest.json'))
            assert (m['sha'],m['runId'],m['name'],m['file'],m['sha256']) == (sha,run,name,name+'.jsonl',h(raw))
            assert m['solver']=='sic' and m['parallelWorkers']==m['start']==1
            rows = list(map(json.loads,raw.splitlines()))
            assert sorted(r['code'] for r in rows) == sorted(m['codes']) == sorted(m['cohort'].removeprefix('source:').split(','))
            for r in rows:
                assert r['start']==r['parallelWorkers']==1 and r['initialCompleted']==0 and r['solver']=='sic'
                assert r['finish']==m['end'] and r['cap']==m['cap']
                assert len(r['levels'])==r['finish']
                levels += len(r['levels'])
                actions += sum(l['actions'] for l in r['levels'])
                codes.append(r['code'])
            file = Path(tmp)/(name+'.jsonl')
            file.write_bytes(raw)
            files.append(file)
    assert actors=={'SS08','SS09'} and len(set(files))==26 and len(set(codes))==27
    subprocess.run(['npm','run','test:sic-continuity','--',*sorted(files)],cwd=root.parents[2],check=True)
print(f'{len(codes)} games, {levels} levels, {actions} actions. Additional SS08 and SS09, 16 levels, {actor_actions} actions.')

if evidence.name=='continuity-16':
    # Validate both cohorts independently before comparing level-by-level execution.
    def measures(base):
        prior = json.loads((base/'index.json').read_bytes())
        comparisons = []
        for record in prior['artifacts']:
            src = base/(str(record['id'])+'.zip')
            assert h(src.read_bytes())==record['sha256']
            with zipfile.ZipFile(src) as z:
                if 'result.jsonl' in z.namelist():
                    continue
                path, = [f for f in z.namelist() if f.endswith('.jsonl')]
                comparisons.extend(json.loads(line) for line in z.read(path).splitlines())
        assert len(comparisons)==27
        js = '''
          import { checkRun } from './scripts/verify-sic-continuity.mjs';
          import { readFileSync } from 'node:fs';
          const list=JSON.parse(readFileSync(0,'utf8')).flatMap(checkRun);
          console.log(JSON.stringify(list));
        '''
        return json.loads(subprocess.check_output(['node','--input-type=module','-e',js],
            input=json.dumps(sorted(comparisons,key=lambda r:r['code'])).encode(),cwd=root.parents[2]))
    old, current = measures(root/'continuity-15'), measures(evidence)
    assert len(old)==len(current)==175
    differences = [(x['game'],x['level']) for x,y in zip(old,current) if x!=y]
    print('Changed continuity measures',differences)
    print('Continued actions',sum(x['continued'] for x in current),'series',sum(x['series'] for x in current))
    assert not differences
