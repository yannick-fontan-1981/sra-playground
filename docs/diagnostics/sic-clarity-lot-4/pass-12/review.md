# P12 · Relecture des clauses et de leurs preuves

Source native et textes candidats [f7abc4ba](https://github.com/yannick-fontan-1981/sra-playground/commit/f7abc4ba7b27dda328398bdb297bc07f43520ab8) · [run 49001473583](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49001473583) · [archive 16627709371](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49001473583/artifacts/16627709371).

## Pourquoi tout restait orange

Le catalogue historique du lot 4 est alimenté par review-index.json. Les archives P11 exposent des paires et des certificats par position. Le résumé ordinaire recalcule une empreinte du choix complet avec les faits, les références normalisées de la session, la clause, le rendu anglais, le texte hérité et, pour Observed, le retour. Les anciennes entrées ne correspondent plus et certaines positions n'ont aucune entrée. Aucun des 384 champs ne passe le contrôle ordinaire sur la source synchronisée. Modifier le choix peut invalider les trois empreintes même quand le rendu d'un champ ne change pas.

Les décisions ci-dessous sont conservées sous forme de signatures exactes, en plus des signatures historiques. Aucune phrase du journal n'est injectée. Le lecteur commun vérifie aussi la chronologie de la preuve et la clause propre au canal. La qualification globale des critères reste inchangée. La signature d'une phrase n'étend pas l'admission à sa famille.

## GRIL

Les 222 premiers candidats coïncident avec les paires P11. Le diagnostic retrouve seulement 31/48/0 anciens jetons et aucun texte blanc. Les choix retenus ont une seule clause candidate, un texte distinct du repli et une empreinte valide. Le contrôle natif compare les effets, budgets, préfixes et textes hérités depuis L1. Le registre suit la séquence du choix capturé, indexée depuis zéro.

- Why · 56. Comparer les pixels visibles avec le vide exposé, vérifier l'unicité, séparer le changement de catalogue de la réduction future puis soumettre. A48 prévoit cinq exclusions en un décalage, après sélection du violet. A62 distingue la sélection du bleu et les trois décalages pour une exclusion éventuelle. Garder orange les départages ou les transitions moins explicites A3, 4, 8, 9, 13, 14, 16, 21, 22, 24, 29, 30, 32, 35, 67, 69, 71 et 73.
- Check · 69. Vérifier le bouton et la stabilité du centre lors d'une sélection, puis le sens, la distance et les cartes lors d'un déplacement. Conserver le repli de fin de niveau A5, 10, 18, 26 et 39.
- Observed · 60. À A48 et A62 le contour blanc change de bouton et les six cartes prennent la nouvelle couleur. Le centre reste fixe. A63 indique deux décalages restants, A65 départage la carte bleue. Les 14 retours de soumission simple restent orange. Une aire de pixels modifiée ne suffit pas à expliquer la validation d'une carte.

## SERI

Le diagnostic compte 7/49/12 jetons historiques sans correspondance active. Les 21 décisions de motif ont conservé leur explication. Pour celles-ci, la règle de répétition, la position du trou, la carte retenue et le placement sont distincts. A29 ajoute une rotation et la comparaison du remplissage.

- Why · 54. Relecture des 33 changements A21–28 et A30–54. Les cinq touches sont dans l'ordre Up, Left, Down, Right, Space. Les 28 clics citent le pixel du clic en coordonnées humaines. Les quatre comparaisons par aire se vérifient par 60 > 49, 49 > 40 puis deux fois 40 > 37. Les autres clics départagent deux tests selon l'ordre prévu. « In this comparison » borne ce qui est inconnu, y compris quand le plateau change. C'est un ordre d'exploration, sans prétention d'optimalité.
- Check · 54. A21–25 ont changé. Inclure les quatre anciens refus A21–24 après contrôle de la touche, du contraste animation / plateau stabilisé et de l'inventaire des commandes. A25 contrôle Space. Les clics comparent la zone visée au reste du plateau.
- Observed · 38. A24, 32 pixels blancs passent au gris. A25, une réponse persiste. A26, le retour unique reste identique. Garder orange A28, 31, 36–43, 45 et 50–54. Une mesure de surface ou un décompte d'images ne restitue pas le clignotement suivi d'un retour au même état ni le transfert de contour. Vérifier en particulier A36, 37 et 50 dans le résumé ordinaire.

## Contrôle

Le second rejeu reconstruit les empreintes sur une autre session. Il teste négativement les preuves manquantes, la modification d'un fait ou du texte hérité et le retour absent. Dans Chromium le lecteur vérifie couleur calculée, balise, texte complet, empreinte, action et niveau. Les liens sont suivis sur les décisions témoins. Les archives restent côté Node. Aucune donnée de validation ne peuple la session du jeu.

## Écart de contexte dans le navigateur

Le [premier build ordinaire](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49002348362/artifacts/16629121138) rend 93/185 champs de GRIL et 146/146 de SERI. Le premier refus imprévu est GRIL A43 Why. Le [diagnostic isolé](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49003400414/artifacts/16628774675) compare les 185 charges de GRIL, du choix aux textes affichables. Le seul écart des 92 refus est le nombre de commandes disponibles dans le contexte de la décision conjointe. À A43, le mode strict en observe 36 et le navigateur ordinaire 597. Le mode strict conserve ses plafonds historiques. Le compteur de l'interface reste inchangé.

Les signatures complémentaires proviennent des choix réellement capturés dans Chromium. Le registre lie chaque empreinte stricte à une seule seconde empreinte complète. La production ne modifie ni ne neutralise le nombre restant. [Le test indépendant](verify-ordinary.mjs) reconstruit chaque seconde empreinte dans une copie du choix strict avec le seul écart mesuré, vérifie les phrases anglaises, refuse un compteur voisin et exige les preuves. [Le contrôle ordinaire](check-dom.mjs) compare de nouveau les vrais textes et signatures du DOM sans instrumentation de production.
