"""Fabriquer la vue locale autonome avec les seules tables contrôlées de F."""
import csv,json
from pathlib import Path
p=Path(__file__).parent
def read(n):
    with (p/n).open(encoding='utf8',newline='') as f:return list(csv.DictReader(f))
def notes(n,fields):
    return {r[fields[0]]:[r[k] for k in fields[1:]] for r in read(n)}
history=notes('../inventaire/preuves.csv',['critere','relation_examinee','limite','repere'])
history.update(notes('amorce.csv',['Critère','Attente','Contrôle','Repère']))
sample={r['critere']:[r['attente_candidate'],r['experience'],r['repere']] for r in read('extraits.csv') if r['attente_candidate']}
cases={}
for r in read('desaccords-138.csv'):
    cases.setdefault(r['critere'],[]).append([r[k] for k in ['repere','positif_proche','motif_natif','question_a_isoler']])
data=[]
for r in read('catalogue-609.csv'):
    k=r['critere']
    group='lot' if k in sample else 'historique' if k in history else 'suite'
    a,b,t=sample.get(k,history.get(k,['','',r['repere']]))
    data.append(dict(k=k,group=group,a=a,b=b,t=t,g=r['jeux'],neg=int(r['controles_negatifs']),
        total=int(r['gestes']),n=int(r['niveaux']),lecture=int(r['lectures']),
        q=r['question'],fields=r['champs'],cases=cases.get(k,[])))
assert [sum(r['group']==g for r in data) for g in ('lot','historique','suite')]==[138,112,359]
for r in read('sans-identifiant.csv'):
    code=r['repere'].split()[0]
    data.append(dict(k=r['repere']+' · '+str(r['famille']),group='sans',a='',b='',t=r['repere'],
        g=code+'=1',neg=int(r['verdict_natif']=='False'),total=1,n=1,lecture=0,
        q=r['question'],fields='',cases=[],expected=r['attente_du_resume'],observed=r['retour_natif'],
        status={'True':'positif','False':'négatif','':'sans verdict'}[r['verdict_natif']],reason=r['motif_natif']))
html=(p/'catalogue-modele.html').read_text(encoding='utf8').replace('/*DONNEES*/[]',json.dumps(data,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c'))
(p/'catalogue.html').write_bytes(html.encode())
