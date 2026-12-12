"""Find translated monochrome components. Diagnostic, never an admission."""
import collections
import gzip
import hashlib
import json
import pathlib
import sys


def components(rows):
    # A match includes the whole unrotated mask, not only its bounding box.
    visited = set()
    groups = collections.defaultdict(list)
    for y, row in enumerate(rows):
        for x, ink in enumerate(row):
            if (x, y) in visited:
                continue
            points = set()
            todo = [(x, y)]
            while todo:
                i, j = todo.pop()
                if (i, j) in visited or not (0 <= j < len(rows) and 0 <= i < len(rows[j])) or rows[j][i] != ink:
                    continue
                visited.add((i, j))
                points.add((i, j))
                todo.extend(((i+1,j),(i-1,j),(i,j+1),(i,j-1)))
            left, top = min(i for i,j in points), min(j for i,j in points)
            mask = frozenset((i-left,j-top) for i,j in points)
            groups[ink, mask].append((left, top))
    return groups


def displacements(before, after):
    a, b = components(before), components(after)
    found = []
    for (ink, mask), locations in a.items():
        positions = b.get((ink, mask), [])
        if len(mask) < 2 or len(locations) != 1 or len(positions) != 1 or locations == positions:
            continue
        p, q = locations[0], positions[0]
        size = [max(axis)+1 for axis in zip(*mask)]
        found.append(dict(ink=ink, pixels=len(mask), size=size, origin=p, destination=q,
                          shift=[q[0]-p[0], q[1]-p[1]]))
    return found


def observations(folder, game, n):
    path = folder/game/'native.jsonl.audit.jsonl.gz'
    with gzip.open(path) as f:
        for line in f:
            row = json.loads(line)
            if row['kind'] != 'action' or row['sequence'] != n:
                continue
            a, b = row['publicBefore']['frame'], row['publicAfter']['frame']
            refs = [row['decisionRef'], row['receipt']['nativeCheck']['observationRef']]
            for ref, board in zip(refs, [a, b]):
                encoded = json.dumps(board, separators=(',', ':')).encode()
                assert ref.endswith(':frame:' + hashlib.sha256(encoded).hexdigest()[:16])
            return dict(game=game, sequence=n, source=row['sourceSha'], frames=row['receipt']['frameCount'],
                        criterion=row['summary']['choice']['criterion'], reason=row['summary']['check']['reason'],
                        changed=sum(u != v for x,y in zip(a,b) for u,v in zip(x,y)),
                        uniqueTranslations=displacements(a, b))
    raise ValueError((game, n))


if __name__ == '__main__':
    assert displacements([[1,1,0,0]], [[0,0,1,1]])[0]['shift'] == [2,0]
    assert not displacements([[1,1,0,1,1,0]], [[1,1,0,0,1,1]])
    assert not any(d["ink"] == 1 for d in displacements([[1,1,0,0]], [[0,0,2,2]]))
    folder = pathlib.Path(sys.argv[1])
    print(json.dumps([observations(folder,g,n) for g,n in [('RE86',263),('BP35',1),('M0R0',48)]],
                     indent=2))
