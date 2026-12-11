# Vérifier la campagne 5 du lot 1

## Périmètre du contrôle

Départ de C4 sur la branche `codex/sic-clarity-lot-1` à `1381390f07d941f482e2058ce7f86a3c9ccb2bdf`. Les lecteurs de C5 ne prennent aucune décision de jeu. Ils ne modifient ni les budgets, ni la planification, ni les observations enregistrées. Dans les modules antérieurs de SIC, seule la visibilité de la fonction de recherche par signature de silhouette a changé. Le [comparateur](../../../../scripts/sic-lot1-fourth.mjs) partage la lecture progressive des preuves entre C4 et C5.

Le [workflow](../../../../.github/workflows/sic-lot1-final.yml) vérifie les empreintes des archives, les horloges, le départ de chaque session au niveau 1, le worker unique, l’ordre des gestes, les images avant et après, les retours et les identifiants des champs. Les 12 lots natifs d’origine incluent 26 exécutions de 21 jeux distincts. Leur intervalle total était de 3 082,893 secondes, avec 4 lots au maximum simultanément et 2 422,627 secondes cumulées. Ces temps concernent les exécutions réutilisées. C5 n’ajoute aucun rejeu du solveur ni nouvelle mesure de ses performances.

Les 26 fichiers témoins du [contrôle de continuité](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634467558) couvrent les 27 jeux protégés. La preuve native est `195f23c161021d9e74001a7eefbc99e63adbf5ea`, archive 16454595897. Le workflow vérifie les fichiers puis lance `npm run test:sic-continuity` sur les tickets, les frontières de série et les effets physiques, avec les plafonds d’origine et au plus 16 commandes. La commande n’est pas remplacée par un test de victoire. Les témoins de SS04 conservent 443 commandes, 374 prolongements et 32 séries, avec le reset séparé après A130. Les témoins SS03, DC22 et ETAG conservent respectivement 491, 630 et 274 commandes.

## Régression du résumé et correction

Le premier gel [0f8f4a7c](https://github.com/yannick-fontan-1981/sra-playground/commit/0f8f4a7c10a51146d85d20d65130c7c207f8d6a6) a passé les 395 tests du [run 48691662222](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48691662222), archive 16476662458. Son statut vert ne suffisait pas. Le test de l’époque tolérait une page masquée hors des récupérations. Sur 244 commandes, 14 résumés étaient indisponibles. Le total ordinaire était donc de 693 champs pour 735 attendus. Un contrôle indépendant de tous les champs a détecté 49 textes divergents des phrases communes.

Le [correctif](https://github.com/yannick-fontan-1981/sra-playground/commit/0afd203eb9038067494cd384c3ba6aee8f5ff53a) conserve les Check signés de GIGO, KLOT et SB26. Pour les 31 Why remplacés sur SB26, la couleur du jeton et la bordure entière de la référence sont vérifiées dans l’image antérieure. Une case concurrente, une couleur incohérente, une pièce indisponible ou une bordure partielle empêchent de retenir la formulation. La nouvelle suite Chromium exige le panneau ordinaire à chaque ancrage. Elle contrôle aussi les commandes voisines, les couleurs, les liens, les images, les raccords et le refus d’un correctif altéré.

L’environnement local ne fournissait pas le binaire Chromium derrière son lanceur et le typage complet y dépassait la mémoire disponible. Les contrôles complets du navigateur et du typage sont donc ceux de GitHub Actions. Les tests ciblés et la vérification exhaustive des décisions, notes et résumés ont également été exécutés localement.

## Reproduction avec Node 24

Après `npm ci` sur un checkout complet, exécuter depuis la racine du dépôt.

```bash
set -eu
D=docs/diagnostics/sic-clarity-lot-1/campaign-5
OUT=$(mktemp -d)
npm run typecheck
node scripts/verify-sic-integration-retained.mjs
node scripts/build-sic-choice-rationale-registry.mjs
git diff --exit-code -- scripts/sic-choice-rationale-reviewed.json src/sic/choice-rationale-reviewed.json
node scripts/verify-sic-lot1-campaign.mjs
node scripts/sic-lot1-third.mjs verify "$OUT/third"
node scripts/sic-lot1-fourth.mjs verify "$OUT/fourth"
node scripts/sic-lot1-fifth.mjs verify "$OUT/fifth"
node "$D/verifier-decisions.mjs" "$OUT/fifth"
node "$D/verifier-notes.mjs"
node "$D/resume-ordinaire.mjs"
node --test --test-concurrency=1 tests/sic-{contact-comparison,panel-comparison,plan-links,indirect-reading,comparison-reading,lot1-fifth}.test.mjs
```

La commande `compare` accepte une liste de jeux pour examiner les paires sans admission. Pour chaque champ, la comparaison utilise la phrase blanche de C4 si elle existe, sinon la version préécrite dans la session. Une réécriture d’un blanc d’origine doit retrouver le même identifiant et le texte antérieur exact. Les empreintes des deux lectures, les décisions explicites et les 11 661 états sont revérifiés. Le [contrôle des décisions](verifier-decisions.mjs) vérifie champ par champ les 10 789 blancs historiques, les 55 révisions qui en font partie, les 441 nouveaux blancs et les 431 champs conservés en orange. L’[inventaire des refus](refus.json) regroupe chaque champ orange par critère, canal et commande.

La reconstruction commune exige les deux mêmes catalogues délégués absents que dans la référence, `review-root.json` et `review-architecture-b.json`. Les registres générés doivent rester identiques. L’empreinte SHA-256 de `reasoning-english.ts` est `368181f8d65bdc88e033b7a8d85dcddd3677eab0d3712fb5812d35693643e8b0`. Les 217 revalidations exactes et les 1 143 correspondances communes hors reset restent exigées. Les trois champs du reset s’ajoutent au total du [résumé ordinaire](resume-ordinaire.json).

## Résultat final et synchronisation

Le [run 48692838879](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48692838879) sur `0afd203eb9038067494cd384c3ba6aee8f5ff53a` a réussi ses huit jobs. L’[archive 16477732499](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48692838879/artifacts/16477732499) contient notamment les comparaisons exhaustives dans `fifth/*-comparisons.json`. Le [relevé des contrôles](controles.json) contient les huit identifiants et empreintes, le détail des groupes et les intervalles des journaux. Du premier instant de journal au dernier, hors file d’attente, la durée est de 470,518 secondes, le pic de huit jobs et la durée cumulée des contrôles de 2 116,169 secondes. Cette durée inclut les installations et le chargement des dépôts.

- Les 396 tests ont réussi. Le typage complet, les preuves, le catalogue, les signatures, les revalidations, les décisions, les notes et la continuité native ont été vérifiés.
- Chacun des sept groupes Chromium 141.0.7390.37 a contrôlé les deux modes. Pour chacun des deux parcours complets, 21 jeux, 136 niveaux, 3 887 opérations, 7 774 images, 3 751 raccords dans le même niveau et 115 changements de niveau. Les résultats concordent, avec 11 230 blancs et 431 orange.
- Le contrôle détaillé des 256 commandes et du reset porte sur 771 champs, 514 images et 105 liens de preuve. Les sept groupes refusent un correctif altéré. Les 256 résumés sont accessibles, avec les 83 champs composés et 688 préécrits prévus, sans aucun champ absent. Le reset de SS04 est bien entre A130 et A131.

Après validation, GitHub a confirmé que main est resté à `1e48ce6c03513fe87ef14be3f751fe5031a7fd01`, dernière intégration de la série 17 du lot 3. La branche commune reste à `68e774ac`. Les autres conversations ont avancé sur leurs branches. Le lot 2 à `8c498d6e` documente sa C6 et ses 22 notes. Le lot 3 à `215cb2d2` contrôle deux parcours et 1 336 admissions. Le lot 4 à `6cc24c5d` rattache 9 634 certificats. Le lot 5 à `6d537f0c` documente 363 décisions et les alignements, rotations et arrivées simultanées encore en attente. Les références complètes au moment du contrôle sont consignées dans `controles.json`.

Sur le lot 1 à `c8dca2770c2001c31c94648cd7376e96a3fb283a`, après récupération des références, `git merge --ff-only origin/main` a confirmé que main était déjà inclus. Le graphe local et GitHub indiquaient zéro commit de retard. Aucun conflit et aucun changement de code depuis le gel testé. La relecture après synchronisation inclut 37 tests locaux ciblés, les 21 comparaisons contre les sceaux, les décisions, les notes et le résumé ordinaire. Aucun merge vers main et aucune publication. La version du site et son éventuel écart de déploiement n’ont pas été contrôlés.
