"""Check the post-validation head, ordinary ancestry and untouched registries."""
from matrices import here,old,read,v,json
from datetime import datetime,timezone
from subprocess import check_output

def git(*args):
    return check_output(['git',*args],cwd=here.parents[3],text=True).strip()

remote=git('ls-remote','origin','refs/heads/main','refs/heads/codex/sic-clarity-lot-*','refs/heads/codex/sic-clarity-integration-109')
refs={key.removeprefix('refs/heads/'):sha for line in remote.splitlines() for sha,key in [line.split()]}
main=refs['main']
branch=refs['codex/sic-clarity-lot-4']
common=refs['codex/sic-clarity-integration-109']
assert branch==git('rev-parse','HEAD') and main==git('rev-parse','origin/main') and common==git('rev-parse','origin/common')
git('merge-base','--is-ancestor',main,branch)
source=read(here/'source.json')['sha']
git('merge-base','--is-ancestor',source,branch)
behind,ahead=map(int,git('rev-list','--left-right','--count',main+'...'+branch).split())
others=[p for p in git('diff','--name-only',source,branch).splitlines() if not p.startswith('docs/diagnostics/sic-clarity-lot-4/')]
runtime=[p for p in others if not p.startswith('.github/workflows/')]
assert not runtime and behind==0
files=read(old/'sync.json')['registries']
reg={p:dict(main=git('rev-parse',main+':'+p),lot=git('rev-parse',branch+':'+p),
            common=git('rev-parse',common+':'+p)) for p in files}
assert all(r['main']==r['lot'] for r in reg.values())
games=read(here/'summary.json')
integration=json.loads(git('show',common+':src/sic/exact-field-reviews.json'))
assert all(integration.get(g)==v.registry.get(g) for g in games)
exterior=sum(sum(map(bool,col)) for g,r in v.registry.items() if g not in games for col in r.values())
record=dict(main=main,branch=branch,common=common,ahead=ahead,behind=behind,remotes=refs,source=source,
    checked=datetime.now(timezone.utc).isoformat(),changesAfterFreezeOutsideDiagnostics=others,
    runtimeChangesAfterFreeze=runtime,registries=reg,outsideLot=exterior)
(here/'sync.json').write_text(json.dumps(record,separators=(',',':'))+'\n')
print(main,branch,ahead,behind,exterior)
