# Lot 1 · Intégration de la troisième campagne

La [lecture scellée](https://github.com/yannick-fontan-1981/sra-playground/commit/ef61a589714b6446ec59e583307cb57c209cd317) appartient à `codex/sic-clarity-lot-1`. La [revue des 21 jeux](../sic-clarity-lot-1/campaign-3/BILAN-21.md) porte sur les requêtes natives de campagne 2, vérifiées depuis le premier niveau. Le changement est une projection déterministe de leur raisonnement. Les tickets, les budgets et les décisions restent identiques. Aucun nouveau scénario de transfert du solveur n’est revendiqué.

## Disponibilité des faits

| Producteur sous `src/sic/` | Ce qui peut être dit avant la commande | Ce qui exige son retour |
|---|---|---|
| `intent-language.ts` | Comparaison effectivement retenue, essais par commande, aire des formes, marqueur et témoin antérieur | La nouvelle réponse et l’identité de la forme qui se déplace |
| `remote-intent.ts` | Commande du panneau, mesure de support, empreinte rejetée puis modifiée, condition de prise ou de maintien | La présence d’un nouveau bouton et le déplacement simultané |
| `pressure-intent.ts` | Position de traction, poids qui doit rester sur le contrôle, porte liée et décalages successifs prédits | Les objets réellement déplacés et le changement de la porte |
| `recorded-intent.ts` | Trajet retenu, essais de premier pas, enregistrement, contact requis, étape du signal | L’activation effective et la position finale après animation |
| `object-intent.ts` | Face, séquence ou objet choisi, coût, réserve, projection avant émission | La capture, la variation de stock et la persistance d’un masque |
| `temporal-intent.ts` | Retour prédit du garde, issues disponibles, coût du passage, éclairage attendu | La séparation et la consommation effectivement observées |
| `measurement-intent.ts` | Comparaison de la copie avec la référence, objectif, quota ou correspondance du nuancier | La fonction distincte `measuredSurfaceResult` recompte ou vérifie les deux images |
| `placement-intent.ts` | Cellule à libérer, trajet concurrent, prochaine position, emplacement final | Le franchissement, le remplissage ou la réussite du lancement |
| `observed-relations.ts` | Aucune nouvelle justification avant geste | Images, commande et reçu concordants. Distinguer perte de suivi, changement local, effet à distance, animation et état stabilisé |

Les lecteurs ne prennent ni l’identifiant du jeu ni son rang dans une partie comme critère de formulation. Les positions et teintes viennent des mesures. Les numéros d’opération du [registre des décisions](../sic-clarity-lot-1/campaign-3/decisions.json) n’interviennent qu’après composition pour retrouver le champ évalué. Les mêmes numéros n’autorisent aucune variante sur une autre session.

Pour les poursuites, le chemin est celui de `step.projectedPaths.paths` joint à l’explication avant émission par `explainTrackedStep` ou `explainChase`. Son départ, sa première étape et sa longueur doivent convenir au choix. La suite exécutée n’est pas consultée. Quand une autre hypothèse de fuite reste mieux décrite par l’hérité, conserver son Check. La forme complète et la commande lient le résultat aux preuves indépendamment de l’intention.

## Lecture et intégration

1. La source du viewer de comparaison reste `public/sic-lot-1-review/campaign-2/viewer`. Le paramètre `campaign=3` ajoute uniquement les champs revus de `campaign-2/third`. Les empreintes du lot dans `src/sic-lot-1-seals.json` couvrent chaque patch décompressé, le viewer initial, le SHA de la session et le condensat de la preuve. Un autre texte, une autre image, un champ dupliqué ou une opération différente ne peuvent pas recevoir la même validation.
2. Les 3 939 champs précédemment retenus restent inchangés. Les 5 356 nouveaux champs sont propres à cette lecture. Ils ne créent pas de signature générique dans le registre partagé. Le résumé ordinaire continue d’appliquer les admissions communes. Les nouvelles lectures sont **Before / candidate** et **Read reviewed text**. Pour porter les gains au prochain reçu commun, recomposer ces candidats depuis ses preuves et rapprocher leurs signatures avant intégration.
3. Le contrôle du panneau vérifie le groupe de récupération avec son opération, l’action précédente et son occurrence. Le reset après A130 a son propre triplet. Le clic suivant ouvre A131. Une divergence de texte blanc, d’ordre ou d’identité ramène le lecteur à la comparaison sûre. Préserver cette vérification en cas de modification du rendu dans les autres lots.
4. La grammaire commune conserve les acquis du lot 3 et ajoute l’unité numérique `layout`. Conserver la distinction entre la projection d’un panneau et une disposition mesurée. Le typage et les tests couvrent aussi les références non autorisées.

La [procédure de vérification](../sic-clarity-lot-1/campaign-3/CONTROLES.md) fournit les références des artefacts. Cette branche n’a déclenché ni intégration dans main ni publication du site.
