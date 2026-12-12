# SWCH · Distinguer le pas dans le noir du contact avec la lumière

Le [lecteur expérimental](contact-return.ts) travaille sur les [retours publics](../../sic-clarity-lot-1/native-7deb0a6a/SWCH-source-proof.json.gz) du [run 48574670714](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48574670714) sur `7deb0a6a133a1f3c46a687d790820b761a2ea9c2`. Les [cinq tests](contact-return.test.mjs) ciblent trois commandes du niveau 6. Ces propositions restent hors moteur et sans admission. Les [verdicts du reçu](../../sic-clarity-lot-1/reviews-7deb0a6a/SWCH-review-7deb0a6a.md) gardent leur source d’origine.

Le lecteur reçoit l’origine déjà repérée, le type d’essai et la capacité connue avant le geste. La direction exécutée et la taille de la pièce définissent la case testée. La pièce est recherchée séparément sur les deux images par sa couleur, son aire et le contenu exact de son rectangle. Son arrivée ne vient jamais du trajet prévu. Les coordonnées affichées commencent à 1 et désignent le coin supérieur gauche de la case. Chaque retour étudié comporte une image.

**A160.** Down teste le sol. L’empreinte de 5 × 5 pixels contient 24 pixels de la pièce et un centre distinct. On retrouve les 25 valeurs à la nouvelle position. L’ancienne case est dégagée. Le retour natif `dark_tile_confirmed_by_movement` rattache ce passage au sol désormais utilisable. Aucune lumière n’a encore été testée par ce pas.

> Down moved the controlled piece from pixel (20, 28) onto the unlit tile at pixel (20, 33). SIC can use this tile in a route.

**A162.** Les trois pixels modifiés appartiennent à la jauge. La pièce reste au départ et la case essayée reste uniforme. Le refus concerne ce départ et cette direction. Rien ne prouve que la case est inaccessible de tout autre côté.

> The controlled piece stayed at pixel (20, 38). Left did not move it onto the unlit tile at pixel (15, 38).

**A168.** Up teste la lumière voisine. La pièce reste au départ tandis que les trois bandes du témoin changent de côté. La couleur de ses deux bandes externes se retrouve sur le nouveau contour, du pixel (35, 3) au pixel (59, 32). Les quatre coins étaient masqués. Onze cases intérieures entièrement visibles portent la même teinte de sol. La douzième contient le cadre. Le seul voyant libre de la jauge, aux colonnes 59 et 60 des lignes 61 à 63, change de couleur et aucun voyant libre ne subsiste. Cela explique la contrainte de capacité sans anticiper la commande suivante.

> The controlled piece stayed at pixel (10, 43). The light at pixel (10, 38) became active. A room appeared with a wall at pixel (35, 3) and a floor at pixel (40, 8). No free slot remained.

**Limites.** La lecture de la lumière suppose la convention de l’interface déjà reconnue, décrite par [revealed-compartment-route.ts](../../../../src/sic/revealed-compartment-route.ts). Sans témoin de capacité distinct, la proposition sur la dernière place est omise. Sans contour nouveau compatible et sol intérieur identifiable, aucune révélation de salle n’est annoncée. Le lecteur refuse les scènes suivantes, les retours animés dont les images diffèrent, les silhouettes non uniques et les déplacements incompatibles avec la direction. La variation synthétique de palette et de position ne démontre aucun transfert natif. Avant tout raccordement au résumé commun, contrôler les références natives, les observations de la jauge et la réutilisation du sol, puis relire les formulations exactes dans le viewer sur la nouvelle source.

```sh
D=docs/diagnostics/sic-clarity-integration/lot-1-observed
node --test "$D/contact-return.test.mjs"
node node_modules/typescript/bin/tsc --strict --noUncheckedIndexedAccess --noEmit --allowImportingTsExtensions --target ES2022 --module esnext --moduleResolution bundler --skipLibCheck "$D/contact-return.ts"
```
