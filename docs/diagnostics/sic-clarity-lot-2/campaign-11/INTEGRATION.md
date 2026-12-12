# C11 · Contrôle du registre et du rendu

## Sources

Les seules nouvelles décisions éditoriales concernent les huit mesures M0R0 et les trois essais CGWL. Les observations sont produites à partir des grilles publiques et des reçus de la commande considérée. Les lecteurs ne choisissent aucun geste. Les deux SHA natifs restent séparés.

| Source native | Jeux | Gestes | Signatures après C11 | Nouvelles |
|---|---:|---:|---:|---:|
| bdb3c184bbfdb9cd1a26e931571075f5c1c4da31 | 21 | 3 339 | 8 900 | 33 |
| bfd8373355acf35ddb00ad0db7a2c67112d58462 | 1 | 549 | 1 275 | 0 |

Le [manifeste](../campaign-4/sources.json) fixe le contenu des dix archives. Les historiques des campagnes 4 à 10 sont reprojetés avant la construction C11. La liste des [candidats disponibles en C10](../campaign-10/checks/candidate-fields.json) et les [76 absences](../campaign-10/checks/candidate-absence.json) sont confrontées au corpus original. Les 43 comparaisons offrent 53 candidats sur 129 champs. Ces listes ne filtrent pas les propositions de C11.

## Conservation

Le [nouvel importeur](import-reviews.mjs) appelle `withTenthCampaign`. Pour reconstituer la version figée, `tenthRegistry` vérifie chaque signature C11 avant de restaurer les 33 absences et les longueurs des tableaux. Il vérifie ensuite l’empreinte du registre C10. Les restitutions suivantes passent par `ninthRegistry` et ses prédécesseurs. Ne jamais inverser directement les tableaux d’une autre branche.

Le texte des retours CGWL est porté par une clause supplémentaire. Le SHA de `resolution-language-en.ts` a donc changé. Les quatre fichiers de revue FT09, SPOR, ESCT et récupérations conservent le même contenu éditorial. La vérification remonte toute la chaîne des empreintes et retrouve les quatre originaux. L’index de scripts régénéré ne change que des empreintes SHA-256. L’index du navigateur est identique. Le [contrôle de conservation](supplement/retention.mjs) garde les 127, 101, 83, 51 et 12 avis des campagnes 6 à 10 et vérifie les 20 reports de note.

## Reproduire les contrôles

Dans un checkout complet, définir `FRESH` comme le répertoire des dix archives natives décompressées, `C10` et `C11` comme les deux répertoires des artefacts de rendu décompressés. Le contrôle des grilles lit les deux jeux concernés. Les autres contrôles couvrent le registre, les deux sources et les 3 888 lignes rendues. Le script de comparaison interlots interroge les têtes au moment de son exécution.

```sh
D=docs/diagnostics/sic-clarity-lot-2/campaign-11
node "$D/checks/c10-candidates.mjs" "$C10/reviews-c10.json.gz"
node "$D/supplement/retention.mjs"
node "$D/checks/joint.mjs" "$FRESH" /tmp/sic-lot2-c11-joint
python "$D/checks/proofs.py" "$FRESH" "$C11"
node "$D/checks/compare-dom.mjs" "$C10" "$C11"
python "$D/checks/compare.py" --cache /tmp/sic-lot2-refs --refresh --require-final
```

L’[audit indépendant](checks/proofs.json) reconstitue les mouvements à partir des cases entières, retrouve les gestes témoins des marques et recompte les régions temporaires de l’image. Les résultats sont mis en regard des [décisions champ par champ](verdicts.json). Les journaux, grilles et captures complets restent dans les artefacts.

## Après qualification

Le 11 décembre 2026, `git merge --ff-only origin/main` sur `codex/sic-clarity-lot-2` a confirmé que main était déjà inclus. La comparaison distante et la comparaison locale concordent avec 84 commits d’avance et zéro de retard avant clôture. SHA avant et après `4643d86e60c396292e43e0591322fcd16f484c39`. La source reste donc identique à celle des deux workflows.

La [comparaison après synchronisation](checks/overlap.json), les signatures historiques, les retours des onze gestes, les couleurs et empreintes des 11 664 champs et les témoins SS01 et SS05 ont été revérifiés sur cette source. Le registre combiné désigne ici le lot 2 avec les intégrations présentes dans main. Les branches de travail des autres lots ne sont pas intégrées. Leurs conflits de code sont listés par fichier.

Les 219 Check SS07 distincts demeurent séparés. Les 23 cas historiques n’ont pas changé. Les 26 signatures renouvelées du lot 5 ont chacune les deux liens vérifiés des campagnes 5 et 6, sans transfert de signature. Un renouvellement ultérieur demande le contrôle du nouveau reçu. Les 11 336 signatures des autres jeux sont intégralement préservées.
