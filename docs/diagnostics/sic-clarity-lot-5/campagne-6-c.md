# Campagne 6 · Série C · Lire le trajet et la réserve dans LS20

Cette note décrit les preuves et les critères éditoriaux. Les admissions effectives et leurs signatures dépendent du rapprochement avec le panneau Chromium de la campagne 6.

## Relecture de la carte

Les observations viennent du groupe LS20, LS19 et TR87, tentative 2 du [rejeu de campagne 5](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48700193413), artefact `16482326910`. Le groupe de comparaison est `verified-route-1` du [rendu précédent](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48704951002). Les coordonnées ci-dessous désignent le coin de la pièce en pixels (x, y), à partir de 1.

A295 fournit la référence de la sortie en (30, 51). A297 explore le passage depuis (40, 36). La commande Up atteint l’entrée en (40, 31) puis la liaison aboutit en (30, 31). La première traversée mesure donc un effet encore inconnu. Seul un trajet ultérieur peut l’utiliser comme fait établi.

A346–364 conservent leurs observations antérieures. A365–366, la rotation prévue manque, puis le motif tourne de nouveau à A368. Ce retour permet d’envisager une rotation ultérieure. Il ne permet pas d’attribuer une cause aux deux absences.

| Action | Why avant la commande | Check à distinguer du budget final | Observed et suite |
| --- | --- | --- | --- |
| A370 | Le motif rouge correspond à la sortie mémorisée. Down vise (55, 31). Dix des douze mouvements disponibles suffiraient si le motif reste compatible. | Pièce au point visé, motif stable et onze mouvements à la jauge. | La pièce atteint la case mais le motif tourne. Le solde de deux à la sortie reste une projection du plan interrompu. |
| A374 puis A378 | Up vise (55, 11). Le trajet de seize mouvements passe par la recharge en (50, 6). Huit puis quatre mouvements sont disponibles. | La jauge doit perdre une unité et le motif rester compatible. | Le motif tourne encore à A374. Il reste stable à A378. La même commande a deux conséquences différentes pour la poursuite du plan. |
| A380–381 | Deux mouvements sont disponibles avant la recharge. À A381, treize des vingt et un mouvements disponibles sont nécessaires. | À A380, vérifier l’arrivée sur la recharge, sa disparition et la hausse de la jauge. | Le retour montre vingt et une unités. Les huit prévues à la sortie ne sont pas la lecture actuelle de la jauge. |
| A389 | La référence d’A297 justifie de reprendre la liaison avec Up. Cinq gestes, transfert compris, sont prévus sur les treize disponibles. | Examiner successivement l’entrée puis la destination. La jauge doit passer à douze. | Le masque de la pièce occupe l’entrée aux images 1–3 puis (30, 31) aux images 7–17. Le solde prévu à la sortie reste de huit. |
| A390–393 | Sur les pas ordinaires, le coût du trajet et la réserve diminuent ensemble. | Le dernier pas conserve son contrôle de fin de niveau. | Le résultat final ne sert jamais à expliquer une commande antérieure. |

### Choix de formulation

À A370, le texte hérité parle des cellules connues mais omet le premier déplacement. Le Why de campagne 5 donne la destination immédiate, puis consacre une phrase entière à redire l’itinéraire et la jauge. La formulation proposée compte le coût dans la réserve disponible. Elle rappelle la condition de départ et laisse le solde prévu dans une phrase séparée.

> The red motif matches the remembered exit at pixel (30, 51). Down should move the piece to pixel (55, 31). The mapped route should use 10 of 12 available moves. Expect 2 remaining moves at the exit.

Le même principe vise A381–392. Il est réservé aux trajets dont la carte documente l’entrée, l’arrivée et la sortie et dont le solde est exactement la différence entre stock et coût. La formulation détaillée reste nécessaire à A374 et A378–380. La recharge y invalide cette soustraction. A389 garde sa phrase spécifique au transfert enregistré, avec ses deux positions distinctes. Aucun changement de Check ou d’Observed n’est recherché dans cette série.

## Extension à des sorties visibles

Les niveaux antérieurs n’ont pas les mêmes données. Une marche préparée ne contient souvent que le début du trajet. Par exemple, à A139 la marche disponible contient cinq pas pour un trajet de six. À A182 elle en contient huit pour un trajet de douze. À A184, deux commandes sont déjà effectuées. Le coût et la réserve doivent être réduits ensemble. La formulation nomme la prochaine case, rappelle l’exigence de la sortie et met en évidence une réserve sans aucune marge.

**La destination du plan ne prouve pas que le motif lui correspond déjà.** À A175–176 et A178–179, la phrase héritée affirme que le motif convient. Le producteur précédent disait la même chose. Pourtant, les pixels relevés sur les deux motifs montrent une couleur identique mais un écart d’un demi-tour. Le passage A177 conserve la forme. Le contact A180 fait tourner le motif d’un quart de tour. Le contact A181 effectue le second quart et seul ce retour établit la correspondance. La nouvelle phrase à A175 reste vérifiable avant toute commande.

> The exit at pixel (55, 6) requires a matching motif. Down should move the piece to pixel (20, 16). The route should use all 19 available moves.

Les 17 propositions concernent A139–143, A175–176, A178–179 et A182–189. À A143, la pièce recouvre une bande du cadre de la sortie après le mouvement. Le contrôle compare tous les pixels encore exposés et ne conclut rien sur les pixels masqués. À A190, aucun pas de marche ne permet ce raccourci. À A191 le transfert nécessite son propre contrôle. Le texte proposé conserve une limite. Il ne précise pas encore quand le motif est déjà correct et quand le trajet passe par un changement d’orientation.

Le producteur n’utilise la nouvelle formulation que pour un pas enregistré de la bonne direction et de la bonne longueur. La cible doit être la sortie du modèle et le budget doit aller précisément jusqu’à cette sortie sans recharge. Les derniers pas, les liaisons dont le déplacement n’est pas un pas ordinaire, les marches sans budget vérifié et les contacts restent à part. A275 au niveau 6 illustre cette limite. La réserve initiale et le nombre de gestes sont présents, mais le détail du budget jusqu’à la sortie manque. L’absence de cette preuve ne dit rien sur la possibilité physique d’y arriver.

## Essai sur les preuves de la campagne 5

Les 12 tests locaux de `tests/sic-fog-glyph-clarity.test.ts` passent. La comparaison des propositions recomposées à partir des choix de sortie de la campagne 5 avec les clichés de cette même campagne retrouve 17 Why orange modifiables et 13 Why blancs raccourcis de 33 caractères chacun, soit 429 caractères. Ce calcul précède le rejeu et le contrôle du nouveau rendu. Les rotations ont été mesurées sur les masques des images publiques, sans faire intervenir le résultat futur dans le choix de la formulation.

## Vérification reproductible

Après extraction des trois archives du groupe concerné, exécuter `python verify-c6-c.py lecteur-c6 rendu-c5 rendu-c6` dans ce dossier. Les dossiers de rendu contiennent chacun `LS20-browser.json`. Le premier contient `source.sha`, `run.jsonl.audit.jsonl` et `fields.json`. Sans le dernier argument, le contrôle sert à la préparation de la relecture.

Le script confronte les prémisses aux références disponibles avant chaque action, mesure les pixels de la pièce et de la jauge et contrôle séparément les motifs. Il produit les comparaisons par geste et refuse toute modification visible des deux autres champs. Il ne crée aucune admission. LS19 reste un témoin hors lot.
