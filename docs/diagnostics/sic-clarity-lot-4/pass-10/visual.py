"""P10 • Contrôles complémentaires des reçus du lot 4.
python visual.py DOSSIER  # cinq GAME-review.json.gz de la même source.
Les positions publiées sont (colonne, ligne), numérotées à partir de 1.
Cet examen ne modifie ni les propositions ni les admissions.
"""
import gzip
import hashlib
import json
import sys
from collections import defaultdict
from itertools import pairwise
from pathlib import Path


def digest(obj):
    raw = json.dumps(obj, ensure_ascii=False, separators=(',', ':')).encode()
    return hashlib.sha256(raw).hexdigest()


def evidence(row):
    c = row['choice']['facts']
    check = row['receipt']['nativeCheck']
    o = check['observationFacts']
    before = row['publicBefore']['frame']
    frames = row['publicAfter']['frames']
    return c, o, before, frames, row['publicAfter']['frame']


def public(pt):
    return [p + 1 for p in pt]


def paint(rows, pixels):
    points = list(pixels)
    assert points and all(0 <= y < len(rows) and 0 <= x < len(rows[y]) for x, y in points)
    return [rows[y][x] for x, y in points]


def grid_cell(origin, step, cell):
    x, y = (o + step * i for o, i in zip(origin, cell))
    return [(x + i, y + j) for j in range(step) for i in range(step)]


def solid(rows, pts):
    colors = set(paint(rows, pts))
    assert len(colors) == 1, colors
    return colors.pop()


def footprints(o, stage):
    """Transforme les masques locaux autour de leur boîte, rotation puis translation."""
    owners = defaultdict(list)
    for part, (body, (turns, col, line)) in enumerate(zip(o['bodies'], o[stage], strict=True)):
        def rotate(x, y):
            for _ in range(turns):
                x, y = -y, x
            return x, y
        points = [rotate(*p) for p in body['material']]
        dx = col - min(x for x, y in points)
        dy = line - min(y for x, y in points)
        for raw, (x, y) in zip(body['material'], points):
            owners[(x + dx, y + dy)].append((part, raw in body['ports']))
    return owners


def cargo(rows):
    c, o, before, frames, after = evidence(rows[357])
    forecast = c['forecast']
    grid = forecast['grid']
    pitch = grid['pitch']
    moving = c['subject']
    assert frames == [after] and moving == c['at']['held'] == c['next']['held']
    assert len(forecast['groups']) == 5
    assert all(len(set(map(tuple, sum(state['cargo'], [])))) == len(sum(state['cargo'], []))
               for state in [c['at'],c['next']])
    measures = []
    for i, group in enumerate(forecast['groups']):
        measures.append([])
        for stage, state, frame in [('before', 'at', before), ('after', 'next', after)]:
            positions = group[stage]
            assert positions == c[state]['cargo'][i]
            colors = o[stage]['groups'][i]
            assert len(colors) == len(positions) and len(set(colors)) == 1
            for pos, ink in zip(positions, colors):
                mask = grid_cell(grid['origin'], pitch, pos)
                patch = paint(frame, mask)
                assert patch.pop(pitch**2//2) == grid['core']
                assert set(patch) == {ink}
            measures[i].append((positions, colors))
        assert (measures[i][0] == measures[i][1]) == (i != moving)
    for state, frame in [('at', before), ('next', after)]:
        actor = c[state]['actor']
        patch = paint(frame, grid_cell(grid['origin'], pitch, actor))
        assert patch.pop(pitch**2//2) == grid['core'] and set(patch) == {forecast['actor']['ink']}
        assert c[state]['cargo'][moving] == [[actor[0], actor[1]+1]]
    old, new = c['at'], c['next']
    assert old['actor'][0]-1 == new['actor'][0] and old['actor'][1] == new['actor'][1]
    conflict = c['detour']['conflict']
    assert conflict['origin'] in old['cargo'][moving] and conflict['occupied']
    others = [g for i, g in enumerate(old['cargo']) if i != moving]
    assert conflict['blocked'] in sum(others, [])
    return {'A357': {'actor': [public(old['actor']), public(new['actor'])],
                     'held': [public(stage['cargo'][moving][0]) for stage in (old, new)],
                     'blocked': public(conflict['blocked']), 'stableGroups': list(map(len, others)),
                     'stablePixels': sum(map(len, others))*pitch**2}}


def catalogue(rows):
    # Les candidats et leurs origines sont ceux des reçus. Le champ visible est
    # comparé séparément, sans déduire un déplacement d'un clic de sélection.
    def options(items):
        # A61 changes the occlusion mask of a surviving card. Its identity is
        # the palette/card pair. Reject ambiguous alternatives for a card.
        result = {p['palette']: (p['origin'], {v['card'] for v in p['options']}) for p in items}
        assert len(result) == len(items)
        assert all(len(result[p['palette']][1]) == len(p['options']) for p in items)
        return result

    groups = {}
    n = 47
    while n <= 65:
        start, first = n, rows[n]['choice']['facts']
        projection = first['projection']
        cost = projection['commandCost']
        selection = projection['selectionCommands']
        assert selection in (0, 1) and cost == selection + projection['shifts']
        gains = []
        ink = first['choice']['palette']
        for i in range(cost):
            c, o, before, frames, after = evidence(rows[n])
            p = c['projection']
            assert p['commandCost'] == cost - i and p['selectionCommands'] == int(i < selection)
            assert p['shifts'] + p['selectionCommands'] == cost - i
            assert c['choice']['palette'] == ink == o['activeAfter']
            assert p['projected'] == projection['projected'] and p['direction'] == projection['direction']
            assert p['gain'] == projection['gain'] and p['gainPerCommand'] == p['gain']/p['commandCost']
            a, b = options(o['beforeCandidates']), options(o['afterCandidates'])
            assert a.keys() == b.keys() and all(b[k][1] <= a[k][1] for k in a)
            assert a[ink][0] == p['from'] and all(a[k][0] == b[k][0] for k in a if k != ink)
            assert o['fieldBefore'] == o['fieldAfter']
            left, top, right, bottom = o['fieldBefore']
            field = [(x, y) for x in range(left,right+1) for y in range(top,bottom+1)]
            same_view = paint(before, field) == paint(after, field)
            if i < selection:
                assert rows[n]['command']['id'] == 6 and same_view and o['activeBefore'] != ink and a == b
            else:
                sign = 1 if p['direction'] == 'right' else -1
                assert rows[n]['command']['id'] == (4 if sign == 1 else 3) and not same_view
                x, y = a[ink][0]
                assert b[ink][0] == p['next'] == [x + sign * p['stride'], y]
                assert p['stride'] == o['measuredStepAfter'] and o['activeBefore'] == ink
            gains.append(sum(len(a[k][1]-b[k][1]) for k in a))
            n += 1
        assert gains == [0]*(cost-1) + [projection['gain']] and b[ink][0] == projection['projected']
        if cost > 2 or start == 47:
            groups[f'A{start}'] = {'selection': selection, 'shifts': projection['shifts'],
                                   'cost': cost, 'exclusionsByCommand': gains}
    assert n == 66
    return groups


def outline(left, top, side):
    return {(left+x, top+y) for y in range(side) for x in range(side)
            if x in (0, side-1) or y in (0, side-1)}


def serial(rows):
    result, prev = {}, None
    for n in range(37, 41):
        r = rows[n]
        c, o, before, frames, after = evidence(r)
        assert o['changedRegions'] == 2 and o['changedPixels'] == 64 and len(frames) == 5
        x, y, right, bottom = c['target']['box']
        assert [x,y,right,bottom] == o['target']['box'] and right-x == bottom-y == 6
        clicked = outline(x-1,y-1,9)
        assert (r['command']['data']['x'],r['command']['data']['y']) in set(grid_cell((x,y),7,(0,0)))
        changed = {(u,v) for v,line in enumerate(after) for u,k in enumerate(line) if before[v][u] != k}
        old = changed - clicked
        assert len(old) == len(clicked) == 32 and (prev is None or old == prev)
        left, top = min(old)
        assert old == outline(left,top,9) and old.isdisjoint(clicked)
        for frame in frames:
            assert changed == {(u,v) for v,line in enumerate(frame) for u,k in enumerate(line) if before[v][u] != k}
        sequence = [[r['palette'][solid(m, area)] for m in [before,*frames]] for area in [old,clicked]]
        if not result:
            result['colorsBeforeAndFrames'] = {'old': sequence[0], 'clicked': sequence[1]}
        assert [result['colorsBeforeAndFrames'][name] for name in ('old','clicked')] == sequence
        a,b = sequence
        assert a[1:] == [b[0]]*5 and b[2] == b[4] == b[5] == a[0] and b[1] == b[3]
        assert len({a[0], b[0], b[1]}) == 3
        result[f'A{n}'] = {'oldTopLeft': public((left,top)), 'clickedTopLeft': public((x-1,y-1))}
        prev = clicked
    return result


def ports(rows):
    result = {}
    for n in [39,52,83,92,93]:
        c,o,before,frames,after = evidence(rows[n])
        assert c['poses'] == o['prior'] and c['expected'] == o['next']
        visible = frames[o.get('frameIndex', -1)]
        picked = c['part']
        marker = o['marker']
        def patch(p):
            return grid_cell(o['phase'], o['unit'], p)
        def classify(stage, image):
            owners = footprints(o, stage)
            color = {p:solid(image,patch(p)) for p in owners}
            assert o['background'] not in color.values()
            # Two ports can coincide without solid parts intersecting.
            contact = {p for p,v in owners.items() if len(v) > 1 and all(is_port for _,is_port in v)}
            overlap = {p for p,v in owners.items() if len(v) > 1} - contact
            return owners,color,contact,overlap
        old, first, pairs, previous = classify('prior',before)
        new, last, contacts, overlap = classify('next',visible)
        assert bool(overlap) == c['overlapping']
        if n in (39,52):
            assert not overlap and not previous and old == new and pairs == contacts and len(o['prior']) == 4
            assert o['prior'] == o['next'] and frames == [after]
            assert all(len(owners)==1 for owners in new.values() if any(i==picked for i,_ in owners))
            marks = sorted(p for p,v in new.items() if (picked,True) in v)
            body = [p for p,v in new.items() if (picked,False) in v]
            assert len(marks) == len(o['bodies'][picked]['ports'])
            assert all(first[p] == last[p] == marker for p in marks)
            assert all(first[p] != last[p] and marker not in (first[p],last[p]) for p in body)
            assert all(first[p]==last[p] for p,v in new.items() if p not in body and not any(i==c['active'] for i,_ in v))
            result[f'A{n}'] = {'markers': list(map(public, marks)), 'stableMarkerPixels': len(marks)*o['unit']**2,
                              'changedBodyPixels':len(body)*o['unit']**2, 'otherPortPairs':len(contacts)}
        elif n == 83:
            assert not previous and overlap and all(len(new[p])==2 and not any(k for _,k in new[p]) for p in overlap)
            assert all(first[p] != last[p] for p in overlap)
            result['A83'] = {'solidOverlap':list(map(public,sorted(overlap))), 'portPairs':len(contacts)}
        elif n == 92:
            shared = [p for p in overlap if (picked,True) in new[p] and last[p] == marker]
            assert shared and all(any(not k for _,k in new[p]) for p in shared)
            result['A92'] = {'sharedMarker':list(map(public,shared)), 'overlap':len(overlap)}
        else:
            assert previous and not overlap and o['frameIndex']==0 and len(contacts)==3
            result['A93'] = {'frame':1, 'solidOverlap':0, 'portPairs':len(contacts)}
    return result


def ring(row):
    c,o,before,frames,after = evidence(row)
    assert o['status']=='realized' and frames == [after] and o['actual']==o['indicated']
    def center(pair):
        assert all(u%2==0 for u in pair)
        return tuple(u//2 for u in pair)
    old, new = center(o['from']),center(o['actual'])
    def box(point):
        return outline(point[0]-3,point[1]-3,7)
    ink = solid(before,box(old))
    def locate(img):
        # Scan all complete outlines, ignoring the center when finding a match.
        sites = [(x,y) for y in range(3,len(img)-3) for x in range(3,len(img[0])-3)
                 if img[y-3][x-3]==ink and all(img[b][a]==ink for a,b in box((x,y)))]
        assert len(sites)==1
        x,y = sites[0]
        return sites[0],solid(img,grid_cell((x-2,y-2),5,(0,0)))
    (a,c0),(b,c1) = locate(before),locate(after)
    assert (a,b)==(old,new) and c0!=c1 and ink not in (c0,c1)
    assert o['counts']=={'before':1,'after':1}
    return {'centers': [public(a),public(b)], 'outlinePixels':len(box(a)), 'corePixels':25,
            'outlineColor':row['palette'][ink], 'coreColors':[row['palette'][v] for v in [c0,c1]]}


def trace(row):
    c,o,before,frames,_ = evidence(row)
    route = [tuple(v) for v in c['path']]
    width = max(x for x,y in route)+1
    height = max(y for x,y in route)+1
    assert len(route)==len(set(route))==width*height==o['covered']==c['total']==25
    assert [o['from'],o['to']] == c['path'][-2:] and o['to'] == c['chosen'] == c['endpoint']
    assert o['click'] == row['receipt']['clickPosition'] and o['frameIndex']==0
    # Recover the unique square lattice with a complete border anchored on
    # the click. Check every internal edge in a separate pass below.
    hx,hy = route[-1]
    target_x,target_y = o['click']
    grids = []
    for pitch in range(3, min(len(before[0])//width,len(before)//height)+1):
        x0 = target_x - hx*pitch - pitch//2
        y0 = target_y - hy*pitch - pitch//2
        if min(x0,y0)<0 or x0+width*pitch >= len(before[0]) or y0+height*pitch >= len(before):
            continue
        assert width == height
        border = outline(x0,y0,width*pitch+1)
        if len(set(paint(before,border)))==1:
            grids.append((x0+pitch//2,y0+pitch//2,pitch,border))
    assert len(grids)==1
    x0,y0,pitch,border = grids[0]
    def edge(p,q):
        return tuple(sorted([p,q]))
    def midpoint(p,q):
        return x0+pitch*(p[0]+q[0])//2, y0+pitch*(p[1]+q[1])//2
    locations = {edge((x,y),(x+u,y+v)):midpoint((x,y),(x+u,y+v)) for x,y in route
                 for u,v in [(0,1),(1,0)] if x+u<width and y+v<height}
    assert len(locations)==40
    head_x,head_y = route[-2]
    ink = before[y0+pitch*head_y][x0+pitch*head_x]
    path = [edge(p,q) for p,q in pairwise(route)]
    def read(img):
        assert paint(before,border)==paint(img,border)
        marked = {e for e,(x,y) in locations.items() if img[y][x]==ink}
        for e in marked:
            x,y = locations[e]
            u,v = (e[1][0]-e[0][0],e[1][1]-e[0][1])
            assert img[y-v][x-u] == img[y+v][x+u] == ink
        return marked
    old = read(before)
    assert old == set(path[:-1]) and len(old)==23
    seen = [read(frame) for frame in frames]
    assert all(v==set(path) and v-old=={path[-1]} for v in seen)
    return {'gridPitch':pitch, 'edgesChecked':len(locations), 'preserved':len(old), 'newMidpoint':public(locations[path[-1]]),
            'linksByFrame':list(map(len,seen)), 'cells':len(route)}


def zipper(rows):
    return {'A24':ring(rows[24]),'A101':trace(rows[101])}


def main(root):
    source = set()
    data = {}
    for game, numbers, evaluate in [('GABA',[357],cargo), ('GRIL',range(47,66),catalogue),
                                    ('SERI',range(37,41),serial), ('ZIPP',[24,101],zipper),
                                    ('CN04',[39,52,83,92,93],ports)]:
        with gzip.open(root/f'{game}-review.json.gz','rt',encoding='utf-8') as f:
            selected = {r['sequence']:r for r in json.load(f)['rows'] if r['sequence'] in numbers}
        assert list(selected) == list(numbers)
        for n,r in selected.items():
            source.add(r['sourceSha'])
            c,o,before,frames,after = evidence(r)
            assert game == r['game'] and n == r['receipt']['sequence']
            assert o.get('beforeObservationRef',o.get('beforeRef')) == r['decisionRef'] == r['choice']['capturedAt']['observationRef']
            assert o.get('observationRef',o.get('afterRef')) == r['receipt']['nativeCheck']['observationRef']
            assert r['receipt']['frameCount']==len(frames)
            for stage in ['Before','After']:
                assert digest(r['public'+stage]) == r[stage.lower()+'Sha256'],(game,n,stage)
            if n-1 in selected:
                assert selected[n-1]['afterSha256'] == r['beforeSha256']
        data[game] = evaluate(selected)
    assert len(source)==1
    return {'source':source.pop(), 'positions':'1-based [column,row]', **data}


if __name__ == '__main__':
    if not __debug__ or len(sys.argv) != 2:
        raise SystemExit('python visual.py DOSSIER')
    print(json.dumps(main(Path(sys.argv[1])),separators=(',',':')))
