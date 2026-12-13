# RS-05 · Déduire un rôle au premier niveau

13 décembre 2026 · [Protocole initial](PROTOCOLE.md) · [Résultats des retraits](bilan.json) · [Interfaces transformées](variantes.json) · [Témoin RS-04F](../rs04/transferts-ss12-25/README.md)

**Trois nouveaux crédits L1 sur cinq jeux comparés.** Le jeu natif a validé les trois passages au L2. Le pilote expérimental est figé sur `799a9d576eb6094dc8c39a5203a4df55f199e7b8`. Aucun changement dans le moteur publié. Le contrôle s’arrête au premier crédit ou au plafond de 240 gestes.

| Jeu | RS-04F | RS-05 | Sans arbitrage BCA | Sans révision des rôles | Gestes en continuation avec RS-05 |
|---|---:|---:|---:|---:|---:|
| SS15 | bloqué | **47** | 73 | bloqué | 31 |
| SS13 | bloqué | **68** | 68 | bloqué | 41 |
| SS18 | bloqué | **39** | 40 | bloqué | 22 |
| SS14 | 188 | 188 | — | — | 11 |
| SS23 | bloqué | bloqué | — | — | 118 |

Chaque blocage correspond à 240 gestes. Aucun des trois nouveaux crédits ne demande de reprise. Le témoin provient des parcours RS-04F archivés. Sur SS14, seule la partie L1 est comparée. Le pilote laisse la main à SIC en l’absence d’un contour conforme au miroir. L’empreinte de la trajectoire reste identique. Sur SS23, le pilote intervient sur 12 gestes. La dernière recherche atteint sa limite de 60 000 états et cède la main à SIC. Les quatre acteurs restent un cas ouvert.

## Ce qui donne lieu à une décision

Le [lecteur de terrain](terrain.mjs) utilise le groupe détecté par SIC, le motif commun des charges, les buts et les surfaces visibles. Il exige une lecture unique de chaque acteur et un indicateur de sélection. Les couleurs sont celles de la scène. Les numéros de jeu et de niveau ne participent pas à la décision. Le pilote travaille dans un seul épisode. Ses hypothèses de mouvement sont programmées et les références des effets retenus sont citées dans les propositions suivantes.

- [BCA](voix.mjs) lie les faits au catalogue de RS-04. C14 permet d’envisager une occupation conjointe des buts. C13 repère les couples de modèles qui prévoient des retours incompatibles. C28 augmente la priorité d’un essai susceptible de fournir un appui manquant. Le score utilise le coût du changement d’acteur. Lorsqu’une seule charge doit servir à deux passages, C06 pénalise le déplacement prématuré de l’appui entre les zones.
- [Inner Voice](pilote.mjs) confronte les prévisions au retour public en passant par `review` du moteur commun. Le pilote garde les modèles compatibles, suspend une lecture incomplète et écarte localement un geste inexpliqué. L’hypothèse de reflet passe par le modèle de projection commun. Les sept possibilités de mouvement comprennent marche, poussée, traction, échange et trois formes d’entraînement à distance.
- Le [planificateur](recherche.mjs) cherche une occupation conjointe avec les premiers modèles encore compatibles. Sa recherche pondérée peut être sous-optimale. Le [banc](banc.mjs) raccorde les décisions à la famille native. Chaque série est limitée à 16 commandes avec contrôle de la pose observée et arrêt sur une découverte. Les extensions historiques sont chargées dans le même ordre que pour le comparatif précédent.

## Les trois décisions à retenir

**SS15.** Sur les quatre essais distinguant des hypothèses au départ, le seul qui prévoit aussi un appui possible est choisi. Le deuxième geste déplace la charge à distance. Deux explications restent possibles, selon que le champ entraîne également les acteurs ou uniquement les objets. La première entrée sur l’appui a lieu au geste 4. La règle C06 fait changer d’acteur au geste 8. Au geste 19, les deux acteurs échangent leurs positions. Au geste 29, un déplacement collectif départage les deux formes de champ. Le pilote réutilise ce retour au geste suivant. Retirer uniquement C06 fait passer le coût de 47 à 73 gestes. La recherche complète extrait en revanche 171 048 états cumulés, contre 113 267 sans C06.

**SS13.** Le premier geste met à l’épreuve le contour prédit par un miroir. Une charge change effectivement de place. La projection est réutilisée pour les acteurs aux gestes 45 et 60. Le retrait de l’arbitrage BCA conserve les 68 gestes et la même trajectoire.

**SS18.** Au geste 3, deux pairs se déplacent en même temps que l’acteur sélectionné et une charge. Le champ collectif reste seul compatible. Le geste 5 révèle un échange chez un autre acteur. L’arbitrage BCA économise un geste mais fait passer le cumul des extractions de 42 101 à 220 855.

## Force et limites de la preuve

Le retrait `sans-iv` journalise les observations et conserve le suivi des gestes tentés, mais ne met à jour ni les modèles utilisés pour planifier ni la capacité de projection. Les trois crédits disparaissent. Ce contrôle établit l’utilité de la révision dans ce pilote. Une autre implémentation de la même révision pourrait produire ces effets. Le retrait `sans-bca` garde la reconnaissance, les comparaisons directes de prévisions, les essais de reflet, les mêmes transitions et la révision, puis départage les essais au coût immédiat. Les trois crédits restent accessibles. La contribution mesurée de la BCA porte ici sur le coût du parcours. Le planificateur et les nouveaux modèles physiques contribuent eux aussi au gain global.

SS13 et SS18 ont été désignés avant le premier essai. Les premiers passages sur `4547075d4` ont échoué sur les deux. Le traitement des mouvements simultanés (`5fd9cce31`) a débloqué SS18. La vérification des projections et les corrections d’interaction ont ensuite permis de franchir SS13. Ces jeux ont donc servi au développement. La même version résout trois situations distinctes. Aucun gain à l’aveugle sur un jeu inédit n’est établi. SS23 reste négatif. Les neuf autres jeux de SS12 à SS25 et les 109 jeux de référence ne sont pas remesurés ici.

Deux essais supplémentaires sur SS15 transforment la silhouette, les couleurs, les positions et l’interface directionnelle. Le jeu reçoit les gestes du pilote à travers un adaptateur de coordonnées. Il rend un crédit en 47 et 49 gestes. La seconde transformation demande une réorientation. Le banc vérifie aussi une lecture absente, une observation qui contredit la liaison et deux modèles indiscernables. Ces cas n’ajoutent aucun crédit au tableau.

## Contrôles et reproduction

Le [contrôle des parcours](mesurer.mjs) rejoue les tickets dans un jeu neuf, vérifie chaque image, chaque clôture et chaque crédit. Les 154 gestes des trois réussites sont couverts par des propositions RS-05. Les journaux indiquent les reprises de preuves dans les tickets. Le contrôle séparé `npm run test:sic-continuity` a validé 182 niveaux historiques sur 28 jeux avec le lot WA30 recalculé, les autres reçus archivés et les préfixes SS10 et SS11 de RS-04. Il contrôle le moteur commun inchangé. La régénération complète des reçus a été arrêtée après WA30. Le lecteur HTML est un rejeu hors site et ses commentaires sont éditoriaux. L’ouverture locale via le navigateur intégré a été bloquée par la restriction sur le protocole fichier.

Avec Node 24 depuis la racine du dépôt, les dossiers `gel` et `référence` de l’archive suffisent pour reproduire les contrôles. Chaque sortie de partie doit être neuve.

```powershell
$d = 'docs/diagnostics/sic-raisonnement-symbolique/rs05'
node "$d/banc.mjs" complet SS15 parcours.jsonl
node "$d/verifier.mjs" gel référence bilan.json
node "$d/variantes.mjs"
node "$d/lecteur.mjs" gel référence RS05.html
```

Les autres bras du banc sont `sans-bca`, `sans-c06`, `sans-iv` et `témoin`. Ce dernier relance RS-04F. Le groupe de comparaison est défini dans `expériences` de `mesurer.mjs`. La mémoire locale du pilote ne traverse pas encore les niveaux. Le transfert d’une règle apprise entre deux jeux et sa redécouverte avec le même programme restent deux questions distinctes.

**Étape proposée.** Geler la version avant toute intervention sur de nouveaux jeux, mesurer séparément crédits, gestes et coût de recherche, puis traiter la coordination des quatre acteurs de SS23 en conservant un jeu distinct hors développement.
