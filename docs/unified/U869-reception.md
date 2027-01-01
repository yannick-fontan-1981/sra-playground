# U869a · Que peut-on mesurer quand la commande a fini de s’exécuter ?

[H → K](U850-distillation.md) · [Apprentissage](U860-apprentissage.md) · [Fiche DICO](distillation/DICO.md) · [Dernier K instruit](U868-resultats.md)

**Examen de 212 commandes historiques de H**, sur cinq départs de développement autorisés. Chaque appel rejoue les commandes fixées, contrôle l’empreinte et compare les deux images stables et les menus. Les questions, prévisions et révisions de H restent du côté de l’examinateur. Aucun accès supplémentaire de K, aucune nouvelle donnée individuelle du jury. Le protocole permet de comparer les faits annoncés à leurs effets visibles. L’examen ne lit pas les images intermédiaires.

## DICO, une information peut disparaître avant la lecture

Sur 62 commandes, 27 réduisent la taille de la partition visible sans réduire la liste d’hypothèses. Six accordent le crédit, dont quatre avant la tentative terminale prévue, aux commandes 13, 22, 33 et 46. Pour les **29 autres**, on peut retrouver la conclusion de H en comparant les candidats avant et après, sans lire sa mesure. Neuf fois il reste l’intérieur de la question et vingt fois son complément.

- Les 29 questions conservent le menu, la partition et la couleur à chaque point interrogé. Quatre pixels changent ailleurs à chaque fois.
- Commande, menu de retour et paires de couleurs modifiées dans l’ordre de lecture donnent une seule classe et au moins neuf erreurs. Les coordonnées exactes des quatre différences distinguent neuf classes. Quatre mêlent les deux conclusions, sur vingt questions. Même le meilleur choix constant dans chaque classe commet au moins **six erreurs**.
- Aux commandes 1 et 18, le même clic produit les quatre mêmes changements. Les deux révisions vont de huit possibilités à quatre, dans des sens opposés. La borne est la somme des effectifs minoritaires par classe, sur ces seules données.

Les états entiers, les épisodes et les historiques ne sont pas identifiés entre eux. Une autre expérience, le contexte ou une commande de contrôle pourraient apporter l’information. L’accès de H aux changements transitoires dans [diagnosis](../../src/gsa/factors/diagnosis.mjs) fait de la persistance du signal une hypothèse à tester. Les contrats de réception restent ceux de [trial](../../scripts/unified/transmission/trial.mjs).

## Sous une même compétence historique, quatre besoins différents

| Départ | Commandes H | Crédits perdus au retrait historique | Crédits K à la référence | Besoin constaté |
|---|---:|---:|---:|---|
| MEMO | 60 | 6 | 2 | Rappeler l’antécédent d’une observation et décider quand le réutiliser |
| REWI | 18 | 6 | 0 | Retenir une présentation temporaire et comparer après restauration |
| SEQN | 47 | 5 | 0 | Faire progresser plusieurs suites par un même préfixe |
| THER | 25 | 5 | 0 | Faire coïncider des quantités de deux axes avec des actions à effet étendu |

H termine six niveaux sur chacun. Les retraits portent sur le mécanisme historique entier. La feuille de route retient les différences de réception avant tout nouvel enseignement.

1. REWI rend exactement la même image et le même menu au premier geste des six niveaux. H consigne ensuite 5, 7, 9, 11, 13 puis 15 apparitions. Un simple détecteur de changement stable manque les six présentations.
2. SEQN fournit une, deux, deux, trois, trois puis trois suites. Le partage anticipé à l’ouverture économise respectivement zéro à cinq opérations dans le modèle de H. Le calcul de partage et le bénéfice en jeu restent à éprouver séparément côté K.
3. THER présente trois à sept chemins. Les deux sommes annoncées concordent à chaque niveau et valent 4, 6, 10, 9, 14 et 14. Sur les 19 gestes sans crédit, **44 des 44 sites prévus changent de couleur au centre**. Les six changements de niveau sont exclus de cette lecture. Le contrôle ne vérifie pas à lui seul l’absence d’effets hors de ces sites.

## Suite fixée avant intervention

Éprouver d’abord sur THER la portée du principe de quantité de [MIND](distillation/MIND.md). Inférer les domaines locaux et les contributions à des contraintes communes, confronter plusieurs étendues de l’effet au retour. Comparer un plan qui mesure au passage à un plan simplement réalisable. Garder SEQN et MEMO dans le suivi de la composition et de la mémoire. Pour DICO et REWI, expérimenter séparément en C la décision de se fier ou non à un canal qui efface certaines distinctions. Aucune reprise des réponses de H dans les calculs de K.

## Reproduction

```
node scripts/unified/transmission/observation-loss.mjs --replay
node scripts/unified/transmission/itinerary-faculty.mjs --replay
```

[Réceptions](evidence/U869a-reception.json.gz) et [itinéraires](evidence/U869a-itineraries.json.gz) sont vérifiés par recalcul. Empreintes des objets non compressés `828c0131b80028a5dedb092ac65fd687077dae0f4a2a8403217369f910c094e1` et `5a64b041dd3504a695b388c5702d23cf0915e8b6fe5e84ed628b3e7519fc4372`. Le second relevé conserve les questions historiques pour rendre l’examen reproductible. Ces archives sont hors des entrées du joueur. La référence de développement demeure **21 jeux sur 40 et 153 niveaux sur 270**.
