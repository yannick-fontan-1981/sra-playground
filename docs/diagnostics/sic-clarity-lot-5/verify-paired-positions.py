"""Review movement checks against the forecast, and positions against public frames independently."""
import json, sys, zipfile, re, pathlib
from collections import Counter
def addresses(s):return [(int(x)-1,int(y)-1)for y,x in re.findall(r'row (\d+), column (\d+)',s)]
def actor_return(row,obs):
    assert obs['schema']=='sic.actor-relay-return.v1'
    before,after=row['publicBefore']['frame'],row['publicAfter']['frame']
    frames=row['publicAfter']['frames']
    assert len(frames)==obs['frames'] and 0<=obs['index']<len(frames)
    assert obs['beforeRef']==row['decisionRef'] and obs['afterRef']==row['receipt']['nativeCheck']['observationRef']!=obs['beforeRef']
    assert obs['command']=='ACTION'+str(row['command']['id'])
    grid=obs['grid'];p=grid['pitch'];ox,oy=grid['phase']
    def ink(board,loc):
        x,y=loc
        return Counter(board[y*p+oy+i//p][x*p+ox+i%p] for i in grid['mask'])
    result=[]
    for piece in obs['positions']:
        color,orig,dest=piece['ink'],piece['from'],piece['to']
        assert color!=grid['floor']
        start=ink(before,orig)
        assert start[color]>=len(grid['mask'])-1 and grid['floor'] not in start
        for board in (frames[obs['index']],after):
            assert ink(board,dest)==start
            if dest!=orig:assert ink(board,orig)[color]<len(grid['mask'])-1
        result.append((orig,dest))
    return result
def inspect(path):
    z=zipfile.ZipFile(path)
    fs=json.loads(z.read('fields.json'))
    rows={(r['game'],r['n']):r for r in fs}
    approved={}
    for line in z.open('run.jsonl.audit.jsonl'):
        row=json.loads(line)
        if row['kind']!='action':continue
        n=row['sequence'];r=rows[row['code'],n]; fields=r['fields']
        if r.get('criterion')!='actors.follow_required_route':continue
        obs=row['receipt']['nativeCheck'].get('observationFacts') or {}
        if obs.get('schema')!='sic.actor-relay-return.v1' or obs.get('won'):continue
        outcome=actor_return(row,obs)
        c=row['summary']['choice']
        assert c['capturedAt']['sequence']==n-1 and c['capturedAt']['observationRef']==row['decisionRef']
        assert c==row['decision']['resolutionEvidence']['choice']
        forecast=c['facts'].get('forecast') or {}
        result=fields[2]['options'][0]['text']
        expected=fields[1]['options'][0].get('text')
        assert len(outcome)==2
        ordered=[(tuple(a),tuple(b)) for a,b in outcome]
        cells=[c for a,b in ordered for c in ([a] if a==b else [a,b])]
        pred=[(tuple(x['from']),tuple(x['to'])) for x in forecast.get('actors',[])]
        names=lambda x:sorted(re.findall(r'the ([a-z ]+?) piece (?:moved|stayed)',x.lower()))
        observed=(result and ('Frame %d shows'%(obs['index']+1)) in result and addresses(result)[:len(cells)]==cells
            and len(addresses(fields[2]['legacy']))==len(cells) and Counter(addresses(fields[2]['legacy']))==Counter(cells)
            and names(fields[2]['legacy'])==names(result))
        anticipated=expected and sorted(pred)==sorted(ordered) and sorted(addresses(expected)[:len(cells)])==sorted(cells) and len(addresses(expected))>=len(cells)
        if anticipated:
            # More complex obligations need their own review.
            y=fields[1]['legacy']
            anticipated=bool(re.fullmatch(r'Check the [a-z ]+ piece at row \d+, column \d+\.',y)) and any(b in addresses(y) and a!=b for a,b in pred)
        if anticipated:
            name=re.match(r'Check the (.+?) piece at',y)[1]
            anticipated='the '+name+' piece moves from ' in expected
        if expected and c['facts'].get('relayStep') and not pred:
            projected=c['facts']['relayStep']['pieces']
            anticipated=(sorted((tuple(x['from']),tuple(x['to'])) for x in projected)==sorted(ordered)
               and sorted(addresses(expected))==sorted(cells) and fields[1]['legacy'].count('.')==1
               and any(b in addresses(fields[1]['legacy']) and a!=b for a,b in ordered))
        approved[str(n)]={'frame':obs['index']+1,'count':len(row['publicAfter']['frames']),'positions':outcome,
            'check':bool(anticipated),'observed':bool(observed),'matched':row['receipt']['nativeCheck']['matched']}
    return approved
if __name__=='__main__':
    for file in pathlib.Path(sys.argv[1]).glob('*.zip'):
        z=zipfile.ZipFile(file)
        if 'fields.json' not in z.namelist():continue
        code=json.loads(z.read('fields.json'))[0]['game']
        if not any(row.get('criterion')=='actors.follow_required_route' for row in json.loads(z.read('fields.json'))):continue
        a=inspect(file)
        print(code,len(a),sum(x['check'] for x in a.values()),sum(x['observed'] for x in a.values()))
        pathlib.Path(sys.argv[2],code+'-frames.json').write_text(json.dumps(a,separators=(',',':')))
