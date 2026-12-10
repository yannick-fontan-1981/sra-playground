# AR25 — corrections après la lecture ordonnée A1–255

## Source et statut

Lecture native : `874aeb063c4f63bbbe7b9abf35fe207809b4cccb`, run `48468246045`, job `148885648545`, artefact `16365410739`. Les 255 actions des huit niveaux ont été relues dans leur ordre, Why, Check et chaque candidat Observed séparément, contre le texte hérité de la même action. Parcours vérifié : 17, 11, 40, 22, 28, 53, 37, 47 actions par niveau ; trace et préfixes identiques à F.

Ce document décrit le correctif préparé après cette lecture. Le rejeu natif du correctif reste à effectuer : ses phrases ne sont pas estampillées comme le résultat du reçu 874aeb06. Aucun registre commun d’admission n’est modifié. La note sur 5 de ce périmètre sera fournie dans le rapport de revue complet ; la note historique de F n’est pas réécrite.

## Défauts corrigés dans les producteurs AR25

- A4 et suivantes : « The complete cover requires … » devient « The selected plan requires … ». `solution` contient le plan choisi ; le producteur n’a pas établi que tout placement gagnant exige cette position. La position finale reste constante pendant un préfixe ; le texte hérité réutilisait parfois une distance restante déjà dépassée, notamment A104–111.
- A33, A107, A115, A160, A213, A236, entre autres : une baisse ou un palier de couverture conserve le compte exact et ajoute le rôle préparatoire de ce mouvement vers l’alignement prévu. Exemple A33 : couverture 4/26 → 2/26, ligne horizontale (2,38) → (2,35), alignement prévu (2,29). Le mouvement n’est jamais renommé amélioration.
- Check des mouvements : la pièce ou ligne nommée, sa position attendue, les éléments qui restent fixes et le compte de cibles sont conservés ; « Check whether the positions of the reflections match the projected positions » rétablit la comparaison des reflets que l’hérité demandait déjà.
- A132→133 et A225→226 : le Check orthogonal de Space demande un changement de sélection et un arrangement fixe, sans garantir un destinataire non mesuré. Le retour réel est conservé dans un fait d’explication puis cité au prochain Why. A132 cherchait la pièce (44,14), mais le marqueur est passé à (53,29) ; A133 la déplace à gauche vers (50,29) dans le nouveau plan, destination finale (8,41). A225 cherchait (23,23), mais sélectionne (41,41), que A226 déplace à gauche. Les choix de SIC restent identiques.
- A209→210 : le retour rend visibles deux cibles auparavant absentes du modèle, aux pixels (23,11) et (26,11). Le prochain Why cite A209 et explique le passage de 58 à 60 cellules marquées, au lieu de laisser le lecteur deviner le nouveau dénominateur.

## Cadrage propre au producteur

L’inspection des images publiques et preuves recadrées de neuf actions (A1, A33, A132, A133, A209, A210, A225, A226, A255) a retrouvé un défaut de contexte : à A33/A209/A210, la preuve « Controlled axis » est une bande 16×1 à l’ancienne ligne ; à A1/A133/A226, le cadrage fixe omet une partie de la pièce déplacée et les reflets. Les retours de sélection A132/A225 et la fin A255 conservent déjà un contexte utile.

Le producteur fournit désormais un témoin de mouvement acquis, qui réunit pièces, reflets, ligne avant/après et cellules marquées. Il utilise l’animation acquise quand elle montre l’état mesuré, sinon le plateau stabilisé réellement acquis. Les reflets hors du plateau sont limités à leur portion visible. Les témoins de sélection et de fin gardent leur chemin existant. Le code est limité à `sic_reflected_placement` et ne change pas le rendu commun. Trois tests natifs (A1/A33/A209) vérifient le cadrage utile ; son rendu après rejeu reste à inspecter avant de lui donner du crédit dans une note.

## Preuves effectivement consommées

Les identités et positions sont dérivées des mondes `before` et `expected`, de `solution`, de `controls`, du foyer sélectionné et des cibles déjà mesurées. La destination finale est calculée depuis le monde initial du plan, sans réappliquer le décalage à chaque étape du préfixe. Les nouveaux faits de retour sont produits uniquement après `orthogonalReturn`, à partir du monde réconcilié avec l’image acquise. Ils citent l’`after.observation_ref` de ce retour ; ils sont ensuite liés à l’action 132, 209 ou 225 par le mécanisme existant. Aucun fait futur n’est placé dans la décision précédente.

La fixture native `sic-reflection-returns-874aeb06.json.gz` conserve les images avant/après et les faits sources des trois cas. Son SHA de source est celui du reçu 874aeb06 ; ce sont des images publiques acquises, pas des images reconstruites. Les tests rejouent `propose` → `after` → `record` → `propose` avec ces mondes et images, vérifient la phrase suivante et comparent commandes/prédictions avec le même état sans métadonnées d’explication.

## Validation locale

21/21 tests ciblés passent : 12 AR25 et 9 R11L. Le contrôle TypeScript ciblé des deux producteurs et de leurs dépendances passe avec toutes les options du tsconfig du projet. Le contrôle TypeScript global local a été interrompu par le système (code 137) sans diagnostic ; il ne constitue pas une validation globale de types. La CI groupée devra le terminer sur la branche. Les tests passent sur la source isolée issue du main exact 966661d1 avec les producteurs courants R11L et AR25 superposés. Les journaux locaux restent dans `/tmp/sic-ar25-review`; le run groupé conservera la validation reproductible de branche dans ses artefacts.

Les tests vérifient les deux sélections inattendues, la révélation 58→60, la liaison aux actions antérieures, le rejet d’une référence future, la séparation entre exploration et contrôle transféré, la préparation avec perte de couverture et le maintien des reflets dans Check. La sélection à un seul axe conserve son contrôle existant de destinataire ; seul le cas orthogonal dont le destinataire reste à observer est reformulé.

## Cas communs à rapprocher

Les propositions Observed sont des alternatives, pas une concaténation à afficher. Chaque candidat générique examiné perd un détail utile : identité exacte de la pièce ou du reflet, couverture réellement mesurée, ou couverture finale non vérifiée. A145, A165, A193, A198 et A200–202 montrent aussi une translation d’un « pattern » dont le lien avec le contributeur n’est pas nommé. Il faut tester un producteur commun qui lie l’objet observé à son rôle et conserve le résultat physique. L’orange reste requis ici ; aucune correction du rendu commun n’est faite par ce lot.

Aux fins A17, A28 et A118, le retour ne confirme pas la couverture de toutes les cibles malgré le niveau achevé. Un Observed commun doit préserver cette limite. Aux fins A68, A90, A171, A208 et A255, le témoin d’animation soutient la couverture complète : ne pas remplacer ce fait physique par le seul signal officiel.

## Prochaine action exacte

Commiter ensemble ce correctif et les compléments BP35/CATL, lancer un seul rejeu natif AR25/BP35/CATL depuis le niveau 1, comparer trace/préfixes à F et relire les deltas. Dans Playground, ouvrir AR25 L3 A33, L6 A132 puis A133, L8 A209 puis A210, A225 puis A226 et A255 ; comparer Why, Check, Observed et leur preuve sur chaque action. Publier ensuite le rapport 255 actions et sa note limitée à ce périmètre. L’intégration main, la campagne complète et le site restent au rapprochement des cinq lots.
