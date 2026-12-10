# Série 3 — GRAV, producteur propre et limite commune

Branche : `codex/sic-clarity-lot-5`. Source de lecture : `b458cf9af5346b6952867536f338bfaabe653128`, dont le producteur GRAV est encore celui du main de départ. Référence native : F `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`, run `48395000648`. Aucun rejeu modifié n’est encore crédité à cette préparation.

## Lecture préalable

Le reçu GRAV complet de 80 commandes a été relu dans l’ordre avant de préparer les changements : 6 niveaux en **11, 32, 6, 8, 13, 10** actions, sans reset. Les trois comparaisons éditoriales F (A1, A19, A80), les cinq instantanés du corpus (A1, A5, A19, A71, A80), leurs faits et le code qui apprend, projette et mesure les contacts ont été examinés.

Les 48 actions `sic_public_input_exploration` utilisent un producteur commun. Elles ne sont pas modifiées ici. A19 conserve sa bonne conclusion bornée : le clic sur la forme jaune n’a montré aucune réponse visible dans cet arrangement. A1 doit conserver le repère bleu et ne pas confondre déplacement observé avec contrôle direct ; ce cas est réservé à l’intégration commune.

Les **32 actions matching-edges** commencent à A44 après les deux premiers niveaux exploratoires. À L5, le contrôle d’attache est testé puis intégré au trajet. À L6, les actions A71–A80 préparent les contacts, relâchent l’attache à A74, la réactivent à A77, puis terminent les trois derniers glissements. La suppression d’un geste préparatoire laisse moins de contacts dans le suffixe modélisé ; ce contre-factuel explicatif existant reste conservé.

## Lacune et correction propre

À **L6 A80**, le Why F possède déjà les bons nombres : un seul déplacement, sept contacts préservés, huit attendus et un seul geste restant. Mais il ne dit pas quelle pièce rejoint quel bord. Check composé manque et Observed se réduit à **“SIC completed level 6.”** L’héritage attestait toutes les pièces contre un bord de leur propre couleur.

`settle-matching-edges-clarity.ts` ajoute en tête du motif la pièce effectivement déplacée, son départ, sa destination et le prochain contact coloré projeté. Il conserve ensuite le calcul existant (contacts, coût restant, omission, éventuelle hypothèse d’attache). `nextContact` porte l’index de la pièce et le point du trajet réellement retenu, sans changer la recherche. L’attente distingue position, nombre total de contacts, contacts antérieurs préservés et contrôle d’attache.

Le retour `sic.matching-edges-return.v1` distingue : positions mesurées concordantes, contradiction, et complétion officielle sans image physique vérifiée. Les contacts et leur préservation sont calculés depuis le plateau mesuré, pas déduits du compteur de niveau. Un état d’attache relâché n’est pas présenté comme des contacts maintenus par la colle.

Le composeur de résultat est fourni **sans raccord actif au renderer commun**. L’héritage Observed reste orange jusqu’à ce raccord qualifié. Le producteur commun `choice-view-rationales.ts` n’est pas modifié.

## Exemple de rendu testé, pas un reçu natif de la candidate

Le témoin synthétique reprend la relation sept-vers-huit avec une origine de grille déclarée dans le test. Le Why nomme la pièce bleue à pixel (49,53), sa destination (53,53) et le bord bleu de droite, puis conserve les sept contacts antérieurs. Le résultat testé est :

> The blue piece at pixel (49, 53) moved to pixel (53, 53) at frame 3. The blue piece at pixel (53, 53) touches the blue rightmost edge. All 8 pieces touch the matching edges. 7 earlier contacts stayed in place. SIC completed level 6.

Ces pixels et l’image 3 appartiennent au test synthétique, pas à A80 natif. Le test déplace la grille et permute les couleurs : les phrases suivent les nouvelles données. Une complétion sans image conserve seulement le progrès officiel et dit les contacts non confirmés.

## Vérification réalisée et suite exacte

**5/5 tests locaux** passent : le test existant sur l’indicateur et les marques fixes, plus quatre cas de clarté/mesure (translation et recoloration ; absence d’image finale ; contradiction et attache relâchée ; données malformées ou preuve étrangère). Journal : artefact `grav-clarity-tests.log`. Les critères de comportement et d’apprentissage restent identiques.

Prochaine action : geler le SHA de série 3 après la preuve de série 2, exécuter TypeScript, rejouer GRAV depuis L1 avec les budgets F, comparer les 80 commandes et effets publics. Lire surtout **L1 A1/A5**, **L2 A19**, **L3 A44**, **L5 A62/A63**, **L6 A71/A74/A77/A80** (numéros globaux). L6 A71–80 sont les gestes locaux 1–10. Vérifier les allers-retours d’attache avant d’admettre chaque Check ou Observed.

La note historique **2,8/5**, limitée aux trois échantillons F, reste inchangée. Aucun texte n’est admis en blanc et aucune note globale n’est inventée avant la revue du nouveau reçu.

## Ancres F à conserver

Archive : `choice-rationale-lot-10-4f9d2632957dfafcb9752a870435ca91d6ac4bc4-attempt-1`, SHA-256 `b535aea14f706652319c73c68d514761a46ed0f0e43fe5c67b610d435c0c80be`. Membre : `candidate.jsonl.audit.jsonl`.

| Action | Offset | Octets | SHA-256 de la ligne |
| --- | ---: | ---: | --- |
| A1 | 208328766 | 174584 | `2b50e6a556c640bf59f43783a29fe4b95a9db74d8858e4c0d5be8f24f4d6264b` |
| A19 | 212755001 | 328598 | `d8272efc53490b9fd44579c625599211bbc639ace81b96d392c5251407b8230e` |
| A80 | 236118113 | 413848 | `a2991508d584ef57a60755b4e520202bba4cd7cb53e0ba3eec20706c3c9aac94` |

A80 est lié à `epoch:6:revision:80:frame:fd7ae7cd21c311ae` dans la session publique F. Les ancres complètes, y compris commande exécutée et retour acquis, restent dans `remaining-inventory.json` et le corpus F. Les futurs reçus auront leurs propres ancres.
