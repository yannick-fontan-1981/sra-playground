"""Read C9 receipts in order, then optionally check the reviewed Chromium texts.
Usage: python verify-c9-d.py native [--rendered native]. No admission authority.
"""
import argparse
import hashlib
import json
from pathlib import Path
import subprocess
import sys

here = Path(__file__).parent
p = argparse.ArgumentParser(description=__doc__)
p.add_argument('native', type=Path)
p.add_argument('--rendered', type=Path)
args = p.parse_args()
read = lambda path: json.loads(path.read_text())
# C8 checks first-contact masks, exact regional sets, the 28 distinct probes,
# historical stock, receiver tiles, level boundaries and C6/C7 witnesses.
prior = json.loads(subprocess.check_output([sys.executable, str(here/'verify-c8-d.py'), str(args.native)]))
assert prior['decisions'] == 96 and prior['regionalControls'] == 46
unit = [4,11,19,*range(23,28),33,34,*range(40,48),*range(62,72)]
uniform = [48,56,60,75,89,106,110]
scope = dict(GMAP=[17,18,19,20], CASC=[67,68], DICO=unit, RSWP=read(here/'campagne-8-actions.json')['RSWP'])
wanted = {(g,n) for g,ns in scope.items() for n in ns}
records, history, original = {}, [], {}

def tile(frame, box):
    l,t,r,b = box
    assert 0 <= t <= b < len(frame) and 0 <= l <= r < len(frame[0])
    return [frame[y][x] for y in range(t,b+1) for x in range(l,r+1)]

for path in sorted(args.native.rglob('run.jsonl.audit.jsonl')):
    for line in path.open('rb'):
        if not any(('"code":"'+g+'"').encode() in line[:120] for g in scope):
            continue
        r = json.loads(line)
        if r['kind'] != 'action':
            continue
        g,n = r['code'],r['sequence']
        if (g,n) not in wanted:
            continue
        assert r['sourceSha'] == prior['source'] and (g,n) not in records
        step = r['receipt']
        check = step['nativeCheck']
        obs = check.get('observationFacts') or {}
        f = r['rawChoice']['facts']
        a,b = (r[k]['frame'] for k in ('publicBefore','publicAfter'))
        rec = records[g,n] = dict(level=r['level'])
        old = prior['records'][f'{g}/{n}']
        if g == 'GMAP':
            assert obs['beforeRef'] == r['decisionRef'] and obs['afterRef'] == check['observationRef']
            assert obs['sameCommands'] and f['comparison']['probe'] == obs['command'] == 'ACTION'+str(step['command'])
            if not history:
                assert n == 17
                history.append(r['decisionRef'])
                original = {(x,y):(v,b[y][x]) for y,row in enumerate(a) for x,v in enumerate(row) if v != b[y][x]}
            assert history[-1] == r['decisionRef']
            if n < 19:
                assert 'restored' not in obs
            else:
                proof = obs['restored']
                count = {19:1196,20:22}[n]
                assert proof['pixels'] == count and proof['refs'] == history and proof['original'] == 'ACTION1'
                l,t,u,v = proof['box']
                changes = []
                for y in range(t,v+1):
                    for x in range(l,u+1):
                        if a[y][x] != b[y][x]:
                            assert original[x,y] == (b[y][x],a[y][x])
                            changes.append([x,y,b[y][x],a[y][x]])
                assert len(changes) == count
                assert hashlib.sha256(json.dumps(changes,separators=(',',':')).encode()).hexdigest() == proof['digest']
                rec.update(reversed=count, original=proof['original'], digest=proof['digest'])
            history.append(check['observationRef'])
        elif g == 'CASC':
            proof = f['firstContact']
            assert not f['priorContact'] and f['purpose'] == 'test_contact' and not f['acquired']
            assert check['reason'] == 'measure_prepared_return' and proof['walk'] == (n==67)
            assert proof['command'] == f['step']['op'] == 'ACTION'+str(step['command'])
            assert proof['start'] == f['step']['from'] and (proof['target'],proof['site'],proof['end']) == (152,151,150)
            assert r['publicAfter']['frames'] == [b]
            for k,j,witness in [('source','active','actorMask'),('part','piece','partMask'),('landing','floor','floorMask')]:
                assert tile(a,proof[k]) == proof[j] == prior[witness]
            assert tile(b,proof['source']) == tile(b,proof['landing']) == proof['floor']
            assert tile(b,proof['part']) == (proof['piece'] if n==67 else proof['active'])
            if n==67:
                assert tile(b,proof['stance']) == proof['active'] and tile(a,proof['stance']) == proof['floor']
            rec.update(approach=proof['walk'], landingPixels=len(proof['floor']))
        elif g == 'DICO':
            assert obs['feedback']['matchesChosenGroup'] and not obs['feedback']['modelRefuted']
            assert obs['feedback']['firstGroup'] == 1
            assert old['actual'] == (1 if old['response']=='GLOBAL' else old['outside'])
            assert f['selected']['point'] == old['point']
            rec.update(old)
        else:
            state = obs['measured']
            rec.update(old, stock=state['stock'], workers=state['workers'])
            assert (not old['edit'] and len(set(old['hot']))==1) == (n in uniform)
            if old['edit']:
                assert n in (34,55) and state == f['requirements']['stock']
            counts = list(map(sum,state['stock']))
            assert all(0 <= v <= 4 for v in counts)
            for limit in f.get('capacities',[]):
                assert counts[limit['room']] == limit['occupied'] <= limit['slots'] == 4
            if n == 75:
                assert counts == [4,3,1]
            if n in (56,106):
                assert state['stock'] == [[0,0,1]]*3 and set(state['workers']) == {0,1,2}
assert set(records) == wanted and len(unit)==28

if args.rendered:
    delta = read(here/'campagne-9-signatures.json')
    assert delta['source'] == prior['source']
    panels = {}
    for g in scope:
        path, = args.rendered.rglob(g+'-browser.json')
        panels[g] = {r['n']:{x[0]:x[1:] for x in r['fields']} for r in read(path)}
    identifiers = set()
    for c in delta['changes']:
        g,n,k = c['game'],c['action'],c['field']
        if g not in scope:
            continue
        assert (g,n,k) not in identifiers and (g,n) in records
        identifiers.add((g,n,k))
        assert panels[g][n][k] == ['composed_qualified',c['text'],'rgb(227, 225, 223)']
        text = c['text']
        rec = records[g,n]
        if g == 'GMAP':
            assert k == 'result' and n in (19,20)
            current = 'Down' if n==19 else 'Right'
            segment = f"{current} reversed the color changes from Up on all {rec['reversed']} pixels. "
            assert segment in text and text.replace(segment,'') == c['previousText']
        elif g == 'CASC':
            assert c['previousStatus'] == 'prewritten'
            assert 'row 10, column 8' in text and 'row 10, column '+('9' if n==67 else '7') in text
            if k == 'result':
                assert ('stayed unchanged' in text and 'controlled piece reached' in text)
                if n==68:
                    assert '9 pixels' in text and 'destination of the object remains unknown' in text
        elif g == 'DICO':
            if k == 'expectation':
                x,y = rec['point']
                assert f"all {rec['total']} cells respond or the cell at pixel ({x+1}, {y+1}) responds alone." in text
                assert f"would leave {rec['outside']} of {rec['candidates']} candidates under the single-trigger hypothesis" in text
                assert text.endswith('Check whether the game advances.') and len(text)<len(c['previousText'])
            else:
                assert text == c['previousText']
        else:
            assert n in uniform
            if k == 'reason' or n==110 and k=='result':
                assert text == c['previousText']
            else:
                assert len(text)<len(c['previousText']) and text.lower().count('panel ') == 3
                verb = 'should be' if k=='expectation' else 'was'
                condition = 'cooling with a changed pattern' if rec['hot'][0] else 'ready with its initial pattern'
                assert f'Each receiver {verb} {condition}.' in text
                if n in (56,106):
                    assert ('Each room should contain 1 brown piece.' if k=='expectation' else 'Each room contained 1 brown piece.') in text
                elif n in (60,110):
                    assert f'Each room {verb} empty.' in text
                    if k == 'result':
                        assert 'frame 5' in text and 'Frame 21' in text and 'completion of level 5' in text
                else:
                    assert 'Each room' not in text and all(color+' room' in text for color in ('cyan','yellow','magenta'))
    assert len({panels['DICO'][n]['expectation'][1] for n in unit}) == 28
    # Check the unchanged mixed receiver readings and the earlier setup steps.
    for c in read(here/'campagne-8-signatures.json')['changes']:
        if c['game']=='RSWP' and c['action'] not in uniform:
            assert panels['RSWP'][c['action']][c['field']][1] == c['text']
    assert all(('DICO',n,'expectation') in identifiers for n in unit)
    assert all(('GMAP',n,'result') in identifiers for n in (19,20))
    assert all(('CASC',n,k) in identifiers for n in (67,68) for k in ('reason','expectation','result'))
    assert all(('RSWP',n,k) in identifiers for n in uniform for k in ('expectation','result'))

print(json.dumps(dict(source=prior['source'],decisions=len(records),priorControls=prior['decisions'],
                      regionalControls=prior['regionalControls'],reversedRegions=prior['reversedRegions'],
                      records={f'{g}/{n}':v for (g,n),v in sorted(records.items())},rendered=bool(args.rendered))))
