# SIC — lot 4 : point de reprise

Branche : `codex/sic-clarity-lot-4`. Base main / PR #318 : `966661d1a2537918c5bb9be20f980efafdabd2ef`.

## Reprise après la série 09

Source vérifiée `10fd60d6b8b65ddd8c83035bea7b7991acaba6b0`. [Série 09](series-09/README.md) avec 63 tests, trois rejeux depuis L1, 561 actions et 16 niveaux identiques à F. A357 de GABA cite le changement d'une seule tuile à A356 avant de recalculer la livraison. HANO situe les pièces de la paire centrale. HPDL conserve en orange les couleurs que le rendu confond.

[Revue MIND 08](series-08/MIND-full-16bdfeec.md) sur 93/93, 4,1/5 et 91/93/0 champs candidats. [Reçu 08](series-08/README.md) et matrices historiques HANO, HPDL sous série 09. L'index du palier précédent n'est pas encore consolidé.

**Série 10 soumise** — expliquer les deux rotations supplémentaires en GABA A281 et A319, l'union des réponses sous plusieurs règles en MIND A13 et A37, et le contact de la pièce suivante sur les supports temporaires de HANO. **Prochaine action** — relire les trois rejeux L1 sur la source de série 10.
 
## État historique du palier précédent

**Dernier code vérifié : `d34b1d497de7a9d7ef388d6a1b864c5b6aaaa1da`.** Les notes et les reçus des autres jeux gardent leurs sources individuelles dans [review-index.json](review-index.json). Le [bilan de remise](delivery.md) contient les exemples avant/après, les preuves, les limites et les artefacts. L'[historique complet](history-20261210.md) conserve les points de sauvegarde des séries.

## Résultat vérifié

- 21 jeux examinés, 1 128 actions relues et 3 384 jugements distincts Why / Check / Observed.
- Cinq parcours relus intégralement : GRIL, GARE, PIPE, SERI, TICT. Les 16 autres notes sont partielles et n'engagent que leurs matrices.
- 17 jeux privés rejoués depuis L1 : 105 niveaux et 2 734 actions sur leurs sources respectives. AS66, LS19, SKBN et SS02 restent sur F `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`, run `48395000648`.
- 111 des 128 Why initialement manquants sont désormais produits. Les 17 absences communes restantes sont GARE A1–16 et PIPE A13. La présence d'un texte ne vaut pas admission.
- 1 192 champs sont proposés comme éligibles : 491 Why, 686 Check, 15 Observed. Aucun changement du registre d'admission ou du rendu commun n'est activé dans ce lot ; les propositions éditoriales restent séparées pour Why, Check et Observed.
- Dernier WA30 : run `48493388728`, 613 actions / neuf niveaux / zéro récupération ; TypeScript, tests ciblés, mêmes commandes/effets/préfixes/budgets que F. Revue finale des mêmes 70 actions : 16 Why modifiés relus, 194 champs conservés après contrôle d'identité ; 4,0/5, 65 Why / 47 Check / deux Observed éligibles.

Les reçus bruts GARE et PIPE conservent `sameEffects=false` : les écarts portent sur le compteur de preuves à l'index 9. Les contrôles complémentaires d'effets physiques sont explicités, sans réécrire ce booléen. Le workflow de la source SERI `57a94cee` a échoué sur un autre jeu ; son reçu individuel SERI réussit. Les métadonnées des derniers ZIP WA30 sont celles de GitHub et n'ont pas fait l'objet d'un téléchargement/hash indépendant après l'indisponibilité locale. Les limites du contrôle CRAF sont décrites dans la remise.

## Notes bornées à la portée relue

| Jeu | Actions relues / parcours | Note /5 | Source de la note |
| --- | ---: | ---: | --- |
| GRIL | 74/74 | 3,3 | `2c1678a3` |
| GARE | 56/56 | 3,6 | `ed3accf7` |
| PIPE | 84/84 | 3,3 | `822f7bb7` |
| AS66 | 25/161 | 1,4 | `4f9d2632` · F |
| CN04 | 68/240 | 3,2 | `1bdb9353` |
| CRAF | 63/106 | 3,6 | `78666b51` |
| FOGW | 47/173 | 3,6 | `d2bb9230` |
| GABA | 14/447 | 3,5 | `745d9eb4` |
| HANO | 28/60 | 3,2 | `745d9eb4` |
| HPDL | 18/54 | 3,6 | `1bdb9353` |
| LS19 | 59/332 | 1,9 | `4f9d2632` · F |
| MIND | 32/93 | 3,8 | `78666b51` |
| PORT | 39/116 | 3,8 | `b525faab` |
| S5I5 | 61/252 | 4,0 | `b525faab` |
| SC25 | 62/153 | 3,7 | `b525faab` |
| SERI | 54/54 | 3,4 | `57a94cee` |
| SKBN | 62/109 | 1,8 | `4f9d2632` · F |
| SS02 | 112/546 | 2,2 | `4f9d2632` · F |
| TICT | 58/58 | 3,5 | `f12a6fb9` |
| WA30 | 70/613 | 4,0 | `d34b1d49` |
| ZIPP | 42/101 | 3,5 | `f12a6fb9` |

Le corpus complet du lot compte 3 882 actions / 136 niveaux : 2 754 actions restent à relire. Une note partielle ne s'étend pas à ces actions.

## Ce qui a changé dans la dernière série

WA30 : le texte relie le contact frontal à `pose + face = goal`, localise la réfutation A558/A559 à la cellule et au bord effectivement retenus et cite le retour antérieur utilisé. Il ne fabrique pas de cellule pour les scalaires 4/4 d'A570 ni de positions externes courantes à A612–613. Les archives précédentes conservent leurs verdicts propres. Voir la [matrice finale](series-07/WA30-native-review-d34b1d49.json.gz) et le [contrôle de source](source-identity-d34b1d49.md).

Les producteurs privés des autres séries, leurs tests et les comparaisons aux textes hérités sont répertoriés dans l'index et l'historique. Les [cas communs](common-integration.md) gardent les faits manquants, les propriétaires et les tests proposés.

## Prochaine action exacte

**Dans le lot : relire GABA L1 A15–47**, sur le reçu existant `745d9eb4618e91b1188c01d86f503f8eb59ace42`, run `48475744479`. Consulter d'abord [la revue A1–14](series-03/review-745d9eb4.md) et les images/journaux de cet artefact. Continuer les actions dans l'ordre, relever chaque lien que le lecteur devrait deviner, remonter au fait retenu puis comparer les trois champs. Aucun rejeu initial n'est nécessaire. N'étendre la note qu'à la nouvelle portée relue ; si un producteur privé est modifié, le tester et rejouer depuis L1 aux budgets F.

**Au rapprochement commun : ouvrir GRIL L6 A40→43 (locaux 1→4), GARE L5 A39→41 (locaux 5→7), PIPE L5 A49→51 (locaux 8→10 ; témoin A42, local 1).** Les [136 repères Playground](playground-actions.md) donnent les autres entrées. Commencer par le sujet réellement suivi et le passage entre les étapes ; qualifier chaque nouveau texte séparément avant son passage en blanc.

Le contrôle final du viewer, l'intégration sur main, la campagne complète et la publication du site restent au rapprochement des cinq lots. Aucun de ces résultats n'est annoncé comme effectué ici.
