"""python verify-targets.py result.jsonl.audit.jsonl mode SHA
Validate pre-dispatch target sets for the aligned itinerary, independently of the compiler.
"""
import sys, json
from pathlib import Path
if not __debug__:
    raise RuntimeError('Enable Python assertions')
_, path, mode, source = sys.argv
assert mode in ('reference','candidate','deprived')
seen, decisions = {}, []
for line in Path(path).open():
    row = json.loads(line)
    if row['kind'] != 'action':
        continue
    assert row['code']=='G50T' and row['sourceSha']==source
    n = row['sequence']
    choice = row['summary']['choice']
    facts = choice['facts']
    native = row['availableDecision']
    recording = native['proposal'].get('recordingChoice', {}) if native.get('proposal') else {}
    decision = facts.get('targetDecision')
    assert recording.get('targets') == decision, n
    if decision:
        assert native['phase']=='authorised_not_executed' and native['sequence']==choice['capturedAt']['sequence']==n-1
        assert decision['before']==choice['capturedAt']['observationRef']
        assert facts==row['rawChoice']['facts']==row['decision']['resolutionEvidence']['choice']['facts']
        assert decision['origin']==('specialist' if mode=='reference' else 'compiled')
        assert decision['applied']==(['measure_shift','hold_contact'] if mode=='candidate' else None)
        assert facts['retained'] is False and facts['intention']=='move'
        h = facts['history']
        assert not h['paths'] and not h['pending'] and len(h['scene']['slots'])>1
        items = h['preparations'] if 'preparations' in h else [h['preparation']]
        known = decision['inputs']
        assert known['status']=='ready'
        measured = []
        for p in items:
            event = p['event']
            if event is None:
                continue
            previous = seen[event['ref']]
            assert previous < n and h['path'][event['tick']]==p['node']['position']
            measured.append(dict(position=p['node']['position'], **{k:event[k] for k in ('tick','ref','retained')}))
        assert measured==known['measured']
        probes = [p['node']['position'] for p in items if p['event'] is None]
        ordinary = [s['position'] for s in h['scene']['nodes'] if all(p['node']['position']!=s['position'] for p in items)]
        assert known['targets']==[dict(position=x,role='measure_shift') for x in probes]+[dict(position=x,role='hold_contact') for x in ordinary]
        expected = probes+ordinary if mode=='deprived' else (probes or ordinary)
        assert decision['offered']==expected, n
        opt = facts['contactChoice']
        costs = [(facts['destination'],opt['moves'])]+[(a['position'],a['moves']) for a in opt['alternatives']]
        assert sorted(x for x,_ in costs)==sorted(expected) and len(expected)==opt['considered']
        valid = [cost for _,cost in costs if cost is not None]
        assert len(valid)==opt['reachable'] and min(valid)==len(facts['route'])==opt['moves']
        assert recording['command']['action_ref']==facts['input']==facts['route'][0]['input']
        assert facts['destination']==facts['route'][-1]['position']==recording['destination']
        decisions.append(dict(action=n, beforeSequence=n-1, family=row['family'], origin=decision['origin'],
                              measuredAt=[seen[m['ref']] for m in measured], retained=[m['retained'] for m in measured],
                              costs=costs, command=facts['input'], offered=expected))
    check=row['receipt'].get('nativeCheck') or {}
    if check.get('matched') is True and check.get('reason')=='remote_block_shift_observed':
        seen[check['observationRef']]=n
assert [d['action'] for d in decisions]==[60,68,155,156,162]
print(json.dumps(decisions,separators=(',',':')))
