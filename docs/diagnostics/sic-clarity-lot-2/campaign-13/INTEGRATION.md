# C13 · Reproduire la qualification

## Des décisions archivées au texte affiché

Les [dix archives natives](../campaign-4/sources.json) regroupent deux sources. Les 21 premiers jeux ont 3 339 actions et passent de 8 948 à 9 040 champs blancs. Les 549 actions de SS07 passent de 1 311 à 1 329. La [comparaison des deux sources](checks/joint.mjs) exige chaque signature à la bonne place et l’absence de signature partout ailleurs.

Les runs C12 [48798820631](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48798820631) et [48798820623](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48798820623) donnent les entrées de référence. Le [gel des candidats](checks/c12-candidates.mjs) sépare les 92 propositions complémentaires des 97 absences sur les 63 relectures de C12, avant modification des lecteurs. Une absence laisse possible un texte de base. Elle ne détermine pas sa couleur.

La [projection](project.mjs) reprend les décisions dans leur ordre. Why explique le choix à partir de ce que SIC savait au départ. Check donne au lecteur les positions et le changement à surveiller. Observed dépend du reçu associé à la commande et des observations du plateau. Les gestes voisins aident à apprécier la continuité du récit. Ils ne servent pas à justifier le choix déjà fait.

L'[importeur](import-reviews.mjs) ajoute les champs relus séparément avec `withThirteenthCampaign`. Sur les seuls instantanés de campagne, `twelfthRegistry` restitue C12 avant tout appel à `eleventhRegistry`. Les empreintes interdisent d’appliquer cette inversion sans contrôle au registre d’une autre intégration. Les contrôles des pixels et des changements de cadre sont décrits dans les fiches de série. Le [relevé](checks/reading.py) vérifie le texte des trois champs et les signatures des positions admises. La [comparaison du rendu](checks/compare-dom.mjs) confronte texte, couleur et statut aux deux versions du panneau. Les 55 gestes disposent chacun d’une capture.

## Refaire les contrôles

Utiliser la production C13 indiquée dans le [reçu](checks/qualification.json) ou sa clôture documentaire. Les variables C12 et C13 désignent les deux artefacts de rendu décompressés, CONTACT12 et CONTACT13 les témoins communs, KEEP12 et KEEP13 les validations historiques. FRESH contient les 22 répertoires par jeu issus des archives natives. Depuis la racine du dépôt avec Node 24 et Python 3, lancer les commandes suivantes.

```sh
D=docs/diagnostics/sic-clarity-lot-2/campaign-13
node "$D/checks/c12-candidates.mjs" "$C12/reviews-c12.json.gz"
node --test --test-concurrency=1 "$D"/*.test.mjs
node "$D/supplement/retention.mjs"
node "$D/checks/joint.mjs" "$FRESH" /tmp/sic-lot2-c13-joint
OUT=$(mktemp -d)
python "$D/checks/reading.py" "$C13" "$OUT" > "$OUT/LECTURE.md"
cmp "$OUT/LECTURE.md" "$D/LECTURE.md"
for receipt in proofs candidate-fields candidate-absence
do
  cmp "$OUT/$receipt.json" "$D/checks/$receipt.json"
done
python "$D/checks/notes.py" "$C13" | cmp - "$D/checks/notes.json"
python "$D/checks/reconcile.py" "$C12" "$CONTACT12" "$KEEP12" "$C13" "$CONTACT13" "$KEEP13"
```

La [comparaison des branches](checks/overlap.json) décrit la situation **avant** intégration. Le script `compare.py --cache /tmp/sic-lot2-c13-refs --refresh --require-final` interroge les têtes courantes. Après fusion, main contient par construction les apports du lot. Utiliser les six références du reçu dans un fichier `heads.tsv` du dossier de cache au format de `git ls-remote`, sans `--refresh`, pour reproduire la comparaison historique. Le résultat doit conserver les 219 Check SS07 du lot 2 et les 52 liens des 26 renouvellements du lot 5. Les conflits de code mesurés entre branches de travail sont distincts de la comparaison avec main.

## Incidents et périmètre

La première passe sur `70ec5d7` a réussi le rendu. Le [contrôle historique](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48810367202) refusait la nouvelle empreinte du lecteur anglais. La chaîne de vérification relie maintenant cette empreinte à celle de C12. Les décisions historiques restent identiques. Les catalogues FT09, SPOR, ESCT et récupérations ont reçu l’empreinte actualisée. Les deux catalogues facultatifs `review-root.json` et `review-architecture-b.json` demeurent absents comme en C12.

La passe locale du navigateur a été interrompue à SS07 A182. La compilation locale du site a également manqué de mémoire. Les contrôles complets et la construction de livraison sont exécutés sur GitHub Actions. Le contrôle de [rapprochement](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48815409547) lit les six reçus et l’archive de construction. Il vérifie les 89 fichiers sans refaire tourner les parties. Le [reçu de qualification](checks/qualification.json) identifie séparément la source du code, les campagnes de lecture, les preuves, le rendu et la construction statique. La version 382 du site avait exactement l’arbre de `8ba33093ab9a5df17b87dfc1e78ff1cf37d76a65`, avant la dernière intégration du lot 3. La livraison reprend cette intégration et le lot 2 complet.
