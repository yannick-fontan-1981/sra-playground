"""Compare just the five ordinary runs with their frozen v390 source projections."""
import json, pathlib, sys
game=sys.argv[1]
here=pathlib.Path(__file__).parent
report=json.load(open(sys.argv[2]+'/'+game+'-ordinary.json'))
old=[x for x in json.load(open(sys.argv[3]+'/fields.json')) if x['game']==game]
new={ (x['n'],x['field']):x for x in json.load(open(here/'fields.json')) if x['game']==game }
assert report['verified'] and not report['errors'] and report['absent']==0
assert all(l['verified'] for l in report['links'])
jumps={x['sequence']:x['linked'] for x in report['targets']}
counts=[0,0,0]
for a,b in zip(old,report['rows'],strict=True):
    n=b['sequence']
    assert (a['n'],a['level'])==(n,b['level'])
    primary=[x for x in b['fields'] if not x['recovery']]
    for f,s in zip(a['fields'],primary,strict=True):
        key=(n,s['field'])
        assert s['field']==f['field']
        before=f['display']
        if key in new:
            entry=new[key]
            assert before['status']=='prewritten' and entry['level']==a['level']
            assert s['variant']=='exact-'+entry['signature'] and s['text']==entry['text'] and s['text']!=before['text']
            assert s['status']=='composed_qualified' and s['color']=='rgb(227, 225, 223)' and not s['orange']
            assert jumps[n], (key,'no proof links')
            counts[0]+=1
        else:
            assert s['status']==before['status'],(game,key,s['status'])
            assert s['text']==('Prewritten explanation · ' if s['orange'] else '')+before['text'],(game,key)
            counts[1 if s['orange'] else 2]+=1
    if (game=='LS20' and n in (114,116,118,155,157,159,170,174)) or (game=='SS09' and n in (528,529,530,539,540,541)):
        print('NEXT',game,n,a.get('criterion'),[s['field'] for s in primary if s['orange']])
assert counts[0]==len(new)
print('PANEL',game,counts,report['actionCounts'],len(report['links']),report['counts'],report['recoveries'])
