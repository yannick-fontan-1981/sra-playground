# SS06 — repérer la sélection avant le transfert

**C07.** Le clic A104 déplace la marque de sélection de la pièce orange vers la rouge. La pièce orange ne rejoint la case prévue qu’à l’image 3 du retour de Space en A105. Les cases et les pixels sont indiqués en colonne puis ligne à partir de 1.

[Source F](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48395000648) · [Reçu et textes](ss06-f-witnesses.json) · [Comparaison antérieure](ss-common-cases.json). Les quatre lignes ont été relues sur l’archive. Aucune admission ni renotation. **2,2/5** reste la note des trois échantillons historiques. Les phrases anglaises proposées ci-dessous restent à produire.

## Niveau 3, gestes 26 à 28

**A103, Up.** L’orange pousse le réflecteur de (4,9) à (4,8) et prend sa place. La rouge reste en (4,6). L’image 3 confirme la disposition. Le choix suivant dispose alors du contour de la case (5,8).

**A104, clic au pixel (13,19).** La commande suivante prévue est Space avec la rouge, tandis que l’orange reste sélectionnée au moment de décider. Le rôle des acteurs est explicite dans `rawChoice.facts.actor`, `select` et `next.actor`. La seule image reçue montre deux changements. Le haut de la croix orange, au pixel (13,27), redevient orange. Le bras droit de la croix rouge, au pixel (14,19), devient blanc. Les deux centres restent fixes. A105 reprend la référence du retour d’A104 dans `knownSelection`.

**A105, Space.** La rouge conserve sa marque en (4,6). Le contour clair en (5,8) est encore une prévision avant le geste. Les deux premières images ne montrent aucune croix orange complète à cet endroit. L’image 3 la montre sur le contour, et un contour clair occupe alors (4,9). Le point (4,6) de `relay.future.target` est celui de la pièce restée fixe. Le point d’arrivée de l’orange vient de `reflection.landings`.

## Niveau 8, A405

Le dernier Right termine un préfixe de cinq gestes. L’acteur du plan initial se trouvait en (9,16). Le départ courant de ce cinquième geste est (13,16), d’après `from` et l’image d’avant. L’unique destination est le cadre jaune en (14,16). Seule l’image 3 montre la croix rouge sélectionnée centrée sur cette case, avec les quatre coins jaunes encore visibles. Le compteur passe séparément de 7 à 8. Ce résultat ne démontre pas la nécessité du contrôle en (5,5).

## Verdicts par champ sur F

| Geste | Why | Check | Observed |
|---|---|---|---|
| A103 | Réserve. Le composé demande l’alignement de l’orange en (4,6), là où se trouve la rouge. L’héritage donne bien (4,9). | Candidat à relire en rendu. Le composé ajoute au contrôle de l’orange le maintien de la rouge et la poussée du réflecteur, tous deux prévus dans `forecast`. | Réserve. Le total de 29 pixels perd les positions de l’héritage. |
| A104 | Réserve. « Space produced the transfer. » évoque une mesure antérieure sans la dater et laisse croire que ce clic a déplacé la pièce. L’héritage annonce correctement Space au futur. | Absent du composé. L’héritage vérifie la marque et les deux positions. | Réserve. « 2 pixels changed. » perd le changement de sélection pourtant explicite dans l’héritage. |
| A105 | Réserve. Deux arrivées se confondent. L’héritage distingue la pièce fixe de la pièce réfléchie. | Réserve. Le composé demande d’atteindre (4,6), l’héritage vérifie (5,8). | Réserve. Le composé confirme la prévision sans nommer la pièce ni les positions de l’héritage. |
| A405 | Réserve. Le composé répète la case de contrôle et perd la destination donnée par l’héritage. | Absent du composé. Garder le contrôle de la rouge en (14,16). | Réserve. « SIC completed level 8. » perd la preuve d’arrivée de l’héritage. |

Pour le Why d’A104, tester “Orange is selected, but the plan needs Red to use Space next. Clicking Red at column 4, row 6 should switch control without moving either piece.” Pour l’Observed d’A105, tester “Red stayed at column 4, row 6. Orange moved from column 4, row 9 to the outlined square at column 5, row 8.”

## Raccord et vérification

Chaque retour A103–105 est enregistré dans son propre reçu en `/acquiredState/trace/127/recorded_returns/0`. Le retour d’A405 est publié à la clôture du préfixe en `/acquiredState/trace/126/recorded_returns/4`. Les cadrages sont vérifiés sur les images correspondantes. Aucun résultat ne doit compléter le Why ou le Check qui le précède.

Les deux producteurs inspectés sont identiques sur F, le lot à `176f2148` et main à `8ba33093`. Dans [observed-actor-composition.ts](../../../src/sic/observed-actor-composition.ts), la ligne 4451 réserve un seul changement d’acteur. Dans [choice-actor-rationales.ts](../../../src/sic/choice-actor-rationales.ts), la ligne 55 qualifie déjà la cible de sélectionnée. Les branches de réflexion et de relais (252 et 284) précèdent la sélection (306). Traiter la sélection d’abord. Pour Space, séparer le point de commande de la destination réfléchie. Conserver les témoins de SS07, SS08 et SS09 avant tout raccord commun.

Depuis ce dossier, exécuter le [contrôle](verify-ss06-f.py) sur le ZIP intact. Il rejette notamment une marque inchangée, une pièce orange altérée et les deux premières images incomplètes des deux arrivées.

```bash
python3 verify-ss06-f.py artifact-16332696343.zip > /tmp/ss06-f.json
diff -u ss06-f-witnesses.json /tmp/ss06-f.json
```
