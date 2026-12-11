"""Verify compact off-score receipts. Python 3.10+, no gameplay, no private state."""
import json
from collections import Counter
from hashlib import sha256
from pathlib import Path
from zipfile import ZipFile
from physical import audit
if not __debug__: raise RuntimeError('Enable assertions')
base = Path(__file__).resolve().parent
source = 'ef6c966b9a31c51ee584a4434f9ef315be6c76f5'
tree = 'f386d11ba2e09b44f342e6b81d69b72c9db5dafb'
budgets = [(33,28000),(38,36000),(77,83000),(38,41000),(60,73000)]
expected = json.loads((base/'check.json').read_bytes())['prefix']
walk = json.loads((base/'walk.json').read_bytes())
assert len(expected)==159 and walk=={'before':155,'commands':[2,4,4]}

def digest(value):
    return sha256(value).hexdigest()

def frame(b):
    return digest(bytes(sum(b['frame'],[])))

def facts(x):
    return x['summary']['choice'].get('facts') or {}

def check(x):
    return x['receipt'].get('nativeCheck') or {}

def context(x):
    # Only the new plan, selected site and the alternative list are outputs.
    return {k:v for k,v in facts(x)['history'].items() if k not in ('node','route','contactChoice')}

def choices(x):
    f=facts(x)
    if 'targetDecision' not in f: return None
    t=f['targetDecision']
    assert t['before']==x['ref'] and t['inputs']['status']=='ready'
    return dict(at=x['sequence'],origin=t['origin'],applied=t['applied'],offered=t['offered'],
                selected=f['destination'],first=x['command']['id'],routes=f['history']['contactChoice'])

def temporal(rows,physical):
    """Link raw observation changes to the previously announced contribution."""
    proof=[]
    for site in physical['sites']:
        events=site['events']
        for e in events:
            n=e['action']
            if e['kind']!='replay':continue
            original=rows[e['source']-1]
            sourceRef=check(original)['observationRef']
            rec=rows[e['record']-1]
            assert check(rec)['matched'] is True
            assert check(rec)['reason']=='rewind_restored_obstructions_and_recorded_contributions'
            assert e['tick']==facts(rows[n-1])['replayTick']
            assert check(rows[n-1])['matched'] is True
            if site['role']=='shift':
                assert check(rows[n-1])['reason']=='persistent_shift_reproduced_at_recorded_tick'
                assert check(original)['reason']=='remote_block_shift_observed'
            else:
                assert any(p['holding'] and p['at']==list(site['contact']) for p in facts(rows[n-1])['projection']['peers'])
            if 'entry' in e:
                entered=rows[e['entry']-1]
                support=facts(entered)['support']
                assert check(entered)['matched'] is True
                assert support['index']==0 and support['ref']==sourceRef
                assert support['atStep']==e['tick'] and support['tick']==e['entry']-e['record']
                assert support['landing']==list(site['passage'])==facts(entered)['expected']
            proof.append([e['source'],e['record'],n,e.get('entry')])
    if not proof:return {'linked':[]}
    last=physical['records'][-1]['action']
    rem=len(rows)-last
    end=facts(rows[-1])
    route=facts(rows[last])['route']
    assert end['replayTick']==rem and end['route']==route[rem-1:]
    assert all(facts(x)['expected']==step['position'] and check(x)['matched'] is True
               for x,step in zip(rows[last:],route[:rem],strict=True))
    hold=next(site for site in physical['sites'] if site['role']=='hold')
    plan=next(i for i,s in enumerate(route,1) if s['position']==list(hold['passage']))
    return dict(linked=proof, finalPhaseExecuted=rem, finalPhasePlanned=len(route),
                holdDue=hold['events'][0]['tick'], plannedEntry=plan,
                plannedOnly=len(route)-rem,indeterminate=[x['sequence'] for x in rows[154:] if check(x).get('matched') is None])

def load(name):
    path=base/'recus'/(name+'.zip')
    with ZipFile(path) as z:
        raw=z.read(name+'.jsonl')
        data=json.loads(z.read(name+'.json'))
    mode,solver=name.split('-',1)
    assert data['mode']==mode and data['solver']==solver and data['sourceTree']==tree
    levels=data['levels']
    assert [(l['budget']['actions'],l['budget']['activeTimeMs']) for l in levels]==budgets
    assert all(l['operations']<=b[0] and l['activeMs']<=b[1] for l,b in zip(levels,budgets))
    assert [l['actions'] for l in levels[:4]]==[27,32,64,31] and all(l['won'] for l in levels[:4])
    assert data['recoveries']==[] and all(l['operations']==l['actions'] for l in levels)
    rows=list(map(json.loads,raw.splitlines()))
    timeline=data['timeline']
    assert len(rows)==len(timeline)==sum(l['actions'] for l in levels)
    assert [[a['id'],a['frame']] for a in timeline[:159]]==expected
    assert [x['sequence'] for x in rows if x['external']]==[155,156,157]
    assert [x['id'] for x in data['forced']]==walk['commands']
    family='sic_verify_remote_replay' if solver=='sic' else 'sic_learn_remote_replay'
    assert [(w['at'],w['kind'],w['family']) for w in data['withdrawals']]==(
        [] if solver=='sic' else [(1,'sic_fallback_primary_withdrawn','sic_verify_remote_replay')])
    if solver!='sic': assert all(x['family']!='sic_verify_remote_replay' for x in rows)
    for n,(a,x) in enumerate(zip(timeline,rows),1):
        assert x['kind']=='action' and a['n']==n==x['sequence'] and a['id']==x['command']['id']
        assert x['level']==a['level']
        if n>=155:
            assert x['level']==5 and frame(x['publicAfter'])==a['frame']
            assert frame(x['publicBefore'])==timeline[n-2]['frame']
            if n>155:assert x['publicBefore']==rows[n-2]['publicAfter']
        if n in [60,68] or 155<=n<=161:
            assert x['family']==check(x)['family']==family and check(x)['matched'] is True
            assert x['ref']==check(rows[n-2])['observationRef']
        if x['external']:
            f=facts(x)
            assert f.get('targetDecision') is None and f.get('node') is None and f['expected']==data['forced'][n-155]['expected']
    decisions=[d for x in rows if (d:=choices(x))]
    assert [x['at'] for x in decisions[:4]]==[60,68,158,160]
    for d in decisions:
        assert d['origin']==('specialist' if mode=='reference' else 'compiled')
        assert d['applied']==(['measure_shift','hold_contact'] if mode=='candidate' else None)
    assert check(rows[158])['reason']=='remote_block_shift_observed'
    pre=context(rows[159])
    assert len(pre['path'])==6 and pre['paths']==[] and pre['pending']==[] and not pre['stopped']
    one,two=pre['preparations']
    assert one['event'] is None and two['event']['tick']==5 and two['event']['retained'] is False
    assert two['event']['ref']==check(rows[158])['observationRef'] and len(two['event']['changes'])==45
    assert facts(rows[160])['history']['preparations'][1]['event']['retained'] is True
    if mode=='deprived':
        first=data['refusals'][0]
        assert first['ordinal']==162 and first['retained']==[None,True] and first['pixels']==23
        assert first['ref']==check(rows[160])['observationRef'] and first['at']==facts(rows[160])['expected']
        assert first['family']==family and rows[161]['family']!=family
    physical=audit(rows[154:])
    info=dict(zipSHA256=digest(path.read_bytes()),jsonlSHA256=digest(raw),eventTrace=data['eventTrace'],
              started=data['started'],wallMs=data['wallMs'],levels=[[l['won'],l['operations'],l['activeMs']] for l in levels],
              stop=data['reason'],withdrawals=data['withdrawals'],recoveries=data['recoveries'],
              priorActiveMsEstimate=timeline[159]['activeMs']-sum(x['activeMs'] for x in levels[:4]),
              firstRefusal=next(iter(data['refusals']),None),decisions=decisions,
              familiesL5=dict(Counter(x['family'] for x in rows[154:])),
              commandsL5=[x['command']['id'] for x in rows[154:]],physical=physical,timing=temporal(rows,physical))
    return info,rows,timeline

def first(a,b,f):
    return next((i for i,(x,y) in enumerate(zip(a,b),1) if f(x)!=f(y)),None)

def verify():
    cells,groups={},{}
    shared=None
    for solver in ['sic','sic-fallback']:
        rr,cc,dd=[load(mode+'-'+solver) for mode in ['reference','candidate','deprived']]
        for (cell,rows,timeline),mode in zip([rr,cc,dd],['reference','candidate','deprived']):
            cells[mode+'-'+solver]=cell
            key=([a['packet'] for a in timeline[:159]],context(rows[159]),facts(rows[159])['targetDecision']['inputs'])
            if shared is None:shared=key
            assert shared==key
        r,c,d=[x[1] for x in [rr,cc,dd]]
        def selections(rows):
            return [{k:v for k,v in s.items() if k not in ('origin','applied')} for x in rows if (s:=choices(x))]
        assert selections(r)==selections(c)
        assert rr[0]['eventTrace']==cc[0]['eventTrace'] and rr[0]['physical']==cc[0]['physical']
        assert len(r)==len(c) and first(rr[2],cc[2],lambda a:a['packet']) is None
        diffs=dict(offered=first(c,d,lambda x:facts(x).get('targetDecision',{}).get('offered')),
                   offeredL5=first(c[154:],d[154:],lambda x:facts(x).get('targetDecision',{}).get('offered'))+154,
                   selected=first(c,d,lambda x:facts(x).get('destination')),
                   command=first(c,d,lambda x:x['command']),
                   packet=first(cc[2],dd[2],lambda x:x['packet']),frame=first(cc[2],dd[2],lambda x:x['frame']))
        assert list(diffs.values())==[60,158,160,160,160,160]
        assert [rows[159]['command']['id'] for rows in [r,c,d]]==[1,1,2]
        groups[solver]=diffs
    for mode in ["reference","candidate","deprived"]:
        left,right=cells[mode+"-sic"],cells[mode+"-sic-fallback"]
        for key in ["physical","timing","eventTrace","commandsL5","stop"]:
            assert left[key]==right[key]
        assert left["stop"]=="level_action_budget" and left["levels"][-1][:2]==[False,60]
    return dict(source=source,tree=tree,budgets=budgets,matchedPrefix=159,
                remainingActionsAtChoice=55,firstDifference=groups,cells=cells)
if __name__=='__main__':print(json.dumps(verify(),indent=2,ensure_ascii=False))
