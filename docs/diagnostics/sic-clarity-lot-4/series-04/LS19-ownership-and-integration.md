# LS19 — propriété confirmée partagée et remise d’intégration

Le scan des 109 compacts F trouve `framedChoiceRationale` sur LS19 (331 actions), LS20 (392), WA30 (3) et TR87 (8). L’autre action LS19 vient de `coupled.measure_untested_direction`, déjà identifié comme partagé. Les branches `cycle` et `fog` sont toutes deux utilisées par LS19 et LS20 ; la branche initiale est aussi utilisée par WA30 et TR87. Ce résultat établit un vrai producteur transversal, indépendamment du fichier qui l’héberge. Aucun correctif propre LS19 n’a été inventé en isolant le nom du jeu.

Sur le gel `e331b3a0f9923bc8ff1ec095373a72d1e0535d24`, les blobs F et branche sont identiques : `framed-contact.ts` = `077f9e48eee2fa6d71a6a603736fce34f4eac2d9`, `choice-route-rationales.ts` = `1995a597b3241b1470cbfcf91a5e9739b2ca9c63`. Les défauts ci-dessous ne sont donc pas périmés sur ce gel. Une extraction ultérieure d’un autre helper peut changer le fichier sans changer `framedChoiceRationale` ; la tête future devra être vérifiée par le corps de cette fonction et ses helpers, sans prolonger cette affirmation d’identité de fichier. Le JSON joint conserve les huit actions exactes, les textes hérités/composés, les faits décisifs, les refs, les offsets et les tests proposés.

## A315–320 : trois horizons de réserve

| Action | Geste immédiat | Réserve avant | Retour retenu | Projection de la route |
|---|---|---:|---:|---|
| L8 A315 | Up : (12,32) → (12,28) | 4 | 3 | 19 à l’arrivée à la station (24,20), dans 6 mouvements, via recharge (12,20) |
| L8 A316 | Up : (12,28) → (12,24) | 3 | 2 | 19 à la même station, dans 5 mouvements |
| L8 A317 | Up : (12,24) → recharge (12,20) | 2 | 22 | 19 à la station de rotation, dans les 3 mouvements suivants |
| L8 A320 | Right : (20,20) → station (24,20) | 20 | 19 | Contact de rotation maintenant exécuté |

Les coordonnées du tableau sont les points natifs à origine zéro. Le texte public à conserver peut employer les lignes/colonnes à origine un, avec le repère explicitement cohérent : recharge ligne21/colonne13 ; station ligne21/colonne25. À A315, `reserve=model.units=4`, `step.to=[12,28]`, `step.refills=[[12,20]]`, `step.target=[24,20]`, `step.distance=6`, `step.units=19`. Les 19 unités sont une projection à la destination de la route ; elles ne sont ni le stock actuel ni le stock juste après ce geste, ni la quantité observée au refill.

Le Why hérité conserve ces horizons. Le Why composé ne localise plus le refill ni la station et son Check manque. Le retour composé résume un motif déplacé ; il perd le maintien du motif et le stock mesuré de 3. Le texte hérité reste orange.

Une incohérence de phase apparaît plus nettement à A317 : `purpose='rotation'` mais `step.effect='charge'`. Le composé parle du contact sélectionné qui pourrait changer l’orientation, alors que le geste immédiat touche la recharge. L’intégration doit expliquer ce contact comme une recharge qui permet les contacts de rotation futurs. A315/A316 sont de simples déplacements, avec `contact=false`.

Test causal : varier seulement `step.units` ne doit changer que la projection à la destination. Le Check immédiat dépend du pas et du coût constaté, et le Observed dépend du retour. À A317, donner la priorité au type d’effet immédiat `charge`, tout en conservant le but supérieur `rotation`.

## A320, A322, A324 : contact, rotation, motif

Le plan retient successivement 3, 2 puis 1 contacts à la station (24,20), sous l’hypothèse qu’elle répète la rotation déjà observée. `known.rotation=false` dans ces certificats : une phrase affirmative qui effacerait cette condition perdrait une incertitude utile. Le Check doit diriger le regard vers le motif du petit affichage en bas à gauche et demander séparément la rotation, la conservation de la forme et celle de la couleur.

À A324, le retour passe de `turn=0` à `turn=1` avec le masque `100010111` et l’encre12 ; ces valeurs correspondent au motif de sortie mémorisé. L’image retenue montre le changement sur l’affichage inférieur. La sortie elle-même est mémorisée par un reçu antérieur ; il faut donner accès à ce reçu plutôt que laisser supposer qu’elle est visible dans le voisinage courant.

Tests : modifier l’orientation cible change le nombre de contacts ; modifier la couleur ou le masque invalide la conclusion d’alignement complet. L’Observed d’un simple déplacement ne doit pas reprendre le résultat d’une rotation ultérieure.

## A325–332 : protéger le résultat acquis

À A325, le motif est déjà ajusté. Le prochain Right place le corps en (28,20), avec 14 unités attendues après le pas ; la route retourne à la sortie mémorisée (48,12) en 8 mouvements avec 7 unités projetées à l’arrivée. Le Why doit relier le choix de cette route à la conservation du motif pendant le retour. Le Check immédiat ne peut pas prendre l’arrivée finale pour le prochain pas.

À A332, le témoin animé et la progression officielle prouvent deux choses distinctes. Le texte hérité décrit la pièce au repère de sortie avec le motif correspondant dans l’animation et le niveau terminé. Le composé ne conserve que le niveau terminé. Aucun nouvel Observed ne doit déduire la position finale stable ou un stock final du seul drapeau de progression.

## Portée et reprise

Pas de modification de code, pas de nouveau rejeu, pas de nouvelle admission. La note historique reste **1,9/5 sur F**, limitée à L1 A1–5 et L8 A279–332, soit 59 actions/177 jugements. Les images A315 et A324 ont été réinspectées ici ; leurs SHA sont dans le JSON. Les images A317/A332 déjà relues restent dans le dossier existant.

Prochaine action exacte : rapprocher ces cas du lot qui relit LS20 ; corriger le producteur partagé pendant l’intégration commune, puis rejouer les jeux concernés depuis le niveau1. Les corrections de la série05 restent indépendantes et attendent leur propre reçu natif.
