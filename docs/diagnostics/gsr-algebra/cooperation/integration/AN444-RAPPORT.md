# AN433–444 · Sélection des analogies et rôle causal des sources

**Décision AN444 · maintenir le joueur en observation.** Sur les deux séries réservées, le sélecteur C corrige dix prévisions du modèle local B et n’en dégrade aucune. Le score attribué aux sources explique deux de ces corrections, au même geste. Sur les 137 jeux, sa contribution propre est de −1. La répétition locale d’une situation observable procure le gain le plus reproductible.

[Tableau par jeu, groupe et niveau](AN444.json) · [Première série](AN442-transfer.json) · [Réplication](AN443-transfer.json) · [Expériences sur la mémoire](AN441-clock.json) · [Reprise](#reprise)

## AN433–435 · Deux épreuves figées

Deux départs au niveau 1 par jeu, avec trajectoires échantillonnées indépendamment du joueur. Plafond de 40 actions chacune. [AN433](AN433.json) a été fixé avant toute nouvelle mesure. RSRV s’est arrêté après trois gestes sans position comparable. [AN435](AN435.json) a donc réservé une autre série complète avant le calcul des scores. Elle apporte 83 positions sur RSRV. Les deux séries restent séparées. Les 137 univers sont connus, les épisodes sont nouveaux.

| Mesure | AN433 | AN435 |
|---|---:|---:|
| Jeux lancés | 137 | 137 |
| Jeux avec position comparable | 136 | 137 |
| Jeux avec une occasion de rappel | 82 | 80 |
| Actions natives | 5 359 | 5 419 |
| Positions de composants brutes | 43 137 | 44 870 |
| Positions retenues | 42 524 | 43 001 |
| Dont mouvements | 1 837 | 1 916 |
| Positions sur les 35 jeux réservés | 11 135 | 11 663 |
| Mouvements sur les 35 jeux réservés | 632 | 657 |

90 jeux distincts offrent au moins un rappel. Le dénominateur contient aussi les positions où toutes les variantes gardent B. On retire les préfixes des anciennes archives puis ceux de la première série avant la réplication. Les composants d’une même image restent corrélés. Les sommes sur deux séries ne doublent pas le nombre de groupes indépendants.

## AN436–438 · De la ressemblance à l’utilité d’une source

Le [modèle figé](AN436.json) au commit `0733b4a7c6c8053372c94087729abab667f0a2dd` réutilise les arbres AN402, les programmes vectoriels, les preuves de l’atlas et les liaisons perceptives Logos. Les 48 groupes de développement fournissent 1 157 occasions historiques dont 826 avec mouvement. Les 32 groupes réservés restent hors induction et hors calibration. Pour les scores de développement, les modèles sont entraînés sur le panneau opposé, le rappel exclut le groupe cible et les sources sans crédit appris restent neutres. Les anciens résultats AN430 ont servi au diagnostic. Ils ne constituent plus une confirmation indépendante.

1. Le [contact projeté](../../../../../src/gsa/projected-contact.mjs) compare l’emprise de l’objet, le trajet et la zone d’arrivée sur la seule image présente. Aucune couleur ne signifie « mur » par convention.
2. Le [sélecteur](../../../../../src/gsa/transfer-selection.mjs) estime la probabilité de mouvement p, puis l’exactitude conditionnelle q du vecteur en cas de mouvement. Un arrêt vaut 1 − p, un déplacement p × q. Deux arbres distincts de profondeur quatre examinent respectivement 1 845 et 2 715 coupures, chacun sous le plafond de 4 096. La sélection compare l’avantage au coût d’incertitude de la feuille et pénalise un arrêt qui sacrifierait un mouvement local plausible.
3. L’[attribution](../../../../../src/gsa/source-impact.mjs) retire successivement les votes et contre-exemples de chaque groupe en conservant les candidats et les veto locaux. Le crédit vaut la différence d’exactitude avec et sans ce groupe. Les 496 changements de réponse historiques ont changé 199 verdicts. On moyenne par préfixe puis par groupe bénéficiaire et on ajoute deux groupes neutres. Le crédit est conditionné par la loi, le type de commande, le bord, le mouvement local et la concordance des déplacements. Les groupes identifient des provenances, sans règle propre à un nom de jeu.
4. Le sélecteur ajoute le crédit moyen des sources de la règle et, en cas de désaccord sur le mouvement, la moitié du crédit de détection. Ce poids est un choix expérimental. Une substitution exige une contribution positive ou une preuve locale. Les variantes N et C gardent le même filtre, N neutralise le crédit. J relâche cette exigence de preuve. Une observation de la cible n’est lisible qu’après toutes les prévisions du geste.
5. Le témoin L réutilise un déplacement si la même image publique, la commande, la piste et l’emprise se répètent dans la même séquence et si les effets passés concordent. C peut vérifier une proposition grâce à cette observation. L couvre également les positions sans proposition de l’atlas. Y donne priorité à cette répétition puis appelle C. X fait de même avec J.

L’ancien bilan AN432 contenait 31 erreurs de classement et 27 refus. Sur ces mêmes observations, le filtre final prudent C ne récupère aucune des 58 occasions et perd une position nette. La première version sans contact projeté était neutre. Ce diagnostic explique l’ajout des témoins locaux et le maintien du test prospectif. Les effets de J et C doivent être comparés à des témoins identiques sur de nouvelles trajectoires.

### Résultats réservés

Chaque cellule indique le nombre de prévisions exactes, puis les mouvements exacts entre parenthèses.

| Variante | AN433 | AN435 |
|---|---:|---:|
| B local | 10 772 (370) | 11 300 (395) |
| Bord | 10 779 (386) | 11 283 (401) |
| D rappel direct | 10 661 (244) | 11 173 (264) |
| H filtre AN432 | 10 778 (369) | 11 307 (394) |
| M choix par mouvement seul | 10 766 (370) | 11 293 (398) |
| R classement du vecteur alternatif seul | 10 676 (242) | 11 195 (263) |
| J combinaison sans exigence de preuve | 10 773 (369) | 11 309 (399) |
| N filtre prudent sans crédit | 10 774 (371) | 11 306 (398) |
| **C filtre et crédit** | **10 774 (371)** | **11 308 (400)** |
| L répétition locale | 10 798 (391) | 11 336 (422) |
| X répétition puis J | 10 797 (389) | 11 339 (423) |
| Y répétition puis C | 10 798 (391) | 11 338 (424) |

**REGN, niveau 1, troisième geste de la réplication.** B et N prédisent [0, −4]. Une règle qui reprend une réponse antérieure à la commande propose [0, 4]. C lui donne un avantage de 0,25 et choisit le bon vecteur pour deux objets. Les sources qui soutiennent la règle appartiennent à la famille SS et à ESCT. Retirer le crédit de l’une ou l’autre laisse un avantage de 0,125 et le bon choix. Neutraliser les deux rétablit l’erreur. Les deux corrections ont le même préfixe. C’est un seul événement. Dans SWCH, deux autres substitutions restent fausses. Les quatre traces figurent dans [AN444](AN444.json), rubrique `campaigns[].evidence`.

Le gain C contre B apparaît dans HDL2 et REGN, puis dans FUIT, HDL2 et REGN. Aucun groupe réservé ne perd en total. Les intervalles descriptifs à 95 % sur 2 000 rééchantillonnages de groupes sont [0, 5] puis [0, 21] pour C contre B, [0, 0] puis [0, 6] pour C contre N. Cette concentration limite la conclusion.

### AN439–441 · Déplacer les frontières de la mémoire

[Épreuve native](AN441.json). Le moteur répète une commande déjà observée sans changement de scène avant un geste cible. Les durées choisies séparent les prévisions des lois rivales. Le juge exige le retour exact de la scène publique, le suivi du sujet et une ancre distincte restée immobile. L’identité repose sur des signatures perceptives uniques, sans accès à l’état interne.

- SS11 conserve le déplacement dans 22 interventions appariées. Chacune des 21 règles à fenêtre fixe d’AN432 rencontre un contre-exemple. Cela réfute ces fenêtres testées, sans exclure une durée supérieure ou une autre représentation du temps.
- Dans les 136 autres jeux, 32 proposent un premier couple éligible. Dans quatre cas la reprise du préfixe diverge et dans quatre autres l’insertion modifie la scène. Les 24 contrôles exploitables conservent tous le déplacement après une insertion. Cette épreuve transfère une méthode de vérification. Elle ne prouve aucune loi cumulative commune.
- [Épreuve supplémentaire](AN441-clock.json) sur 22 séquences SS11 antérieures, chacune rejouée sans insertion puis avec 13 et 32 gestes ajoutés. Sur les 44 variations, la somme hors pointage et l’inverse de la somme de pointage prédisent respectivement 32 et 20 déplacements avec les 32 derniers gestes. En suspendant le compteur quand la scène publique est inchangée, les deux prédisent 44 effets sur 44. Le principe de pause a été introduit après le diagnostic. Il reste à le découvrir automatiquement. Les deux mécanismes demeurent indiscernables et les variations partagent leurs préfixes.

### AN442–444 · Ce qui se généralise

[Première ablation complète](AN442-sources.json) et [seconde](AN443-sources.json). On reconstruit le rappel direct D après retrait d’un groupe, ce qui peut ouvrir de nouvelles candidatures. Sur 48 groupes sources, 5 aident, 8 nuisent et 35 sont neutres, puis 6 aident, 6 nuisent et 36 sont neutres. Parmi les effets non nuls de part et d’autre, le signe de l’estimation historique globale concorde 8 fois sur 13 puis 7 fois sur 12. Doubler le nombre de règles admissibles par catégorie augmente les occasions ayant une bonne réponse de 79 à 98 puis de 101 à 115. Le rappel direct gagne cinq prévisions par série et reste loin de B.

Sur les **137 jeux**, les deux séries totalisent 85 525 positions observables. B obtient 83 360 prévisions exactes. C en obtient 83 386, avec 36 corrections et dix pertes. Les pertes se répartissent entre ESCT, GIGO et SS21. N obtient 83 387. Le crédit seul a donc un bilan de −1. L atteint 83 533, avec 173 corrections sans perte mesurée. Y atteint 83 532. La cohérence d’une scène répétée est ici plus fiable que l’estimation de l’utilité des sources. Un état caché peut rompre cette cohérence.

Les critères AN397 restent contraignants. C améliore B dans les deux séries sur les deux mesures. Il manque 15 mouvements exacts face au bord puis un dans la réplication. La première série comporte aussi un jeu sans mesure. Y est exploratoire. Les décisions de déplacement sont évaluées hors contrôle du joueur et aucune expérience active n’a encore amélioré un objectif natif ouvert. Aucune nouvelle victoire ou solution alternative n’est attribuée. Aucun déploiement.

## Reprise

Node 24, depuis ce dossier. Les commandes sans écriture vérifient les reçus. Les variantes de capture et de décision doivent être rejouées pour chacun des deux drapeaux. Les scripts historiques sans nouveau drapeau conservent leur usage précédent.

```text
node an433.mjs
node an435.mjs
node an399.mjs --panels --confirm
node an436.mjs
node an438.mjs
node an441.mjs
node an441.mjs --clock
node an349-capture.mjs --an433
node an352.mjs --an433
node an399.mjs --an433
node an438.mjs --an433
node an419.mjs --an433
node an349-capture.mjs --an435
node an352.mjs --an435
node an399.mjs --an435
node an438.mjs --an435
node an419.mjs --an435
node an444.mjs
node --test --test-concurrency=2 "*.test.mjs"
```

> Reprendre feat/gsa-world-models après vérification des AGENTS.md et de la tête distante. Lire AN444-RAPPORT.md. AN445–447, comparer systématiquement la répétition locale L et le transfert, détecter une même scène sous deux états cachés et apprendre la suspension. AN448–450, attribuer le crédit par événement indépendant et relation conservée, contrôler ESCT, GIGO et SS21 et expliquer pourquoi une analogie gagne au-delà de L. AN451–453, chercher une manipulation qui dissocie la somme des déplacements de celle du repère. AN454–456, geler des essais nouveaux sur les 137 jeux et exiger une contribution positive sur plusieurs groupes au-delà de L et du bord avant tout essai actif. Conserver les contrôles AN397, aucun identifiant de jeu dans les règles, aucune décision SIC, fusion ou publication.
