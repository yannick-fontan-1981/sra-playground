"""Generate candidate reviews from the audited journals without installing signatures.

python3 qualification.py [--historical] > candidates.jsonl
--historical limits the export to the 629 historical regressions, including
unchanged text with a different decision context. All numbers are global,
1-based except evidence 0 (initial board). Join to the immutable journal by
the SHA-256 of the full JSONL line, including its trailing newline.
"""
import gzip, json, hashlib
from verify import here,old,read,rebuild,previous
from argparse import ArgumentParser

def digest(text):
    return hashlib.sha256(text.encode()).hexdigest()

def export(historical=False):
    source=read(here/'source.json')
    review=read(here/'decisions.json')
    summary=read(here/'summary.json')
    recheck=read(old/'recheck.json')
    jobs=read(here/'receipts.json')
    for g,rules in review.items():
        before,rows=rebuild(g,json.loads(gzip.decompress((here/'pairs'/(g+'.json.gz')).read_bytes())))
        history=recheck.get(g,{})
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
                    changedSincePass4=composed!=before[n-1][3][k][1],
                    legacy=legacy,composed=composed)

if __name__=='__main__':
    ap=ArgumentParser(description=__doc__)
    ap.add_argument('--historical',action='store_true')
    for record in export(ap.parse_args().historical):
        print(json.dumps(record,ensure_ascii=False,separators=(',',':')))
