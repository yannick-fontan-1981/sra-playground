"""Audit public returns of four short passages. Run with python transitions.py DIR.

DIR contains GAME-review.json.gz. Coordinates [column,row] and frames start at 1
in the output. The exact windows, inks and grids below belong only to this audit.
"""
import gzip
import hashlib
import json
import sys
from collections import Counter
from pathlib import Path


def check(ok, *where):
    if not ok:
        raise ValueError(' '.join(map(str, where)))


def facts(row):
    return row['choice']['facts']


def native(row):
    return row['receipt']['nativeCheck']


def frames(row):
    return row['publicAfter']['frames']


def prior(row):
    return row['publicBefore']['frame']


def pixels(img, box):
    x, y, u, v = box
    return [img[j][i] for j in range(y, v + 1) for i in range(x, u + 1)]


def solid(img, box, ink):
    return set(pixels(img, box)) == {ink}


def first(seq, test):
    return next((i for i, f in enumerate(seq, 1) if test(f)), None)


def xy(loc):
    return [v + 1 for v in loc]


def read(path, game, actions):
    with gzip.open(path / (game + '-review.json.gz'), 'rt') as stream:
        data = json.load(stream)
    check(data['game'] == game and data['sourceDirty'] is False, game, 'source')
    rows = data['rows']
    wanted = {}
    for n in actions:
        row = rows[n-1]
        rec = row['receipt']
        check(row['sourceSha'] == data['sourceSha'] and row['game'] == game and
              row['sequence'] == rec['sequence'] == n and rec['command'] == row['command']['id'],
              game, n, 'action')
        check(row['beforeSha256'] == rows[n-2]['afterSha256'] and
              row['choice']['capturedAt']['observationRef'] == native(rows[n-2])['observationRef'],
              game, n, 'prior observation')
        for side in ['Before', 'After']:
            state = row['public' + side]
            digest = hashlib.sha256(json.dumps(state, ensure_ascii=False, separators=(',', ':')).encode()).hexdigest()
            check(state['code'] == game and digest == row[side.lower() + 'Sha256'], game, n, side)
        check(len(frames(row)) == rec['frameCount'] and frames(row)[-1] == row['publicAfter']['frame'],
              game, n, 'frames')
        obs = native(row).get('observationFacts')
        if obs:
            check(obs['beforeRef'] == row['choice']['capturedAt']['observationRef']
                  and obs['afterRef'] == native(row)['observationRef'], game, n, 'receipt')
        wanted[n] = row
    return data['sourceSha'], wanted


def sc25(d):
    a = d[23]
    old, new = facts(a)['source']['pose'], facts(a)['source']['expected']
    check(a['command']['id'] == 4 and old['heading'] == 'ACTION2' and new['heading'] == 'ACTION4'
          and pixels(prior(a), old['box']) == [10]*8 + [9]*8, 'SC25 A23 before')
    line = [43, 23, 54, 24]
    for n in range(23, 27):
        check(native(d[n])['matched'] and facts(d[n])['source']['expected'] == new,
              'SC25 heading', n)
        img = frames(a)[-1] if n == 23 else prior(d[n])
        check(pixels(img, new['box']) == [10,10,9,9]*4 and solid(img, line, 2),
              'SC25 obstructed', n)
    cells = []
    for n in (24, 25, 26):
        row = d[n]
        q, click = facts(row), row['command']['data']
        cell = q['panelCell']
        check(q['remainingMarks'] == 27-n and cell['point'] == [click['x'],click['y']]
              and solid(prior(row), q['selectedSample'], 6) and solid(prior(row), cell['box'], 0)
              and all(solid(prior(row), b, 14) for b in cells), 'SC25 panel before', n)
        cells.append(cell['box'])
        if n < 26:
            check(all(solid(frames(row)[-1], b, 14) for b in cells), 'SC25 panel after', n)
    seq = frames(d[26])
    check(all(solid(f,b,6) for f in seq[:-1] for b in cells)
          and all(solid(seq[-1],b,2) for b in cells), 'SC25 launch')
    fronts = []
    for i, f in enumerate(seq, 1):
        xs = [x+1 for x in range(43,55) if f[23][x] != 2 or f[24][x] != 2]
        check(all(f[23][x-1] == f[24][x-1] in (6,7) for x in xs), 'SC25 track', i)
        if xs and (not fronts or xs[-1] > fronts[-1][1]):
            fronts.append([i,xs[-1]])
    check([x for _,x in fronts] == list(range(45,56,2)), 'SC25 moving front')
    route = facts(d[26])['route']
    core, gate = [56,23,57,24], route['barrier']
    opening = [first(seq, lambda f:solid(f,b,2)) for b in (core,gate)]
    check(opening[0] == opening[1] == len(seq) and fronts[-1][0] < len(seq)-1
          and all(solid(f,b,13) for b in (core,gate) for f in seq[:-1]), 'SC25 opening')
    return dict(clearPixels=len(pixels(prior(d[26]),line)), rightHalfInk=9,
                panel=[xy(facts(d[n])['panelCell']['point']) for n in (24,25,26)],
                frontFrameColumn=fronts, coreFrame=opening[0], gateFrame=opening[1])


def skbn(d):
    summary = []
    refs = {native(r)['observationRef']:n for n,r in d.items()}
    for n, offset in ((21,4),(50,0)):
        p, q = d[n],d[n+1]
        a,b = facts(p),facts(q)
        obs = native(p)['observationFacts']
        boundary = native(q)['observationFacts']
        check(native(p)['matched'] and a['before'] == obs['before'] and
              a['predicted'] == obs['after'] == b['before'] == boundary['before']
              and obs['marks'] == b['marks'] == boundary['marks'], 'SKBN state', n)
        counts = []
        for img, state in [(prior(p),obs['before']), (prior(q),obs['after'])]:
            blocks = state[1]
            counts.append(sum(m in blocks for m in obs['marks']))
            for col,row in blocks + obs['marks']:
                x,y = offset+8*col+1, 8*row+2
                tile = Counter(pixels(img,[x,y,x+5,y+5]))
                if [col,row] in blocks:
                    color = 14 if [col,row] in obs['marks'] else 12
                    check(tile == Counter({11:32,color:4}) and solid(img,[x+2,y+2,x+3,y+3],color),
                          'SKBN block', n, col, row)
                else:
                    check(tile[1] == 16 and not tile[11], 'SKBN empty mark', n, col,row)
        check(counts == [a['occupied'],a['projected']] and b['occupied'] == counts[-1]
              and b['to'] in b['marks'] and b['to'] not in b['before'][1]
              and b['projected'] == len(b['marks']) and b['shortest'] == 1, 'SKBN forecast', n)
        check(native(q)['reason']=='official_boundary' and native(q)['matched'] is None
              and len(frames(q))==1 and q['publicAfter']['level']==q['level']+1
              and q['publicAfter']['levelsCompleted']==q['level'] and 'after' not in boundary,
              'SKBN transition',n+1)
        cont = q['choice'].get('continuation')
        if cont:
            check(cont['action']==n and cont['matched'] and cont['observationRef']==native(p)['observationRef'],
                  'SKBN continuation',n+1)
        summary.append(dict(push=n+1, priorMove=[xy(a['from']),xy(a['to'])], occupied=counts,
                            destination=xy(b['to']), alignmentPrecedent=refs[boundary['precedent']],
                            continuation=cont['action'] if cont else None, finalOccupationObserved=False))
    return summary


def craf(d):
    def obs(n):
        return native(d[n])['observationFacts']

    def stock_change(n):
        inventory = obs(n)['stock']
        before, after = Counter(inventory['before']), Counter(inventory['after'])
        recipe = facts(d[n])['recipe']
        check(before + Counter(recipe['right_values']) == after, 'CRAF outputs', n)
        check(len(inventory['seats']) == len(recipe['left_values']), 'CRAF inputs', n)
        for seat, ink in zip(inventory['seats'],recipe['left_values']):
            x,y,u,v = seat['box']
            center = [(x+u)//2,(y+v)//2]
            end = frames(d[n])[-1]
            check(held(prior(d[n]),center,ink) and ink not in pixels(end,seat['box'])
                  and end[center[1]][center[0]] == seat['empty'], 'CRAF cleared input',n,ink)
        return before, after

    def held(img, point, color):
        x,y = point
        return solid(img,[x-1,y-1,x+1,y+1],color)

    def outlined(img, point, ink):
        x,y = point
        return all(img[y+j][x+i] == ink for i in range(-2,3) for j in range(-2,3)
                   if abs(i)==2 or abs(j)==2)

    blue_at = obs(85)['target']
    a,b = stock_change(84)
    c,e = stock_change(91)
    blue, yellow, green = (facts(d[k])['value'] for k in (85,87,91))
    check(a[blue]==0 and b[blue]==2 and c[blue]==0 and c[green]==0 and e[green]==1
          and [yellow,blue]==facts(d[89])['recipe']['left_values'] and
          facts(d[89])['recipe']==facts(d[91])['recipe'], 'CRAF inventory')
    check(blue_at == obs(89)['target'] and all(native(row)['matched'] for row in d.values()), 'CRAF selection')
    for n in (85,87,89):
        target, ink = obs(n)['target'],obs(n)['outline']
        check(held(prior(d[n]),target,facts(d[n])['value']) and not outlined(prior(d[n]),target,ink)
              and outlined(frames(d[n])[-1],target,ink) and not outlined(frames(d[n+1])[-1],target,ink),
              'CRAF outline', n)

    def dots(img):
        return sum(img[blue_at[1]][i] == 15 for i in (8,10,12))

    count = [dots(frames(d[k])[-1]) for k in range(84,90)]
    check(count == [2,1,1,1,1,0] and all(held(frames(d[k])[-1], blue_at,blue)
          for k in range(84,90)), 'CRAF visible stock')
    delivered = []
    for n,color in [(86,blue),(88,yellow),(90,blue)]:
        seat = obs(n)['target']
        check(not held(prior(d[n]),seat,color) and held(frames(d[n])[-1],seat,color),
              'CRAF destination',n)
        delivered.append(first(frames(d[n]),lambda img: held(img,seat,color)))
    check(all(held(frames(d[n])[-1],obs(86)['target'],blue) for n in range(86,92)),
          'CRAF persistent delivery')
    gone = first(frames(d[90]),lambda img: not held(img,blue_at,blue))
    check(gone < delivered[-1] and held(frames(d[91])[-1],blue_at,green), 'CRAF stock timing')
    return dict(blueDotsA84to89=count, selectionFrame=first(frames(d[89]),lambda img:
                outlined(img,blue_at,obs(89)['outline']) and dots(img)==0),
                requestA86=delivered[0], yellowA88=delivered[1], blueGoneA90=gone,
                blueSlotA90=delivered[-1], greenA91=first(frames(d[91]),lambda img:
                held(img,blue_at,green) and dots(img)==1), copyIdentifiable=False)


def hpdl(d):
    result = []
    for n, row in d.items():
        q, seq = facts(row),frames(row)
        check(native(row)['reason']=='official_boundary' and native(row)['matched'] and
              row['publicAfter']['levelsCompleted']==row['publicBefore']['levelsCompleted']+1,
              'HPDL transition',n)
        x,y,u,v = q['sequenceBox']
        size = v-y+1
        boxes = [[i,y,i+size-1,v] for i in range(x,u+1,size+1)]
        check(len(boxes)==q['units'] and boxes[-1][2]==u, 'HPDL units',n)
        # Count whole squares and whole columns on the same public animation frames.
        # No interpolation from the final board or from the predicted capture count.
        states = []
        for i, img in enumerate(seq, 1):
            marked = {j for j,box in enumerate(boxes) if solid(img,box,2)}
            bar = img[1][2:62]
            k = bar.count(14)
            check(bar==[14]*k+[2]*(60-k) and bar==img[2][2:62]==img[3][2:62], 'HPDL strip',n,i)
            if not states or states[-1][1:] != (k,marked):
                states.append((i,k,marked))
        reset = row['publicAfter']['level'] != row['level']
        if reset:
            check(states.pop()==(len(seq),0,set()), 'HPDL reset',n)
        else:
            check(row['publicAfter']['state']=='WIN','HPDL victory',n)
        check(states[0]==(1,0,set()) and states[-1][1:]==(60,set(range(len(boxes)))),
              'HPDL start/end',n)
        for old,new in zip(states, states[1:]):
            check(old[1]<new[1] and old[2]<new[2], 'HPDL independent progress',n,new[0])
        final = sorted(states[-1][2] - states[-2][2])
        check(final == list(range(final[0],len(boxes))), 'HPDL final group',n)
        result.append(dict(action=n,units=len(boxes), full=[states[-1][0],len(seq)-int(reset)],
                           previous=[states[-2][1],len(states[-2][2])],
                           lastBatchColumns=[boxes[j][0]+1 for j in final], reset=reset))
    return result


def audit(path):
    output = {}
    tests = [('SC25',sc25,range(23,27)), ('SKBN',skbn,[5,21,22,50,51]),
             ('CRAF',craf,range(84,92)), ('HPDL',hpdl,[3,9,16,23,34,54])]
    for game,fn,actions in tests:
        source,rows = read(path,game,actions)
        check(output.setdefault('sourceSha',source)==source,game,'different source')
        output[game] = fn(rows)
    return output


if __name__ == '__main__':
    if len(sys.argv) != 2:
        sys.exit('Usage: python transitions.py DIR')
    print(json.dumps(audit(Path(sys.argv[1])),separators=(',',':')))
