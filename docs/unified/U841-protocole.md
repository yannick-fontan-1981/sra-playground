# U841a — Quand une attente modifie la question

Liens avec [G3](U834-generation.md), [M3–M5](U836-affinites.md) et [R4–R10 et R12](U838-coherences.md). Le calcul commun prolonge [U839a2](U839-protocole.md) issu de U833 et U835. Le témoin autonome de construction de méthode sur les projets existants reste en parallèle dans U837 et U840.

## Épreuve de développement

On connaît déjà les résultats de plusieurs essais sur ces ouvertures, dont un changement au début du deuxième épisode de MEMO et un détour sur LS19. Le gel porte sur la reproduction depuis le départ et l’attribution des différences. Les questions et les prévisions sont écrites à nouveau avant d’observer leur effet. Aucun transfert indépendant ne peut en être déduit.

Un groupe d’objets alignés peut être un compteur, une série de commandes ou un décor. Y a-t-il un autre ensemble à tester sans consommer le dernier geste disponible ? Une marque qui disparaît peut avoir transmis sa fonction à un autre objet. Peut-on encore interroger ce rôle ? Une ancienne marque qui réapparaît sans être sur l’image précédente ne suffit pas à établir sa continuité.

La première question ne déplace que la préférence entre offres jugées admissibles. La seconde intervient sur une réception sans marque et avec une seule origine mesurée. Après un crédit, seuls la classe de transformation, le nombre de confirmations et le nombre d’exemples peuvent servir à formuler une attente. Celle-ci ne contient aucune coordonnée. Aucun héritage entre départs, aucune mémoire réservée. Les approches ou classements propres à ces deux besoins restent fournis par le programme. La liaison des prédicats par M est l’objet du test.

## Différences gelées

| Bras | Attentes et expériences |
|---|---|
| plain, join, expect, model | 00, 10, 01, 11, dans cet ordre. Tous les bras ont la même représentation, les mêmes primitives et le contrôle de fraîcheur. R ajoute les prémisses de régularité et de récurrence. M remplace une seule passe par une recherche de conditions. |
| prior | U839 inchangé. Sert à isoler les changements antérieurs au croisement. |
| watch, choice, recall, assembly | Laisser calculer, puis retirer les deux influences, interdire le geste réorienté après prévision, retenir le remplacement issu de la question, ou supprimer les effets des conclusions du graphe. Le coût est contrôlé au premier point de retrait. |
| alone, transfer, forget | Sans question de porteur, sans question de série ou sans mémoire au crédit. |
| stale, largest | Réapparition sans contrôle temporel, ou un seul groupe sans les autres séries aux mêmes indices. |
| long, short | Retirer les deux raccourcis explicites de régularité et de répétition à 11 et 01. Distinguer la nécessité de la chaîne quand l’évidence locale suffit et sa nécessité sous privation. |
| constant, first | Règle périphérique avec substitution permissive et oubli, ou politique globale du premier projet admissible, sans attentes ni composition supplémentaire. |
| flat, direct, permuted | Appariement sans index de rôles, clôture directe des mêmes implications, permutation des entrées et de la production. |

Mesurer le premier changement réel de commande, les prévisions démenties, les occasions écartées, les crédits et pertes par départ, le coût de construction et de décision, la réutilisation et les divergences des témoins. Interaction des crédits égale à 11 − 10 − 01 + 00. Déclarer aussi le résultat de la règle simple même en cas d’égalité complète.

## Exécution

Node 24, copie détachée propre, répertoire neuf. Les 40 départs de développement incluent les 20 silences historiques. Budget commun, 32 branches au plus, aucune ouverture supplémentaire. Aucune intervention sur H, U447z, le défaut, D ou les confirmations. AC en pause. 114 tests ciblés passés.

```sh
node --test tests/unified/common-role-expectations.test.mjs
node scripts/unified/expectation-study.mjs ../u-lab/U841-matrix model,plain,join,expect,prior,watch,choice,recall,assembly,alone,transfer,forget,stale,largest,long,short,constant,first,flat,direct,permuted 4
```
