"""Compare observed controls on the published origin to qualified Chromium output.
Pass the directory of the ordinary workflow totals and the live reports directory.
No private credentials, session identifiers or user access records are exported.
"""
import argparse
import hashlib
import json
from pathlib import Path
import re

def read(f):
    return json.loads(f.read_bytes())

def normalized(obj):
    # The same public frame has a different session name in every browser.
    if isinstance(obj, str):
        return re.sub(r'sra-v6-[a-f0-9-]+:epoch:', 'session:epoch:', obj)
    if isinstance(obj, dict):
        return {k: normalized(v) for k, v in obj.items()}
    if isinstance(obj, list):
        return [normalized(v) for v in obj]
    return obj

def digest(obj):
    return hashlib.sha256(json.dumps(normalized(obj), ensure_ascii=False, sort_keys=True, separators=(',', ':')).encode()).hexdigest()

def compare(prior, live):
    assert live['verified'] and not live['errors'] and live['plan'] == 'sic'
    assert prior['verified'] and not prior['errors']
    assert live['url'].startswith('https://sra-playground.yannick-fontan.chatgpt.site/?game=')
    assert live['levels'][0] == 'Level 1 · completed'
    names = ['game','solved','verdict','entryScripts','levels','actions','actionCounts','counts',
             'recoveries','coverage','composed','orange','absent','rows','links','targets','proofs']
    for key in names:
        if normalized(prior[key]) != normalized(live[key]):
            if isinstance(live[key], list):
                for i,(a,b) in enumerate(zip(prior[key],live[key])):
                    if normalized(a) != normalized(b):
                        print(live['game'],key,i,'differ',[(k,digest(a[k])[:8],digest(b[k])[:8]) for k in a.keys() & b.keys() if normalized(a[k])!=normalized(b[k])] if isinstance(a,dict) else '')
                        break
            raise AssertionError((live['game'], key))
    assert all(link['verified'] for link in live['links'])
    return dict(game=live['game'], url=live['url'], source=live['sha'], qualification=prior['sha'],
                chromium=live['chromium'], entry=live['entryScripts'], solved=live['solved'], actions=live['actions'],
                counts=live['counts'], resets=live['recoveries'], levels=live['actionCounts'],
                summary=live['coverage'], white=live['composed'], orange=live['orange'], absent=live['absent'],
                verdict=live['verdict'], commandsAndFields=digest(live['rows']),
                proofTargets=[x['sequence'] for x in live['targets']], links=len(live['links']),
                linkDestinations=digest(live['links']), proofs=len(live['proofs']), visibleBoards=digest(live['proofs']),
                start=live['start'], replayEnd=live['replayEnd'], end=live['end'])

if __name__ == '__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('qualified',type=Path)
    parser.add_argument('live',type=Path)
    args=parser.parse_args()
    data=[]
    for path in sorted(args.live.glob('*-ordinary.json')):
        data.append(compare(read(args.qualified/path.name),read(path)))
    assert data
    print(json.dumps(data,indent=2,ensure_ascii=False))
