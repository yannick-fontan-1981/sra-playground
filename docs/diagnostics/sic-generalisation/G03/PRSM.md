# Prismes · Voyants de progression et portée pour EBG

**PRSM est un exemple de développement public.** Le jeu humain et le contraste contrôlé [G03](README.md) posent deux questions différentes. Les commandes du jeu humain comprennent une aide et des lectures supplémentaires libres. Tout cas déjà examiné est exclu d’une réserve de transfert. Le moteur testé ici est le SIC ordinaire du Playground.

## Livraison du 11 décembre 2026

[Ouvrir Prismes au L1](https://sra-playground.yannick-fontan.chatgpt.site/?game=PRSM&level=1#playground). En bas de **Choose a game**, choisir **Experimental → PRSM — Prismes**, puis **Manual** pour jouer. L’accès privé est conservé. Les six voyants indiquent la progression. Seule la résolution du tableau fait avancer la partie.

| Vérification | Résultat |
| --- | --- |
| [PR 326](https://github.com/yannick-fontan-1981/sra-playground/pull/326) | Branche `experiment/prismes-sra-playground-20261211` poussée et vérifiée à `e482ed32cf2f697ee77f3921f04724985174ec9b`. [Fusion sur main](https://github.com/yannick-fontan-1981/sra-playground/commit/7a2ff5950a1dcd0eb5a18fb483719ae0952e9fb6) à `7a2ff5950a1dcd0eb5a18fb483719ae0952e9fb6`. Aucune différence de contenu entre la tête testée et la fusion. |
| [Prismes](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48870332852) | 2 contrôles réussis. [Chromium](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48870332852/artifacts/16567969244) valide 6/6 en mode manuel automatisé, 4, 4, 4, 4, 5 et 5 gestes de jeu, plus 36 clics de contrôle. Solve All affiche 1/6 après 589 gestes, 34 au L1 et 555 au L2. Arrêt au plafond de temps actif, sans récupération. |
| Contrôles de la PR | [30 vérifications de continuité](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48870342223) et [11 vérifications strictes](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48870342228) réussies après synchronisation avec le lot 1. |
| [Compilation indépendante](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48871181461) | Les 24 829 chemins, modes et objets sources concordent. Les SHA-256 des 512 fichiers produits concordent avec le paquet préparé localement, ressources Python comprises. Le premier essai de compilation avait omis des modules du sélecteur. L’extraction a été complétée. |
| Version privée 385 | Source locale et distante du site `a1f943ad21608134999014bb5728e04099567b76`. Arbre Git `bc7f7d2728da6f8c3f3979205729a84f5cc976b7`. Déploiement confirmé. Les 512 fichiers et le manifeste d’hébergement composent la version sauvegardée. |
| Contrôle en ligne | Grille 64 × 64, groupe Experimental, entrée sélectionnée et deux modes disponibles. **SRA Agent → SIC → Run to next level** depuis L1 a affiché **Level completed.**, 34 actions, 1 niveau crédité, passage automatique au L2. L’envoi des clics manuels par la commande distante a expiré. La vérification des 26 gestes et des 36 clics sur les voyants est celle de Chromium sur la source qualifiée. |

La [copie locale corrigée](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48870332852/artifacts/16567249300) est temporaire. Le document historique `docs/diagnostics/prismes-playground/README.md` de la branche de jeu décrit encore l’ancien essai à 104 clics. Pour l’interface livrée, utiliser le présent bilan et [le registre](../registre.json). La version 385 ajoute PRSM au choix interactif sans modifier les effectifs du catalogue de référence ni les stratégies de SIC.

## Une modification de l’interface

L’[ancien essai](https://github.com/yannick-fontan-1981/sra-playground/blob/fd410e37cb1a95e567e024cf59c1920b224a16d7/docs/diagnostics/prismes-playground/README.md) donnait un niveau distinct en 104 clics. En A70, le clic (12, 3) avait rouvert le L1. Le second passage de ce tableau n’ajoutait aucun crédit. Cette cause d’arrêt a été retirée. Désormais chacun des six voyants est passif, y compris celui d’un tableau terminé. L’affichage est conservé. Une entrée sur un voyant est comptée, la position et le crédit sont conservés.

Le [contrôle de non-régression](https://github.com/yannick-fontan-1981/sra-playground/blob/c40905de9c99e4f48f1adf3064c3f7adc55366a6/docs/diagnostics/prismes-playground/replay.mjs) suit les 69 gestes historiques puis applique le même clic 70. Il contrôle aussi, hors moteur, les deux commandes alternatives après les préfixes de 24 et 58 gestes. Les coordonnées des essais sont comptées à partir de zéro. Le résumé du site numérote les colonnes et les lignes à partir de un.

## Vérification après synchronisation du lot 1

Le [run 48870332852](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48870332852) teste `e482ed32cf2f697ee77f3921f04724985174ec9b` incluant le lot 1 sur `a1be176212b7fc47d7d425cd2539c24f53f5b798`. Le [journal natif](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48870332852/artifacts/16567489277) contient **555 clics reçus**. Le L1 se termine toujours en 34 gestes. Le L2 prend 521 gestes avant le plafond de temps actif. Le score reste de 1/6. L’empreinte de la source SIC est inchangée.

Le [vérificateur](PRSM-verifier.mjs) recalcule le SHA-256 de la suite des paquets visuels ordinaires, trames d’animation comprises, depuis l’observation initiale. Les 555 premières lignes de l’essai de 563 gestes suffisent à retrouver exactement l’empreinte native de la seconde exécution. Le champ `secondRun` de la [trace](PRSM-clics.json) donne cette borne et les deux empreintes sont contrôlées séparément.

| L2 natif | Avant le lot 1 | Avec le lot 1 |
| --- | ---: | ---: |
| Ouvertures observées | 19 | 18 |
| Actions quand les réponses sont ouvertes | 42 | 41 |
| Réponses effectivement engagées | 0 | 0 |
| Clics sur les emplacements quand les réponses sont fermées | 39 | 39 |
| Fermetures par la zone de reprise | 19 | 18 |
| Dont dès le premier geste suivant | 12 | 11 |

La 19ᵉ ouverture arrive en A558 dans la première trace, au-delà du dernier geste payé dans la seconde. Ces deux parcours partagent le même préfixe. On n’obtient donc aucune preuve d’évolution du raisonnement à partir de l’écart de durée.

## Premier essai après le retrait de la navigation

[Essais sur la source `c40905de`](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48864740993) · [archive locale corrigée](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48864740993/artifacts/16566005662) · [Chromium](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48864740993/artifacts/16565507708) · [natif](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48864740993/artifacts/16564823407). Ces archives sont temporaires. La [trace native](PRSM-clics.json) et son [vérificateur](PRSM-verifier.mjs) sont versionnés. L’ancienne archive à 104 clics comporte encore les boutons de niveau.

| Depuis une entrée neuve au L1 | L1 | L2 | Fin |
| --- | ---: | ---: | --- |
| Parcours manuel automatisé dans Chromium | 4 | 4 | Victoire en 26 gestes, dont 4, 4, 5 et 5 aux quatre derniers niveaux |
| SIC dans Chromium, Solve All | 34 | 562 | 1/6, temps actif épuisé au L2 |
| SIC natif, Solve All | 34 | 529 | 1/6, temps actif épuisé au L2 |

Les 36 clics de contrôle des voyants dans Chromium s’ajoutent aux 26 gestes de résolution. Le contrôle du jeu vérifie 2 058 positions sur les six tableaux et le trophée. Aucune sélection de niveau. Chaque clic de SIC compte depuis L1. Les 563 clics natifs ont tous reçu un retour. La limite en temps peut arrêter les deux exécutions à des nombres de gestes différents. Les conclusions détaillées qui suivent portent exclusivement sur le parcours natif. Aucun verdict SIC sur L3 à L6.

**L’occasion de répondre se présente bien.** Les 69 premières lignes de la trace correspondent à l’ancien essai. A70 laisse le L2 intact. Après les lectures à gauche en A112 et A123, les réponses s’ouvrent pour la première fois au L2. Jusqu’à A131, SIC ajuste la vitesse, clique sur un voyant, demande un indice et rejoue des animations. A131 tombe en (6, 1) dans la zone de remise à zéro du tableau. Le niveau ne change pas.

- 19 ouvertures de la réponse, 42 clics alors que les choix sont disponibles, aucun sur une réponse active.
- Les 39 clics aux emplacements des réponses ont tous lieu lorsque celles-ci sont fermées. Au L1, les choix actifs avaient été utilisés en A31 et A34.
- Les 19 fermetures suivent un clic dans la zone de remise à zéro, dont 12 dès l’action suivante. Deux sont au coin (0, 0) de cette zone en A158 et A376. On ne connaît pas l’intention à partir des coordonnées. Au total, le L2 comporte 66 clics dans cette zone. Ce sont des commandes ACTION6. Le compteur de réinitialisations du protocole vaut zéro.

Le vérificateur rejoue uniquement le jeu avec les coordonnées enregistrées. Il compare le niveau, le nombre de trames, les pixels modifiés, le crédit et l’indice à chaque retour. Il détecte les deux signes de réponse sur l’image stable du L2 et recoupe le résultat avec la forme de la bande de 34 × 12 pixels ouverte au L1 en A25, même en renumérotant les couleurs par ordre d’apparition. Après fermeture, dix images sont identiques à l’entrée du L2 et neuf ne diffèrent que de 18 pixels sur la commande de vitesse. Ces critères de diagnostic restent hors du sujet.

**Le L2 reste gagnable à la première ouverture.** Après A25 puis après A123, le vérificateur revient au préfixe enregistré depuis L1 et énumère les quatre couples possibles de clics sur les réponses. Un seul couple fait passer au tableau suivant dans chaque cas. L’ordre gagnant est inversé. Réutiliser le rôle des boutons ouverts est donc pertinent. Recopier la séquence du L1 échoue au L2. Ces huit variantes sont des contrôles hors SIC. Elles n’ajoutent aucun crédit à l’essai et ne prouvent pas ce que SIC savait de l’ordre à choisir.

Pour reproduire, dans un dépôt avec les deux références disponibles, exécuter à la racine sous Node 24. Le dernier argument est le dossier de la copie de travail contenant le jeu.

```sh
tmp="$(mktemp -d)"
git worktree add --detach "$tmp/game" c40905de9c99e4f48f1adf3064c3f7adc55366a6
for fichier in PRSM-clics.json PRSM-verifier.mjs
do
  git show "origin/docs/sic-generalisation-composition-20261209:docs/diagnostics/sic-generalisation/G03/$fichier" > "$tmp/$fichier"
done
node "$tmp/PRSM-verifier.mjs" "$tmp/game"
node "$tmp/game/docs/diagnostics/prismes-playground/replay.mjs"
git worktree remove "$tmp/game"
```

## La même commande peut produire une nouvelle preuve

| Avant la deuxième lecture | L1 avant A25 | L2 avant A59 |
| --- | --- | --- |
| Première mesure par le lecteur gauche | Volet gauche en A22 | Volet droit en A56 |
| Indice demandé | À droite en A24 | À gauche en A58 |
| Répéter à gauche | Aucune nouvelle réponse possible | Ouvre les réponses |
| Changer pour la droite | Ouvre les réponses | Relit le côté déjà connu |

Le premier volet lu détermine quelle mesure manque. Le déplacement du fil modifie l’effet de la prochaine commande. Une explication utile relie ces deux faits à une conséquence vérifiable. Par exemple, « J’ai déjà lu le côté droit. Le lecteur gauche a changé de connexion. Je peux le réutiliser pour découvrir le côté gauche, puis vérifier que les deux réponses deviennent accessibles. » Cette phrase est une hypothèse de travail. Elle ne figure pas dans la trace interne de SIC.

**Premier obstacle à une interprétation causale.** Les images stables après A24 et A58 diffèrent de 251 pixels. La lecture des 20 pixels blancs des coins du lecteur indique déjà le côté suggéré. Il suffit potentiellement de suivre cet indice. Inversement, refaire les mêmes gestes peut résulter d’un ordre d’exploration. Le résultat seul ne permet ni d’établir que le moteur a appris la règle ni d’identifier une panne de mémoire.

## Conséquence pour la généralisation fondée sur les explications

Le [lot EBG 07](../../sic-explanation-generalisation/lots/07-priorite/BILAN.md) met en évidence une priorité apprise dont le retrait change l’action et la consommation de l’effet. Le but complet y reste indéterminé. Aucun programme EBG n’est activé, ni privé d’une preuve dans cette mesure de PRSM. Les anciennes conclusions, le degré de R04 et les admissions en production restent inchangés.

**Deux moments à expliquer.** Avant A59, quel lecteur peut encore donner l’information manquante ? Après A123, les réponses sont visibles. Leur ouverture est-elle reconnue, la première lecture est-elle conservée et la réponse justifiée est-elle prioritaire devant une nouvelle exploration ? La trace établit qu’une action est disponible et reste inutilisée. Elle ne localise pas le défaut dans le moteur.

Le prochain essai utile doit vérifier séparément quatre points.

1. **Perception** Les lectures publiques permettent-elles d’identifier le côté mesuré et le changement de liaison, sans recevoir les rôles depuis le jeu ?
2. **Mémoire** La première preuve est-elle encore disponible quand la liaison change ? Contrôler la présence du fait avant de conclure que le décideur l’ignore.
3. **Décision** Comparer deux histoires au même paquet courant et au même coût, avec et sans l’association antérieure. Prédire le choix avant l’exécution. Neutraliser l’indice dans une variante distincte et inverser les rôles. Une politique qui pointe toujours le même emplacement, suit un fil ou copie le surlignage doit pouvoir être réfutée.
4. **Consommation** Vérifier que l’information acquise change la réponse engagée et qu’une contradiction fait réviser l’hypothèse. Une réponse juste par exploration fournit une réussite de jeu, sans preuve suffisante du mécanisme.

Les [paires contrôlées](certificat.json) servent de point de départ. Le second contraste G03 devra conserver la géométrie tout en faisant varier, par l’histoire, la valeur informative de la mesure suivante. Cet essai ne lance ni G04 ni une nouvelle campagne EBG.
