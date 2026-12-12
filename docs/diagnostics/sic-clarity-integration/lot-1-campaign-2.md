# Lot 1 · Intégration des explications de la deuxième campagne

[Résultats des 21 jeux](../sic-clarity-lot-1/campaign-2/BILAN-21.md) · [Exemples anglais et verdicts](../sic-clarity-lot-1/campaign-2/EXEMPLES.md) · [Reçus par champ](../sic-clarity-lot-1/campaign-2/reviews) · [État de la branche](../sic-clarity-lot-1/progress.md)

La branche de revue est `codex/sic-clarity-lot-1`. Le catalogue public commun et la publication restent du ressort de l’intégration des cinq lots. Les captures se consultent dans le viewer autonome en ajoutant `campaign=2`. Un blanc ici signifie que la comparaison identifiée a été jugée meilleure sur son reçu exact.

## Ce que les autres lots peuvent reprendre

| Mécanisme | À quel moment le fait devient disponible | Cas qui interdit la conclusion |
| --- | --- | --- |
| Choix du prochain pas, placement et détour | Avant émission, sur la route et la position intermédiaire retenues. Une cible finale peut être différente de la prochaine position. | La prévision du garde rejoint le passage. Le plan ne peut plus promettre qu’il restera libre. |
| Préparation et test d’une ouverture | Les références de l’essai précédent et du contre-exemple sont déjà connues. Une ouverture opposée sur l’autre surface justifie un essai. | Un précédent contradictoire, deux correspondances concurrentes ou une position différente empêchent de citer un témoin unique. La connexion reste à confirmer. |
| Quantités et contraintes | Les marques et la possibilité d’allonger un tube justifient le choix. Longueurs et décomptes finaux sont mesurés sur l’image de retour. | Un départ irrégulier, plusieurs solutions, une case de plus qui reste possible ou un marquage incomplet ne prouvent pas l’unicité. |
| Mouvement, maintien et appuis | Les anciennes et nouvelles positions, l’occupation, la libération et les images intermédiaires sont contrôlées après le geste. | Un changement de masque ou plusieurs pièces compatibles empêchent d’attribuer le mouvement à une pièce précise. Une ouverture non expliquée peut encore exiger l’hérité. |
| Retours simultanés et masquages | La position des mobiles est comparée sur la même image. Pour reconnaître un sol redevenu visible il faut un état antérieur rattaché au même enchaînement. | Un reset, une autre époque, une référence manquante ou une image qui ne distingue plus le mobile rompent cette attribution. |
| Inventaire, cases et copie | La forme, la position ou la quantité attendue est confrontée à l’état de chaque zone. Le dernier état utile peut précéder le changement de niveau. | Le résultat officiel ou un compteur de pixels isolé ne détermine ni l’objet modifié ni son rôle. |

Le [lecteur de retours](../../../src/sic/measure-choice-return.ts) rattache les mesures à la commande exécutée. Les faits et les clauses de Why et Check sont capturés avant le retour correspondant. [La projection du résumé](../../../src/sic/resolution-reasoning.ts) utilise ensuite la mesure disponible et conserve les autres lecteurs. Les producteurs construisent des termes et des propositions grammaticales. Les listes d’actions, d’images et de verdicts sont des données de vérification hors du moteur.

La [lecture des passages](../../../src/sic/choice-surface-crossing.ts) cite le niveau d’un précédent à partir d’une paire de références acquises. À ETAG A131, le test positif de L2 à A8 et le cas opposé à A13 sont retrouvables dans les reçus. Le geste de A83 appartient à l’autre contexte. Un numéro de révision peut inclure une récupération. Il ne doit jamais servir de numéro d’action.

## Identité de la récupération

[Le catalogue commun](../../../scripts/sic-exact-field-catalogue.mjs) sépare les récupérations avant toute mise à jour de la table des commandes. La [clé d’opération](../../../scripts/sic-lot1-proof-operations.mjs) conserve l’occurrence. L’identifiant de revue inclut aussi le jeu, le niveau et le champ. La preuve doit désigner la même opération. Un doublon ou un identifiant incohérent est rejeté.

| Opération SS04 | Conséquence |
| --- | --- |
| `action:130` | La perte reste associée à Right, même si le reset est admis ou refusé. |
| `reset:130:1` | Trois décisions de récupération vérifiées sur l’état perdu, la cible d’entrée de niveau et l’état restauré. |
| `action:131` | La grille avant le pas est la grille après le reset. La numérotation des commandes reste stable. |

Le résumé ordinaire ne dispose pas encore d’une correspondance exacte pour les sélections A129 à A132 du viewer. Dans ces cas, utiliser les deux modes contrôlés de la revue. Un candidat de récupération n’est jamais inséré dans une case de commande du registre par simple égalité du numéro de séquence.

## Reprendre les propositions sur une source commune

1. Utiliser [le dernier reçu de chaque jeu](../sic-clarity-lot-1/campaign-2/bilan-21.json). Les séries ultérieures remplacent SS04, TU93 et ETAG. Les résultats de chaque série sont liés au SHA natif et à l’empreinte de la revue. Les dossiers historiques restent disponibles.
2. Rapprocher chaque choix du nouveau reçu commun en conservant le fait source, l’instant où il a été acquis, la clause, la preuve et les deux phrases. Garder les preuves du résultat hors de la validation des deux champs antérieurs. Une ancienne signature devenue incompatible ne peut être reconduite par son seul numéro d’action.
3. Réexaminer en priorité les écarts de formulation ou de preuve. Conserver en orange les lectures qui omettent une ouverture, une alternative, un contact ou le référent d’une distance. Les 156 Observed et 23 Why de l’expérience initiale n’accordent aucune admission.
4. Vérifier le nouveau registre par champ et par opération sur la référence des cinq lots. Le [contrôle indépendant](../../../scripts/verify-sic-lot1-campaign.mjs) reconstruit les catalogues et les mesures retenues et compare les signatures exactes présentes sur la branche. Les variantes partagées et le registre des récupérations ont leur propre traitement. Toute couverture effective du site exige une validation sur la version intégrée.

## Après la synchronisation avec la PR #320

Le [contrôle postérieur à la fusion](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48646382558) confirme les 1 143 signatures exactes déjà présentes pour le lot sur la nouvelle référence. Le fichier `src/sic/exact-field-reviews.json` garde l’empreinte Git `8f7a4e72e6d6deb206d36f8b0cda4262fe6a446d` de main. La nouvelle table [des empreintes reconfirmées](../../../src/sic/exact-field-revalidations.json) est spécifique à la branche. Une entrée associe deux empreintes intégrales déjà examinées pour le même champ. Elle ne permet ni de passer outre une suppression sur main, ni de conserver une approbation après une modification arbitraire du choix, des références ou du texte.

Les 216 attentes d’ETAG et la justification de DC22 A570 restent ainsi utilisables malgré la modification de la justification source. Elles faisaient déjà partie des 1 143 admissions. Les 1 969 nouveaux blancs de la campagne restent limités aux revues du lot. Le [contrôle des pièces justificatives](../sic-clarity-lot-1/campaign-2/CONTROLES.md) distingue les résultats natifs des projections et reconstitue la correspondance des 217 paires. Lors de la prochaine génération du registre, les nouvelles signatures exactes pourront remplacer ces paires après rapprochement du reçu commun.

Le rapprochement des trois catalogues G et du catalogue des récupérations F remplace uniquement les empreintes des sources qui ont évolué. Le contrôle de réversibilité conserve tous les originaux, toutes les réserves et les trois décomptes FT09, SPOR et ESCT. La grammaire commune retient le pluriel anglais de switch introduit par la PR #320, le terme stripe et les références aux lignes, colonnes et cases. Les lecteurs de retour de contact et de préparation de SS01 et SS05 sont conservés. Pour le suivi temporel, la mesure du lot 1 exige la liaison avec la décision qui lui correspond.
