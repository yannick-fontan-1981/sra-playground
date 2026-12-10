# LS20 · quand le contact a-t-il lieu ?

[Sept lignes natives et cinq comparaisons de textes](ls20-f-witnesses.json) · [lecture antérieure](ls20-common-integration.md) · [run F](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48395000648)

**Le contact avec la couleur se produit en A345.** Les deux commandes suivantes font remonter la pièce. SIC prévoit de rencontrer plus tard une station de rotation mobile. Le motif reste rouge et conserve la même orientation pendant ces deux pas. Cette différence disparaît quand le texte annonce « the selected contact » en A346.

## Ce qui justifie cette lecture

La rotation d’un quart de tour est visible entre le plateau d’avant et le retour stabilisé d’A8, au niveau 1. Le retour d’A295 au niveau 7 montre la cible en (30,51) avec le motif rouge attendu. Les deux images sont mesurées dans l’archive. Les positions de cette note commencent à 1, celles du JSON à 0.

Les cinq propositions d’A345–347 et A392–393 contiennent la référence d’A8 dans `model.carry.rotation.evidence` et celle d’A295 dans `target.evidence` avant exécution. **Aucune des deux références ne figure directement dans `rawChoice.evidence` pour ces cinq choix.** Les préserver explicitement lorsqu’un champ utilise ces témoins. Les liens vers les gestes immédiatement précédents dans chaque séquence sont déjà présents. La compatibilité du motif et de la cible en A392–393 se vérifie avant le gain.

En A346, deux rotations identiques reproduiraient le motif demandé. La case (55,36) est encore marquée comme sol dans la carte. Les positions mémorisées de la station varient. Au moment du choix, l’arrivée prévue dans vingt mouvements exige une recharge en (55,51), compte tenu des quinze mouvements disponibles. La projection de dix-neuf mouvements appartient à la nouvelle décision d’A347.

## Verdicts sur les composés de F

Chaque ligne du [reçu](ls20-f-witnesses.json) contient les deux formulations de chaque champ. Tous les Check composés sont absents. Les quinze champs restent en réserve. La note historique de **2,2/5** reste limitée aux échantillons. Aucune admission.

| Action | Why | Check à préserver | Observed |
|---|---|---|---|
| A345 | « The green current color » rend la raison difficile à suivre. L’héritage situe le changement souhaité et la station à un pas. | Comparer couleur et contour en (10,41). | Le déplacement seul perd le changement vert vers rouge à contour constant et la réserve de 16 à 15. |
| A346 | « the selected contact » laisse croire que la rotation est immédiate. L’héritage exprime la condition de répétition et situe la recharge. | Vérifier le prochain point en (10,36), la carte et la réserve. | La phrase de déplacement omet le motif conservé et la réserve de 15 à 14. |
| A347 | Même ambiguïté alors que SIC vient de vérifier son premier pas. Le nouveau trajet compte 19 mouvements pour 14 disponibles. | Vérifier la case (10,31), la carte et la réserve. | La pièce arrive au point prévu, motif inchangé et réserve de 14 à 13. La dernière proposition générique de confirmation ne restitue pas ces faits. |
| A392 | L’accord du motif et les deux pas sont exacts. Le composé omet où aller et présente la conservation du motif comme acquise. | Vérifier (30,46), la carte et la réserve. | La position est rapportée. La conservation du motif et la réserve de 10 à 9 se perdent. |
| A393 | Le composé omet la cible en (30,51) et confond le plan et son succès. | Vérifier l’arrivée, le motif et la réserve, puis le changement de niveau. | « SIC completed level 7. » perd la pièce sur la cible et le motif compatible. La seule image reçue montre aussi 8 mouvements restants. Le compteur passe de 6 à 7. La clôture officielle porte `matched=null`. |

Proposition pour A346 à composer au raccord commun, sans admission sur F.

- **Why** — “The color now matches the exit, but the motif still needs two turns if the station works as before. SIC moves up toward a predicted meeting point at (55, 36). The trip takes 20 moves and only 15 remain, so the route includes a refill at (55, 51).”
- **Check** — “Look for the piece at (10, 36). Check the newly visible cells, the red motif and the move counter. The station is still ahead.”
- **Observed** — “The piece reached (10, 36). The red motif stayed the same and the counter fell from 15 to 14.”

## Reproduction

Le [lecteur](verify-ls20-f.py) utilise le ZIP F intact, le moteur de langue anglaise de F sous Node 24 et Python 3.12. Il contrôle les empreintes, les propositions avant exécution et l’unique image de chaque retour du niveau 7 retenu. Il rejette une pièce altérée et une jauge corrompue en A393. Exécuter depuis ce dossier avec une copie de la source F.

```bash
python3 verify-ls20-f.py artifact-16331336128.zip "$CHECKOUT_F" > /tmp/ls20-f.json
diff -u ls20-f-witnesses.json /tmp/ls20-f.json
```

Les objets Git de `framed-contact.ts` et `fog-glyph-route.ts` sont identiques entre F, le lot à `176f2148` et main à `8ba33093`. Aucun nouveau rejeu. Reprendre les références utiles au choix puis tester WA30, LS19 et TR87 avec le producteur partagé.
