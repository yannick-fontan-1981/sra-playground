# U703 · Apprendre, annuler et reprendre

[Gel](https://github.com/yannick-fontan-1981/sra-playground/commit/3366ba3b62c4a6aedcbe283cc8e82d459e080651) · [Commandes et preuves](evidence/U703b-return.json.gz) · [Vérification supplémentaire](../../scripts/unified/review-restorations.mjs).

**Quand on oblige le lecteur à attendre une mesure, conserver la leçon du geste annulé rétablit sept niveaux sur B.** Une politique qui envisage le risque dès le départ atteint les mêmes 14 niveaux avec onze commandes de moins. Les 30 départs sont du développement. L’expérience porte sur le lecteur isolé. Elle ne change ni les performances mesurées du pilote intact ni celles du jury.

## Deux paires contrôlées

Pour les premières reprises de chaque jeu, les séquences jusqu’au retour inclus sont identiques dans les bras avec et sans conservation. L’hôte a rétabli exactement la même observation publique. Les hypothèses et les trajectoires alternatives sont construites avant de demander le retour. L’examinateur ne donne aucun droit supplémentaire ni conseil. Le prix du retour est d’une commande dans les deux bras. Toutes les réserves de calcul suivent la même comptabilité.

| Cas | Connaissance conservée | Choix après oubli | Choix après conservation | Résultat |
|---|---|---|---|---|
| CAVA, niveau 2 | Un échec d’entrée avant toute contribution remet en jeu la condition partagée | (44,52) | (51,31) | 1 → 2 niveaux |
| ZIPP, niveau 1 | Une marque commune aux positions touchées rend la couverture plausible | (16,28) | (32,12) | 0 → 6 niveaux avec deux autres reprises |

### CAVA

Quatre commandes jusqu’au refus. Une annulation immédiate ne donne pas de position plus favorable. Une simulation du départ avec le besoin nouvellement identifié trouve douze étapes. Le redémarrage, commande globale 12, laisse exactement douze actions. Le lecteur vérifie le retour, reconstitue les conditions et recalcule le trajet. Les dix-sept commandes du niveau incluent les quatre premières, le redémarrage et les douze du nouveau plan. Quatre recherches restent lors de la demande et trois après le recalcul. Avec oubli, le lecteur revient au même premier choix et au même blocage.

### ZIPP

La première action révèle un marquage. Le modèle ne sait plus couvrir le reste de la surface par un chemin simple depuis sa position actuelle. Il projette huit commandes depuis la position précédente, demande une annulation et retrouve la première image avec 78 actions restantes. La même logique demande une reprise également aux niveaux 5 et 6, pour des plans de 24 commandes. Les annulations sont les commandes globales 2, 57 et 83. Sur ces trois occasions, un redémarrage aurait restauré le même état visible. L’avantage propre d’undo face au reset reste à démontrer quand il faut préserver une progression partielle.

## Contrôles et coûts

| Condition | Jeux / 30 | Niveaux / 190 | Commandes | Retours | Développements | Recherches |
|---|---:|---:|---:|---:|---:|---:|
| Attente, sans reprise | 1 | 7 | 46 | 0 | 286 | 12 |
| Reprise puis oubli | 1 | 7 | 53 | 2 | 513 | 19 |
| Reprise et conservation | 2 | 14 | 165 | 4 | 1 332 | 37 |
| Calcul direct | 2 | 14 | 165 | 4 | 1 332 | 37 |
| Reset seul | 2 | 14 | 165 | 4 | 1 332 | 37 |
| Undo seul | 2 | 13 | 152 | 3 | 1 088 | 34 |
| Sans la leçon du refus | 2 | 13 | 152 | 3 | 1 088 | 34 |
| Sans la leçon de la marque | 1 | 8 | 59 | 1 | 530 | 15 |
| Porteur retrouvé après erreur | 2 | 14 | 165 | 4 | 1 332 | 37 |
| Prévention initiale | 2 | 14 | 154 | 0 | 649 | 27 |
| Prévention et reprise permise | 2 | 14 | 154 | 0 | 649 | 27 |

330 parcours, 1 430 commandes rejouées dont 16 annulations et 9 redémarrages. Sur les 25 retours, l’empreinte publique correspond à l’antécédent annoncé, l’horizon a diminué d’une unité et la réserve cognitive n’a pas été rechargée. Dans les 23 cas avec conservation, le projet recalculé puis les positions commandées coïncident avec la simulation antérieure. Les deux cas d’oubli en divergent. Les deux bras de prévention retrouvent chacun les 30 empreintes de U702. Aucun de ces résultats ne prouve que deux états invisibles sont identiques.

Bras avec conservation, médiane / p95 / maximum en ms sur 193 occasions. Ensemble 4,050 / 8,610 / 58,613. Capteurs 3,544 / 7,586 / 30,447. Recherche 0,052 / 0,270 / 2,832. Reste 0,423 / 0,760 / 27,406. 13 branches au maximum, CPU de la boucle 2,765 s, maximum résident du processus 613 124 Kio. Un passage avec plusieurs processus. Le direct aboutit aux mêmes trajectoires. La reprise est pilotée par une règle fournie qui examine une annulation puis un redémarrage et autorise une reprise par niveau. Aucune de ces expériences ne permet d’attribuer les sept niveaux à l’invention de cette règle.

## Vérification

```sh
node --test tests/unified/address-restoration.test.mjs tests/unified/episode-conditions.test.mjs tests/unified/address-reader.test.mjs tests/unified/address-recovery.test.mjs
node scripts/unified/review-restorations.mjs docs/unified/evidence/U703b-return.json.gz docs/unified/evidence/U702c-receiver.json.gz
```

Pour la régénération utiliser U703a et les commandes du registre avec un dossier neuf. L’expérience suivante doit séparer la réutilisation de la relation d’un simple changement de politique au deuxième essai et inclure des situations où une reprise fait perdre une ressource.
