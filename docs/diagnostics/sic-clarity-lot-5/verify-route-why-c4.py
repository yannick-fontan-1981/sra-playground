"""Compare route candidates to the pre-command body and earlier evidence. No resulting image is used as a premise."""
import argparse
from collections import Counter
import json
import re
import zipfile

COMMAND = {1:'Up', 2:'Down', 3:'Left', 4:'Right', 5:'Space'}


def cells(text):
    return [[int(col)-1, int(row)-1] for row,col in re.findall(r'row (\d+), column (\d+)', text)]


def inspect(row, field, available):
    choice = (row['summary'].get('choice') or {})
    f = choice.get('facts',{})
    step = f.get('relayStep')
    if choice.get('criterion') != 'actors.follow_required_route' or f.get('kind') != 'compose_group_destination_after_access' or not step or not f.get('forecast'):
        return
    candidates = [o['text'] for o in field['options'] if o.get('text') and ('remaining move' in o['text'] or 'planned transfer requires' in o['text'])]
    if not candidates:
        return
    assert len(candidates)==1
    text, old = candidates[0], field['legacy']
    assert choice == row['decision']['resolutionEvidence']['choice']
    assert choice['capturedAt']['observationRef'] == row['decisionRef'] and choice['capturedAt']['sequence']+1 == row['sequence']
    actors = f['forecast']['actors']
    assert actors == step['pieces'] and len(actors)==2
    active, = (a for a in actors if a['ink']==f['actor'])
    assert active['from']==f['from'] and active['to']==f['to'] and active['from']!=active['to']
    assert all(a['from']==a['to'] for a in actors if a!=active)
    assert COMMAND[row['command']['id']]+' should move the ' in text
    rev = f.get('revision')
    if rev:
        assert rev['kind']=='refuted_effect' and rev['evidence'] and set(rev['evidence']) <= available.intersection(choice['evidence'])
        assert 'revised the route' in text
    old_piece = re.search(r'the ([a-z ]+?) piece (?:aligned|to row)',old)
    same_body = bool(old_piece and 'should move the '+old_piece[1]+' piece to' in text)
    record = {'level':row['receipt']['fromLevel'], 'to':active['to'], 'revised':bool(rev)}
    transfer = step.get('transfer')
    if transfer:
        future = f['relay']['future']
        body, = transfer['pieces']
        assert future['kind']=='transfer' and future['remaining']>0
        assert transfer['command']==future['command'] and body['ink']==active['ink'] and body['from']!=body['to']
        assert COMMAND[int(transfer['command'][6:])]+' may move' in text
        assert cells(text)==[active['to'],body['from'],body['from'],body['to']]
        assert not future.get('evidence') or future['evidence'] in available.intersection(choice['evidence'])
        equivalent = same_body and cells(old)==[body['from']] and 'later reflection needs' in old
        record.update(kind='transfer', origin=body['from'], landing=body['to'])
    else:
        endpoint = step['remaining']
        goal, moves = endpoint['goal'],endpoint['moves']
        assert goal in f['relay']['goals'] and goal in f['relay']['finalActors']
        assert 0 < moves < f['relay']['remaining'] and cells(text)==[active['to'],goal]
        assert str(moves)+' remaining move' in text
        equivalent = same_body and cells(old)==[active['to'],goal] and re.search(r'\b%d more moves? of this piece'%moves, old) is not None
        record.update(kind='destination', goal=goal, moves=moves)
    record['samePremises'] = equivalent and bool(rev)==('replans from this board' in old)
    return record


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('files',nargs='+')
    parser.add_argument('--out')
    args = parser.parse_args()
    results = {}
    for path in args.files:
        with zipfile.ZipFile(path) as z:
            fields = {(a['game'],a['n']):a['fields'][0] for a in json.load(z.open('fields.json'))}
            available = {}
            for line in z.open('run.jsonl.audit.jsonl'):
                row = json.loads(line)
                if row['kind']!='action':
                    continue
                game, n = row['code'],row['sequence']
                if game not in ('SS06','SS08','SS09'):
                    continue
                seen = available.setdefault(game,set())
                seen.add(row['decisionRef'])
                try:
                    record = inspect(row,fields[game,n],seen)
                except Exception as exc:
                    raise ValueError((game,n)) from exc
                if record:
                    results.setdefault(game,{})[n] = record
                seen.add((row['receipt'].get('nativeCheck') or {}).get('observationRef'))
    for game, review in results.items():
        print(game, dict(Counter((r['kind'],r['samePremises']) for r in review.values())))
    if args.out:
        with open(args.out,'w') as out:
            json.dump(results,out,separators=(',',':'))
