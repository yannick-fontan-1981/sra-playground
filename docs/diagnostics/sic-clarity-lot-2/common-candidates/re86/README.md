# RE86 · Séparer le retour du projet

Test indépendant pour l’intégration commune de **Observed**. Utiliser le [reçu du rejeu L1](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48549146496) à la source `bd7359e19d5cfd8358f7f853a3975dffd5f0b03d`, artefact `16406203233`. Depuis ce dossier, passer la racine extraite en argument.

```sh
node observed.mjs /tmp/lot2-cont/series16
```

Le test lit les grilles publiques du reçu sans relancer le jeu. La projection situe le contour à contrôler. La grille fournit la couleur sur ses 48 pixels, la position du curseur et les parties visibles de l’autre cadre. Les pixels ci-dessous commencent à 1.

| L8 | Formulation à tester à la place du résultat générique |
| --- | --- |
| A411 · Down | The orange outline changed from 16 × 10 to 19 × 7 pixels. Its center reached (43, 52). The cyan outline stayed in place. The orange outline still needs the magenta color and its final placement. |
| A419 · Up | The outline reached the expected position but turned green instead of cyan. Look at pixel (32, 31). SIC stopped to check the route. |
| A420 · Up | The green outline turned cyan at pixel (32, 31). Its center reached (42, 30). The other outline stayed in place. |
| A430 · Left | The orange outline touched the magenta source at pixel (10, 21) and turned magenta. Its center reached (21, 21). The other outline stayed in place. |

À A411, « The return supported the prediction after Down. » ne dit pas ce qui a changé. Le bord de la source en (10, 21) reste gris. Le contact est projeté au 20ᵉ geste et le pixel ne devient magenta qu’à A430. La révision prise en compte à A420 cite le retour vert de A419.

**Contrôle obtenu** — quatre retours vérifiés et quatre substitutions rejetées en échangeant uniquement les grilles de retour A411 ↔ A430 et A419 ↔ A420, sans utiliser les identifiants pour les départager. Les formulations restent des exemples pour le producteur commun. Aucune admission modifiée.

[Comparaisons avec l’hérité et planches de contrôle](../../re86-review-bd7359e1.md)
