"""Read the CASC, GLOB, RSWP and LS20 reader archives, in any order."""
import json, sys, zipfile
from collections import Counter
from pathlib import Path
from runpy import run_path
components=run_path(str(Path(__file__).with_name('verify-c4-regions.py')))['components']
out={g:{} for g in ('GRAV','CASC','DICO','RSWP','TR87')}
for path in sys.argv[1:]:
    with zipfile.ZipFile(path) as z:
        last={}
        for line in z.open('run.jsonl.audit.jsonl'):
            if not any(('"code":"'+g+'"').encode() in line[:120] for g in out):continue
            r=json.loads(line)
            if r['kind']!='action':continue
            g,n=r['code'],r['sequence']
            p=last.get(g)
            last[g]=r
            prev,post=(r[k]['frame'] for k in ['publicBefore','publicAfter'])
            c=r['rawChoice'] or {}
            facts=c.get('facts',{})
            if g=='GRAV' and 19<=n<=23:
                if n!=21:
                    assert prev==post and r['receipt']['command']==6
                    out[g][n]='same settled grid'
                else:
                    assert sum(a[0] for a in components(prev,post))==139
                    matches=[]
                    for ink in range(16):
                        a,b=[{(x,y) for y,row in enumerate(grid) for x,col in enumerate(row) if col==ink} for grid in (prev,post)]
                        if len(a-b)<2 or len(a-b)!=len(b-a):continue
                        dx,dy=[v-u for u,v in zip(min(a-b),min(b-a))]
                        if {(x+dx,y+dy) for x,y in a-b}==b-a:matches.append((ink,len(a-b),dx,dy))
                    assert (14,15,-28,32) in matches and len(matches)==4
                    out[g][n]=matches
            if g=='CASC' and n in (67,68):
                def mask(frame,col):return [frame[y][x] for y in range(37,40) for x in range(4*(col-1),4*(col-1)+3)]
                if n==68:
                    assert p['publicAfter']['frame']==prev and facts['step']['placed']==150
                    assert mask(post,7)==mask(prev,7)==[4]*9 and mask(prev,8)!=mask(post,8)
                    assert mask(prev,9)==mask(post,8)
                out[g][n]=[mask(post,k) for k in [7,8,9]]
            if g=='DICO' and c.get('criterion')=='scope.first_candidate' and facts.get('posterior'):
                pr=facts['posterior']
                check=p['receipt']['nativeCheck']['observationFacts']
                assert pr['ref']==check['afterRef']==r['decisionRef'] and pr['ref'] in c['evidence']
                assert pr['response']==check['feedback']['response'] and not check['feedback']['modelRefuted']
                assert check['candidatesAfter']==len(facts['possible']) and pr['previousCount']==check['candidatesBefore']
                pts=[a['point'][::-1] for a in facts['compared']]
                assert facts['knownSplits']==0 and sorted(pts)==pts and facts['selected']['point']==pts[0][::-1]
                out[g][n]=[pr['response'],pr['previousCount'],len(facts['possible']),pts[0]]
                if n==33:
                    assert check['feedback']['firstFrame']==2 and check['feedback']['lastFrame']==8
                    assert check['feedback']['example']==facts['selected']['point'] and check['total']==128
            if g=='RSWP' and c.get('criterion') in ('workshop.execute_turn','workshop.prepare_setting'):
                req=facts['requirements']
                moves=[j['target'] for j in req['jobs'] if j and j['kind']=='move']
                if n in (34,44,52,55,56) or (len(moves)>1 and not facts['edit']):
                    before=req['stock']
                    quantities=list(map(sum,before['stock']))
                    for i,job in enumerate(req['jobs']):
                        if not job:continue
                        start=before['workers'][i]
                        assert before['stock'][start][job['input']]>0
                        if job['kind']=='burn':assert not before['hot'][start]
                        if job['kind'] in ('move','burn'):quantities[start]-=1
                        if job['kind']=='move':quantities[job['target']]+=1
                    assert quantities==list(map(sum,req['projectedStock']['stock']))
                    for cap in facts.get('capacities',[]):
                        assert quantities[cap['room']]==cap['occupied']<=cap['slots']
                    out[g][n]=[moves,quantities,before['hot']]
            if g=='TR87' and n==165:
                boxes=facts['model']['pair']['sites']
                regions=list(components(prev,post))
                assert len(regions)==4 and sum(q[0] for q in regions)==28
                assert all(prev[y][x]==post[y][x] for l,t,u,b in boxes for x in range(l,u+1) for y in range(t,b+1))
                out[g][n]=regions
assert all(out.values()) and 33 in out['DICO'] and 56 in out['RSWP']
print(json.dumps(out,sort_keys=True))
