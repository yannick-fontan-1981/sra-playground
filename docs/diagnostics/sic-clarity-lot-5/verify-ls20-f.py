"""Read seven LS20 rows from F. Render the five decisions with the F language module."""
import argparse
from hashlib import file_digest, sha256
import json
from pathlib import Path
import subprocess
from zipfile import ZipFile

SOURCE = '4f9d2632957dfafcb9752a870435ca91d6ac4bc4'
ARCHIVE = 'c89d573fe930e5dbed48bdd6d438fdebf96e31523f8cc6eaaf9ad757626a4107'
MEMBER = 'candidate.jsonl.audit.jsonl'
ACTIONS = [345, 346, 347, 392, 393]
LANGUAGE = """
import {resolutionSentence, resultClauses} from './src/sic/resolution-language-en.ts';
import {readFileSync} from 'node:fs';
const texts = JSON.parse(readFileSync(0,'utf8')).map(({summary:s,choice:c,palette:p})=>{
  const say = t => t ? resolutionSentence(t,p,c) ?? null : null;
  const candidates = [...new Set(resultClauses(s).map(say).filter(Boolean))];
  return {why:say(s.reasoning.why),check:say(s.reasoning.expected),observed:candidates[0]??null};
});
console.log(JSON.stringify(texts));
"""


def sample(frame, x, y, scale):
    dots = {}
    for dx in range(5):
        for dy in range(5):
            cell = {frame[y+dy*scale+b][x+dx*scale+a] for a in range(scale) for b in range(scale)}
            assert len(cell) == 1
            if cell != {5}:
                dots[dx-1, dy-1] = cell.pop()
    assert len(set(dots.values())) == 1
    return dict(ink=next(iter(dots.values())), mask=';'.join(f'{u},{v}' for u,v in sorted(dots)))


def turn(g):
    points = [(2-int(y), int(x)) for x,y in (t.split(',') for t in g['mask'].split(';'))]
    return dict(ink=g['ink'], mask=';'.join(f'{u},{v}' for u,v in sorted(points)))


def measure(frame, memory):
    n = memory['pitch']
    assert n == 5
    positions = [[x, y] for y in range(len(frame)-n+1) for x in range(len(frame[0])-n+1)
                 if frame[y][x] == memory['actor'][0] and
                 sum((line[x:x+n] for line in frame[y:y+n]), []) == memory['actor']]
    assert len(positions) == 1
    g = memory['reserve']
    cells = frame[g['row']][g['left']:g['right']]
    assert set(cells) <= {g['active'],g['depleted']} and g['cost'] == 2
    moves, remainder = divmod(cells.count(g['active']),g['cost'])
    assert not remainder
    return dict(at=positions[0], glyph=sample(frame,1,53,2), units=moves)


def read(path):
    with path.open('rb') as src:
        assert file_digest(src,'sha256').hexdigest() == ARCHIVE
    rows, loc = {}, {}
    with ZipFile(path) as z, z.open(MEMBER) as stream:
        for line in stream:
            if b'LS20' not in line[:500]:
                continue
            row = json.loads(line)
            i = row['sequence']
            if i not in [8,295,*ACTIONS] or row['kind'] != 'action':
                continue
            assert row['game'] == 'LS20' and row['sourceSha'] == SOURCE
            rows[i] = row
            loc[i] = dict(offset=stream.tell()-len(line), bytes=len(line), sha256=sha256(line).hexdigest(),
                          beforeRef=row['decisionRef'], afterRef=row['receipt']['nativeCheck']['observationRef'])
            if i == 393:
                break
    assert list(rows) == [8,295,*ACTIONS]
    return rows, loc


def review(path, checkout):
    renderer = {
        'resolution-language-en.ts':'7c3f11fc6340b4729700b28627c19864ca4b33e2e85fcf3ad84d79b69bb5e715',
        'reasoning-english.ts':'d1ae779ed704c324268a309e13a117192d8f587323f2a1ced5c785c56c26f2e7',
        'choice-rationale.ts':'a7a87bb4dd1aa56443fd54f967a0f9ac11feb90a681260d7adfc2704d26e37db',
        'contact-discoveries.ts':'3cce8698f2d458163412062f278dfbfd82bed0b8c0cfadcd8dfcd26028ec2f23',
        'public-command-label.ts':'014eb08910a2a2daf9ce4fac5013e3a2368fd50df52d801a73162494d75dcaf9',
    }
    for file, h in renderer.items():
        assert sha256((checkout / 'src/sic' / file).read_bytes()).hexdigest() == h, file
    rows, loc = read(path)
    old = sample(rows[8]['publicBefore']['frame'],1,53,2)
    new = sample(rows[8]['publicAfter']['frame'],1,53,2)
    assert turn(old) == new and new != old
    target = sample(rows[295]['publicAfter']['frame'],29,50,1)
    assert loc[8]['afterRef'] != loc[295]['afterRef']
    staged, reviews = [], []
    for i in ACTIONS:
        row = rows[i]
        choice, proposal = row['rawChoice'],row['availableDecision']
        assert proposal['phase'] == 'authorised_not_executed' and proposal['sequence'] == i-1
        assert proposal['proposal']['steps'][0]['resolutionExplanation']['choice'] == choice
        assert row['summary']['choice']['capturedAt']['observationRef'] == loc[i]['beforeRef']
        f = choice['facts']
        m, step = f['model'], f['step']
        assert f['target']['glyph'] == target and f['target']['at'] == [29,50]
        assert f['target']['evidence'] == loc[295]['afterRef']
        assert m['carry']['rotation']['evidence'] == loc[8]['afterRef']
        assert not {loc[k]['afterRef'] for k in (8,295)}.intersection(choice['evidence'])
        assert m['carry']['rotation']['delta'] == 1
        before = measure(row['publicBefore']['frame'],m['carry']['memory'])
        assert before == dict(at=m['at'],glyph=f['current'],units=m['units'])
        if i-1 in ACTIONS:
            assert loc[i-1]['afterRef'] == loc[i]['beforeRef']
            assert loc[i-1]['afterRef'] in choice['evidence']
        if i in (346,347):
            assert not f['contact'] and step['effect'] is None and m['atlas']['54,35'] == 'floor'
            assert step['refills'] == [[54,50]] and step['target'] == [54,35]
            assert step['distance'] == 20-(i-346) > before['units']
            assert turn(f['current']) != target and turn(turn(f['current'])) == target
        if i in (392,393):
            assert before['glyph'] == target and step['target'] == [29,50]
            assert step['distance'] == 394-i
        # Only now consult this command's public return.
        frames = row['publicAfter']['frames']
        assert len(frames) == 1 and frames[0] == row['publicAfter']['frame']
        after = measure(frames[0],m['carry']['memory'])
        assert after['at'] == step['to'] and after['units'] == before['units']-1
        assert before['glyph']['mask'] == after['glyph']['mask']
        if i == 345:
            assert f['contact'] and step['effect'] == 'color'
            assert (before['glyph']['ink'],after['glyph']['ink']) == (14,8)
        else:
            assert before['glyph'] == after['glyph']
        native = row['receipt']['nativeCheck']
        if i == 393:
            # Erase one cell of the actor or one gauge pixel. Neither corrupted
            # board can be admitted as the measured arrival.
            mem = m['carry']['memory']
            for x, y in [after['at'], [mem['reserve']['left'],mem['reserve']['row']]]:
                changed = [line[:] for line in frames[0]]
                changed[y][x] = -1
                try:
                    measure(changed,mem)
                except AssertionError:
                    pass
                else:
                    raise ValueError('Corrupted end frame accepted')
            assert after['at'] == [29,50] and after['glyph'] == target and after['units'] == 8
            assert native['matched'] is None and native['reason'] == 'official_boundary'
            assert row['publicAfter']['state'] == 'WIN'
            assert [row[k]['levelsCompleted'] for k in ('publicBefore','publicAfter')] == [6,7]
        else:
            assert native['matched'] is True
        summary = row['summary']
        staged.append(dict(summary=summary,choice=row['decision']['resolutionEvidence'].get('choice') or summary['choice'],
                           palette=row['publicBefore']['palette']))
        reviews.append(dict(action=i, before=before, after=after, step=step, contact=f['contact'], frame=1,
                            matched=native['matched'], reason=native['reason'],
                            inherited=dict(why=summary['rationale'],check=summary['expected'],observed=summary['result'])))
    result = subprocess.run(['node','--input-type=module','-e',LANGUAGE],cwd=checkout,check=True,
                            text=True,input=json.dumps(staged),capture_output=True)
    for item, texts in zip(reviews,json.loads(result.stdout),strict=True):
        assert texts['why'] and texts['check'] is None and texts['observed']
        item.update(composed=texts, verdicts={k:'retain_orange' for k in texts})
    return dict(sourceSha=SOURCE, runId=48395000648, artifactId=16331336128, archiveSha256=ARCHIVE, member=MEMBER,
                game='LS20', coordinates='zero-based', locators=loc, rotation=dict(before=old,after=new),
                target=target, retainedInFacts=[8,295], directlyCitedOfThose=[], comparisons=reviews, newAdmissions=0)


if __name__ == '__main__':
    p = argparse.ArgumentParser()
    p.add_argument('archive', type=Path)
    p.add_argument('checkout', type=Path, help='source tree at F for the English renderer')
    args = p.parse_args()
    if not __debug__:
        p.error('assertions required')
    print(json.dumps(review(args.archive,args.checkout),indent=2,ensure_ascii=False))
