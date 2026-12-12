"""Reuse C6 frame/mask checks and independently verify the two readings.
Arguments as in verify-c6-a.py. --baseline selects the original C6 receipts.
"""
from pathlib import Path
import runpy
from types import SimpleNamespace

prior = runpy.run_path(str(Path(__file__).with_name('verify-c6-a.py')))
claim = 'The first check did not confirm the foothold, but SIC identified it from the recorded pattern.'


def guard(r, review, args):
    prior['occlusion'](r, review, SimpleNamespace(baseline=False, browser=None, rendered=False))
    native = r['receipt']['nativeCheck']
    proof = native['observationFacts']
    choice = r['summary']['choice']
    assert native['matched'] is False and native['reason'] == 'actor_outcome_contradicted'
    assert proof['beforeRef'] == choice['capturedAt']['observationRef']
    assert proof['afterRef'] == native['observationRef']
    assert choice['capturedAt']['stepIndex'] > 0
    expected = next(g['after'] for g in choice['facts']['forecast']['groups'] if g['kind'] == 'support')
    dest = review['overlap']['expectedSupport']
    assert expected.count(dest) == 1
    first = [p for p in expected if p != dest]
    grid = proof['grid']
    pitch, (x0, y0) = grid['pitch'], grid['phase']
    x, y = dest
    # The preceding command of this same prefix projected the foothold.
    steps = r['availableDecision']['proposal']['steps']
    index = choice['capturedAt']['stepIndex']
    preceding = steps[index - 1]['relay']
    assert preceding['after'] == steps[index]['relay']['before']
    assert [list(divmod(k, 64))[::-1] for k in preceding['before']['supports']] == first
    assert [list(divmod(k, 64))[::-1] for k in preceding['after']['supports']] == expected
    before = r['publicBefore']['frame']
    pattern = [before[y0+pitch*y+j][x0+pitch*x+i] for j in range(pitch) for i in range(pitch)]
    witness = dict(at=dest, first=first, later=expected, pattern=pattern)
    if args.baseline:
        assert 'recheckedSupport' not in proof
    else:
        assert proof['recheckedSupport'] == witness
        review['overlap']['recheckedSupport'] = witness
    # Review the transfer forecast before the failed check, independently
    # of recognition. The result must not enter its own Why.
    if (r['code'],r['sequence'])==('SS06',315) and not args.baseline:
        f=choice['facts']
        leg=f['relayStep']
        later=f['relay']['future']
        transfer,=leg['transfer']['pieces']
        assert later['evidence'] in choice['evidence']
        assert later['evidence'].split(':revision:')[1].split(':')[0]=='20'
        assert transfer['ink']==f['actor'] and transfer['from']==later['at']==[10,6]
        assert transfer['to']==later['target']==[15,11] and leg['transfer']['command']==later['command']=='ACTION5'
        assert leg['remaining']==dict(moves=18,goal=[17,16]) and f['to']==dest
        assert choice['continuation']['matched'] and choice['continuation']['action']==314
        why=review['fields']['reason']
        text=why['options'][0]
        assert 'Down should move the orange piece to row 11, column 13.' in text
        assert '18 more moves' in text and 'marked destination at row 17, column 18' in text
        assert 'Space may transfer it from row 7, column 11 to row 12, column 16.' in text
        if args.browser or args.rendered:
            assert why['status']=='composed_qualified' and why['display']==text
    fields = review['fields']['result']
    assert claim not in fields['legacy']
    assert any(claim in s for s in fields['options']) == (not args.baseline)
    if args.browser or args.rendered:
        assert fields['status'] == 'composed_qualified'
        text = fields['display']
        assert (claim in text) == (not args.baseline)
        assert ('did not confirm the predicted board' in text) == args.baseline
        for marker in ['Both positions matched', 'covers the pattern of the expected foothold',
                       'revise the route from the observed positions']:
            assert marker in text


if __name__ == '__main__':
    prior['main'](guard)
