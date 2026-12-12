"""SS09. Re-read the recorded choice and the pixels in order, not a cumulative pixel count.
Run on the native group, then with --rendered on the activated reader group.
"""
import argparse, json, re
from pathlib import Path
from collections import Counter

p=argparse.ArgumentParser(description=__doc__)
p.add_argument('group',type=Path)
p.add_argument('--rendered',action='store_true')
p.add_argument('--baseline',action='store_true')
args=p.parse_args()
read=lambda n:json.loads((args.group/n).read_text())
fields={r['n']:r['fields'] for r in read('fields.json')}
browser={r['n']:r['fields'] for r in read('SS09-browser.json')}
source=(args.group/'source.sha').read_text().strip()
long={85,93,101,109}
short={87,95,103}
walk={45,111,*range(481,485),*range(520,527),554}
touch={485,488,527,555}
cases=long|{n+1 for n in long}|short|walk|touch|set(range(315,322))|set(range(529,541))
seen={}
decisions={}
expected={}
hits=Counter()
for raw in (args.group/'run.jsonl.audit.jsonl').open('rb'):
    m=re.search(rb'"kind":"action".*?"sequence":(\d+)',raw[:700])
    if not m:continue
    n=int(m[1])
    if n>max(cases):break
    r=json.loads(raw)
    assert n==len(seen)+1 and r['sourceSha']==source
    seen[n]=r['receipt']['nativeCheck']['observationRef']
    if n not in cases:continue
    c=r['summary']['choice']
    assert c==r['decision']['resolutionEvidence']['choice']
    f=c['facts']
    assert c['capturedAt']['observationRef']==r['decisionRef']
    assert r['decisionRef']==seen[n-1] and f['command']=='ACTION'+str(r['command']['id'])
    steps=r['availableDecision']['proposal']['steps']
    step=steps[f['index']]
    assert step['actor']==f['actor'] and step['action']['action_ref']==f['command']
    def tile(pt,after=False):
        frame=r['publicAfter' if after else 'publicBefore']['frame']
        x,y=pt
        return [frame[2+3*y+i//3][2+3*x+i%3] for i in range(9)]
    def glyph(pt,after=False):
        return ','.join(map(str,tile(pt,after)))
    def body(pt,ink,after=False):
        return sum(tile(pt,after)[i]==ink for i in (1,3,4,5,7))>=4
    def coord(pt):
        return f'row {pt[1]+1}, column {pt[0]+1}'
    assert body(f['from'],f['actor'])
    text=fields[n][0]['options'][0]['text']
    if args.rendered:
        if n in (86,94,102,110,111):
            assert browser[n][0][1]=='prewritten'
        else:
            assert browser[n][0][1:]==['composed_qualified',text,'rgb(227, 225, 223)']
        for field,panel in zip(fields[n],browser[n],strict=True):
            assert panel[:3]==[field['field'],field['display']['status'],('Prewritten explanation · ' if panel[1]=='prewritten' else '')+field['display']['text']]
    if 'to' in f:
        assert body(f['to'],f['actor'],True) and coord(f['to']) in text, n
        vector=[a-b for a,b in zip(f['to'],f['from'])]
        assert any(d['action']==f['command'] and d['axis']==vector and d['evidence'] in c['evidence'] for d in f['directions'])
    if n in long or n-1 in long or n in short:
        a=f['alignment']
        distance=lambda p:min(sum(abs(x-y) for x,y in zip(p,t)) for t in f['unoccupied'])
        assert distance(a['stance'])-distance(a['destination'])==a['gain']
        assert len(set(tile(a['mirror'])))>1 and coord(a['mirror']) in text and coord(a['destination']) in text
        sel=f['selection']
        assert sel['method']=='ordered_admissible' and sel['selectedRank']==0 and sel['alternatives'][0]['kind']==f['kind']
        if n in long:
            third=steps[2]
            square=list(map(int,third['to'].split(',')))
            assert third['tile']==glyph(square)!=glyph(square,True) and a['gain']==14
            assert len(steps)==7 and f['index']==0
            expected[n]=(square,third['tile'],glyph(square,True))
            other,=[a for a in f['actors'] if a['ink']!=f['actor']]
            assert other['cell']==[4,9-(n-85)//8] and body(other['cell'],other['ink'])
            hits['starts']+=1
        elif n-1 in long:
            square,predicted,actual=expected[n-1]
            assert f['index']==1 and glyph(square)==actual==glyph(square,True)!=predicted
            assert steps[2]['tile']==predicted
            assert r['receipt']['nativeCheck']['matched']==(n in (86,102))
            peer,=[a for a in f['actors'] if a['ink']!=f['actor']]
            old,new=tile(peer['cell']),tile(peer['cell'],True)
            assert body(peer['cell'],peer['ink']) and body(peer['cell'],peer['ink'],True)
            corners=[i for i in range(9) if old[i]!=new[i]]
            assert corners=={86:[],94:[0,6],102:[],110:[0,2,6]}[n]
            assert all(new[i]==f['actor'] for i in corners)
            if corners:hits['changedCorners']+=1
        else:
            assert len(steps)==1 and a['gain']==2 and f['command']=='ACTION1'
    if n in (87,95,103,111):
        assert len(f['actors'])==(1 if n in (95,111) else 2)
    change=f.get('routeChange')
    if change:
        assert all(ref in c['evidence'] for ref in change['evidence'])
        pt=change['at']
        assert glyph(pt)==change['current'] and change['expected']!=change['observed']
        if change['retry']:
            assert n in long and glyph(pt)==change['expected']
            assert 'retry' in text
        else:
            assert n in short|{111} and glyph(pt)==change['observed']
            if n in short:assert 'revised the route' in text
        hits['retry' if change['retry'] else 'redirect']+=1
    if 315<=n<=321:
        refs=set(f['selection']['cause'])
        assert all(ref in c['evidence'] and ref in seen.values() for ref in refs)
        assert max(Counter(s.split(':frame:')[-1] for s in refs).values())>=3
        if not args.baseline and n>315:assert '3 identical observations prompted this revision' in text
    if n in walk|touch or 529<=n<=540:
        at=f['contact']['at']
        assert len(set(tile(at)))>1 and coord(at) in text
        if len(f['actors'])==2:
            peer,=[a for a in f['actors'] if a['ink']!=f['actor']]
            assert peer['cell']==at and body(at,peer['ink'])
            if n in (485,527):
                delta=[a-b for a,b in zip(f['from'],at)]
                assert any(d['axis']==delta and d['action']==f['command'] and d['evidence'] in c['evidence'] for d in f['directions'])
                assert body([x+y for x,y in zip(f['from'],delta)],f['actor'],True)
                if not args.baseline:assert 'away' in text and 'follows' in text
            if n in (488,555):
                assert f['command']=='ACTION5' and body(f['from'],f['actor'],True)
                if not args.baseline:assert text.count('Space moves')==2
        else:
            assert len(f['actors'])==1 and 'pattern' in text and 'may test' in text
        if 529<=n<=540:
            nxt=steps[1]
            assert nxt['tile']==glyph(at)!=glyph(at,True)
            expected[n]=(at,nxt['tile'],glyph(at,True))
            if n>=532:
                old=f['replacedContact']
                assert old['command']!=f['command'] and old['at']!=at
                assert old['evidence']==[seen[n-2],seen[n-1]]
                if not args.baseline:
                    assert (old['at'],old['previousPattern'],old['currentPattern'])==expected[n-1]
                    assert old['currentPattern']==glyph(old['at'])
                    assert 'pattern changed, so SIC cancelled the planned test' in text
                hits['replaced']+=1
    decisions[n]=text
assert set(decisions)==cases and hits['replaced']==9
if not args.baseline:
    assert hits==dict(starts=4,redirect=2,retry=3,changedCorners=2,replaced=9)
print(json.dumps(dict(source=source,verified=len(decisions),observations=hits)))
