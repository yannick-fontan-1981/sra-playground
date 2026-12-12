"""Check manifests and count real continuation tickets independently per level.

Pass the directory of ZIPs named after Actions artifacts. The 27 chronological paths
are counted once. The two actor campaigns have separate budgets and are checked separately.
"""
from matrices import here,old,read,hashlib,json,Counter
from zipfile import ZipFile
from pathlib import Path
import sys

def measure(folder,source,archives):
    games={}
    actor=[]
    for archive in archives:
        path=folder/(archive['name']+'.zip')
        assert source['sha'] in archive['name']
        assert path.stat().st_size==archive['size']
        assert 'sha256:'+hashlib.sha256(path.read_bytes()).hexdigest()==archive['digest']
        with ZipFile(path) as z:
            if archive['name'].startswith('observed-actor-'):
                r=json.loads(z.read('result.jsonl'))
                assert archive['name'].endswith('-'+r['code'])
                assert r['mode']=='sic' and r['levels']==8 and r['actions']==r['authority']
                assert r['parallelWorkers']==1 and [t['level'] for t in r['levelStats']]==list(range(1,9))
                assert all(t['won'] and t['actions']<=t['budget']['actions']
                    and t['activeMs']<=t['budget']['activeTimeMs'] for t in r['levelStats'])
                actor.append(r['code'])
                continue
            manifest,=[n for n in z.namelist() if n.endswith('.manifest.json')]
            m=json.loads(z.read(manifest))
            raw=z.read(m['file'])
            assert m['sha']==source['sha'] and int(m['runId'])==source['continuity']
            assert hashlib.sha256(raw).hexdigest()==m['sha256']
            assert m['start']==1 and m['parallelWorkers']==1
            rows=[json.loads(line) for line in raw.splitlines()]
            assert [r['code'] for r in rows]==m['codes']
            for r in rows:
                game=r['code']
                assert game not in games and r['start']==r['parallelWorkers']==1
                assert r['finish']==m['end'] and r['cap']==m['cap'] and r['solver']==m['solver']=='sic'
                assert all(x['won'] for x in r['levels'])
                assert len(r['executedTickets'])==r['issued']
                counts=Counter(t['level'] for t in r['executedTickets'])
                ongoing=Counter(t['level'] for t in r['executedTickets'] if t['actionIndex']>0)
                assert counts=={x['level']:x['actions'] for x in r['levels']}
                games[game]=[[k,counts[k],ongoing[k]] for k in sorted(counts)]
    assert sorted(actor)==["SS08","SS09"] and len(games)==27
    return games

if __name__=='__main__':
    s=read(here/'source.json')
    games=measure(Path(sys.argv[1]),s,read(here/'continuity-artifacts.json'))
    assert games==read(old/'continuity.json')['byGame']
    audit=read(Path(sys.argv[2]))
    tasks=audit['timings']
    assert len(tasks)==len({j['id'] for j in tasks})==30 and all(j['conclusion']=='success' for j in tasks)
    final,=[j for j in tasks if j['name'].endswith('final reconciliation')]
    assert audit['contracts']['counts'][0]==audit['contracts']['counts'][1]>=872 and audit['contracts']['counts'][2]==0
    result=dict(source=s['sha'],run=s['continuity'],checks=len(tasks),success=len(tasks),job=final['id'],byGame=games,**audit)
    (here/'continuity.json').write_text(json.dumps(result,separators=(',',':'))+'\n')
    print('games/levels/commands/continued',len(games),sum(map(len,games.values())),
          *[sum(x[k] for row in games.values() for x in row) for k in [1,2]])
