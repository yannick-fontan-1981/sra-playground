"""Extract signed fields and browser checks from the ten immutable ZIPs.

Pass a directory containing <artifact-name>.zip. The manifest and job time
windows come from GitHub Actions. All other inputs come from the ZIP bytes.
"""
from pathlib import Path
from collections import Counter
import json, sys, gzip, hashlib, re, zipfile
from matrices import here, prior, old, merged, read, v, h, rebuild, keys

def sha(raw):
    return hashlib.sha256(raw).hexdigest()

def encode(data):
    return json.dumps(data,ensure_ascii=False,separators=(',',':')).encode()

def delta(game,rows):
    base=json.loads(gzip.decompress((prior/(game+'.json.gz')).read_bytes()))
    for n,part,k,words in merged[game]['changes']:
        base[n-1][part][k][1]=words
    edits,added=[],[]
    for n,(a,b) in enumerate(zip(base,rows,strict=True),1):
        assert a[:3]==b[:3] and a[6]==b[6] and b[4][:len(a[4])]==a[4]
        if len(b[4])>len(a[4]):added.append([n,b[4][len(a[4]):]])
        for k,(l,r) in enumerate(zip(a[3],b[3],strict=True)):
            assert l[0]==r[0]
            if l[1]!=r[1]:edits.append([n,k,r[1]])
    d=dict(edits=edits,addedEvidence=added,proofs=''.join(row[5] for row in rows))
    before,after=rebuild(game,d)
    assert after==rows
    return d,before

def extract(z,source,groups,i,window,output):
    r=json.loads(z.read('receipt.json'))
    assert r['validationPassed'] and r['sourceSha']==source['sha'] and int(r['runId'])==source['run']
    assert r['games']==groups[i] and r['request']['tests']==read(output/'request.json')['tests']
    j={k:r[k] for k in ('sourceSha','runId','validationPassed','startedAt','finishedAt','source','results','compositionCounts','games')}
    j.update(window,links=None,visits=[],checks=[],delta={},bits={})
    for name,t in r['validation'].items():
        log=z.read(name+'.log')
        j['checks'].append(dict(name=name,**t,logSha256=sha(log)))
        if name=='targeted-tests':
            j['tests']=[int(re.findall(r'ℹ '+s+r' (\d+)',log.decode())[-1]) for s in ['tests','pass','fail']]
    if r['games']==['LS20']:return j
    report=json.loads(z.read('lot4-links.json'))
    assert report['verified'] and not report['errors']
    assert report['viewerSha']==report['sourceSha']==source['sha']
    assert report['registrySha256']==sha((here.parents[3]/'src/sic/exact-field-reviews.json').read_bytes())
    j['links']=dict(source=report['sourceSha'],viewer=report['viewerSha'],**{k:report[k] for k in ('fields','images','links','errors')})
    j['bits']=json.loads(z.read('viewer.json'))['after']
    for case in report['cases']:
        g=case['game']
        assert [a['n'] for a in case['views']]==[case['n']]+([case['target']] if case['target'] else [])
        for view in case['views']:
            colors=''.join('0' if view['fields'][k]['status']=='prewritten' else '1' for k in keys)
            j['visits'].append([g,view['n'],view['local'],colors])
    for g in r['games']:
        raw=gzip.decompress(z.read(g+'-comparison.json.gz'))
        rows=json.loads(raw)
        d,previous=delta(g,rows)
        (output/'pairs'/(g+'.json.gz')).write_bytes(gzip.compress(encode(d),9,mtime=0))
        j['delta'][g]=dict(game=g,levels=dict(Counter(str(row[0]) for row in rows)),
            changes=sum(a[1]!=b[1] for x,y in zip(previous,rows) for a,b in zip(x[3],y[3])),sha256=sha(raw))
        assert h(rows)==sha(raw)
    return j

if __name__=='__main__':
    folder=Path(sys.argv[1])
    source=read(here/'source.json')
    windows=read(here/'windows.json')
    groups=read(here/'request.json')['groups']
    archives=read(here/'artifacts.json')['replays']
    assert len(archives)==len(windows)==len(groups)==10
    (here/'pairs').mkdir(exist_ok=True)
    jobs=[]
    for i,window in enumerate(windows):
        a,=[a for a in archives if a['name'].startswith('lot4-'+source['sha']+'-'+str(i)+'-')]
        path=folder/(a['name']+'.zip')
        assert path.stat().st_size==a['size'] and 'sha256:'+sha(path.read_bytes())==a['digest']
        with zipfile.ZipFile(path) as z:
            j=extract(z,source,groups,i,window,here)
            jobs.append(j)
    (here/'receipts.json').write_bytes(encode(jobs)+b'\n')
    print('Validated',len(jobs),'groups',sum(len(j['visits']) for j in jobs),'Chromium visits')
