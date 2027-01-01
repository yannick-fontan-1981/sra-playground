# U775 · Épreuve réservée de la construction différée

[Constat de développement](U774-resultats.md) · [Générateur](../../scripts/unified/trio-draw.mjs) · [Examinateur](../../scripts/unified/trio-study.mjs) · [Bornes](../../scripts/unified/referential-limits.mjs)

**Avant toute génération.** Le pilote est celui de U774a, avec les mêmes vingt interventions. Le programme vérifie les empreintes du graphe détaché de 150 modules et des options avant de créer la première image. Un seul tirage depuis le SHA complet de ce protocole après publication. Un pilote neuf par épisode, un processus par intervention. Aucun stockage durable, exemple de solution, identifiant, ordre conseillé, demande formulée en dehors du modèle ni souvenir d’une autre partie. Aucune nouvelle donnée native.

## Changement de structure

120 bases, 20 par famille. Toutes ont trois panneaux disjoints de huit sites, contre deux ou quatre dans le tirage précédent. Deux mondes par base ont les mêmes pixels initiaux, deux rendus par monde. L’examinateur contrôle aussi l’absence de doublons exacts après permutation et déplacement des panneaux. Il ne choisit jamais les bases d’après leur difficulté. Le vocabulaire sensoriel, les interventions locales et la reconnaissance des signes restent fournis. Il s’agit d’un test de transfert de ces calculs, pas d’une découverte sans connaissances préalables.

| Famille | Variation introduite | Difficulté attendue |
|---|---|---|
| fork | Un geste peut viser deux autres sites, avec ou sans effet au contact | Prévoir une dégradation provisoire et sa réparation |
| loop | Des marques opposées produisent des effets réciproques | Plusieurs commandes équivalentes ou une cible impossible |
| geometry | Le but dépend de la place dans le voisinage, sans rapport voulu avec le signe | Substituer une propriété de position au symbole |
| distractor | Le signe est corrélé à une propriété géométrique, sauf dans un des trois groupes | Éviter une analogie séduisante mais fausse |
| sparse | Une seule origine porte un des signes, les deux conventions possibles sont la valeur constante et la dépendance au signe | Contrôler le risque d’un essai sans observation indépendante |
| delayed | Le signe et la géométrie donnent deux buts proches, avec une ou deux arrivées réalisables sous le délai | Distinguer crédit absent et transition fausse |

Le nombre de gestes disponibles, entre deux et douze selon les cas, est égal pour les deux mondes de chaque base. Pas de changement de budget interne. Les actions sont librement choisies depuis les pixels, le menu et le compteur restant. Première abstention, crédit ou échéance terminent un épisode. Aucun état du monde généré n’est importé par le pilote. Toute commande est simulée de nouveau en vérification. L’examinateur conserve le plus court trajet si la loi est donnée, puis le maximum sous les observations communes si la paire de lois est connue.

## Critères de décision

- Critère principal sur 240, couples base et loi réussis sous **les deux apparences**. Comparer model à explicit pour isoler la construction différée à silence identique. Attente de gains nets. Toute perte, même compensée ailleurs, invalide la préservation intégrale. Comparer à paid, au calcul direct, à la permutation et à la version antérieure. Mesurer l’interaction sur prior, explicit, lazy et model.
- Mesurer aussi les 120 bases intégralement et partiellement résolues, les cas où les deux vues divergent, les commandes, les abandons, les ouvertures sous contrainte, le CPU, les coûts de validation et les limites de représentation. Distinguer les bénéfices de construction du choix d’action et du score.
- Les formulations de position devraient permettre au retrait du signe de conserver un résultat sur geometry, même si le même retrait ne gagnait rien sur U773. Le faire échouer sur les signes pertinents ne suffirait pas à affirmer que le modèle choisit la bonne signification.
- Le témoin pooled est important. Il autorise les régularités soutenues par une seule origine. Vérifier si son avantage se retrouve sur des bases complètes, sur une des deux conventions seulement ou s’il s’accompagne de pertes. Une victoire sur un seul monde d’une paire ambiguë ne démontre pas l’identification de la convention.
- Une fois le verdict consulté, le tirage entier devient une archive exposée. Aucune seconde graine ni modification en fonction des échecs pour compter un gain indépendant sur le même lot.

```sh
node scripts/unified/trio-study.mjs --draw ../u-lab/U775-trios.json.gz
node scripts/unified/trio-study.mjs ../u-lab/U775-trios.json.gz
```
