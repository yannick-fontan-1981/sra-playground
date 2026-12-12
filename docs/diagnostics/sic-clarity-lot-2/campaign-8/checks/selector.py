"""Localize the next unresolved selector observations without assigning a rule."""
import gzip
import json
import sys

def compare(r):
    s = r['summary']
    f = s['choice']['facts']
    (a,b) = (r[k]['frame'] for k in ('publicBefore','publicAfter'))
    ink = f['display']['highlightInk']
    changes = [(i+1,j+1,v,w) for j,(p,q) in enumerate(zip(a,b,strict=True))
               for i,(v,w) in enumerate(zip(p,q,strict=True)) if v!=w]
    old, = [v[:2] for v in changes if v[2]==ink]
    new, = [v[:2] for v in changes if v[3]==ink]
    assert list(old)==[x+1 for x in f['cursor']]
    return dict(sequence=r['sequence'],level=r['level'],source=r['sourceSha'],criterion=s['choice']['criterion'],
                known=f['knownSelector'],command=f['command'],highlightInk=ink,old=old,new=new,
                extra=[c for c in changes if ink not in c[2:]],changed=len(changes),
                beforeHash=r['decisionRef'][-16:],afterHash=s['reasoning']['evidenceRef'][-16:])

with gzip.open(sys.argv[1]) as stream:
    measurements=[]
    for row in map(json.loads,stream):
        if row['kind']!='action': continue
        if row['sequence']>37: break
        if row['summary']['choice']['facts'].get('mode')=='cycle':
            measurements.append(compare(row))
    print(json.dumps(dict(measurements=measurements,newAdmissions=0),indent=2))
