"""Check all three channels against the two frozen versions. Print the displayed triplets."""
from pathlib import Path
import json,gzip,hashlib,sys
from collections import Counter

here=Path(__file__).resolve().parent
root=here.parent
viewer=Path(sys.argv[1])
dest=Path(sys.argv[2])
def sha(b):return hashlib.sha256(b).hexdigest()
def read(p):return json.loads(p.read_bytes())
def corpus(n):return json.loads(gzip.decompress((viewer/f'reviews-c{n}.json.gz').read_bytes()))
def write(name,v):(dest/name).write_text(json.dumps(v,indent=2,ensure_ascii=False)+'\n')
archive=(viewer/'reviews-c13.json.gz').read_bytes()
current=corpus(13)
assert current['sourceSha']==(viewer/'source.sha').read_text().strip()
plan=read(root/'readings.json')
decisions=read(root/'verdicts.json')
claims={(v['game'],v['sequence'],v['channel']):v for v in decisions}
labels={'reason':'Why','expectation':'Check','result':'Observed'}
present,absent={},{}
rows={}
for r in current['comparisons']:
    g,n=r['game'],r['sequence']
    k=f'{g}/{n}'
    assert k not in present
    present[k]=[f for f in labels if r['fields'][f].get('candidate') is not None]
    gaps=[f for f in labels if f not in present[k]]
    if gaps:absent[k]=gaps
    fields=[f for f in labels if r['fields'][f]['decision']=='admit']
    assert set(fields)==set(plan[g][str(n)])
    if fields:
        assert len(fields)==2
        rows[g,n]=r
assert len(rows)==55 and len(present)==130
total=sum(map(len,present.values()))
assert total+sum(map(len,absent.values()))==390
write('candidate-fields.json',present)
write('candidate-absence.json',dict(corpusSha256=sha(archive),sourceSha=current['sourceSha'],comparisons=len(present),absent=absent))
cases=read(viewer/'field-review-viewer.json')['cases']
by_id={(r['game'],r['sequence']):r for r in cases}
assert len(by_id)==3888
orange={k:[f for f,x in v['expected'].items() if x['status']=='prewritten'] for k,v in by_id.items()}
hist=Counter(map(len,orange.values()))
assert hist=={0:2728,1:1025,2:135}
def decisive(stage):
    moments=[(g,t) for g,steps in corpus(stage)['traces'].items() for t in steps]
    assert len(moments)==1120 and all(t['hasDynamicTriplet'] and t['sourceChoiceRetained'] and t['priorEvidenceLinked'] for _,t in moments)
    if stage==13:assert all(t['allChannelsQualified']==(not orange[g,t['sequence']]) for g,t in moments)
    return sum(t['allChannelsQualified'] for _,t in moments)
ids={(g,t['sequence']) for g,steps in current['traces'].items() for t in steps}
initial=read(root.parent/'campaign-12/checks/proofs.json')['display']['doubleOrange']
assert len(initial)==190
assert set(rows)=={(r['game'],r['sequence']) for r in initial if r['decisive']}|{('COLM',56),('BP35',311)}
def selection(i):
    return [dict(game=g,sequence=n,level=by_id[g,n]['level'],fields=fs,decisive=(g,n) in ids)
            for (g,n),fs in sorted(orange.items()) if len(fs)==i]
double=selection(2)
single=[r for r in selection(1) if r['decisive']]
assert not any(r['decisive'] for r in double) and len(single)==318
by_channel=Counter(r['fields'][0] for r in single)
assert by_channel==dict(reason=74,expectation=12,result=232)
all_orange=Counter(f for fs in orange.values() for f in fs)
assert all_orange==dict(reason=425,expectation=109,result=761)
display=dict(decisiveWhiteC12=decisive(12),decisiveWhiteC13=decisive(13),
             orangeFieldsPerAction={i:hist[i] for i in range(4)},fullyOrange={},
             doubleOrangeDecisive=0,doubleOrange=double,singleOrangeDecisive=single,
             singleOrangeDecisiveByField=by_channel,orangeByField=all_orange,
             whiteByField={k:3888-v for k,v in all_orange.items()})
assert (display['decisiveWhiteC12'],display['decisiveWhiteC13'])==(749,802)
def cell(t):return t.replace('|',r'\|').replace('\n','<br>')
print('# Les 55 gestes de C13 dans le panneau anglais')
print()
print('Chaque ligne reprend le texte affiché. Pour chaque geste, deux champs sont admis et le troisième garde son texte et sa signature. Les 75 autres gestes de la [relecture](readings.json) servent de contexte.')
print()
print('[Bilan](BILAN.md) · [Signatures et preuves](verdicts.json) · [Champs restants](checks/proofs.json)')
count=Counter()
for g in ['UPST','COLM','BP35','SS07','CWSE','M0R0','CGWL','COMB']:
    print(f'\n## {g}')
    for n in sorted(i for game,i in rows if game==g):
        r=rows[g,n]
        context='décisif' if (g,n) in ids else 'complément demandé'
        print(f'\n### Niveau {r["level"]} · A{n} · {context}\n')
        print('| Champ | C12 | C13 |\n|---|---|---|')
        for f,label in labels.items():
            t=r['fields'][f]
            former,now=[t[k]['text'] for k in ['previousDisplay','display']]
            assert by_id[g,n]['expected'][f]['text']==now
            if t['decision']=='admit':
                v=claims.pop((g,n,f))
                assert sha(now.encode())==v['composedHash']
                assert by_id[g,n]['expected'][f]['variant']=='exact-'+v['signature']
                count[f]+=1
                cell13=cell(now)
            else:
                assert former==now
                cell13='Conservé'
            print(f'| {label} | {cell(former)} | {cell13} |')
assert not claims and count==dict(reason=48,expectation=17,result=45)
write('proofs.json',dict(display=display,admitted=count,reviewed=130,optionalCandidates=total,absent=390-total))
