# C12 · Contrôles reproductibles

## Périmètre des données

Le lot conserve les [dix archives de la campagne 4](../campaign-4/sources.json). L’ordre de chaque partie est conservé. La projection lit les observations publiques et le reçu du geste courant. L’audit indépendant peut ensuite confronter les hypothèses aux gestes suivants.

| Source native | Jeux | Gestes | Signatures C11 | Ajouts | Signatures C12 |
|---|---:|---:|---:|---:|---:|
| bdb3c184bbfdb9cd1a26e931571075f5c1c4da31 | 21 | 3 339 | 8 900 | 48 | 8 948 |
| bfd8373355acf35ddb00ad0db7a2c67112d58462 | 1 | 549 | 1 275 | 36 | 1 311 |

Deux relevés distincts précèdent les modifications.

- La [liste des candidats C11](../campaign-11/checks/candidate-fields.json) et celle des [absences](../campaign-11/checks/candidate-absence.json) concernent les 26 gestes relus en C11. Le script reprend les 78 champs du fichier original, dont 38 candidats et 40 absences. Le gel sert à reproduire l’ancien échantillon.
- Les [28 gestes entièrement orange de C11](checks/initial.json) sont ceux à traiter en C12. L’appel aux lecteurs de plan et d’observation supplémentaires trouvait alors dix propositions de plan, pour SS07 A180, A204, A272, A331 et CATR A110. La valeur nulle indique l’absence d’une proposition de ces lecteurs. Une clause ordinaire ou un texte orange peut néanmoins exister. Ces dix propositions ont été retravaillées et les 74 autres ont été composées. Chaque champ possède une admission distincte.

## Rattachement aux preuves

[Projection C12](project.mjs) · [Importeur](import-reviews.mjs) · [Contrôle historique](supplement/retention.mjs) · [Comparaison des deux sources](checks/joint.mjs)

Le lecteur de plan doit produire le même texte sans le retour du geste courant. Il refuse la suppression du plateau de décision ou la substitution d’une clause. Les six réflexions de SS07 héritent du résumé une clause qui situe la pièce immobile. La prédiction de réflexion donne un ou deux autres repères. L’absence de la clause héritée, une mauvaise case ou une mauvaise référence suspendent la lecture. Lorsqu’aucun Check n’était fourni, le lecteur exige les faits du plan et refuse une clause ajoutée.

Observed exige le retour de la bonne commande, la révision suivante et les empreintes des grilles. La projection contrôle l’animation. Les textes ne sont affichés en blanc que si le champ, la décision, l’ancien texte, la nouvelle phrase et les références requises correspondent à la signature relue. Le [contrôle indépendant](checks/proofs.py) mesure séparément les pixels, les positions, les passages, les motifs concurrents et les correspondances de l’animation.

Pour restituer C11 à partir de l’instantané C12, appliquer `eleventhRegistry` avant `tenthRegistry`. La première fonction contrôle les 84 signatures, restaure les absences et les longueurs historiques puis vérifie l’empreinte C11. Les restitutions suivantes ne s’appliquent qu’aux instantanés figés. Pour associer les avis au catalogue combiné, passer par `withTwelfthCampaign`. Les champs de SS07 déjà signés par le lot 5 ne sont ni réattribués ni écrasés.

## Reproduire

Les deux workflows utilisent les actions natives archivées, le navigateur, les témoins communs et un nouvel essai de R11L. Définir `FRESH` comme le dossier décompressé contenant les sous-dossiers des 22 jeux. Pour chaque campagne, définir `C11` et `C12` pour les artefacts de rendu, `CONTACT11` et `CONTACT12` pour les témoins interlots, `KEEP11` et `KEEP12` pour la conservation.

Dans un checkout complet de la source qualifiée ou de sa clôture documentaire, depuis la racine du dépôt, exécuter ces contrôles. La comparaison distante porte sur les têtes disponibles au moment de la commande. Une évolution de main ou des autres lots peut donc nécessiter une nouvelle comparaison.

```sh
D=docs/diagnostics/sic-clarity-lot-2/campaign-12
node "$D/checks/c11-candidates.mjs" "$C11/reviews-c11.json.gz"
node --test --test-concurrency=1 "$D"/*.test.mjs
node "$D/supplement/retention.mjs"
node "$D/checks/joint.mjs" "$FRESH" /tmp/sic-lot2-c12-joint
python "$D/checks/proofs.py" "$FRESH" "$C12" | cmp - "$D/checks/proofs.json"
python "$D/checks/notes.py" "$C12" | cmp - "$D/checks/notes.json"
python "$D/checks/reconcile.py" "$C11" "$CONTACT11" "$KEEP11" "$C12" "$CONTACT12" "$KEEP12"
python "$D/checks/compare.py" --cache /tmp/sic-lot2-c12-refs --refresh --require-final
```

## Limites et intégration

Le contrôle combiné couvre le lot 2 et les modifications déjà présentes dans main. Les autres branches sont comparées sans les fusionner. La [comparaison](checks/overlap.json) distingue les changements de signatures et les fichiers qui demanderaient encore une résolution manuelle. Les 219 Check de SS07 en commun conservent des signatures distinctes. Les 23 cas historiques et les deux liens de chacun des 26 renouvellements du lot 5 sont revérifiés.

La modification du lecteur de retours anglais change l’empreinte de sa source. Les quatre revues FT09, SPOR, ESCT et récupérations portent cette empreinte actualisée. Le contenu des décisions et le journal de construction des index sont identiques à ceux de C11. Le mode facultatif `--require-all` reste indisponible en l’absence des catalogues `review-root.json` et `review-architecture-b.json`, comme en C11. La construction ordinaire et les contrôles de conservation couvrent les catalogues présents.

Les vérifications locales ont utilisé un checkout partiel et Chromium 141 pour les 63 gestes de la relecture. Une compilation TypeScript complète locale a été interrompue faute de mémoire. Le contrôle local a été limité aux modules modifiés. La compilation complète, la continuité et la passe exhaustive du navigateur sont celles de GitHub Actions. Il n’y a eu ni fusion vers main ni publication.
