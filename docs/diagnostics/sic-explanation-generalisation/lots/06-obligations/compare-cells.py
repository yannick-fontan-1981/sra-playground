"""python compare-cells.py DIRECTORY TESTED_SHA > cells.json

Names: reference-sic.zip, candidate-sic.zip, deprived-sic.zip and *-sic-fallback.zip.
Only the small result and measurement are parsed. This does not verify target
selection, the physical evidence or the counterfactual value of the learned rule.
"""
from collections import Counter
from hashlib import sha256
from pathlib import Path
from zipfile import ZipFile, BadZipFile
import json
import sys

BUDGET = [(33, 28000), (38, 36000), (77, 83000), (38, 41000), (60, 73000), (59, 47000), (52, 46000)]
# Common to 05 candidate receipts 16487189501 and 16486921900.
PREFIX05 = [
    '39d192be6d253d0c6bf1dc86b618dcd286f068fed5f926d6f6e45a3b9ef2d05b',
    '8afc6730d4fccdce365a3570d12368ff1a522386cafc3744a9ba0b6b752edc7f',
    'cd81c8b0fd3f099493dfe07be4e0709e91fd8f19b617ea362b04a3f5315d3058',
    '57134809c0d12de00d00e5361fcc59da41818d05b45b1456131eb4fd3c52531c',
    'af588fdd9923a5ba322df19f2cf3204d8f91b172563d1e27d72b4ba6695fb47b',
    'ef653a1993a1e52dabea963434c6a6f6a7e4fccee5ec9c30d43c28e0baa960d4',
    '35f93a47c6617fbce1e71be9c873ad54d54613496f2bc5fb6dbace1400a339b9',
]
COMMANDS05 = '855f6e8798f65e1f92182045a508215181aede10d47be08e474a3ee4c3b0159c'


def extract(path, mode, solver, source):
    with ZipFile(path) as z:
        r = json.loads(z.read('result.jsonl'))
        m = json.loads(z.read('measurement.json'))
    errors = []
    def check(ok, key):
        if not ok:
            errors.append(key)
    levels = r.get('levelStats', [])
    rows = m.get('decisions', [])
    cmd = [d['command'] for d in rows]
    digest = sha256(json.dumps(cmd, sort_keys=True, separators=(',', ':')).encode()).hexdigest()
    effects = r.get('effects', [])
    needs = [x['sequence'] for x in m.get('needs', [])]
    withdrawn = [[x['sequence'], x['kind'], x['family']] for x in m.get('withdrawals', [])]
    check((m['mode'], m['solver'], m['factor']) == (mode, solver, 'coupled'), 'cell')
    check(r.get('mode') == solver and r.get('code') == 'G50T' and r.get('parallelWorkers') == r.get('startLevel') == 1
          and r.get('target') == 7, 'session')
    check(r.get('sourceSha') == m.get('source') == r.get('instrumentationSha') == source
          and r.get('sourceDirty') is r.get('checkoutDirty') is m.get('sourceDirty') is False
          and r.get('sourceTreeFingerprint') and r.get('sourceTreeFingerprint') == r.get('frozenSourceTreeFingerprint'), 'source')
    check(all(r.get(k) == m.get(k) for k in ('status', 'reason', 'levels', 'actions', 'trace', 'series', 'wallMs')), 'measurement')
    check(len(rows) == len(effects) == r.get('actions') == sum(x['actions'] for x in levels), 'counts')
    check(all(d['sequence'] == i and d['command']['id'] == e[0] and d['command'].get('data') == e[1]
              and d.get('family') == e[7] for i, (d,e) in enumerate(zip(rows, effects), 1)), 'commands')
    check(Counter(d.get('family') for d in rows) == r.get('usage'), 'families')
    check(withdrawn == ([[1, 'sic_fallback_primary_withdrawn', 'sic_verify_remote_replay']] if solver == 'sic-fallback' else []), 'withdrawal')
    if solver == 'sic-fallback':
        check('sic_verify_remote_replay' not in r.get('usage', {}) and 'sic_learn_remote_replay' in r.get('usage', {}), 'fallbackFamily')
    check([(x['budget']['actions'], x['budget']['activeTimeMs']) for x in levels] == BUDGET[:len(levels)]
          and [x['level'] for x in levels] == list(range(1,len(levels)+1)), 'budgetOrOrder')
    check(all(x['actions'] <= n and all(x.get(k,0) <= t for k in ('activeMs','scoredMs'))
              for x,(n,t) in zip(levels,BUDGET)), 'overBudget')
    check(len(levels) == 7 and all(x['won'] and 'scoredMs' in x and 'activeMs' in x for x in levels)
          and r.get('levels') == 7 and r.get('reason') == 'target_levels_completed' and r.get('status') == 'stopped', 'incomplete')
    prefixes = [x.get('prefixHash') for x in levels]
    check(prefixes and prefixes[-1] and prefixes[-1] == r.get('trace'), 'trace')
    check(r.get('recoveries') == {'reset':0, 'undo':0}, 'recoveries')
    same05 = (prefixes == PREFIX05 and digest == COMMANDS05 and r.get('trace') == PREFIX05[-1]
              and [x['actions'] for x in levels] == [27,32,64,31,50,49,43])
    if mode != 'deprived':
        check(same05 and r.get('series') == [2,2,2] and needs[:2] == [29,60], 'baseline05')
    result = {k:r.get(k) for k in ('status','reason','levels','actions','wallMs','trace','series','usage','recoveries')}
    result.update(zipSHA256=sha256(path.read_bytes()).hexdigest(), sourceTree=r.get('sourceTreeFingerprint'),
                  commandsSHA256=digest, withdrawals=withdrawn, needs=needs, sameTrajectory05=same05,
                  prefixHashes=prefixes, perLevel=[[x.get(k) for k in ('won','actions','activeMs','scoredMs','ms')] for x in levels],
                  issues=errors)
    return result, cmd


def main(directory, source):
    report = dict(source=source, historical05=[16487189501,16486921900], budgetActionsMs=BUDGET,
                  columns=['won','actions','activeMs','scoredMs','wallMs'], cells={})
    for solver in ('sic','sic-fallback'):
        ref = None
        for mode in ('reference','candidate','deprived'):
            name = mode+'-'+solver
            try:
                cell, cmds = extract(Path(directory, name+'.zip'), mode, solver, source)
            except (OSError, BadZipFile, ValueError, KeyError, IndexError, TypeError) as error:
                report['cells'][name] = dict(issues=[str(error)])
                continue
            report['cells'][name] = cell
            if mode == 'reference':
                ref = cmds
            elif ref is not None:
                cell['firstCommandDifference'] = next((dict(action=i, reference=a, actual=b)
                    for i,(a,b) in enumerate(zip(ref,cmds),1) if a!=b), None)
                cell['commonCommandPrefix'] = (cell['firstCommandDifference']['action']-1
                    if cell['firstCommandDifference'] else min(len(ref),len(cmds)))
                cell['sameCommandCount'] = len(ref) == len(cmds)
    cells = list(report['cells'].values())
    report['singleSourceTree'] = len({c.get('sourceTree') for c in cells}) == 1 and all(c.get('sourceTree') for c in cells)
    report['sixReplayChecksPassed'] = report['singleSourceTree'] and all(not c['issues'] for c in cells)
    print(json.dumps(report, ensure_ascii=False, separators=(",", ":")))
    return 0 if report['sixReplayChecksPassed'] else 1


if __name__ == '__main__':
    sys.exit(main(*sys.argv[1:]))
