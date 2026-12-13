"""Recheck executed tickets on this checkout. This does not rerun the solver."""
import hashlib
import json
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory
from zipfile import ZipFile

HERE = Path(__file__).resolve().parent
SOURCE = 'a55ba3e65cd57cf6fa4985267d78ede6e011f982'
RUN = '48933414067'

archive_path = HERE / 'continuity.zip'
assert hashlib.sha256(archive_path.read_bytes()).hexdigest() == '4905b1c98ac90f3ee660cf37392dfee5a5ce75c57d8ea177236e26581a5b88ff'
with ZipFile(archive_path) as archive, TemporaryDirectory() as temp:
    entries = [p for p in archive.namelist() if p.endswith('.manifest.json')]
    assert len(set(entries)) == 26 and len(archive.namelist()) == 52
    files = []
    codes = set()
    actions = levels = continued = 0
    for entry in sorted(entries):
        item = json.loads(archive.read(entry))
        assert item['schema'] == 'sic.continuity-ci.v1'
        assert (item['sha'], item['runId']) == (SOURCE, RUN)
        assert item['solver'] == 'sic' and item['parallelWorkers'] == 1
        assert item['start'] == 1 and item['name']+'.manifest.json' == entry
        name = item['file']
        assert name == item['name']+'.jsonl' and Path(name).name == name
        data = archive.read(name)
        assert hashlib.sha256(data).hexdigest() == item['sha256']
        batch = [json.loads(record) for record in data.splitlines()]
        assert sorted(game['code'] for game in batch) == sorted(item['codes'])
        for game in batch:
            assert game['code'] not in codes
            codes.add(game['code'])
            assert all(game[k] == item[k] for k in ('start','cap','solver','parallelWorkers'))
            assert game['finish'] == item['end'] and len(game['levels']) == item['end']
            assert game['issued'] == len(game['executedTickets'])
            actions += game['issued']
            levels += len(game['levels'])
            continued += sum(t['actionIndex'] > 0 for t in game['executedTickets'])
            if game['code'] == 'SS10':
                assert game['trajectory'] == json.loads((HERE/'ss10.json').read_text())['trajectory']
        file = Path(temp) / name
        file.write_bytes(data)
        files.append(file)
    assert (len(codes), levels, actions, continued) == (27, 175, 8551, 4945)
    print(f'{len(files)} cohorts, {len(codes)} games, {levels} levels, {actions} commands, {continued} continuations', flush=True)
    subprocess.run(['npm','run','test:sic-continuity','--',*files], cwd=HERE.parents[3], check=True)
