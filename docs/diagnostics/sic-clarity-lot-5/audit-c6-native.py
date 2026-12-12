"""Check the whole set of frozen C6 receipts against the last displayed campaign.
Run with two directories of native and C5 Chromium ZIPs respectively.
Use --partial while the CI groups are still being assembled. Never writes approvals.
"""
from pathlib import Path
import argparse,json,zipfile,os,subprocess
from collections import Counter
root=Path(__file__).parent
load=lambda name:json.loads((root/(name+'.json')).read_text())
source='2c26eef61de36a482495b4e143317d7f056ac7aa'
previous='817d3b1ba8c21b86c501dad71ad486b0b0e6d5db'
renderer='efcb1f70a8038538a37431366cdfdd780eac309f'
def baseline(folder,previous=previous,renderer=renderer):
    seen={}
    for path in sorted(folder.glob('verified-*.zip')):
        with zipfile.ZipFile(path) as archive:
            for name in archive.namelist():
                if not name.endswith('/fields.json'):continue
                prefix=name[:-len('fields.json')]
                assert archive.read(prefix+'source.sha').decode().strip()==previous
                assert archive.read(prefix+'renderer.sha').decode().strip()==renderer
                for a in json.load(archive.open(name)):
                    key=a['game'],a['n']
                    assert key not in seen
                    seen[key]=a
                for g in prefix.strip('/').split(','):
                    for b in json.load(archive.open(prefix+g+'-browser.json')):
                        a=seen[g,b['n']]
                        for f,t in zip(a['fields'],b['fields'],strict=True):
                            assert [f['field'],f['display']['status'],f['display']['text']]==[t[0],t[1],t[2].removeprefix('Prewritten explanation · ')]
    assert len(seen)==7517
    return seen

def compare(folder,before,partial=False,*,source=source,focus_name='campagne-6-actions',prior_var='C6_PRIOR'):
    history_source = json.loads(Path(os.environ[prior_var]).read_text()) if prior_var in os.environ else json.loads(
        subprocess.check_output(['git','show',source+':docs/diagnostics/sic-clarity-lot-5/reader-admissions.json'],text=True))
    history={(e['game'],e['action'],e['field']):e for e in history_source['entries']}
    focus=load(focus_name)
    reviewed=set()
    levels=[]
    candidates=[]
    for path in sorted(folder.glob('*.zip')):
        with zipfile.ZipFile(path) as archive:
            assert archive.read('source.sha').decode().strip()==source
            games={}
            for line in archive.open('run.jsonl'):
                r=json.loads(line)
                game=r['code']
                assert r['sourceSha']==source and not r['sourceDirty']
                assert r['startLevel']==1 and r['parallelWorkers']==1 and r['mode']=='sic'
                assert r['reason']=='target_levels_completed' and len(r['levelStats'])==r['levels']
                assert not any(r['rationaleAudit'][k] for k in ['invalidChoice','futureEvidence','foreignEvidence','untraceableEvidence'])
                assert game not in games
                games[game]=r['actions']
                for level in r['levelStats']:
                    margin=level['budget']['activeTimeMs']-level['scoredMs']
                    assert level['won'] and level['actions']<=level['budget']['actions'] and margin>=0
                    levels.append([game,level['level'],level['actions'],level['scoredMs'],margin])
            actual=Counter()
            for a in json.load(archive.open('fields.json')):
                g,n=a['game'],a['n']
                assert (g,n) not in reviewed
                reviewed.add((g,n))
                actual[g]+=1
                b=before[g,n]
                assert all(a[k]==b[k] for k in ('game','level','n','command','before','after')),(g,n)
                for f,v in zip(a['fields'],b['fields'],strict=True):
                    key=g,n,f['field']
                    assert f['field']==v['field']
                    x=history.get(key)
                    o=next(iter(f['options']),{})
                    prior=v['display']
                    if x:
                        assert x['inherited']==f.get('legacy')==v.get('legacy'),key
                        assert x['text']==prior['text'] and prior['status']=='composed_qualified'
                        assert prior['variant']=='exact-'+x['signature'] and o.get('key') and o.get('text'),key
                        if x['signature']==o['key']:
                            assert x['text']==o['text'],key
                            continue
                    elif prior['status']=='composed_qualified':
                        assert prior['text']==f['display']['text'] and f['display']['status']==prior['status'],key
                        continue
                    elif n not in focus.get(g,[]) or not o.get('key') or not o.get('text') or f['options']==v['options']:
                        continue
                    candidates.append(dict(game=g,action=n,level=a['level'],field=f['field'],criterion=a['criterion'],
                        previousStatus=prior['status'],previousText=prior['text'],inherited=f['legacy'],
                        text=o['text'],signature=o['key'],before=x['signature'] if x else None))
            assert actual==games
            for game,n in games.items():
                panels=json.load(archive.open(game+'-browser.json'))
                assert len(panels)==n
                assert [a['n'] for a in panels]==list(range(1,n+1))
    if not partial:
        assert len(levels)==213 and len(set(g for g,*_ in levels))==32
        assert sum(l[2] for l in levels)==len(reviewed)==7517 and reviewed==set(before)
    return sorted(levels),sorted(candidates,key=lambda x:(x['game'],x['action'],x['field']))

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('native',type=Path)
    p.add_argument('prior',type=Path)
    p.add_argument('--partial',action='store_true')
    p.add_argument('--out',type=Path)
    args=p.parse_args()
    levels,changes=compare(args.native,baseline(args.prior),args.partial)
    if args.out:args.out.write_text(json.dumps(dict(source=source,levels=levels,review=changes),ensure_ascii=False,separators=(',',':'))+'\n')
    print(len(set(row[0] for row in levels)),len(levels),sum(row[2] for row in levels),sum(row[3] for row in levels),len(changes))
