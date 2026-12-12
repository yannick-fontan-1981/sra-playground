"""Exploratory passive replay of a public native archive. No imports from the games."""
import argparse
import collections
import gzip
import hashlib
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
ARCHIVE = HERE.parents[1] / 'sic-clarity-lot-1/native-9cd99f85/SS04-source-proof.json.gz'
DIGEST = 'e981d8464de597d5edc0c03a7ddf031ba0598ec2760f517f34f67a277c7e2396'


def patch(frame, pos, side):
    x, y = pos
    return tuple(i for r in frame[y:y+side] for i in r[x:x+side])


def movement(before, after):
    """Infer pitch, phase, mask and colour multiset from a single clean step."""
    diffs = [(x,y) for y,row in enumerate(before) for x,v in enumerate(row) if after[y][x] != v]
    if not diffs:
        return
    xx, yy = zip(*diffs)
    w, h = max(xx)-min(xx)+1, max(yy)-min(yy)+1
    s = min(w,h)
    if s < 2 or max(w,h) != s*2:
        return
    u, v = (min(xx),min(yy)), (min(xx)+w-s,min(yy)+h-s)
    for start, end in ((u,v),(v,u)):
        a, b = patch(before,start,s), patch(before,end,s)
        c, d = patch(after,start,s), patch(after,end,s)
        if len(set(b)) != 1 or b != c or len(set(a)) < 2 or sorted(a) != sorted(d):
            continue
        mask = tuple(i for i,col in enumerate(a) if col != b[i])
        if mask != tuple(i for i,col in enumerate(d) if col != b[i]):
            continue
        return s, (u[0]%s,u[1]%s), mask, tuple(sorted(a[i] for i in mask)), b


def add(u,v):
    return (u[0]+v[0],u[1]+v[1])


def sub(u,v):
    return (u[0]-v[0],u[1]-v[1])


def aligned(delta, step):
    x,y = delta
    a,b = step
    return x*b == y*a and x*a+y*b > 0


class Observer:
    def __init__(self):
        self.shape = None
        self.axes = {}
        self.seen = {}
        self.local = {}

    def core(self, tile):
        return tuple(tile[i] for i in self.shape[2])

    def read(self, frame):
        side, (a,b), _, token, _ = self.shape
        cells = {(x,y):patch(frame,(x,y),side)
                 for y in range(b,len(frame)-side+1,side)
                 for x in range(a,len(frame[0])-side+1,side)}
        owners = [p for p,t in cells.items() if tuple(sorted(self.core(t))) == token]
        return cells, owners[0] if len(owners) == 1 else None

    def predict(self, frame, command, role):
        if not self.shape or command not in self.axes or not self.axes[command]:
            return 'noCalibration', None
        cells, actor = self.read(frame)
        if actor is None:
            return 'uncertainActor', None
        axis = self.axes[command]
        options = [p for p,t in cells.items() if self.core(t) in self.seen and aligned(sub(p,actor),axis)]
        if len(options) != 1:
            return ('ambiguousRay' if options else 'noTargetOnRay'), None
        dest, = options
        raw, source = cells[dest], cells[actor]
        glyph = self.core(raw)
        # Hypotheses for the return are written before looking at the next image.
        projection = tuple(v if k in self.shape[2] else source[k] for k,v in enumerate(raw))
        distance = sum(map(abs,sub(dest,actor))) // self.shape[0]
        ray = [cells[(actor[0]+k*axis[0],actor[1]+k*axis[1])] for k in range(1,distance)]
        plain = all(t == self.shape[4] for t in ray)
        def project(relation):
            if relation is None:
                return None
            if relation.get('relation') != 'transpose':
                raise ValueError('unsupported role')
            endpoints = {'destination':dest,'origin':actor}
            return endpoints[relation['actor']], endpoints[relation['motif']], projection
        return 'predicted', dict(start=actor, dest=dest, cue=self.seen[glyph],
                                  ordinary=add(actor,axis), whole=raw, imported=project(role), plain=plain,
                                  relearned=project(self.local.get(glyph)))

    def observe(self, before, after, command, ordinal):
        if not self.shape:
            self.shape = movement(before,after)
            if not self.shape:
                return
        b,p = self.read(before)
        a,q = self.read(after)
        if p is None or q is None or p == q:
            return
        delta = sub(q,p)
        if sum(map(abs,delta)) == self.shape[0] and len(set(b[q])) == 1 and b[q] == a[p]:
            if self.axes.setdefault(command,delta) != delta:
                self.axes[command] = None
        axis = self.axes.get(command)
        if not axis or not aligned(delta,axis) or delta == axis or len(set(b[q])) < 2:
            return
        # Discover an unusual landing from location only. The return at the
        # origin is required by the local re-learning control, not by the cue.
        glyph = self.core(b[q])
        self.seen.setdefault(glyph,ordinal)
        if b[q] == a[p] and all(b[c] == a[c] for c in b if c not in (p,q)):
            self.local[glyph] = dict(relation='transpose',actor='destination',motif='origin')


def evaluate(o, p, after):
    cells, actor = o.read(after)
    def satisfied(pair):
        return None if pair is None else actor == pair[0] and o.core(cells[pair[1]]) == o.core(pair[2])
    return dict(start=p['start'], destination=p['dest'], source=p['cue'],
                plainRay=p['plain'], oneStep=actor==p['ordinary'], arrival=actor==p['dest'],
                exact=cells[p['start']]==p['whole'], overlay=cells[p['start']]==p['imported'][2] if p['imported'] else None,
                projected=satisfied(p['imported']),
                local=satisfied(p['relearned']))


def continuation(observer, rows, index, prediction):
    """Track an independent remote change from immediately before a placement."""
    if index == 0:
        return
    prev, here = rows[index-1:index+1]
    if prev['publicAfter']['frame'] != here['publicBefore']['frame'] or prev['officialCompletion']:
        return
    ground, previous = observer.read(prev['publicBefore']['frame'])
    before, start = observer.read(here['publicBefore']['frame'])
    after, dest = observer.read(here['publicAfter']['frame'])
    if previous is None or previous == start or not prediction['projected']:
        return
    targets = [c for c in before if c not in (previous,start,dest) and
               ground[c] != before[c] and before[c] == after[c]]
    if len(targets) != 1:
        return
    gate, = targets
    data = dict(support=start, remote=gate, triggered=prev['sequence'], step=here['sequence'],
                entered=None, beyond=None, credit=None, heldUntil=here['sequence'])
    step = None
    for row in rows[index+1:]:
        n = row['sequence']
        if row['officialCompletion']:
            data['credit'] = n
            break
        if row['publicAfter']['state'] != 'NOT_FINISHED':
            break
        a,y = observer.read(row['publicAfter']['frame'])
        b,x = observer.read(row['publicBefore']['frame'])
        if x is None or y is None or a[start] != after[start] or b[start] != after[start]:
            break
        if y != gate and a[gate] != after[gate]:
            break
        data['heldUntil'] = n
        if y == gate and x != gate and b[gate] == after[gate]:
            data['entered'], step = n, sub(y,x)
        elif x == gate and step is not None and sub(y,x) == step:
            data['beyond'] = n
    return data


def replay(role):
    assert hashlib.sha256(ARCHIVE.read_bytes()).hexdigest() == DIGEST
    with gzip.open(ARCHIVE,'rt') as fp:
        archive = json.load(fp)
    assert archive['routeVerified'] and not archive['sourceDirty']
    rows = archive['examples']
    assert len(rows)==443 and len(archive['recoveryExamples'])==1
    previous = None
    for row in sorted(rows+archive['recoveryExamples'], key=lambda e:e['operationIndex']):
        if previous is not None:
            assert row['publicBefore']['frame'] == previous
        previous = row['publicAfter']['frame']
    observer, counts, results, misses, links = Observer(), collections.Counter(), [], [], []
    for index,row in enumerate(rows):
        n = row['sequence']
        assert n == index+1 and row['receipt']['command'] == row['command']['id']
        cmd, before = row['command']['id'], row['publicBefore']['frame']
        status,p = observer.predict(before,cmd,role)
        counts[status] += 1
        after = row['publicAfter']['frame']
        if p:
            assert p['cue'] < n
            result = evaluate(observer,p,after)
            results.append(dict(at=n, command=cmd, **result))
        if row['publicAfter']['state'] == 'NOT_FINISHED' and not row['officialCompletion']:
            observer.observe(before,after,cmd,n)
        # Only the scorer reads the historical specialist's annotations.
        if row['choice']['facts'].get('leavesWeight') and not p:
            misses.append([n,status])
    # Link later tickets only once all passive predictions are complete.
    for result in results:
        link = continuation(observer,rows,result['at']-1,result)
        if link:
            links.append(link)
    return dict(archiveSha256=DIGEST, archiveSource=archive['sourceSha'], operations=archive['replay'],
                families=collections.Counter(r['receipt']['decision']['family'] for r in rows),
                credits=[r['sequence'] for r in rows if r['officialCompletion']],
                counts=counts, forecasts=results, linked=links, missedHolds=misses)


if __name__=='__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('role',type=Path,default=HERE/'role.json',nargs='?')
    parser.add_argument('--write',action='store_true')
    args = parser.parse_args()
    role = json.loads(args.role.read_text())
    full = replay(role)
    ablated = replay(None)
    assert all(r['projected'] is None for r in ablated['forecasts'])
    assert full['counts'] == ablated['counts']
    assert [{**r,'projected':None,'overlay':None} for r in full['forecasts']] == ablated['forecasts']
    assert all(r['local'] == r['projected'] for r in full['forecasts'])
    assert [r['at'] for r in full['forecasts'] if not r['projected']] == [163,281,436,437,438]
    assert [r['at'] for r in full['forecasts'] if r['projected'] and not (r['overlay'] or r['exact'])] == [318,418]
    assert [l['step'] for l in full['linked'] if l['beyond'] is not None] == [96]
    full['ablation'] = {'imported':0,'locallyCorrect':sum(r['local'] is True for r in ablated['forecasts'])}
    out = HERE/'native.json'
    if args.write:
        with out.open('x') as f:
            json.dump(full,f,indent=1)
            f.write('\n')
    else:
        assert json.loads(json.dumps(full)) == json.loads(out.read_text())
    print(full['counts'],len(full['linked']),full['ablation'])
