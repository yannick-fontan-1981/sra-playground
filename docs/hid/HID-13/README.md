# HID-13 · Réviser les rôles et leurs effets en cours de partie

**Dix jeux supplémentaires terminés par GSA seul, de 20 à 30 sur 137.** Le pilote franchit 259 niveaux sur les 923 du panel historique, contre 195 en HID-12. Douze jeux progressent. Aucun jeu ne recule. Les 125 autres parcours conservent les mêmes commandes et les mêmes empreintes des retours publics, dont CAVA en 83 gestes.

**[Vague 8 et contrôle final](axes/README.md)** · Les 137 jeux reproduisent exactement les résultats ci-dessous. Sur les douze jeux en progrès, les neuf transformations conservent désormais les 78 niveaux franchis et les dix succès, y compris sous rotation et changement de palette combinés.

Le [contrôle d’autonomie](axes/restricted/README.md) reproduit les dix nouvelles victoires jusque dans les 3 448 gestes et retours du jeu, même en supprimant le numéro du niveau, les budgets futurs, les propositions HID-08 et HID-09, plusieurs autres modèles et le pilote de secours.

## Référence de la vague 7

[Campagne de référence](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/51461772291) · [Pilote évalué](https://github.com/yannick-fontan-1981/sra-playground/commit/046ea999d5376887b0bdff196c4c32e830f04f6d) · [Résultats par jeu](results.json) · [Sept vagues](waves.json) · [Transferts](views.json)

## Du premier geste au résultat

Les trois jeux prioritaires, puis les 75 autres jeux à zéro, précèdent les six passages sur 137 jeux. Les 78 parcours répétés reproduisent exactement les actions, les retours et le journal des prévisions HID-13. Parmi les 78, sept jeux sont débloqués, cinq sont terminés et 43 niveaux sont franchis. Les cinq autres nouveaux succès viennent de jeux déjà partiellement résolus et apportent 21 niveaux. Il reste 36 jeux partiels et 71 à zéro.

| Jeu | HID-12 | HID-13 | Sans rappel | Rôles fixes | Gestes du pilote complet, du N1 au dernier niveau atteint |
| --- | ---: | ---: | ---: | ---: | --- |
| SS03 | 0 | **8/8** | 2 | 6 | 42, 27, 61, 40, 42, 56, 48, 184 |
| SS04 | 0 | **8/8** | 1 | 7 | 37, 55, 13, 36, 79, 35, 82, 58 |
| SS05 | 0 | 2/8 | 1 | 2 | 24, 59, puis 62 sans franchir N3 |
| SS02 | 3 | **8/8** | 8 | 8 | 24, 27, 39, 84, 116, 82, 44, 90 |
| KEYD | 2 | **6/6** | 5 | 2 | 35, 6, 30, 26, 26, 31 |
| G50T | 5 | **7/7** | 7 | 5 | 17, 31, 64, 31, 52, 49, 43 |
| MIND | 0 | **6/6** | 6 | 0 | 8, 12, 15, 15, 18, 24 |
| HDLE | 0 | **8/8** | 3 | 0 | 76, 53, 66, 65, 99, 114, 170, 237 |
| HDL2 | 2 | **8/8** | 7 | 1 | 30, 39, 11, 59, 44, 45, 48, 80 |
| HDL3 | 0 | 5/8 | 5 | 0 | 29, 54, 50, 57, 74, puis 80 sans franchir N6 |
| M0R0 | 2 | **6/6** | 6 | 2 | 19, 27, 53, 11, 41, 38 |
| KLOT | 0 | **6/6** | 6 | 0 | 10, 12, 14, 16, 18, 19 |

Le pilote atteint 366 niveaux et s’arrête à la première défaite de chaque jeu. Les 12 058 gestes, contre 9 423 pour le témoin, comprennent les niveaux échoués. Le budget de chaque niveau reste celui du protocole initial.

## Comment le pilote tranche

**Une même géométrie peut admettre plusieurs lois.** Sur SS03, s’éloigner d’une charge entraîne cette charge. Sur SS04, le premier retour laisse encore deux explications en concurrence. Les gestes suivants étayent un échange dans la ligne de visée. Sur SS05, le contour pointillé suggère aussi un effet de champ. Sur SS02, une poussée confirmée par un mécanisme de HID-12 devient un indice exploitable pour les niveaux plus difficiles. Le [modèle de contact](../../../src/gsa/contact-lab.mjs) est commun à ces quatre jeux. Il compare des observations prévues, garde les lois compatibles et recherche les états où les passages nécessaires restent accessibles.

**Les désaccords sont exploitables.** Au premier geste du niveau 7 de SS03, une liaison masquée apparaît. La nouvelle recherche produit une suite de 47 commandes. Au niveau 8 de SS04, le deuxième geste révèle deux liaisons et le pilote recalcule les 56 gestes restants. Sur HDL2, niveau 2, geste 2, la condition d’ouverture passe d’une plaque active à toutes les plaques actives. Sur KEYD, niveau 3, geste 12, la première recharge observée vaut 18. Les deux recharges suivantes valent 16 puis 14. Les mesures modifient l’estimation de la réserve tout en laissant les commandes prévues valides.

**Certaines intentions demandent plusieurs acteurs ou plusieurs essais.** Le pilote peut ordonner les prises et les dépôts en tenant compte des emplacements disponibles, simuler les déplacements d’un second mobile et ses relais, ou sélectionner une combinaison qui sépare au mieux les réponses possibles. Le premier clic du niveau 4 de MIND invalide le stock fini. Le pilote autorise les répétitions et met à jour les clics à venir. Pour manipuler des pièces, il compare les contours et les prises, estime l’effort collectif et inclut les changements de sélection dans le coût du trajet.

| Vague et modèle ajouté ou révisé | Jeux terminés | Niveaux | Écart par rapport à la vague précédente |
| --- | ---: | ---: | --- |
| [1 · Lois de contact et liaisons](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/51440087845) | 21 | 212 | SS03 +7, SS04 +8, SS05 +2 |
| [2 · Réemploi des poussées et recherche de trajets](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/51442715832) | 23 | 218 | SS02 +5, SS03 +1 |
| [3 · Ressources et coordination temporelle](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/51445345627) | 25 | 224 | KEYD +4, G50T +2 |
| [4 · Combinaisons et effort collectif](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/51453386625) | 27 | 238 | MIND +6, HDLE +8 |
| [5 · Conditions simultanées de passage](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/51456108910) | 28 | 244 | HDL2 +6 |
| [6 · Connecteurs et contrôles indépendants](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/51460786369) | 29 | 253 | HDL3 +5, M0R0 +4 |
| [7 · Déplacement et sélection de pièces](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/51461772291) | 30 | 259 | KLOT +6 |
| [8 · Reconnaissance du repère visuel](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/51468399907) | 30 | 259 | 137 parcours natifs identiques à la vague 7 |

Les huit comparaisons portent sur les 137 jeux et aucune ne perd de niveau. Un essai initial interrompu par la transmission incomplète de journaux volumineux a été écarté. Le pilote attend désormais un accusé de réception du journal avant de fermer le processus.

## Ce qui se transfère

**Entre niveaux.** Retirer la mémoire propre aux nouveaux mécanismes ramène le score à 238 niveaux et 25 jeux terminés. La différence porte sur SS03, SS04, SS05, KEYD, HDLE et HDL2. La variante à rôles fixes atteint 214 niveaux et 21 jeux. Elle perd un niveau sur HDL2 par rapport au témoin. Elle limite plusieurs mécanismes à la fois, dont la révision après désaccord et certaines recherches de stratégie. L’écart avec le pilote complet ne mesure donc pas l’effet isolé d’une seule faculté.

**Entre jeux.** Le même raisonnement sur les contacts intervient dans quatre jeux. Le partage des formes de préhension et des représentations de mobiles intervient aussi dans plusieurs modèles. Pour huit des neuf nouveaux modèles de décision, le gain direct reste établi sur un seul jeu chacun. La comparaison appariée qui exclut la collection évaluée des connaissances HID-08 et HID-09 conserve les dix nouveaux succès et les 64 niveaux gagnés, de 194 à 258. SELE perd un niveau dans les deux variantes avec exclusion et POLA change de parcours sans perte de niveau.

**Sous transformation de l’image en vague 7.** Le pilote et son témoin repartent du niveau 1 sur les douze jeux en progrès. Le protocole transforme l’image, les directions et les coordonnées de clic en sens inverse. Les 72 essais complémentaires ont été rejoués contre le moteur. Les scores comparent chaque version à son propre témoin.

| Vue | Témoin | HID-13 | Gain | Jeux terminés | Jeux en recul |
| --- | ---: | ---: | ---: | ---: | ---: |
| Native | 14 | 78 | +64 | 10 | 0 |
| Palette permutée | 14 | 78 | +64 | 10 | 0 |
| Miroir horizontal | 13 | 53 | +40 | 5 | 0 |
| Axes échangés | 12 | 45 | +33 | 4 | 0 |

Les scores des douze jeux résistent à cette permutation de couleurs. Onze parcours reproduisent les mêmes gestes. La baisse dans les deux transformations géométriques met en évidence une dépendance à l’orientation. La [vague 8](axes/README.md) récupère ces 58 niveaux manquants sur les deux vues.

## Prévisions et limites de la mesure

Le journal contient 3 423 prévisions émises avant le geste. Parmi elles, 3 347 satisfont le contrôle local, dix sont contredites et 66 se terminent avec le crédit du moteur. Sur 51 de ces 66 niveaux, la prévision émise à la première image coïncide avec toute la suite des commandes et sa longueur jusqu’au succès. Cela concerne 50 des 64 nouveaux niveaux. Le contrôle des effets dépend du modèle. Une trajectoire exacte ne garantit pas la justesse de toutes les interprétations ni de chaque pixel futur.

Le code a été conçu à partir d’images et d’essais exploratoires sur les jeux du panel, avec rejeu possible des niveaux déjà franchis pendant le développement. Les campagnes comptées utilisent ensuite des versions figées depuis le niveau 1. Les nouveaux mécanismes utilisent la géométrie, les relations entre couleurs, les commandes disponibles et les retours publics. Ils ne consultent ni identifiant de jeu, ni suite gagnante, ni état privé. Le pilote garde les connaissances GSA distillées, les partitions historiques et les composants techniques partagés. Aucun choix de Codex, d’un oracle ou du pilote SIC ne participe à la partie. L’extension expérimentale GSA_COMPOSE reste désactivée. Le panel HID-12 exclut HDDM, ajouté après sa définition. Ces résultats n’établissent pas une réussite sur des jeux inconnus.

## Reproduire les contrôles

La dernière campagne a produit 900 reçus sur un SHA unique en 11 min 30 s, avec 171 tâches et un pic de 20 en parallèle. Le cumul mesuré dans les niveaux est de 86 min 23 s pour les 900 essais. Un seul processus de décision par jeu, avec identité anonyme, autorité externe nulle, mêmes graines, observations initiales et plafonds d’actions. Les 137 témoins reproduisent les empreintes de HID-12. Le rejeu indépendant confirme les 12 058 actions et les 30 états terminaux gagnants.

[Campagne de la vague 7](runs.tar.gz) · [Vagues précédentes](waves.tar.gz) · [Transformations](views.tar.gz) · [Images et prévisions](frames.json.gz) · [Périmètre des 78 jeux](focus.json)

Depuis la racine du dépôt avec Node 24 et tar, la première commande vérifie les vagues 7 et 8 sans démarrer GSA. La seconde crée un fichier HTML autonome et le CSV des 137 jeux de la vague 8, avec le détail des neuf transformations.

```sh
node scripts/hid/revision-verify.mjs
node scripts/hid/revision-view.mjs outputs
```

Dans le navigateur, ouvrir `outputs/HID-13.html`. Le suffixe `#SS03/7/1` sélectionne le premier geste du niveau 7. Le bouton « Désaccord suivant » parcourt les dix contrôles contredits. Les libellés français sont des aides de lecture du journal. Les commandes, prévisions et verdicts proviennent des reçus. Les images viennent du rejeu.

Pour rejouer les gestes de la vague 7 indépendamment sur une copie complète du projet disposant des dépendances et des ressources Python de la version évaluée, utiliser les commandes suivantes. Comparer les contenus décompressés des deux fichiers `frames.json.gz`.

```sh
mkdir audit-runs audit-frames
tar -xzf docs/hid/HID-13/runs.tar.gz -C audit-runs
node scripts/hid/revision-replay.mjs audit-runs audit-frames full
node scripts/hid/revision-replay.mjs audit-frames audit-frames pack
```
