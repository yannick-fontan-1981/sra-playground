import json,hashlib,csv,sys
from pathlib import Path
out=Path(__file__).resolve().parent
data=[]
for path in sys.argv[1:]:
 run=json.loads(Path(path).read_bytes())
 assert run['start']==1 and run['initialCompleted']==0 and all(l['won'] for l in run['levels'])
 tickets=[t for t in run['executedTickets'] if t['level']==run['finish']]
 assert len(tickets)==run['levels'][-1]['actions'] and all(t['outcome']['matched'] for t in tickets)
 for i,t in enumerate(tickets,1):
  claims=t.get('actorPlan',{}).get('coherences',[])
  data.append(dict(jeu=run['code'],niveau=t['level'],geste=i,commande=t['action'],donnees=t.get('data'),suite=t['actionIndex']>0,
    retour=t['outcome']['observation_ref'].split(':epoch:')[-1],verdict=t['outcome']['reason'],attentes=claims))
assert len(data)==122
(out/'gestes.json').write_bytes((json.dumps(data,indent=2,ensure_ascii=False)+'\n').encode())
rules=[["C01","Correspondance","Chaque porte a un repère distinct qui correspond à son contact."],["C02","Complétude","Il reste une porte masquée et un seul contact compatible."],["C03","Symétrie","Le reflet dispose d’une origine à distance égale sur l’autre axe."],["C04","Conservation","Le total des charges et des appuis se conserve ainsi que le nombre d’acteurs et de miroirs."],["C05","Continuité","Le passage sur la plateforme se fait depuis une case voisine ou déjà occupée."],["C06","Exclusivité","Les corps restent distincts et hors des portes fermées."],["C07","Complémentarité","Les deux acteurs participent au plan."],["C08","Dépendance","L’occupation du contact commun doit rendre les plateformes disponibles."],["C09","Utilité fonctionnelle","Le trajet doit faire passer au moins un acteur sur le passage ouvert."],["C10","Progression","Les appuis déjà formés restent disponibles."],["C11","Cohérence causale","Une variation de porte doit correspondre à une variation du contact."],["C12","Cohérence temporelle","Refuser le retour à une configuration complète déjà parcourue sur ce terrain statique."],["C13","Cohérence informationnelle","Le départ du corps qui masquait une porte doit permettre d’en contrôler l’état."],["C14","Cohérence du but","Les acteurs doivent occuper toutes les destinations proposées."],["C15","Consensus","Le premier geste donne le même résultat sous les deux sens envisagés pour le piston caché."],["C16","Réciprocité","Une permutation à distance échange les occupants."],["C17","Réversibilité","Rétablir le contact après la fermeture doit rouvrir le passage."],["C18","Compensation","Le déplacement imposé à un acteur décale la chaîne sans perdre de charge."],["C19","Substitution","Le changement de porteur sur un même contact préserve l’état de la porte."],["C20","Équivalence fonctionnelle","Deux types de porteurs peuvent tenir successivement le même accès ouvert."],["C21","Composition","Chaque état de départ doit reprendre le résultat du geste précédent."],["C22","Propagation","La fermeture transmet son mouvement jusque sur la dernière case de la chaîne."],["C23","Synchronisation","Les acteurs déplacés ensemble doivent tous avoir une arrivée praticable."],["C24","Provenance","La réutilisation est liée aux observations des rôles et du mécanisme."],["C25","Persistance conditionnelle","Le passage reste disponible pour l’acteur tant que le contact est maintenu."],["C26","Déblocage","Un accès initialement inactif doit être activé avant l’entrée."],["C27","Minimalité","Hors effet distant, seules les charges à portée peuvent être déplacées."],["C28","Hiérarchie des contraintes","Le contact doit rester satisfait entre activation et entrée sur la plateforme."]]
rows=[]
for c,n,rule in rules:
 def indexes(game):return [e['geste'] for e in data if e['jeu']==game and any(q['rule']==c for q in e['attentes'])]
 a,b=indexes('SS10'),indexes('SS11')
 assert a or b
 rows.append([c,n,rule,len(a),len(b),' '.join(map(str,a)),' '.join(map(str,b))])
with (out/'coherences.csv').open('w',encoding='utf8',newline='') as f:
 w=csv.writer(f,lineterminator='\n')
 w.writerow(['code','famille','condition vérifiée','SS10 L7','SS11 L5','gestes SS10','gestes SS11'])
 w.writerows(rows)
print(len(rows),len(data),sum(bool(e['attentes']) for e in data))
