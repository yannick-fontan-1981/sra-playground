"""Audit reviewed walks and contacts from L1. No selection by a score.
Use the three SS reader ZIPs. Add --rendered followed by the three
verified ZIPs to require Chromium and confirm the fields independently.
"""
import argparse
from collections import Counter
import json
import re
from pathlib import Path
from runpy import run_path
import zipfile

here = Path(__file__).parent
prior = run_path(str(here/'verify-c5-b.py'))
labels = prior['LABEL']
approaches = {
    'SS06': [17,18,*range(24,33)],
    'SS08': [*range(7,12),223,224,225,297,298,360,361,365,366,367],
    'SS09': [10,18,19,*range(24,33),43,47,48,52,53,55,56,57,60,61,63,64,65,87,95,103,124,125,126,127]
}
walks = {'SS08':[45,48,50], 'SS09':[72,371,*range(373,379),380,386,387,388,390,392,393,395,478,*range(510,517),518]}
contacts = {'SS08':[363], 'SS09':[50,381,479,501]}
review = {(g,n):role for role,gs in [('alignment',approaches),('walk',walks),('contact',contacts)]
          for g,ns in gs.items() for n in ns}
def distance(a,b):
    return sum(abs(u-v) for u,v in zip(a,b,strict=True))

def verify(r, text, role, seen):
    choice = r['summary']['choice']
    assert r['decision']['resolutionEvidence']['choice'] == choice
    f = choice['facts']
    t = choice['capturedAt']
    assert t['observationRef'] == r['decisionRef'] and t['sequence'] + 1 == r['sequence']
    assert t['level'] == r['level'] and t['stepIndex'] == f['index']
    assert f['command'] == 'ACTION'+str(r['command']['id'])
    assert f['selection']['method']=='ordered_admissible' and not f.get('revision')
    end = f['target'] if role=='contact' else f['to']
    axis = [a-b for a,b in zip(end,f['from'],strict=True)]
    witness, = [d for d in f['directions'] if d['axis']==axis and d['action']==f['command']]
    assert witness['evidence'] in choice['evidence'] and seen[witness['evidence']] < r['sequence']
    assert distance(f['from'],end)==1
    # Independent visual registration for this held-out sample only. Confirm
    # each cross on the pre-command bitmap before reading the neighbouring tile.
    def tile(cell):
        x,y=cell
        return [r['publicBefore']['frame'][2+3*y+i//3][2+3*x+i%3] for i in range(9)]
    body = tile(f['from'])
    assert all(body[i]==f['actor'] for i in (1,3,4,5,7) if body[i]!=0)
    assert body.count(f['actor'])>=4
    prefix = re.match(r'The return of action (\d+) supported the prediction\. ', text)
    if prefix:
        previous = choice['continuation']
        assert int(prefix[1])==previous['action']<r['sequence']
        assert previous['matched'] is True and previous['guard']
        assert seen[previous['observationRef']]==previous['action']
        text=text[prefix.end():]
    cmd=labels[r['command']['id']]
    if role!='contact':
        assert text.startswith(cmd+' should move the ')
    if role=='alignment':
        p=f['alignment']
        assert choice['criterion']=='actors.prepare_transfer_alignment'
        aim=lambda cell:min([40]+[distance(cell,goal) for goal in f['unoccupied']])
        assert aim(p['stance'])-aim(p['destination'])==p['gain']>0
        assert len(set(tile(p['mirror'])))>1
        left=f['planned']-f['index']-1
        assert (left==0)==(end==p['stance'])
        coords=[end]+([p['stance']] if left else [])+[p['mirror'],p['destination']]
        assert 'may redirect' in text and f"at least {p['gain']} cell" in text
        assert (f'{left} command' in text if left else ', so the reflector' in text)
        facts=dict(mirror=p['mirror'],launch=p['stance'],landing=p['destination'],gain=p['gain'],after=left)
    else:
        p=f['contact']
        assert p['at']==f['target'] and distance(p['at'],p['stance'])==1
        assert p['at'] not in [a['cell'] for a in f['actors']]
        assert p['rowLength']==1 and not p['withdrawal']
        assert choice['criterion']=='actors.test_reachable_object_response'
        if role=='contact':
            assert p['stance']==f['from'] and f['planned']==f['index']+1
            assert f'Check whether {cmd} moves the object or the piece enters' in text
            coords=[f['from'],end,end]
        elif end==p['stance']:
            follow=f['next']
            assert follow['actor']==f['actor'] and follow['from']==end and follow['contact']==p['at']
            assert text.endswith('with '+labels[int(follow['command'][6:])]+'.')
            coords=[end,p['at']]
        else:
            assert 'to test the contact' in text
            coords=[end,p['stance'],p['at']]
        facts=dict(stance=p['stance'],target=p['at'],mask=tile(p['at']))
    assert prior['coordinates'](text)==coords
    return dict(level=r['level'],role=role,actor=f['actor'],observedAt=seen[witness['evidence']],to=end,**facts)

def audit(args):
    panels=prior['rendered'](args.rendered,review) if args.rendered else {}
    result={}
    for path in args.files:
        with zipfile.ZipFile(path) as z:
            fields={x['n']:x for x in json.load(z.open('fields.json'))}
            g=fields[1]['game']
            seen={}
            if panels:
                sha,final,browser=panels[g]
                assert sha.strip()==z.read('source.sha').strip()
            for line in z.open('run.jsonl.audit.jsonl'):
                r=json.loads(line)
                if r['kind']!='action':continue
                n=r['sequence']
                if (g,n) in review:
                    why=fields[n]['fields'][0]
                    text=why['options'][0]['text']
                    assert text!=why['legacy']
                    try:
                        item=verify(r,text,review[g,n],seen)
                    except Exception as e:
                        raise ValueError((g,n)) from e
                    if panels:
                        for i,f in enumerate(fields[n]['fields']):
                            assert f['legacy']==final[n][i]['legacy'] and f['options']==final[n][i]['options']
                            assert browser[n][i][2].removeprefix('Prewritten explanation · ')==final[n][i]['display']['text']
                        assert browser[n][0][1:]==['composed_qualified',text,'rgb(227, 225, 223)']
                    result.setdefault(g,{})[n]=item
                ref=(r['receipt'].get('nativeCheck') or {}).get('observationRef')
                if ref:seen[ref]=n
    assert {(g,n) for g,items in result.items() for n in items}==set(review)
    if args.out:args.out.write_text(json.dumps(result,separators=(',',':'))+'\n')
    print('Verified',dict(Counter(review.values())))

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('files',nargs='+')
    parser.add_argument('--out',type=Path)
    parser.add_argument('--rendered',nargs='+')
    audit(parser.parse_args())
