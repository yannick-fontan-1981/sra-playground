# SEQN — revue chronologique des six niveaux

## Résultat et source

**Six niveaux et 46 actions vérifiés depuis L1**, source `dd6b411537fe4ed755e428055e78fee84f6d0b5d`, [run 48491114876](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48491114876). L'artefact 16375105930 porte le digest `sha256:38b0d1bb3d73b6adcefbbc6b5924ed84728428cda93c3a83bf280d3888c16975`. La trace F et les six préfixes de 4, 7, 7, 9, 10 et 9 actions sont identiques. Le typage, les quatre tests de formulation et les deux contre-épreuves du cadrage réussissent.

Les 46 actions et leurs 138 champs ont été lus dans l'ordre sur a738. Les 138 textes composés, 138 textes hérités, 46 jeux de faits et 46 commandes sont identiques sur dd6. Les 37 comparaisons acquises ordinaires changent ; les quatre gestes d'exploration et cinq complétions gardent leur preuve. Le score utilise cette lecture complète et le delta visuel réellement inspecté.

## Note et avis séparés

**3,9/5** : clarté 3,5 ; fidélité 4 ; continuité 3 ; preuves 4 ; couverture 5. Les 22 moments mécaniques sont complétés par A21, A23, A29 et A31, avant et après les resets : 26 moments avec candidats et preuves retenues, pour 12 variantes. Cette présence ne vaut pas admission.

| Champ | Favorable | Orange |
| --- | ---: | ---: |
| Why | 42 | 4 |
| Check | 42 | 4 |
| Observed | 0 | 46 |

Ces avis sont proposés pour le rapprochement. **Le registre commun reste inchangé.** La note historique F sur échantillon demeure liée à son propre périmètre.

## Lecture dans l'ordre

**L1, A1–4.** SIC essaie les commandes et retient leurs symboles observés. Le composé partagé perd la question de la forme qui bouge ou change d'apparence. À A3, Down est comparé à Up déjà testé, tandis que Right, sans essai, reste différé sans explication. Les quatre Why et Check restent orange.

**L2, A5–11.** La seconde ligne doit avancer avant de terminer la première. À A8, une même commande finit la seconde et avance la première. Le texte donne les symboles concernés, leurs pixels, les quantités et la route retenue. Le nouveau cadrage garde les deux lignes dans une même comparaison.

**L3, A12–18.** La préparation des deux séquences est suivie jusqu'à leur remplissage. La ligne déjà finie est explicitement conservée. La preuve de fin montre les deux lignes remplies avant le plateau suivant.

**L4, A19–27.** A21 prépare une progression qu'A22 peut effacer sur la troisième ligne. Le choix est justifié par une route qui finit tout de même les trois lignes. A23 continue depuis les rangs constatés. Le contrôle natif autorise le maintien ou le reset d'une ligne conflictuelle ; Check respecte cette incertitude.

**L5, A28–37.** A29 avance la première ligne, puis A30 choisit un symbole commun aux deux autres en admettant la perte de cette première progression. A31 continue depuis les deux avancées et la première ligne vide. Le but global reste relié au gain immédiat.

**L6, A38–46.** Les séquences complétées doivent rester intactes. À A46, seule la première manque encore d'un symbole. La proposition nomme ce symbole, le maintien des deux autres lignes, puis distingue leur remplissage du compteur officiel.

## Même action : hérité, composé et preuve

### A22 — niveau 4, action 4, Right

**Why hérité :** This command produces the symbol needed next in rows 1, 2. The plan still completes all rows if the conflicting row loses its progress.

**Why composé :** The recorded symbol of Right matches the next symbol at pixel (16, 14). The row at pixel (10, 8) has 0 of 4 filled symbols. The recorded symbol of Right matches the next symbol at pixel (40, 30). The row at pixel (10, 24) has 3 of 5 filled symbols. The row at pixel (10, 40) may lose 1 filled symbol. The selected plan can complete all 3 rows with 6 commands. This plan includes the possible reset to complete all 3 rows. The selected route requires the fewest commands among the tested routes.

**Check hérité :** Check that these rows advance by one symbol and compare the positions in the other rows.

**Check composé :** Check whether the row at pixel (10, 8) has 1 of 4 filled symbols. Check whether the row at pixel (10, 24) has 4 of 5 filled symbols. Check whether the row at pixel (10, 40) has 0 of 3 filled symbols or the row at pixel (10, 40) has 1 of 3 filled symbols.

Les rangs capturés `[0,3,1]`, les rangs projetés `[1,4,0]`, les longueurs `[4,5,3]` et la route de six commandes expliquent le choix maintenant. Faits SHA256 : `eb22a561d735677199fc00edb04bc64ac6b4b2183bf8a042e7c70e48cfc0b09f`.

Le couple de preuve passe de **8 × 9 à 45 × 45 pixels**. Il montre les deux avancées et le reset de la troisième ligne. Les deux frames natives montrent son flash rouge puis sa position initiale. Preuve : `ce1adf8fa374274933601f98b0c67c3413811a62d9c0e65d0edcc53963db5d9f`.

**Observed hérité :** The matching rows advanced and one other row restarted.

Les alternatives composées (« 316 pixels changed » ou confirmation générique) ne nomment pas la ligne effectivement repartie ; elles restent orange.

### A30 — niveau 5, action 3, Left

**Why composé :** The row at pixel (10, 8) may lose 1 filled symbol. The recorded symbol of Left matches the next symbol at pixel (16, 30). The row at pixel (10, 24) has 0 of 4 filled symbols. The recorded symbol of Left matches the next symbol at pixel (32, 46). The row at pixel (10, 40) has 2 of 5 filled symbols. The selected plan can complete all 3 rows with 8 commands. This plan includes the possible reset to complete all 3 rows. The selected route requires the fewest commands among the tested routes.

La première ligne peut perdre un symbole pendant que les deux autres avancent. Le plan capturé garde une solution en huit commandes. Les positions et les rangs viennent des faits `86611071cc8009c685bf7a3d39e5eb0f30a52c57fdec50fa2a77eb307bf0aacc`. La preuve de 45 × 45 pixels montre les trois lignes ensemble. Check conserve la possibilité de maintien ou de reset acceptée par le garde.

### A46 — niveau 6, action 9, Left

**Why hérité :** This command produces the symbol needed next in row 1. The plan can keep the progress already made in the other rows.

**Why composé :** The recorded symbol of Left matches the next symbol at pixel (48, 14). The row at pixel (10, 8) has 4 of 5 filled symbols. The row at pixel (10, 24) is complete. The row at pixel (10, 40) is complete. The selected plan can complete all 3 rows with 1 command. The selected route requires the fewest commands among the tested routes.

Le témoin de fin montre les trois lignes remplies. « SIC completed level 6 » seul perd ce fait physique : Observed reste orange malgré la victoire officielle.

## Inspection effectuée

Les 16 paires A1, A4, A5, A8, A11, A18, A21, A22, A23, A27, A29, A30, A31, A37, A42 et A46 ont été ouvertes sur a738 puis sur dd6.

Toutes les frames A4 (8), A22 (2), A30 (2) et A46 (7) ont été vues sur a738. Les 11 frames A22, A30 et A46 ont été de nouveau vues sur dd6. Les autres images ne sont pas déclarées vues.

Export dd6 : run 48491658971, job 148963778478, artefact 16375267203, digest `f22aaddea7782ddc6b6643fef472640ca6b33e13122053751278ce84f4600ae6`. Ce contrôle porte sur les tableaux natifs et les images exportées ; aucun contrôle navigateur n'est crédité.

## Cas communs à traiter

Observed doit reprendre les rangs réellement observés, les lignes maintenues ou remises à zéro, et la frame gagnante. Contre-exemples proposés : une ligne avance ; deux avancent et une repart ; un conflit ne remet pas à zéro ; le compteur avance sans image physique ; le retour public montre déjà le niveau suivant. Les quatre premiers gestes restent dans le dossier du producteur commun d'exploration.

## Actions exactes dans Playground

| Action globale | Niveau / action locale | Point à vérifier |
| --- | --- | --- |
| A5 | L2 / 1 | Symbole acquis à L1, seconde ligne visée |
| A8 | L2 / 4 | Deux lignes avancées ensemble |
| A21–23 | L4 / 3–5 | Progression acquise, reset admis, suite constatée |
| A29–31 | L5 / 2–4 | Première ligne sacrifiée pour avancer les deux autres |
| A42 | L6 / 5 | Une ligne termine, les autres progressent |
| A46 | L6 / 9 | Dernier symbole et maintien des lignes déjà complètes |

Ouvrir une exécution SIC depuis L1. Pour les resets, conserver ensemble la raison avant l'action, le contrôle attendu et le retour acquis. Pour les fins, utiliser l'animation gagnante du bon niveau.

Les 138 verdicts, textes complets, faits, références acquises, hashes des clauses et preuves, ainsi que les offsets des événements, sont dans [seqn-field-review-dd6b4115.json](seqn-field-review-dd6b4115.json).
