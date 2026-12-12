#!/usr/bin/env python3
"""Static three-way checks only, with an isolated partial clone and no writes to branches.
Run python compare.py --repo path/to/sra --refresh [--registry draft/field-reviews.json].
"""
import argparse, fcntl, hashlib, json, subprocess, tempfile
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from pathlib import Path

BASE = '7c44bdf516a9bcf2ede881da4afa28128ef09bbd'
URL = 'https://github.com/yannick-fontan-1981/sra-playground.git'
REGISTRY = 'src/sic/exact-field-reviews.json'
DOCS = 'docs/diagnostics/sic-clarity-lot-2'
EXT = ('.ts','.tsx','.js','.mjs')
ap = argparse.ArgumentParser(description=__doc__)
ap.add_argument('--repo',type=Path,default=Path.cwd())
ap.add_argument('--cache',type=Path,default=Path(__file__).resolve().parent)
ap.add_argument('--refresh',action='store_true')
ap.add_argument('--registry',type=Path)
ap.add_argument('--output',type=Path)
ap.add_argument('--require-final',action='store_true',help='Require all 110 reviewed changes in the local registry')
opts = ap.parse_args()
cache,repo = opts.cache.resolve(),opts.repo.resolve()
cache.mkdir(parents=True,exist_ok=True)
lock=(cache/'compare.lock').open('a')
fcntl.flock(lock,fcntl.LOCK_EX)
bare=cache/'refs.git'
tsv=cache/'heads.tsv'
def git(*args,stdin=None):
    return subprocess.check_output(['git','--git-dir='+str(bare),*args],input=stdin)
def local(*args):
    return subprocess.check_output(['git','-C',str(repo),*args])
def read(path):
    return json.loads((repo/DOCS/path).read_bytes())
def sha(b): return hashlib.sha256(b).hexdigest()
def digest(obj): return sha(json.dumps(obj,sort_keys=True,separators=(',',':')).encode())
def blob(b): return hashlib.sha1(b'blob '+str(len(b)).encode()+b'\0'+b).hexdigest()
def flatten(data):
    return {(g,field,i):v for g,fields in data.items() for field,items in fields.items()
            for i,v in enumerate(items,1) if v is not None}
def delta(a,b):
    return {k for k in a.keys()|b.keys() if a.get(k)!=b.get(k)}
def fetch(keys):
    # --no-lazy-fetch keeps the test for missing objects local.
    inp=''.join(k+'\n' for k in sorted(keys)).encode()
    lines=git('--no-lazy-fetch','cat-file','--batch-check=%(objectname) %(objecttype)',stdin=inp).decode().splitlines()
    miss=[l.split()[0] for l in lines if l.endswith(' missing')]
    if miss:
        git('fetch','--quiet','--no-tags','--filter=blob:none','--depth=1','--stdin','origin',
            stdin=''.join(i+'\n' for i in miss).encode())
def tree(commit):
    return {line.split('\t')[1]:line.split()[2] for line in git('ls-tree','-r',commit,'--','scripts','src').decode().splitlines()
            if line.endswith(EXT) or line.endswith(REGISTRY)}
def contents(oid):
    return git('--no-lazy-fetch','cat-file','blob',oid) if oid else b''
def merge_count(ours,base,theirs):
    if ours==theirs: return 0
    if ours is None or theirs is None: return 1
    with tempfile.TemporaryDirectory() as d:
        files=[str(Path(d)/str(i)) for i in range(3)]
        for f,v in zip(files,[ours,base,theirs]): Path(f).write_bytes(v or b'')
        code=subprocess.run(['git','merge-file','-p',*files],stdout=subprocess.DEVNULL).returncode
        if not 0<=code<=127: raise ValueError('merge-file failed '+str(code))
        return code
if not bare.exists():
    subprocess.check_call(['git','init','-q','--bare',str(bare)])
    git('remote','add','origin',URL)
if opts.refresh or not tsv.exists():
    tsv.write_bytes(git('ls-remote','origin','refs/heads/main','refs/heads/codex/sic-clarity-lot-[1-5]'))
tips={line.split()[1].rsplit('/',1)[-1].rsplit('-',1)[-1]:line.split()[0] for line in tsv.read_text().splitlines()}
assert set(tips)=={'1','2','3','4','5','main'}
old6=read('campaign-6/checks/overlap.json')
old7=read('campaign-7/checks/overlap.json')
refs=dict(tips)
fixed={**tips,'c12':BASE,'old5':old7['refs']['5'],'oldMain':old7['refs']['main']}
fetch(set(fixed.values()))
with ThreadPoolExecutor(4) as pool:
    trees=dict(zip(fixed,pool.map(tree,fixed.values())))
head_tree={line.split('\t')[1]:line.split()[2] for line in local('ls-tree','-r','HEAD','--','scripts','src').decode().splitlines()
           if line.endswith(EXT) or line.endswith(REGISTRY)}
# A sparse checkout omits files without deleting them. Preserve their HEAD objects.
trees['2']=tree_local=dict(head_tree)
for deleted in local('ls-files','--deleted','--','scripts','src').decode().splitlines():
    tree_local.pop(deleted,None)
for file in local('ls-files','--cached','--others','--exclude-standard','--','scripts','src').decode().splitlines():
    if file.endswith(EXT) and (repo/file).is_file():
        tree_local[file]=blob((repo/file).read_bytes())
raw=(opts.registry or repo/REGISTRY).read_bytes()
tree_local[REGISTRY]=blob(raw)
main=trees['main']
c13_paths=delta(trees['c12'],tree_local)-{REGISTRY}
overlaps={lot:sorted((delta(main,trees[lot])&delta(main,tree_local))-{REGISTRY}) for lot in '1345'}
need={v[REGISTRY] for k,v in trees.items() if k!='2'}
for k,files in overlaps.items():
    for f in files:
        need.update(d[f] for d in [trees[k],main,trees['c12'],head_tree] if f in d)
fetch(need)
regs={k:flatten(json.loads(raw if k=='2' else contents(t[REGISTRY]))) for k,t in trees.items()}
old,our,central,other=regs['c12'],regs['2'],regs['main'],regs['5']
changed=delta(old,our)
planned={(r['game'],c,r['sequence']) for r in read('campaign-12/checks/proofs.json')['display']['doubleOrange']
         if r['decisive'] or (r['game'],r['sequence']) in [('COLM',56),('BP35',311)] for c in r['fields']}
assert len(planned)==110
assert planned=={(r['game'],r['channel'],r['sequence']) for r in read('campaign-13/verdicts.json')}
ours=delta(central,our)
r={'checkedAtUtc':datetime.now(timezone.utc).isoformat(),'refs':refs,'remoteLot2':tips['2'],'baselineLot2':BASE,'previousLot5':fixed['old5'],
   'sourceScope':'src and scripts (.ts, .tsx, .js, .mjs), common changes relative to main, git merge-file',
   'localTreeDigest':digest(tree_local),'localRegistrySha256':sha(raw),
   'matchesLocalHead':tree_local==head_tree, 'matchesRemoteLot2': tree_local==tree(tips['2']),
   'C13changedPaths':sorted(c13_paths),
   'C13plannedChanges':len(planned),'C13planMatchesRegistryDelta':planned==changed,
   'C13registryChanges':len(changed),'C13SS07CheckAdditions':sum(1 for g,c,n in changed|planned if g=='SS07' and c=='expectation'),
   'branches':{}}
for k,paths in overlaps.items():
    diff=delta(central,regs[k])
    shared={a for a in ours&diff if our.get(a)!=regs[k].get(a)}
    conflicts={p:merge_count(((repo/p).read_bytes() if (repo/p).is_file() else contents(head_tree[p])) if p in tree_local else None,
                            contents(main.get(p)),contents(trees[k][p]) if p in trees[k] else None) for p in paths}
    prior={p:merge_count(contents(trees['c12'][p]) if p in trees['c12'] else None,
                         contents(main.get(p)),contents(trees[k][p]) if p in trees[k] else None)
           for p in paths if p in c13_paths}
    r['branches'][k]={'conflictHunksByComparedPath':conflicts,'C12hunksOnC13modifiedPaths':prior,
                     'registryDeltaFromMain':len(diff),
                     'sharedReviews':len(shared),'sharedGames':sorted({g for g,c,n in shared}),
                     'C13plannedOverlapping':sorted(diff&planned),'C13changesOverlapping':sorted(diff&changed)}
    if k=='5':
        r['lot5SharedChecks']=sorted(n for g,c,n in shared if g=='SS07' and c=='expectation')
historical=old6['sharedReviews']
def key(n):return ('SS07','expectation',n)
r['previousSharedChecks']=len(historical)
r['previousSharedChecksUnchanged']=all(
    h['game']=='SS07' and h['channel']=='expectation' and h['sequence'] in r['lot5SharedChecks']
    and central.get(key(h['sequence']))==h['main'] and other.get(key(h['sequence']))==h['lot5']
    and our.get(key(h['sequence']))==old.get(key(h['sequence']))==h['lot2C6'] for h in historical)
checks=old7['lot5SharedChecks']
r['C7SharedChecks']=len(checks)
r['C7SharedChecksStillDistinct']=all(n in r['lot5SharedChecks'] for n in checks)
r['C7Lot2ChecksUnchanged']=all(our.get(key(n))==old.get(key(n)) for n in checks)
r['C7MainChecksUnchanged']=all(central.get(key(n))==regs['oldMain'].get(key(n)) for n in checks)
r['lot5CheckRebindings']=[n for n in checks if other.get(key(n))!=regs['old5'].get(key(n))]
if r['lot5CheckRebindings']:
    # The C5 receipt ends at the C5 signature; C6 can rebind the same text
    # again. Verify both links, never compare C5 directly to the C6 endpoint.
    documents=[]
    for campaign in (5,6):
        path=f'docs/diagnostics/sic-clarity-lot-5/campagne-{campaign}-signatures.json'
        oid=git('rev-parse',tips['5']+':'+path).decode().strip()
        fetch({oid})
        data=json.loads(contents(oid))
        documents.append({'campaign':campaign,'source':data['source'],'run':data['run'],
                          'previousRun':data['previousRun'],'path':path,'blob':oid,
                          'changes':data['changes']})
    chains=[]
    for n in r['lot5CheckRebindings']:
        current=regs['old5'].get(key(n))
        links=[]
        previous_text=None
        for document in documents:
            changes=[v for v in document['changes'] if v['game']=='SS07' and v['field']=='expectation' and v['action']==n]
            assert len(changes)==1,(document['path'],n,'expected one individual review')
            item=changes[0]
            assert item['previousStatus']=='composed_qualified' and item['previousText']==item['text'],n
            assert item['before']==current and item['signature']!=current,(document['path'],n,'disconnected signature')
            if previous_text is not None: assert previous_text==item['previousText'],n
            previous_text=item['text']
            links.append({'campaign':document['campaign'],'before':current,'signature':item['signature'],
                          'identicalTextSha256':sha(item['text'].encode())})
            current=item['signature']
        assert current==other.get(key(n)),(n,'current lot5 signature is not the verified endpoint')
        chains.append({'action':n,'links':links})
    r['lot5RebindingEvidence']={'documents':[{k:v for k,v in d.items() if k!='changes'} for d in documents],
        'identicalTextsAndBothSignatures':len(chains),'verifiedLinks':sum(len(c['links']) for c in chains),
        'allRebindingsAccountedFor':sorted(c['action'] for c in chains)==sorted(r['lot5CheckRebindings']),
        'chains':chains}
r['lot5CheckDigest']=digest([[n,central.get(key(n)),our.get(key(n)),other.get(key(n))] for n in r['lot5SharedChecks']])
lot_games={g for a in read('campaign-4/sources.json')['archives'] for g in a['games']}
external={k:v for k,v in old.items() if k[0] not in lot_games}
external_changes=sorted(k for k in delta(old,our) if k[0] not in lot_games)
r['externalSignatures']={'baseline':len(external),'preserved':sum(our.get(k)==v for k,v in external.items()),'changes':external_changes}
r['lot2Signatures']={'baseline':sum(k[0] in lot_games for k in old),'current':sum(k[0] in lot_games for k in our),'new':sum(k not in old for k in changed),'rewritten':sum(k in old for k in changed)}
r['qualificationScope']='final registry' if opts.require_final else 'planned-position preaudit; registry may still be incomplete'
(opts.output or cache/'overlap.json').write_text(json.dumps(r,indent=2)+'\n')
print('C13',r['C13registryChanges'],'matches remote',r['matchesRemoteLot2'],'SS07',len(r['lot5SharedChecks']),
      'C6',r['previousSharedChecksUnchanged'],'C7 Lot2',r['C7Lot2ChecksUnchanged'],
      'Lot5 rebound',len(r['lot5CheckRebindings']))
for k,v in r['branches'].items():
    print(k,v['registryDeltaFromMain'],v['sharedReviews'],len(v['C13changesOverlapping']),
          {Path(p).name:n for p,n in v['conflictHunksByComparedPath'].items() if n})
if not (r['previousSharedChecks']==23 and r['C7SharedChecks']==219 and r['C7Lot2ChecksUnchanged']
        and r['C7SharedChecksStillDistinct'] and r['C7MainChecksUnchanged']
        and (not r['lot5CheckRebindings'] or r['lot5RebindingEvidence']['allRebindingsAccountedFor'])
        and r['previousSharedChecksUnchanged'] and r['C13SS07CheckAdditions']==0 and len(r['lot5SharedChecks'])==219
        and not any(v['C13changesOverlapping'] or v['C13plannedOverlapping'] for v in r['branches'].values())):
    raise SystemExit('review required')
assert len(external)==11336 and not external_changes, 'external signatures changed'
assert all(our.get(k)==v for k,v in external.items()), 'external signature lost'
if opts.require_final:
    assert r['matchesLocalHead'] and r['matchesRemoteLot2']
    assert planned==changed, 'C13 selection differs from registry changes'
    assert r['lot2Signatures']=={'baseline':10259,'current':10369,'new':110,'rewritten':0},r['lot2Signatures']
