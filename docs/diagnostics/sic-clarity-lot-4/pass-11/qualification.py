"""Generate candidate reviews from the audited journals without installing signatures.

python3 qualification.py [--historical] > candidates.jsonl
--historical limits the export to the 1,935 historical regressions, including
unchanged text with a different decision context. All numbers are global,
1-based except evidence 0 (initial board). Join to the immutable journal by
the SHA-256 of the full JSONL line, including its trailing newline.
"""
import gzip, json, hashlib, re
from collections import Counter
from matrices import here,old,read,rebuild,previous,v,history as old_losses
from argparse import ArgumentParser

def digest(text):
    return hashlib.sha256(text.encode()).hexdigest()

def export(historical=False):
    source=read(here/'source.json')
    review=read(here/'decisions.json')
    summary=read(here/'summary.json')
    jobs=read(here/'receipts.json')
    for g,rules in review.items():
        before,rows=rebuild(g,json.loads(gzip.decompress((here/'pairs'/(g+'.json.gz')).read_bytes())))
        history=old_losses(g)
        job=next(j for j in jobs if g in j['games'])
        visible=job['bits'][g]['bits']
        for k,prior in enumerate(previous(g)):
            selected=(prior-set(rules['drop'][k]))|set(rules['add'][k])
            for n,r in enumerate(rows,1):
                original=next((why for why,lists in history.items() if n in lists[k]),None)
                if historical and not original:continue
                if not historical and n not in selected:continue
                legacy,composed=r[3][k]
                yield dict(lot=4,game=g,sequence=n,level=r[0],local=r[1],field=['reason','expectation','result'][k],
                    sourceSha=source['sha'],run=source['run'],job=summary[g]['job'],criterion=r[2],
                    legacyHash=digest(legacy),composedHash=digest(composed),rowSha256=r[5],
                    evidenceActions=r[4],eligibleAfterReview=n in selected,
                    prewritten=visible[(n-1)*3+k]=='0',historicalLoss=original,
                    changedSincePass10=composed!=before[n-1][3][k][1],
                    legacy=legacy,composed=composed)

def certificates():
    for g in read(here/'decisions.json'):
        for r in json.loads(gzip.decompress((here/'certificates'/(g+'.json.gz')).read_bytes())):
            yield (g,r['sequence'],r['field']),r

def validated():
    # Join on exact location only after matching the frozen line, sentence
    # and public observations in prepare.mjs. Do not apply any signature.
    certs=dict(certificates())
    signatures=set()
    counts=Counter()
    for r in export():
        g,n,k=r['game'],r['sequence'],r['field']
        c=certs.pop((g,n,k))
        for h in ['signature','clauseShape','beforeHash']+(['afterHash'] if k=='result' else []):
            assert re.fullmatch('[0-9a-f]{64}',c[h])
        assert bool(c.get('after'))==(k=='result')
        assert c['signature'] not in signatures
        signatures.add(c['signature'])
        records=v.registry.get(g,{}).get(k,[])
        prior=records[n-1] if n<=len(records) else None
        status='current' if prior==c['signature'] else 'different' if prior else 'missing'
        assert r['prewritten']==(status!='current')
        counts[status]+=1
        counts['historical']+=bool(r['historicalLoss'])
        yield {**r,**c,'registryStatus':status}
    assert not certs and len(signatures)==read(here/'artifacts.json')['qualification']['linked']
    assert counts==read(here/'registry-status.json')

if __name__=='__main__':
    ap=ArgumentParser(description=__doc__)
    ap.add_argument('--historical',action='store_true')
    ap.add_argument('--certificates',action='store_true')
    ap.add_argument('--new-losses',action='store_true',help='White in pass 10 and orange in pass 11')
    args=ap.parse_args()
    if args.historical and args.new_losses:ap.error('Use one period per export')
    losses={(g,n,k) for g,s in read(here/'summary.json').items() for slot in ['lostSame','lostEdited']
            for k,col in zip(['reason','expectation','result'],s[slot]) for n in col}
    for record in (validated() if args.certificates else export(args.historical)):
        if args.historical and not record['historicalLoss']:continue
        if args.new_losses and (record['game'],record['sequence'],record['field']) not in losses:continue
        print(json.dumps(record,ensure_ascii=False,separators=(',',':')))
