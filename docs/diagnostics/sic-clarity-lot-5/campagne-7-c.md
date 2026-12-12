# Série C · LS20 · Les recharges et la dernière cible

La lecture repart du groupe LS20, LS19 et TR87, tentative 1 du [rejeu natif de campagne 6](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48710417075), artefact `16485459980`. Le contrôle de campagne 6 [reste disponible](campagne-6-c.md). Les coordonnées donnent le coin supérieur gauche de la pièce, à partir du pixel (1, 1).

## Choix éditoriaux

Les 54 Why proposés et les 12 décisions témoins couvrent trois niveaux. Le vérificateur ne crée aucune admission. Les 23 Why des recharges et 31 Why des cibles multiples forment deux sélections indépendantes. Tous étaient orange. Le bilan de rendu fait foi pour leur admission effective.

**Check**. Aux 54 gestes, le champ hérité donne la prochaine position et le contrôle de la réserve. Dans les approches de la dernière cible, il demande aussi de comparer le motif. Il n'y a pas de nouvelle proposition signée pour ce champ. Garder le Check hérité.

**Observed**. Les propositions qui comptent les pixels, décrivent un motif mobile ou se limitent à la confirmation du retour omettent la lecture simultanée de la pièce, du motif et de la jauge. Le texte hérité les conserve. Aucun remplacement. Les douze contacts ou transitions témoins conservent les trois champs.

### L2 et L3 · Pourquoi se diriger vers une recharge

L’ancien Why nomme les recharges et les réserves envisagées, sans isoler la commande présente. L'ancienne composition ne conserve qu'une comparaison entre le coût de l'approche et le stock. La nouvelle formulation commence par le déficit jusqu'à la sortie. Elle donne le nombre de pas depuis la position courante, le déplacement demandé et la hausse attendue **au contact**. Le second arrêt éventuel est localisé. Ses réserves prévues sont laissées au moment où il devient la prochaine étape. Une commande ordinaire réduit le stock d'une unité. Le stock juste avant le contact tient donc compte de tous les pas précédents et exclut la commande de contact.

| Gestes | Why proposés | Limite vérifiée par la suite |
| --- | --- | --- |
| L2 A33–34 | 28 puis 27 pas pour la sortie (15, 41), alors qu’il en reste 4 puis 3. Down puis Left préparent la recharge (40, 51). L'itinéraire inclut ensuite (15, 16). | A35 confirme la hausse de 2 à 21 mouvements. |
| L2 A41–54 | Il reste 20 pas à faire avec un stock de 16. Le premier Up lance l'approche de (15, 16), à 15 mouvements. À A54, Down vise (20, 16). Deux commandes, Down compris, séparent encore la pièce de la recharge. | A55 confirme le passage de 2 à 21. Avant A54, la jauge indique encore 3. |
| L3 A69–71 | Left puis deux Down préparent (35, 16). Le trajet initial de 33 mouvements dépasse les 13 disponibles. La route prévoit une seconde recharge en (20, 31). | A72 confirme la hausse de 10 à 21. La première commande ne réduisait pas la distance géométrique au but. |
| L3 A80–83 | De 22 à 19 mouvements prévus pour 14 à 11 disponibles. A83 vise (25, 31) par Left. La recharge (20, 31) reste à atteindre. | A84 confirme le passage de 10 à 21. |

### L6 · Une sortie choisie ne garantit pas la correspondance

Le Why hérité et la composition antérieure affirmaient d’emblée que le motif convenait à la sortie (55, 51). La première cible en (55, 36) était déjà acquise. Le producteur compare le masque et la couleur prévus pour le pas considéré aux deux propriétés de l'unique cible restante. Le contrôle indépendant lit ces propriétés sur l'image publique avant et après chaque pas. Sur les 31 décisions, la prévision du motif coïncide avec les pixels relevés. Le texte conserve le statut de prévision.

| Gestes | Why proposés | Observations et limite |
| --- | --- | --- |
| A248–257 | L'arrangement et la couleur diffèrent. À A248, Up vise (20, 6). La route prévoit 39 mouvements et la réserve en couvre 35. | La réserve remonte à 42 à A258. Aucun solde à la sortie n'est déduit par simple soustraction. |
| A259–261 | Après la recharge, les deux écarts subsistent. Le premier Right vise (15, 46). | Les masques d'A262–264 montrent trois quarts de tour successifs. Seul le dernier retour établit la bonne orientation pour la suite. |
| A265–269 | Seule la couleur diffère encore. A265 vise (40, 41) par Right. | Les couleurs changent à A270 puis A271, sans changement de masque. |
| A272–279 | Le motif prévu correspond à la cible. À A275, Up vise (40, 21). Les deux gestes déjà effectués ramènent le coût de 14 à 12 et la réserve de 28 à 26. | A280 est un transfert. Le texte d'un pas ordinaire ne lui est pas applicable. |
| A281–285 | La correspondance reste attendue après la liaison. A285 prépare l'arrivée par Down en (55, 46), avec deux gestes prévus sur seize disponibles. | Le résultat du niveau à A286 reste séparé du Why d'approche. |

Les fenêtres A139–144, A175–191 et A346–393 gardent leur lecture précédente. À A175–176 et A178–179, la rotation reste nécessaire. A295 et A297 restent les témoins antérieurs de la sortie et du transfert. A365–366, A368, A374, A380 et A389 ne passent par aucune des deux nouvelles formulations.

## Reproduction

`python verify-c7-c.py lecteur-c7 rendu-c6 rendu-c7` contrôle les 54 propositions, les douze témoins, les références disponibles avant chaque choix et toutes les différences de rendu de LS20. Les dossiers de rendu contiennent chacun `LS20-browser.json`. Avec le seul dossier de lecture, le script contrôle les preuves et les propositions avant sélection. Les seize tests ciblés des fichiers `sic-framed-reserve-clarity.test.ts` et `sic-fog-glyph-clarity.test.ts` passent localement. L’essai sur les reçus de campagne 6 vérifie les 54 propositions et les douze témoins. Le rapprochement avec les nouveaux clichés reste un contrôle distinct.
