"""Read the four groups chronologically. Add --rendered to check accepted wordings.
The fixed regional, movement, opportunity and previous-level controls remain in verify-c6-d.py.
"""
import argparse, json, subprocess, sys
from collections import Counter
from pathlib import Path

here=Path(__file__).parent
p=argparse.ArgumentParser(description=__doc__)
p.add_argument('native',type=Path)
p.add_argument('--rendered',type=Path)
args=p.parse_args()
read=lambda path:json.loads(path.read_text())
scope=read(here/'campagne-7-actions.json')
games={'GMAP','TR87','CASC','DICO','GRAV','TRIA','RSWP'}
wanted={(g,n) for g in games for n in scope[g]}
checks=json.loads(subprocess.check_output([sys.executable,str(here/'verify-c6-d.py'),str(args.native)]))
assert checks['actions']==46
evidence={}
for path in sorted(args.native.rglob('run.jsonl.audit.jsonl')):
    for line in path.open('rb'):
        if not any(('"code":"'+g+'"').encode() in line[:140] for g in games):continue
        r=json.loads(line)
        if r['kind']!='action':continue
        g,n=r['code'],r['sequence']
        if (g,n) not in wanted:continue
        assert r['sourceSha']==checks['source'] and (g,n) not in evidence
        c=r.get('rawChoice') or {}
        f=c.get('facts',{})
        obs=r['receipt']['nativeCheck'].get('observationFacts') or {}
        record={'level':r['level'],'criterion':c.get('criterion')}
        if c.get('criterion')=='coupled_clarity.measure_direction':
            pieces=f['sites']['pieces']
            assert f['sites']['matchingAppearance'] and len(pieces)==2 and pieces[0]!=pieces[1]
            assert f['input']==f['untested'][0]=='ACTION'+str(r['receipt']['command'])
            assert f['samples']==[dict(input='ACTION'+str(i),first=[0,0],second=[0,0]) for i in range(1,r['receipt']['command'])]
            assert f['untested']==['ACTION'+str(i) for i in range(r['receipt']['command'],5)]
            record['sites']=[[x+1,y+1] for x,y in pieces]
        if g=='DICO':
            picked=f['selected']
            pool=set(f['possible'])
            inside=pool.intersection(picked['group'])
            assert (picked['inside'],picked['outside'])==(len(inside),len(pool-inside))
            fb=obs['feedback']
            assert fb['matchesChosenGroup'] and not fb['modelRefuted']
            assert obs['candidatesBefore']==len(pool) and obs['candidatesAfter']==(len(inside) if fb['response']=='GLOBAL' else len(pool-inside))
            assert obs['beforeRef']==r['decisionRef'] and obs['afterRef']==r['receipt']['nativeCheck']['observationRef']
            if f['basis']=='first_candidate':
                assert len(inside)==1 and fb['firstGroup']==1 and fb['example']==picked['point']
                assert f['compared'][0]['point']==picked['point']
                if f.get('posterior'):assert f['posterior']['ref'] in c['evidence']
            else:
                assert f['basis']=='known_split' and picked['effectRef'] in c['evidence']
            record.update(before=len(pool),after=obs['candidatesAfter'],response=fb['response'],point=picked['point'])
        if g=='RSWP':
            req=f['requirements']
            state,projection=req['stock'],req['projectedStock']
            remaining=list(map(sum,state['stock']))
            spent=Counter()
            workers=state['workers'][:]
            hot=[False]*len(remaining)
            for i,j in enumerate(req['jobs']):
                if j is None:continue
                source=state['workers'][i]
                spent[source,j['input']]+=1
                assert spent[source,j['input']]<=state['stock'][source][j['input']]
                if j['kind']=='burn':
                    assert not state['hot'][source] and not hot[source]
                    hot[source]=True
                    remaining[source]-=1
                if j['kind']=='move':
                    remaining[source]-=1
                    remaining[j['target']]+=1
                    workers[i]=j['target']
            assert list(map(sum,projection['stock']))==remaining
            assert workers==projection['workers'] and hot==projection['hot']
            assert all(remaining[b['room']]==b['occupied']<=b['slots'] for b in f.get('capacities',[]))
            if obs.get('measured'):
                expected=state if f['edit'] else projection
                assert all(obs['measured'][k]==expected[k] for k in ('hot','workers','stock'))
            record.update(occupied=remaining,receivers=hot,workers=workers,edit=bool(f['edit']))
        evidence[g,n]=record
assert set(evidence)==wanted
if args.rendered:
    delta=read(here/'campagne-7-signatures.json')
    assert delta['source']==checks['source']
    for g in games:
        path,=args.rendered.rglob(g+'-browser.json')
        panels={r['n']:r for r in read(path)}
        for c in delta['changes']:
            if c['game']!=g:continue
            n=c['action']
            rec=evidence[g,n]
            field=c['field']
            row,=[x for x in panels[n]['fields'] if x[0]==field]
            assert row[1:]==['composed_qualified',c['text'],'rgb(227, 225, 223)']
            text=row[2]
            if text==c['previousText']:continue
            if g in ('GMAP','TR87'):
                assert all(text.count(f'pixel ({x}, {y})')==1 for x,y in rec['sites'])
                assert ('whether the pieces can meet' if field=='reason' else 'distance and the direction for each piece') in text
            elif g=='DICO' and field=='result':
                x,y=rec['point']
                assert rec['response']=='LOCAL' and f'pixel ({x+1}, {y+1})' in text
                assert f"{rec['after']} of {rec['before']}" in text and 'if a single cell' in text
            elif g=='DICO':
                assert field=='expectation' and ('under the current hypothesis' in text or 'outside the selected group' in text)
            else:
                assert g=='RSWP' and not rec['edit']
                assert text.lower().count('panel ')==len(rec['workers'])
                assert text.lower().count('receiver')==len(rec['receivers'])
print(json.dumps(dict(source=checks['source'],decisions=len(wanted),regionalControls=46,
    records={f'{g}/{n}':v for (g,n),v in sorted(evidence.items())},rendered=bool(args.rendered))))
