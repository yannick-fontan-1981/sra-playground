# Identité des sources — complément 1d433334

Le gel final des producteurs est `1d433334430e6531bba4949b8f08673cb2d48821`. Le [contrôle antérieur](source-identity-78666b51.md) reste valable à son propre SHA ; ce complément décrit uniquement les deux fichiers WA30 modifiés depuis ce gel.

| Fichier | Blob au gel 78666b51 | Blob au gel 1d433334 |
|---|---|---|
| `src/sic/choice-oriented-delivery-rationale.ts` | `8b55222c712b0e93aa10e9fd8c38bfffe1020992` | `6d903909e10d87be508245452aded131976a85f5` |
| `src/sic/oriented-delivery.ts` | `ed69fb730c79b8d34adef867c317ee9f4426f067` | `59f5fddc3532000b55b7c35ecc483d74915e32b9` |

La comparaison GitHub entre ces deux gels contient exactement ces deux changements sous `src/`. Le lecteur des deux fichiers au SHA final confirme leurs blobs. Le reste du contrôle de 39 fichiers privés ou associés, des 33 fichiers de frontière et des cinq agrégateurs garde ses identités précédentes. Les nouveaux scripts d’extraction F sont documentaires et n’exécutent aucun jeu.

Le caller change de deux lignes : déclaration optionnelle de `receivingContact`, puis capture du contact récepteur effectivement sélectionné par le trajet sectoriel. La clause décrit une possibilité future de reprise depuis cette cellule. Elle n’invente pas une position actuelle du porteur récepteur. L’orientation à l’interception reste attachée au point prévu, distincte de l’orientation pendant le déplacement.

**Rejeu natif WA30 :** [run 48487371366](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48487371366), depuis L1, un worker, 613 actions, 9 niveaux, aucune récupération. TypeScript, tests ciblés et rejeu réussissent. Trace, effets, préfixes et budgets sont identiques à F.

Le [reçu final](series-07/native-receipt-1d433334.json) a été lu dans le journal réussi. Les [métadonnées d’artefact](series-07/artifact-metadata-1d433334.json) distinguent le digest déclaré par GitHub d’un téléchargement/hash indépendant, indisponible après l’arrêt local. Cette limite n’est pas masquée.

Les seize autres jeux rejoués gardent leurs sources natives individuelles. Les quatre jeux communs gardent F. Ce complément n’est ni une campagne commune, ni une admission éditoriale, ni une publication. Les détails structurés sont dans [le JSON](source-identity-1d433334.json).
