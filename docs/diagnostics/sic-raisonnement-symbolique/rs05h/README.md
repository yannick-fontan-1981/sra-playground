# RS-05H · Quand faut-il payer pour apprendre ?

[Protocole](PROTOCOLE.md) · [Lecture des 28 règles](BCA.md) · [Campagne 111 jeux et matrices](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49157135799)

Le code du moteur a été figé au commit `7b40db50fb4c7bd44126341d73e89d85453608d3`. Les deux usages de [l'arbitrage](../../../../src/sic/inner-voice-information.ts) opèrent sur les décisions restantes du niveau. Ils ne supposent aucune récompense pour une réutilisation hypothétique dans un prochain niveau. La comparaison privilégie le nombre de scénarios où l'on peut atteindre le but, puis le coût total à succès égal. Les deux hypothèses sont traitées à poids égal. Une conséquence déjà obtenue pendant un geste utile peut être prise en compte gratuitement.

## SS10, à partir du L1

[Mesures et commandes](spatial.json). Les 73 gestes du L1 fournissent les preuves des deux rôles et du motif des plaques. Le premier geste utile de L2 les réemploie. La première plaque seule laisse la porte fermée au geste 12. Au geste 46 les deux plaques sont occupées et la porte s'ouvre. Les hypothèses « il faut les deux » et « la seconde suffit » restent compatibles. La grille publique donne un chemin vers les deux destinations en maintenant les deux appuis. La projection calcule le second trajet après avoir placé le premier acteur et contrôle notamment les risques de traction involontaire. La planification reste révisable à chaque retour.

Le plan commun demande 15 gestes. Parallèlement il faudrait déjà 15 gestes pour atteindre et effectuer le test. Dans la comparaison, seul le coût de l'information est isolé. Même si le rétablissement était offert, l'issue du test ne modifierait aucune commande nécessaire sur le trajet protégé. Le compteur de 30 dans la projection additionne ces 15 gestes dans deux hypothèses. Le coût net réel, mesuré par retrait de la nouvelle décision, est de 24 gestes. Le coût du retour et de la sortie explique la différence.

| Parcours | L1 | L2 | Mesure de la deuxième plaque isolée |
|---|---:|---:|---|
| Test maintenu, réparation physique de G | 73 | 114 | Oui |
| Test maintenu avec Undo, moteur H | 73 | 85 | Oui |
| H, avec ou sans Undo disponible | 73 | 61 | Non |
| Miroir horizontal, commandes et couleurs permutées | 73 | 61 | Non |
| Nouvelle permutation de palette | 73 | 61 | Non |
| Miroir vertical | Bloqué à 150 | Non atteint | Non |

Le moteur conserve la relation au statut étayé. Il peut toujours proposer un contraste si la sortie commune manque. Il n'évalue pas toutes les autres solutions possibles et ne prétend pas trouver la politique globale optimale. Le transfert vertical reste incomplet.

Le banc donne sept crédits avec 73, 61, 62, 41, 18, 73 et 82 gestes. Le reset ordinaire du L4 explique l'écart avec les 409 actions comptées dans l'interface. Le contrôle de continuité exige le crédit en au plus 61 commandes au L2, au moins 40 commandes en série, les deux retours authentiques, la preuve du choix et une sortie sans manipulation supplémentaire. L'ancien minimum de 50 concernait un trajet de 114 gestes dont la réparation. La part des commandes en série passe de 60/114 à 40/61. Le témoin qui conserve le test reproduit toutes les commandes de G, y compris Undo et la réutilisation de sa preuve.

## Cartes et réserves

Sur chaque plateau expérimental, deux câblages ont la même grille initiale. Le moteur compare le meilleur scénario commun, où le choix des gestes suivants doit rester le même, avec les suites rendues possibles par une distinction observable et, s'il existe, un retour payant par Undo. Un clic qui est aussi informatif peut faire partie d'une solution commune. La décision « common » signifie que le détour payant est inutile. Le classement de G reste prioritaire si la branche fixe entraînerait une annulation supplémentaire ou une moins bonne suite. Les deux politiques voient les mêmes observations. Une fois le retour reçu, tous les bras peuvent apprendre et réévaluer Undo.

| Politique | [Les Relais](RLAI.json) | [La Réserve](RSRV.json) |
|---|---:|---:|
| Priorité à un clic informatif | 249/320 | 262/320 |
| Plan commun recalculé après chaque geste | 311/320 | 314/320 |
| Classement réversible de G | 320/320 | 320/320 |
| Choix de H | 320/320 | 320/320 |

[Comparaison appariée](paired.mjs). Chaque enregistrement donne la difficulté, la graine, le côté, l'estimation initiale puis, par politique, l'indice du premier choix, le coût signé (échec négatif) et l'usage d'Undo. L'unité indépendante est le plateau, soit 160 par jeu. H attribue une utilité à la distinction dans 143 puis 110 plateaux. Il préfère le plan commun dans 17 puis 50. Sur les 625 succès partagés avec le plan commun recalculé, les gestes passent de 2 020 à 1 917. L'ancienne politique de G est reconstituée par le premier choix de son classement. Face à G, 12 premiers choix changent sur 640 essais, sans gain net en gestes ou en succès. Les quinze victoires supplémentaires face au plan fixe ne sont donc pas attribuables au seul ajout de H.

[Huit parties instrumentées](receipts.json) reproduisent les cas contrastés dans le service natif. Sur Les Relais, difficulté 2, graine 205, la même expérience initiale mène à la victoire en deux gestes à gauche, et quatre à droite avec annulation et réemploi. Sur La Réserve, graine 214, c'est l'inverse. Les deux autres paires changent de premier choix à coût égal. Ce sont des contrôles du raisonnement, distincts des douze niveaux du site.

## Reproduction

Avec Node 24 à la racine, créer un répertoire de sortie local existant avant de lancer les commandes. Les scripts de mesure écrivent leurs résultats compacts à côté de leur source. La campagne GitHub utilise la matrice historique complétée par un lot de deux jeux. Télécharger l'artéfact `audit111` pour les 3 108 cellules et les empreintes des parcours. Chaque série rejoue une session depuis L1, sans oracle du jeu.

```powershell
$h = 'docs/diagnostics/sic-raisonnement-symbolique/rs05h'
New-Item -ItemType Directory -Force .sic-iv08 | Out-Null
node "$h/run.mjs" .sic-iv08/fullH.json full 7
foreach($mode in @('manual','mirror','palette','vertical')) {
  node "$h/run.mjs" ".sic-iv08/${mode}H.json" $mode 2
}
node "$h/contrast.mjs" .sic-iv08/contrastH.json full 2
node "$h/verify.mjs" .sic-iv08
node "$h/paired.mjs"
node "$h/native.mjs"
node "$h/positive.mjs" .sic-iv08/SS11H.json SS11 6
node "$h/positive.mjs" .sic-iv08/SS10H.json SS10 7
node "$h/positive.mjs" .sic-iv08/PRSMH.json PRSM 6
node --test tests/sic-value-information.test.ts tests/sic-conditional-choice.test.ts
```