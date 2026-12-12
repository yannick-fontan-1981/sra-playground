"""Reproduce the opening question for C8 without granting any approval."""
import collections
import gzip
import json
import sys

def points(rows, ink):
    return {(x,y) for y,row in enumerate(rows) for x,value in enumerate(row) if value == ink}

def examine(row):
    step=row['summary']
    f=step['choice']['facts']
    native=row['receipt']['nativeCheck']
    before,after=[row[k]['frame'] for k in ('publicBefore','publicAfter')]
    x,y=f['cursor']
    ink=f['display']['highlightInk']
    lost=points(before,ink)-points(after,ink)
    gained=points(after,ink)-points(before,ink)
    assert (x,y) in lost and len(lost)==len(gained)==1
    u,v=next(iter(gained))
    changes=collections.Counter((a,b) for line,other in zip(before,after) for a,b in zip(line,other) if a!=b)
    src=before[v][u]
    assert src==after[y][x]
    group=points(before,src)|{(x,y)}
    moved={(a+u-x,b+v-y) for a,b in group}
    seen=points(after,src)|{(u,v)}
    unmatched={(a+x-u,b+y-v) for a,b in moved-seen}
    fixed=unmatched&(seen-moved)
    return dict(action=row['sequence'],command=f['command'],highlightInk=ink,mode=f['mode'],
                selected=f.get('active'),nativeMatch=native['matched'],guard=native['reason'],
                before=[x+1,y+1],after=[u+1,v+1],pixels=sum(changes.values()),
                surroundingInk=src,translated=len(moved&seen),unmatched=len(unmatched),
                fixedSameInk=[[a+1,b+1] for a,b in sorted(fixed)],
                changes=[[*k,value] for k,value in changes.items()],
                beforeHash=row['decisionRef'][-16:],afterHash=native['observationRef'][-16:])

with gzip.open(sys.argv[1]) as stream:
    results=[]
    for row in map(json.loads,stream):
        if row['kind']!='action': continue
        if row['sequence']>3: break
        results.append(examine(row))
    print(json.dumps(dict(source=row['sourceSha'],game=row['game'],measurements=results,admissions=0),indent=2))
