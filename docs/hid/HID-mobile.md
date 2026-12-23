# HID · Confirmer quel mobile répond à une direction

**Sur 95 prévisions, 83 déplacements sont observés comme prévu et 59 passent les deux contrôles comparatifs.** Ces 59 cas concernent 19 jeux SS. Le nouveau pilote réduit les gestes qui laissent la grille inchangée dans 18 jeux et conserve tous les scores. Aucun niveau supplémentaire n'est franchi.

## Bilan autonome

| Mesure | Avant | Après |
|---|---:|---:|
| Niveaux franchis sur 923 | 152 | 152 |
| Niveaux abordés depuis L1 | 273 | 273 |
| Jeux terminés sur 137 | 16 | 16 |
| Actions exécutées | 8 840 | 8 840 |
| Grille inchangée après l'action | 3 544 | 3 222 |
| Niveaux franchis dans les 25 jeux SS | 8 | 8 |
| Actions dans les jeux SS | 2 277 | 2 277 |
| Grille inchangée dans les jeux SS | 1 213 | 891 |

Les 25 parties SS initiales ont les mêmes commandes, les mêmes états publics et les mêmes prévisions lors de la répétition sur le catalogue. Elles ne sont comptées qu'une fois dans le bilan. Les 112 jeux hors SS ne changent pas de trajectoire. Sur les 137 jeux, les 152 niveaux gagnés ont tous les mêmes préfixes de commandes et d'états que le témoin. CAVA reste à 6/6 en 83 gestes.

Dans la série SS, la baisse des gestes sans changement visible atteint 26,5 %. Elle est de 43 gestes sur SS24 (69 → 26), 23 sur SS25 (69 → 46), 23 sur SS16 (64 → 41) et 25 sur SS21 (44 → 19). Aucun de ces quatre jeux ne franchit L1. Une réaction visible peut se limiter à une sélection, un effet secondaire ou un aller-retour. Les 322 changements supplémentaires ne mesurent pas la distance à la victoire.

### Portée du test

| Origine de la direction | Prévisions | Mobile attendu seul à la position prévue | Contraste strict |
|---|---:|---:|---:|
| Direction choisie par le nouveau test de contrôle | 63 | 56 | 40 |
| Direction déjà proposée par un autre raisonnement | 32 | 27 | 19 |
| Ensemble | 95 | 83 | 59 |

Les 63 directions dédiées portent sur 17 jeux, avec au moins un contraste strict dans 16 d'entre eux. Le pilote a aussi proposé 31 sélections et 47 gestes de poursuite, dont 45 ont reçu une confirmation de leur prédiction locale. Les résultats des contrôles comparatifs appartiennent au bilan a posteriori. En partie, le pilote s'appuie sur la perception du retour effectivement obtenu.

- Parmi les 12 prévisions non confirmées, 5 montrent un déplacement inattendu, 4 plusieurs mobiles en mouvement, 2 aucun déplacement et 1 une observation illisible.
- Parmi les 83 prévisions réalisées, 24 n'atteignent pas le critère strict. Les deux contrôles montrent des mobiles immobiles dans 13 cas, une observation illisible dans 5 cas, un déplacement inattendu dans 4 cas et plusieurs mobiles en mouvement dans 2 cas.
- Sur SS01, SS02, SS03, SS04, SS05 et SS15, aucune séquence sélection puis direction n'a rempli les conditions de prévision. Les autres jeux du catalogue n'ont pas non plus fourni de cas comparable. La portée démontrée se limite donc à la série SS et aux situations atteintes avec une graine par jeu.

Les 58 lots de la campagne ont terminé en 4 min 23 s, avec un pic de 20 lots simultanés. Les durées cumulées de jeu sont de 120,924 s pour la première passe SS, puis 731,359 s pour le témoin et 730,443 s pour le candidat sur les 137 jeux. Une seule exécution sur des machines partagées ne permet pas de conclure à un gain de vitesse.

## Ce que le pilote décide

Le [contrôle du mobile](../../src/gsa/mobile-control.ts) part des observations publiques. Le clic doit transférer l'indicateur actif au mobile visé, sans déplacer les autres mobiles ni changer la géométrie de la grille. Les identités doivent être distinctes. Le pilote conserve deux prévisions avant d'exécuter une direction, celle de la position du mobile choisi et celle de la position de l'ancien mobile si le contrôle n'a pas changé.

Le pilote suit d'abord les plans déjà proposés par GSA. En exploration, il peut aussi sélectionner un autre mobile après un blocage, essayer une direction vers une case libre et poursuivre jusqu'à trois gestes vers une cible ou une plaque accessible. Chaque retour est vérifié avant de poursuivre. Un déplacement isolé d'une case peut corriger la correspondance entre une commande et son axe. Cette mémoire est locale au niveau. Une absence de mouvement, des mouvements simultanés ou une observation incomplète ne suffisent pas pour confirmer le contrôle.

### Un cas concret dans SS24

Au geste 5 du niveau 1, le pilote clique sur le mobile situé en (6, 7), en coordonnées de grille. Au geste 6, il prévoit que la commande de descente l'amènera en (6, 8). L'autre hypothèse est que le mobile précédemment actif passerait de (2, 3) à (2, 4). En partie, seul le mobile sélectionné descend. Dans les deux relectures de contrôle, seul l'ancien mobile descend. La différence est donc attribuable à la sélection dans cet état précis.

## Comment lire la mesure causale

Le [banc autonome](../../scripts/hid/transfer-run.mjs) consigne la prévision avant la commande. Après la fin de chaque lot de parties, [le contrôle hors ligne](../../scripts/hid/control-audit.mjs) repart du niveau 1 dans le moteur natif. Il reproduit la suite des actions jusqu'avant le clic et vérifie chaque empreinte. Il compare trois parcours avec la même direction finale.

1. Rejouer le clic du pilote. Vérifier à nouveau les empreintes du clic et de la direction.
2. Omettre le clic et exécuter directement la direction.
3. Cliquer sur l'ancien mobile pour conserver le même nombre de gestes, puis exécuter la direction.

Un **contraste strict** exige un déplacement du mobile choisi vers la case annoncée, avec les autres mobiles observés immobiles. Dans chacun des deux contrôles, seul l'ancien mobile doit rejoindre sa propre case prédite. Si l'ancien mobile reste bloqué ou si l'observation est ambiguë, le contraste n'est pas compté. Cette exigence exclut des effets plausibles qui ne départagent pas les deux hypothèses avec la même précision. L'audit ne transmet rien au pilote et n'attribue aucun crédit de jeu.

## Reproduction

La [campagne GitHub Actions](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/51394408660) utilise deux versions figées sur `feat/gsa-world-models`. Le témoin `45806e2e` inclut les principes indépendants de HID. La version `016ab1da` ajoute le contrôle du mobile. Les 10 lots SS précèdent les 48 lots de comparaison. Chaque partie part de la première grille de L1 dans un processus de décision anonyme et un seul worker. Les ouvertures, les graines, les groupes d'exclusion et les plafonds d'actions sont appariés. Le solveur SIC, les oracles, Codex et les interventions humaines ne participent pas aux décisions. GSA réemploie les primitives d'observation communes du dépôt.

Pour reconstruire le [bilan par jeu et les prévisions](HID-mobile.json) depuis les [reçus et contrôles archivés](HID-mobile-receipts.tar.gz), exécuter depuis la racine avec Node 24 dans un nouveau répertoire de données.

```sh
mkdir mobile-data
tar -xzf docs/hid/HID-mobile-receipts.tar.gz -C mobile-data
node scripts/hid/mobile-report.mjs mobile-data rapport.json
node --test tests/gsa-mobile-control.test.mjs
```

Le vérificateur recalcule les empreintes des reçus et rapproche les deux passages SS, les paires et les tickets d'action. Pour répéter les interventions physiques, utiliser le banc natif et le script de contrôle de la révision mesurée. Les essais synthétiques couvrent deux pas de grille, le changement de palette, un acteur concurrent, les mouvements couplés, la disparition ou la duplication d'une identité, une direction réassignée, un état périmé et un budget épuisé.
