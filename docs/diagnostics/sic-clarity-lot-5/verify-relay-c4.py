"""Run on three native reader ZIPs. Use --composed for campaign 4 candidates and --out ledger.json to save the checks."""
import argparse
from collections import Counter
import json
import re
import zipfile

TARGET = {'SS06': {87, 101, 102, 107, 116, 188, 315},
          'SS08': {160, 337, 338, 381, 390, 391},
          'SS09': {303, 313, *range(466, 477), 716}}
REFUSED = {'SS06': {188, 315}, 'SS08': {160, 381, 390, 391}, 'SS09': {716}}


def verify(r, options, strict):
    game, n, receipt = r['code'], r['sequence'], r['receipt']
    native, c = receipt['nativeCheck'], r['summary']['choice']
    obs, facts = native['observationFacts'], c['facts']
    before, after = r['publicBefore']['frame'], r['publicAfter']['frame']
    frames, grid = r['publicAfter']['frames'], obs['grid']
    assert c == r['decision']['resolutionEvidence']['choice']
    assert c['capturedAt']['sequence'] == n - 1 and c['capturedAt']['observationRef'] == r['decisionRef'] == obs['beforeRef']
    assert native['observationRef'] == obs['afterRef'] != obs['beforeRef']
    assert obs['command'] == facts['command'] == 'ACTION' + str(receipt['command'])
    p, (dx, dy), mask = grid['pitch'], grid['phase'], grid['mask']
    assert len(frames) == obs['frames'] and 3 <= len(set(mask)) == len(mask)
    assert all(0 <= i < p*p for i in mask)
    def read(frame, cell, offsets=mask):
        x, y = cell
        assert x >= 0 and y >= 0
        return tuple(frame[dy+p*y+i//p][dx+p*x+i%p] for i in offsets)
    def transition(at):
        tiles = [read(board, at, range(p*p)) for board in [before, *frames]]
        assert tiles[-1] == read(after, at, range(p*p)) != tiles[0]
        return next(i for i, tile in enumerate(tiles) if tile != tiles[0])
    actors = obs['positions']
    assert len(actors) == len({a['ink'] for a in actors}) == len({tuple(a['to']) for a in actors}) == 2
    expected = {a['ink']: (a['from'], a['to']) for a in (facts['forecast']['actors'] if 'forecast' in facts else facts['relayStep']['pieces'])}
    assert expected == {a['ink']: (a['from'], a['to']) for a in actors}
    # Rotation of the selection mark does not change the number of body pixels.
    def body(a):
        colors = [a['ink']] * len(mask)
        if a['ink'] == facts['actor']:
            colors[0] = obs['mark']
        return Counter(colors)
    for a in actors:
        assert Counter(read(before, a['from'])) == body(a)
    def together(board):
        return all(Counter(read(board, a['to'])) == body(a)
                   and (a['from'] == a['to'] or read(board, a['from']).count(a['ink']) < len(mask)-1) for a in actors)
    first = next(i for i, board in enumerate(frames, 1) if together(board))
    assert first == obs['index'] + 1
    assert obs['won'] == (receipt['toLevel'] > receipt['fromLevel'])
    assert obs['won'] or together(after)
    data = {'level': receipt['fromLevel'], 'frame': first, 'positions': actors, 'matched': native['matched']}
    if n in TARGET[game]:
        assert first == 3
    if n in REFUSED[game] or any('Both positions matched' in t for t in options):
        assert native['matched'] is False and native['reason'] == 'actor_outcome_contradicted'
        assert all(f['before'] == f['after'] for f in facts['forecast']['fields'])
        if strict:
            assert any('Both positions matched' in t and 'revise the route' in t for t in options)
    if obs['won']:
        assert sorted(a['to'] for a in actors) == sorted(facts['relay']['goals'])
        if strict:
            assert any('both marked destinations together' in t for t in options)
    fields = facts.get('forecast',{}).get('fields',[])
    if (game == 'SS09' and n in {303, 313}) or (game == 'SS06' and n in {87, 116}):
        gates = [f for f in fields if f['kind'] == 'passage' and f['before'] != f['after']]
        assert native['matched'] is True and all(transition(f['at']) == 4 for f in gates)
        if game == 'SS09':
            assert len(gates) == 1 and gates[0]['at'] == [5, 14] and not gates[0]['after']
            assert gates[0]['heldBefore'] and not gates[0]['heldAfter']
            assert any(a['from'] == gates[0]['control'] != a['to'] for a in actors)
            if strict:
                assert any('Frame 4 shows that the passage at row 15, column 6 closed' in t for t in options)
        else:
            assert len(gates) == 14
            for f in gates:
                assert f['after'] == (f['at'][0] == (12 if n == 87 else 6))
            assert {tuple(f['at']) for f in gates} == {(x,y) for x in [6,12] for y in range(7,14)}
        data.update(gates=len(gates), firstGate=4)
    if game == 'SS08' and n in {337, 338}:
        gate = [15, 10]
        assert transition(gate) == 4 and all(transition([x, 13]) == 5 for x in [11, 12])
        assert native['matched'] == (n == 338)
        assert any(f['at'] == gate and f['after'] and not f['before'] for f in fields) == (n == 338)
        data.update(extra=4, supports=5)
    if strict and (n in REFUSED[game] or any('Both positions matched' in t for t in options) or obs['won']):
        addresses = [tuple(point) for a in actors for point in ([a['from']] if a['from'] == a['to'] else [a['from'],a['to']])]
        assert any('Frame %d shows'%first in t and [(int(x)-1, int(y)-1) for y,x in re.findall(r'row (\d+), column (\d+)', t)] == addresses for t in options)
    return data


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('files', nargs='+')
    parser.add_argument('--out')
    parser.add_argument('--composed', action='store_true')
    args = parser.parse_args()
    results = {game:{} for game in TARGET}
    for path in args.files:
        with zipfile.ZipFile(path) as z:
            rows = {(a['game'],a['n']): [o.get('text') or '' for o in a['fields'][2]['options']] for a in json.load(z.open('fields.json'))}
            for line in z.open('run.jsonl.audit.jsonl'):
                r = json.loads(line)
                if r['kind'] != 'action' or r['code'] not in TARGET:
                    continue
                g, n = r['code'], r['sequence']
                texts = rows[g,n]
                if n not in TARGET[g] and not any('Both positions matched' in t or 'both marked destinations together' in t for t in texts):
                    continue
                assert n not in results[g]
                try:
                    results[g][n] = verify(r, texts, args.composed)
                except Exception as exc:
                    raise ValueError((g,n)) from exc
    for game, actions in results.items():
        assert TARGET[game].issubset(actions), (game, TARGET[game].difference(actions))
        print(game, len(actions), 'actions verified')
    if args.out:
        with open(args.out, 'w') as out:
            json.dump(results, out, separators=(',',':'))
