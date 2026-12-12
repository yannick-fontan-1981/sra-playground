"""Vérifier la couverture du corpus de décisions et construire les tables à examiner."""
from pathlib import Path
from collections import Counter,defaultdict
import gzip,json,sys
from extraire import F,ROOT,HERE,read,save

def tag(r):
    return f"{r['jeu']} L{r['niveau']} A{r['geste']}"

def run():
    index=F.read_source(ROOT,'projection-exact-proof')
    report=F.read_source(ROOT,'official-report')
    games,ops,_,criteria=F.index_f(report,index)
    ex=read(HERE/'extraits.csv')
    extra=read(HERE/'comparaisons.psv','|')
    supplements=[r for r in ex if r['role'].startswith('autre')]
    F.check(len(extra)==44 and [r['repere'] for r in extra]==[r['repere'] for r in supplements],'44 comparaisons')
    refs={r['critere']:r['repere'] for r in ex if r['role'].startswith('témoin')}
    save('comparaisons.csv',[dict(critere=s['critere'],temoin=refs[s['critere']],**r,
        motif=s['motif_archive'],retour=s['retour_archive'],preuve=s['empreinte']) for s,r in zip(supplements,extra)])
    pending={r['critere'] for r in read(HERE/'a-retrouver.csv')}
    original={(l['jeu'],int(l['niveau']),int(a[1:])) for l in read(HERE/'niveaux.csv') for a in l['lectures'].split()}
    reviewed={f"{c} L{n} A{i}" for c,n,i in original}|{r['repere'] for r in extra}
    F.check(len(reviewed)==305,'lectures')
    rows=[json.loads(b) for b in gzip.open(HERE/'faits-f.jsonl.gz','rb')]
    F.check(len(rows)==len(ops),'longueur')
    grouped=defaultdict(list)
    bylevel=defaultdict(list)
    for key,r in zip(sorted(ops),rows):
        op=ops[key]
        F.check((r['jeu'],r['geste'])==key and r['niveau']==op['level'] and r['critere']==op['criterion']
              and r['preuve']==op['locations']['executed']['sha256'],key)
        grouped[r['critere']].append(r)
        bylevel[r['jeu'],r['niveau']].append(r)
    F.check(len(bylevel)==708 and len(grouped[None])==636 and set(grouped)-{None}==set(criteria), 'périmètre')
    F.check({k for k,v in grouped.items() if k and not any(tag(r) in reviewed for r in v)}==pending,'file')
    def stats(group):
        cnt=Counter(r['controle'] for r in group)
        return dict(gestes=len(group),avec_faits=sum(bool(r['faits']) for r in group),
            controles_positifs=cnt[True],controles_negatifs=cnt[False],sans_verdict=cnt[None],
            lectures=sum(tag(r) in reviewed for r in group))
    def sample(r):
        return dict(repere=tag(r),famille=r['famille'],question=r['question'],
            champs=' '.join(r['faits'] or {}),attente_du_resume=r['attente_resume'],
            verdict_natif=r['controle'],motif_natif=r['motif'],retour_natif=r['retour'],preuve=r['preuve'])
    questions={r['critere']:r['question_a_isoler'] for r in read(HERE/'questions.psv','|')}
    candidates={r['critere']:r['attente_candidate'] for r in ex if r['attente_candidate']}
    contrasts=[]
    for r in rows:
        k=r['critere']
        if k not in refs or r['controle'] is not False:continue
        positive=[s for s in grouped[k] if s['controle'] is True and s['jeu']==r['jeu']]
        other=min(positive,key=lambda s:(s['niveau']!=r['niveau'],abs(s['geste']-r['geste']),s['geste']),default=None)
        contrasts.append(dict(critere=k,attente_candidate=candidates[k],question_a_isoler=questions[k],
            **sample(r),positif_proche=tag(other) if other else '',
            meme_niveau=other['niveau']==r['niveau'] if other else '',preuve_positive=other['preuve'] if other else ''))
    F.check(len(contrasts)==71 and {x['critere'] for x in contrasts}==set(questions),'comparaisons négatives')
    save('desaccords-138.csv',contrasts)
    print('Comparaisons',len(questions),Counter(r['meme_niveau'] for r in contrasts))
    catalog=[]
    for k,g in grouped.items():
        if not k:continue
        pick=next((r for r in g if tag(r) in reviewed),g[0])
        negative=next((r for r in g if r['controle'] is False),None)
        catalog.append(dict(critere=k,statut='à lire' if k in pending else 'abordé',
            jeux=F.counts(Counter(r['jeu'] for r in g)),niveaux=len({(r['jeu'],r['niveau']) for r in g}),
            **stats(g),**sample(pick),autre_cas_negatif=tag(negative) if negative and pick!=negative else ''))
    catalog.sort(key=lambda r:(-r['gestes'],r['critere']))
    save('catalogue-609.csv',catalog)
    save('a-lire-359.csv',[r for r in catalog if r['critere'] in pending])
    save('sans-identifiant.csv',[sample(r) for r in grouped[None]])
    save('couverture-708.csv',[dict(jeu=k[0],niveau=k[1],**stats(g),
        sans_identifiant=sum(not r['critere'] for r in g),
        en_attente=' '.join(sorted({r['critere'] for r in g if r['critere'] in pending})))
        for k,g in sorted(bylevel.items())])
    print('Ensemble',stats(rows))
    print('Sans critère',stats(grouped[None]))
    print('359',stats([r for r in rows if r['critere'] in pending]))
    print('138',stats([r for r in rows if r['critere'] in refs]))
    print('Jeux et niveaux lus',len({r['jeu'] for r in rows if tag(r) in reviewed}),
          sum(any(tag(r) in reviewed for r in g) for g in bylevel.values()))
    print('Critères avec désaccord',sum(bool(r['controles_negatifs']) for r in catalog))
    print('Couverture des attentes du résumé',sum(bool(r['attente_resume']) for r in rows))

if __name__=='__main__':run()
