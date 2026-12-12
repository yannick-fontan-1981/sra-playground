# Campagne 3 · Décisions de lecture

La première lecture porte sur les reçus du gel `024fed82`. Son contrôle commun a échoué sur une comparaison partielle. Les jeux de travail ont produit leurs parcours et leurs vues Chromium. Le second gel `91c260a3` a reproduit chaque signature retenue. Le contrôle final reconstruit ces signatures depuis les reçus. Le [registre par champ](campagne-3-relecture.json) code l’action, l’indice du champ (0 Why, 1 Check, 2 Observed), le motif et la signature. Une signature renouvelée sans changement de texte est distinguée d’une réécriture. Les textes retenus et écartés sont rapprochés dans la revue finale.

## A · Distinguer une mesure d’une hypothèse

- TRIA A13. Conserver les trois ouvertures modifiées et les 457 inchangées. L’exemple en (26, 24) donne une zone à regarder. La réapparition d’une disposition connue ne prouve aucune entrée. Même règle pour A3 et A5.
- A14. Le témoin mesure Right sans Left. Le retour peut comparer les deux effets. La différence ne donne pas encore une loi sur tous les états. Le Check hérité conserve l’instruction d’observer Right isolément. A15 donne les deux échanges de huit pixels à l’image 2. Le niveau passe, la règle de victoire reste ouverte.
- GMAP A16. Deux positions de départ sont connues. Le retour ne permet plus de suivre chaque pièce de manière univoque. A17–18 départagent deux commandes sans mesure dans cette comparaison. A19–20 privilégient celle qui a le moins de tests. Vérifier le mouvement, l’animation et les commandes disponibles. Conserver l’observation héritée quand elle localise les régions et que la phrase composée compte seulement des pixels.
- SS08 A337. Les positions de l’image 3 ne suffisent pas pour accepter la prédiction. Le changement imprévu de la case ligne 11, colonne 16 à l’image 4 puis celui des supports à l’image 5 imposent de réviser le plan. A338 introduit la prévision d’ouverture à la libération de l’appui. Elle reste à tester.

## B · Poursuivre le même projet

- SS09 A466–475. Le nouveau préfixe conduit toujours la pièce orange vers la destination (ligne 5, colonne 17). La pièce magenta reste à côté. L’ancien contrôle ne suffit pas pour affirmer qu’une pièce le tient encore. A476 garde l’Observed hérité, qui explicite l’occupation simultanée lors de la victoire.
- SS06 A101, A102 et A107. Les Checks localisent également le réflecteur. Le retour situe les deux pièces dans la même image. La composition antérieure comptait des pixels, alors que le texte orange affichait déjà des positions. Le gain supplémentaire est la localisation temporelle.
- Extension aux trajets comparables des trois jeux. Examiner le Check contre la pose prévue, avec le nouveau point de départ et le partenaire immobile. Vérifier séparément l’Observed avec le masque de chaque pièce sur la grille avant, la première image probante et la grille stabilisée. Écarter les substitutions qui perdent un passage ou un appui. En cas d’échec du modèle, ne pas assimiler un déplacement à une confirmation.
- LS20 A348–364. Distinguer l’entrée du transfert et son arrivée, la réserve immédiate et celle prévue au terme du trajet. A355 passe de (40, 21) à (40, 41). À A360 la réserve passe de 1 à 21, tandis que 16 reste une prévision. Garder les retours sur les rotations, le transfert ou la recharge lorsque le résumé ne montre qu’un mouvement.

## C · Couverture

- RSWP A1–60. Séparer panneau cliqué, commande préparée et receveur visé. Relire le tour exécuté après sa préparation. Garder les précisions de capacité, d’attente et de disponibilité quand elles disparaissent. A55 conserve les trois champs hérités. À A60 distinguer les salles vides à l’image 5 de l’affectation et des réceptions à l’image 21.
- DICO A27 et A32. La recherche individuelle et le choix d’un groupe ne reposent pas sur la même comparaison. Garder le Why hérité pour l’essai individuel. Le nouveau retour situe la première réponse, la diffusion à tout le plateau et les possibilités restantes sous l’hypothèse d’une seule cellule déclenchante.
- KATA A21–28. Après Down, l’ancre prévue est (33, 8), la place attribuée reste (3, 13). Sept entrées restent après ce geste. Vérifier la cible depuis les cellules attribuées et la décroissance du compteur. Conserver l’Observed hérité tant que le mouvement d’une forme stable se réduit à un compte de pixels.
- CASC A67–68. Le déplacement vers la ligne 10, colonne 9 prépare le contact. Le retour en colonne 8 ne prouve aucun déplacement de la pièce vers la colonne 7. Garder la formulation héritée dans les six champs.

## Contrôles reproductibles

Télécharger les ZIP reader du run 48676247688 dans un répertoire et créer un second répertoire vide. Exécuter les deux vérificateurs avec le chemin des ZIP puis celui de sortie. Comparer les fichiers produits au [registre des positions](campagne-3-positions.json). Les indicateurs de contrôle et de mesure servent à la vérification. L’admission est toujours individuelle et se trouve dans le [delta](campagne-3-signatures.json).

Les changements de critère sont limités aux dix gestes SS09 A466–475. Leur certificat passe de `actors.preserve_conditional_access` à `actors.follow_required_route`. Le plan, la garde, les commandes, les références et le nombre de pas restants sont identiques. Le champ supplémentaire `relayStep` indique l’étape courante du relais. Aucun changement dans les séquences résolues.
