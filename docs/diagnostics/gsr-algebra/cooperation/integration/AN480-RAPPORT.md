# AN469–480 · Transférer avant le premier geste et tester les états invisibles

**Résultat natif** — Le plan de deux gestes franchit le premier niveau de GRAV, ONDE et REGN. Le témoin AN465 en franchit un. La commande 4 systématique en franchit deux. GSA prédit mal le premier déplacement dans les trois cas. Le choix de commande a donc eu un effet mesurable dans ce banc, mais son explication reste à établir. Aucun de ces passages n’est revendiqué comme une première historique du projet.

## AN469–471 · Effet propre d’une commande

[Plan](AN469-PLAN.md), [sources](AN469.json), [audit par jeu](AN471.json). Le banc reprend les 137 jeux d’AN313, les 48 familles de développement et les 32 familles réservées d’AN457. À chaque branche, il recharge le jeu natif et vérifie image, menu, niveau, compteur de niveaux et statut. Ces tests sans SIC portent sur les commandes 1 à 5 disponibles et un échantillon de clics d’AN465. Le témoin est une autre commande issue du même départ. Sans attente neutre certifiée, on ne peut pas isoler toute évolution spontanée.

* Aux niveaux 2 et 3 des 102 jeux sources, 1 354 commandes produisent 19 407 déplacements comparables dont 606 non nuls. Sur les 606, 558 diffèrent sous une autre commande dont 500 avec un témoin immobile. Les 46 identiques sous toutes les interventions et les deux suivis incomplets restants ne valident pas un contrôle. Les rôles perdus restent inconnus.
* La [bibliothèque](AN472.json) sait exprimer 285/429 effets directionnels, 3/92 effets des clics et 2/37 des autres commandes. Ces plafonds concernent les composantes dont la forme et la couleur permettent le suivi entre deux images. Les transformations et créations échappent souvent à ce juge.

## AN472–474 · Analogie sans historique cible

Le [sélecteur](../../../../../src/gsa/contrast-analogy.mjs) réutilise les propriétés de scène et programmes d’AN465. Il compare par distance de Hamming forme, place relative, contacts et échelle. Une même famille répartit son vote entre ses voisins les plus proches, puis entre déplacements compatibles. La famille cible et les images sources identiques sont écartées. Les suggestions sont conditionnées à un effet propre observé à la source. Un score classe les propositions, sans garantie de calibration. Les choix et les sondes sont scellés avant les retours natifs. Un vecteur exact doit différer de la réponse à une autre commande sur le même rôle.

[Comptages et écarts par jeu](AN480.json). A désigne le transfert par contrastes, B la nomination AN465, G le premier rôle géométrique. Une proposition au maximum par commande. Une abstention ne marque aucun point.

| Départ | Commandes | A lisibles | Acteur sensible | Direction juste | A exact | B exact | G exact | A inversé |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| N1, 137 jeux | 878 | 352 | 34 | 31 | 8 | 9 | 5 | 0 |
| N1, 35 réservés | 198 | 89 | 10 | 9 | 3 | 3 | 3 | 0 |
| N4, 134 jeux | 862 | 361 | 26 | 24 | 5 | 3 | 4 | 0 |
| N4, 32 réservés | 184 | 91 | 9 | 9 | 4 | 2 | 2 | 0 |

Les lignes réservées sont incluses dans les totaux. Au N1, 723 commandes reprennent un préfixe d’AN465. Au N4, aucun préfixe identique. PRSM, RLAI et RSRV refusent le démarrage direct au N4. Le résultat principal sur les 32 réservés au N4 est +2 face à B, intervalle descriptif [−2, +7] sur 2 000 rééchantillonnages par famille. Deux familles progressent et une régresse (SWCH, −1). Sur cette réserve, A désigne 80 fois à tort un rôle immobile, contre 139 pour B. Sur les deux séries, A retrouve la direction dans 55 des 60 cas où il a choisi un acteur sensible, puis l’amplitude exacte dans seulement 13 cas. L’identification de l’acteur et l’échelle limitent davantage que l’orientation.

## AN475–477 · Mémoire de la cible relative

[Expériences](AN477.json). On reprend l’unique expression apprise par AN462 dans SS11, en excluant toute sa famille de 25 jeux. Restent 112 jeux au N1 et 109 au N4. Le repère est le plus grand autre rôle initial. La sonde est fixée avant les retours. On compare le geste direct et le même geste après une intervention qui a changé le décalage relatif. La loi soustrait ce décalage à la réponse initiale.

| Réponse initiale | Essais discriminants N1 + N4 | Cible fixe | Vecteur constant | Signe opposé | Repos |
|---|---:|---:|---:|---:|---:|
| Prévue avant tout retour, repère supposé fixe | 11 + 20 | 1 | 1 | 1 | 12 |
| Mesurée sur une branche directe | 139 + 132 | 98 | 142 | 0 | 86 |

Dans la variante sans calibration, 115 candidats perdent un lien et 419 n’ont pas de changement relatif. Dans la variante calibrée, ces nombres sont 236 et 113. Sur les 98 succès calibrés, seuls 12 prédisent une réponse non nulle. Aucun sur la réserve ne distingue la cible fixe du repos par un succès non nul. Le transfert de cette loi hors de sa famille n’est pas validé. Sa réussite sur SS11 dépendait de rôles et de circonstances bien identifiés.

## AN478–479 · Même observation, deux futurs

Pour une commande p qui laisse inchangés image finale, menu, niveau, compteur et statut, on compare q à p puis q. Les animations intermédiaires et l’état privé sont hors de la projection. Le même q conduit à une sortie publique différente dans 25/349 cas au N1 et 9/312 au N4 hors famille source. Les [34 témoins rejoués](AN478.json) se reproduisent, sur CN04, G50T, KATA, M0R0, SC25 et WA30. Ils proviennent seulement de deux familles du développement. Cela réfute la suffisance de l’observation retenue. Une horloge, un aléa décalé ou un état de commande restent possibles.

En gardant une même sonde q par jeu au N1, 98 jeux ont au moins deux préfixes silencieux. Pour chacun de ces jeux, tous les préfixes silencieux donnent la même sortie entre eux, parfois différente de q seul. On n’a donc pas isolé de mémoire du contenu de p à ce délai.

* [Après calibration](AN479.json), on conserve les règles temporelles attestées hors famille compatibles avec d’autres couples locaux, en retirant le préfixe testé et la sonde commune des exemples locaux. Sur 343 couples distincts du premier banc, le modèle prédit 16 des 25 changements, sans fausse alerte, avec 2 erreurs négatives et 7 abstentions. Le simple rappel « un changement a déjà été vu » en retrouve 23 sans fausse alerte. La bibliothèque ne bat pas ce témoin. Les 79 couples réservés n’offrent aucun cas positif.
* [Avant tout retour local](AN480-delay.json), un essai complémentaire sur 134 jeux au N4 prédit conditionnellement la rupture si le préfixe reste silencieux. Une signature de la scène et du menu sélectionne les familles voisines de développement du N1. Les sondes écartent les indices déjà utilisés par AN474 et le choix commun. Sur 408 couples éligibles dans 104 jeux, **0/9 changements anticipés et 19 fausses alertes**. Les 90 couples réservés ne comportent aucun changement. Le mécanisme doit encore apprendre à distinguer les contextes où un délai compte.

## AN480 · Deux gestes natifs sans SIC

Le [planificateur](../../../../../src/gsa/pair-opening.mjs) sélectionne le geste de score maximal avant tout retour, avec repli sur la première commande en cas d’abstention totale. Le deuxième geste est identique entre stratégies, choisi sur l’image initiale par AN465c. Les égalités prennent la première commande. Les règles fixes utilisent l’identifiant indiqué ou la première commande si celui-ci manque. Le banc mutualise les séquences identiques. Le premier essai AN474 alternait les sondes et avait signalé ONDE et REGN. Le contrôle AN478 à deuxième geste commun a ensuite fait apparaître GRAV. Le rejeu direct est une vérification exploratoire.

| [Niveau 1](AN480-live.json) | Commandes | Niveau atteint | Déplacement initial prédit |
|---|---|---:|---|
| GRAV, validation | 4 puis 1 | 2 | faux |
| ONDE, développement | 3 puis 3 | 2 | faux |
| REGN, confirmation | 4 puis 3 | 2 | faux |

A passe trois premiers niveaux sur 137. B, AN465c seul et les règles fixes 1, 2 ou 3 passent ONDE. La règle fixe 4 passe GRAV et REGN. A change le premier choix de B dans 88 jeux. Il s’abstient totalement dans 35 jeux et utilise alors le repli. [Au niveau 4](AN480-live-fourth.json), zéro passage sur 134 pour chaque stratégie. Les nouvelles graines ne donnent que six images de départ inédites à chaque niveau. Ces répétitions ne constituent pas des réplications indépendantes. Ces essais montrent une contribution du **classement de la première commande** face à B à deuxième geste identique, sans établir la cause du succès ni une amélioration générale du joueur. Le joueur habituel reste inchangé.

## Reprise

Sous Node 24 depuis ce dossier, lancer les commandes sans option d’écriture pour comparer aux reçus. Les captures initiales peuvent prendre quelques minutes. Les 359 tests du dossier passent. Les étapes ont été enregistrées sur la branche dans `5e16de5`, `99c9fd8`, `598a12e`, `cd8ea3f` et `0ad68ee`.

```text
node an469.mjs
node an471.mjs
node an472.mjs
node an474.mjs
node an474.mjs --fourth
node an477.mjs
node an478.mjs
node an479.mjs
node an480.mjs
node an480-live.mjs
node an480-live.mjs --fourth
node an480-delay.mjs
node --test --test-concurrency=2 "*.test.mjs"
```

> Reprendre feat/gsa-world-models après vérification des AGENTS.md et de la tête distante. Lire AN480-RAPPORT.md. AN481–483, distinguer l’acteur contrôlé, les éléments entraînés et les objets qui changent d’apparence. Étudier aussi les clics. AN484–486, inférer l’unité de déplacement par la structure de la scène et prévoir plusieurs effets concurrents. AN487–489, comparer des préfixes silencieux de durées différentes, à contenu permuté, avec un témoin d’attente si disponible. Prédire une échéance de réaction hors famille. AN490–492, choisir des expériences utiles à un objectif ouvert et comparer des plans de même coût aux règles fixes et à AN480 sur les 137 jeux. Séparer strictement prévisions sans retour, calibration et vérification. Aucun code par jeu, aucune décision SIC, fusion sur main ou publication du site.
