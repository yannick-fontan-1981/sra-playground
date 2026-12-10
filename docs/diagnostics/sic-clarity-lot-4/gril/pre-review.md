# GRIL — préparation de la série prioritaire du lot 4

## État lié à sa preuve

- Source de travail : main 966661d1a2537918c5bb9be20f980efafdabd2ef, PR #318.
- Référence native F : 4f9d2632957dfafcb9752a870435ca91d6ac4bc4, run 48395000648, artefact choice-rationale-lot-15.
- F : 6 niveaux, 74 actions, 71 Why et 71 Check composés absents ; les trois composés présents relèvent de la préparation commune. Les 74 Observed existent mais les trois échantillons lus montrent des pertes d'information.
- Note F conservée : 2,1/5, provisoire, sur A1, A40 et A74 seulement. Aucun niveau intégral n'avait été relu dans cette note.
- Aucun nouveau blanc ni changement de note n'est accordé par ce correctif. Les essais locaux sont indisponibles ; le coordinateur doit joindre les reçus du workflow distant puis du rejeu L1.

Sources : [revue F](../../sic-choice-rationale-109/candidate-f-sampled-quality-review.md#gril), [notes F](../../sic-choice-rationale-109/candidate-f-sampled-quality-ratings.json), [preuves exactes des trois échantillons](f-samples.json).

## Correction proposée

Le nouveau module src/sic/choice-catalogue-rationale.ts compose Why et Check pour les seuls choix déjà faits par catalogue-comparison.ts. Le classement des gestes, les tableaux de candidats, les plafonds et les vérifications natives restent ceux de main.

La branche simple expose les trois situations réelles : chercher une vue distinguante, ouvrir le premier catalogue non soumis dans l'ordre du sélecteur, ou soumettre l'unique carte compatible avec les parties visibles et le fond mesuré.

La branche conjointe distingue l'ouverture de cartes encore inconnues, la sélection d'une forme avant un déplacement, la sélection avant une soumission, le premier déplacement d'une vue projetée et la soumission. La phrase identifie le contrôle ou la carte par couleur et position. Le premier pixel visible d'une forme sert de repère ; il n'est pas présenté comme le centre ou le contour complet d'une forme cachée.

Pour une vue demandant plusieurs déplacements, la phrase distingue le geste présent de l'effet projeté. Les faits conservent le gain prévu, les couleurs des formes distinguées, le nombre de déplacements, le coût de sélection et le rapport utilisé pour choisir. Le pas initial fondé sur l'échelle de la forme reste explicitement non confirmé. Un Check de sélection demande des formes immobiles ; le Check de déplacement vérifie le déplacement immédiat, pas la destination finale de la vue projetée.

Le retour structuré sic.catalogue-return.v1 conserve les références avant/après, candidats, couleurs de fond exposées, soumission et catalogue sélectionné. Le passage de niveau conserve afterCandidates=null et physicalAcceptance=not_inferred_from_progress. Ces faits sont destinés à un futur Observed commun ; ils ne modifient ni le verdict natif ni le rendu actuel.

## Comparaisons à qualifier sur le nouveau reçu

| Action | Texte ancien et défaut F | Ce que le nouveau reçu devra permettre de vérifier |
| --- | --- | --- |
| L1 A1 | Why hérité : « The background is still unconfirmed, so the 3 visible cards remain possible. » Why/Check F absents. Le résultat hérité élimine deux cartes et conserve la première de gauche ; le composé ne rapporte que 67 pixels et un soutien générique. | Why nomme la forme, la direction choisie et le fond encore inconnu. Check conserve les cartes et cherche le fond découvert. Lire les candidats 3→1 dans le retour structuré et retrouver les pixels exposés avant d'admettre un Observed. |
| L6 A40 | Why F : règle de repère d'un niveau précédent, arrivée visée à pixel (22,5). Check F perdait les pièces homologues immobiles. Observed F décrit l'arrivée mais perd encore ces pièces. | Main conserve déjà les pairs dans le Check commun. Vérifier leurs positions, identifier visuellement contrôle et repère, puis relier l'ouverture/translation constatée au choix A41. Ce correctif catalogue ne touche pas le producteur de A40. |
| L6 A74 | Why hérité : « Only card 5 from the left remains for this shape after comparing the collected views. » Why/Check F absents. Observed F réduit la dernière action à la complétion. | Identifier la cinquième carte, sa couleur, sa place et le centre cliqué ; confronter ses parties visibles et le fond mesuré aux vues retenues. La complétion ne suffit pas à certifier un marqueur de confirmation absent de l'animation. |

La formulation exacte produite par le nouveau SHA doit être recopiée après le rejeu ; aucune phrase de test synthétique ne vaut reçu GRIL.

## GRIL A40 — cas pour l'intégration commune

Producteur : src/sic/choice-prepared-rationale.ts, prepared.recheck_witnessed_preview. Aucun changement de ce fichier n'est inclus dans le lot 4.

Le fait F contient les références du même type de repère à epoch 5/revision 29 et epoch 5/revision 30, puis la décision epoch 6/revision 40. Une révision d'observation n'est pas automatiquement un numéro d'action. Résoudre ces références dans l'index du reçu avant de créer les liens entre actions.

Le Check de main inclut déjà une condition de maintien quand preview.peers est non vide. La lacune restante est l'identité visuelle de la pièce et du repère, puis leur rôle : le lecteur doit savoir si le geste change une sélection, déplace une forme du champ ou ouvre un autre catalogue. Les seules coordonnées ne tranchent pas ce rôle. Ne pas inventer une identité à partir de la seule observation future.

Test proposé pour le commun :

1. Reprendre le témoin F A40 et les observations citées antérieures, puis les A39/A41 du reçu complet.
2. Capturer dans la préparation les caractéristiques publiques effectivement utilisées pour associer le repère et la pièce : couleur, forme, instance et position, avec leurs références avant le geste.
3. Faire varier palette, positions et commandes ; ajouter deux instances compatibles, un retour qui ne déplace que le repère et un retour contradictoire.
4. Why doit préciser la règle déjà acquise et ce qui reste à tester ici. Check doit nommer la bonne pièce, l'arrivée et les pairs immobiles. Observed doit décrire uniquement ce que la comparaison de frames établit.
5. Vérifier que la suite A41 utilise l'effet confirmé, et qu'un retour contradictoire ne conserve pas une liaison de catalogue non démontrée.

## Cas pour le rendu commun

- Le vocabulaire actuel n'a pas de terme indexé pour « card 5 from the left ». Le module local donne couleur + position ; pour une carte intérieure, il explicite aussi le nombre de cartes qui la précèdent. Une future grammaire de rang devra conserver numéro, ordre gauche→droite et coordonnées sans transformer une révision en action.
- Le résultat commun doit traiter sic.catalogue-return.v1 sans rebaptiser une élimination de modèles en déplacement physique. Le cas A1 doit conserver 3→1 et le fond mesuré ; le cas A74 doit distinguer marque de confirmation, carte soumise et progression officielle.
- Les nouveaux critères restent soumis à une revue de texte exact par canal. Aucune admission de famille n'est ajoutée.

## Tests et capture à effectuer

Tests proposés : tests/sic-choice-catalogue-rationale.test.ts, tests/sic-joint-catalogue-views.test.ts, tests/sic-catalogue-view-transfer.test.ts, tests/sic-revealed-example-card.test.ts et typecheck.

Le nouveau test couvre huit cas, dont la chaîne de cinq gestes du reçu public sic-catalogue-role-public.json.gz. Il vérifie les commandes conservées, la séparation sélection/déplacement/soumission, la taille de pas non confirmée, la destination immédiate, la capture des faits source et le refus de preuve future. Il ne valide aucun champ blanc.

Captures exactes : A1 ; A39, A40, A41 ; A74. Pour A1/A74, conserver champ central et banque complète de cartes. Pour A40, conserver la bande des sélecteurs, les positions pixel (12,5) et (22,5), les pairs, et les retours avant/après. Résoudre le témoin d'apprentissage par sa référence native, puis l'ouvrir.

## Prochaine action exacte

Figer le SHA des trois producteurs prioritaires, exécuter les tests, rejouer GRIL depuis L1 et comparer ses six préfixes et sa trace publique à F. Lire ensuite les 74 actions dans l'ordre avec l'ancien anglais et les trois nouveaux champs. Admettre séparément Why, Check et Observed seulement quand le nouveau texte conserve tous les détails utiles et ses preuves. Garder la note 2,1/5 sur F jusqu'à cette revue qualifiée.
