# Validation de la sixième campagne du lot 1

Le [gel technique](https://github.com/yannick-fontan-1981/sra-playground/commit/ebb7990d9a434558da051afc0319f4d99c31ac41) est `ebb7990d9a434558da051afc0319f4d99c31ac41`. Les huit jobs du [run 48700033343](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48700033343) sont réussis. Le job d’audit [149697006364](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48700033343/job/149697006364) compte 424 tests réussis, aucun échec. La reconstruction sur ce SHA et le contrôle local donnent les mêmes 21 fichiers de comparaison, octet pour octet. Le [registre de contrôle](controles.json) conserve les empreintes des archives et les intervalles exacts.

## Exécution et temps mesurés

| Périmètre | Temps mural en s | Cumul en s | Pic | Objet |
|---|---:|---:|---:|---|
| 12 lots natifs historiques | 3 082,893 | 2 422,627 | 4 | 26 exécutions de 21 jeux réutilisées |
| REGN C6 seul | 55,737 | 33,072 | 1 | Six niveaux, 132 commandes, une capture supplémentaire |
| Huit jobs de vérification C6 | 839,807 | 2542,340 | 6 | Audit et sept lots de rendu, sans rejeu additionnel |

Le temps mural du contrôle va de la première à la dernière ligne horodatée des jobs. Le cumul additionne les durées des runners, installation et navigateur compris. Seule la deuxième ligne représente un nouveau parcours du solveur. Son cumul mesure le temps actif. Les données initiales des autres jeux sont conservées. Les budgets et le départ au niveau 1 de chaque exécution sont ceux des reçus natifs.

## Pourquoi un nouveau parcours était nécessaire

Le sélecteur de contrôle directionnel comparait déjà les commandes mais omettait la justification structurée. Le [changement](https://github.com/yannick-fontan-1981/sra-playground/commit/c6df899ce9bd9deaae1aee851dd2b9644029526e) transmet un certificat issu de cette comparaison. Ni la commande retenue ni les critères de classement ne changent. [Run 48697500425](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48697500425) et [archive 16479318014](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48697500425/artifacts/16479318014).

Le [raccord](../../../../scripts/sic-lot1-recheck.mjs) exige les mêmes commandes, indices, niveaux, familles et observations publiques avant et après chaque action. Un choix déjà présent reste prioritaire. Pour les deux choix manquants, le certificat doit précéder la commande, citer la bonne observation et être reproductible depuis ses seuls faits. La [comparaison native](REGN-route-comparison.json) conserve la trace, les budgets et les empreintes. La revue expose un lien vers chacune des deux sources.

Au niveau 5, A83 donne priorité à Left selon l’ordre des essais, à égalité avec Right. Les changements du premier retour sont transitoires. A84 essaie la seule direction encore sans retour dans cette comparaison. La nouvelle source rend A84 décisif en plus des 37 témoins historiques. Aucun ancien moment n’est perdu. La couverture sur l’ensemble des jeux est de 1 306 sur 1 306 moments. L’appréciation des quatre premiers axes reste indépendante.

## Exactitude des textes

Le [comparateur](../../../../scripts/sic-lot1-fourth.mjs) conserve le candidat et le texte effectivement lu en C5. Pour une case orange le lecteur voyait la phrase préécrite. Chaque proposition est comparée sur le même champ, la même commande et le même identifiant. Les [décisions](decisions.json), les [refus de variantes](refus.json), les [compteurs](counts.json) et les [notes](notes.json) sont vérifiables séparément. Le répertoire `sixth` de l’archive d’audit contient 1 516 comparaisons. Au total, 599 sont retenues, dont 431 nouvelles admissions et 168 révisions. Les 917 autres laissent un texte blanc déjà jugé plus précis ou signé.

Les [témoins protégés](temoins.json) conservent exactement 81 champs. Pour chaque jeu, le condensat porte sur le dictionnaire des identifiants et des textes visibles, trié par clé, en JSON UTF-8 compact. Les témoins comprennent les deux commandes et le reset de SS04, G50T A280, les trois passages de DC22, SS03 A65–66, GORI A13, REGN A31 et KLOT A14.

Les nouveaux tests incluent deux déplacements sur des palettes et des sites distincts, une superposition, une projection contradictoire, des images manquantes, une rupture de série, une période déjà connue, une activation ambiguë et une tentative de réutiliser une preuve altérée. Les changements ne comportent aucun critère de jeu ou d’ordinal pour composer les phrases. Les index de jeux et d’actions sont réservés aux décisions éditoriales, au choix des archives et aux contrôles.

## Navigateur

Les deux lectures de Chromium vérifient chacune 3 886 commandes, 3 887 opérations, 136 niveaux, 11 661 champs et 7 774 images. Elles retrouvent 3 751 raccords dans un niveau et 115 changements de niveau. Chaque groupe rejette une projection modifiée. Le contrôle ciblé porte sur 413 ancrages et une récupération distincte, soit 1 242 champs, 828 images et 106 liens. Les 413 boutons du résumé sont accessibles. Les couleurs, les captures, leurs empreintes, les liens d’archive et le contenu des deux lectures sont vérifiés.

La [mesure du résumé](resume-ordinaire.json) donne 108 champs composés et 1 134 préécrits sur l’échantillon. Elle retrouve les 83 et 688 de l’échantillon C5. Les 1 146 champs composés de la chronologie complète n’entrent jamais en conflit avec la revue. Le contrôle local supplémentaire des deux commandes de REGN dans Chromium a ouvert les six champs préécrits du panneau.

## Continuité et intégration

La [preuve de continuité](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634467558/artifacts/16454595897) provient de `195f23c161021d9e74001a7eefbc99e63adbf5ea`. Le SHA-256 du ZIP, du relevé et des tickets est contrôlé. En local et sur Actions, `npm run test:sic-continuity` utilise les 26 témoins natifs des 27 jeux protégés. Ils couvrent 175 niveaux, 8 551 commandes et 4 945 prolongements, avec au plus 16 commandes par engagement. SS01 conserve 10 séries de poussées de caisse, 8 de miroir et 15 de positionnement selon les compteurs du contrat. SS04 conserve 443 commandes, 374 prolongements, 32 séries et le reset après A130. Le contrôle de SS03, DC22 et ETAG retrouve 491, 630 et 274 commandes.

Le contrôle commun retrouve les 217 revalidations exactes et les 1 143 correspondances hors reset. Les deux catalogues délégués historiquement absents, `review-root.json` et `review-architecture-b.json`, restent les seuls manquants. Le registre reconstruit ne change pas. Les empreintes SHA-256 des fichiers communs restent les suivantes.

| Fichier dans src/sic | SHA-256 |
|---|---|
| reasoning-english.ts | `368181f8d65bdc88e033b7a8d85dcddd3677eab0d3712fb5812d35693643e8b0` |
| choice-rationale-reviewed.json | `838d5d8bca2ebcea5aa12d94fdd7987cafe096933efe8c5993d1f4c6d6a26bcc` |
| exact-field-revalidations.json | `71f6e7e0182778f87c851686a2208bde832e85739ff22cfa0091a4da851de5dc` |
| exact-field-reviews.json | `d7cf38ff2bd7df54483cc6e56959effd7459752c951a073f4c63e7afc682d9df` |

## Reproduction

À la racine du dépôt, décompresser l’archive d’audit dans un dossier temporaire pour comparer ses résultats, ou employer ce contrôle pour les reconstruire.

```sh
D=docs/diagnostics/sic-clarity-lot-1/campaign-6
OUT=$(mktemp -d)
node scripts/sic-lot1-fourth.mjs --sixth verify "$OUT"
node "$D/verifier-decisions.mjs" "$OUT"
node "$D/verifier-notes.mjs"
node "$D/resume-ordinaire.mjs"
```

Le [workflow](../../../../.github/workflows/sic-lot1-final.yml) contrôle aussi les générations antérieures et le lecteur en conditions réelles. Les [ancrages](verify.json) déterminent les sept groupes de rendu.

| Contrôle | Archive |
|---|---|
| lot1-audit | [16479879927](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48700033343/artifacts/16479879927) |
| reading-1 | [16481866362](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48700033343/artifacts/16481866362) |
| reading-2 | [16481433140](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48700033343/artifacts/16481433140) |
| reading-3 | [16481007498](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48700033343/artifacts/16481007498) |
| reading-4 | [16482092273](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48700033343/artifacts/16482092273) |
| reading-5 | [16481907014](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48700033343/artifacts/16481907014) |
| reading-6 | [16481605942](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48700033343/artifacts/16481605942) |
| reading-7 | [16481935256](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48700033343/artifacts/16481935256) |

## Synchronisation après le dernier contrôle

| Référence au contrôle final | Tête vérifiée |
|---|---|
| `codex/sic-clarity-integration-109` | [`68e774ac75`](https://github.com/yannick-fontan-1981/sra-playground/commit/68e774ac756073ea03e71441072f0e1adb42fbdd) |
| `codex/sic-clarity-lot-1` | [`8976604dd9`](https://github.com/yannick-fontan-1981/sra-playground/commit/8976604dd92df7fbb117ddcbcd2fb9355c24356b) |
| `codex/sic-clarity-lot-2` | [`2646d1ddf1`](https://github.com/yannick-fontan-1981/sra-playground/commit/2646d1ddf19afaf60765cdd6d0dfd2726b4cf54c) |
| `codex/sic-clarity-lot-3` | [`cf37819925`](https://github.com/yannick-fontan-1981/sra-playground/commit/cf37819925ff9ca70d556478428da758370b054c) |
| `codex/sic-clarity-lot-4` | [`69478c025f`](https://github.com/yannick-fontan-1981/sra-playground/commit/69478c025f7807fc963c1c806ea59395c6b9a4bd) |
| `codex/sic-clarity-lot-5` | [`e26cfb963e`](https://github.com/yannick-fontan-1981/sra-playground/commit/e26cfb963e4600cddd0448274022edd798cb7bbf) |
| `main` | [`1e48ce6c03`](https://github.com/yannick-fontan-1981/sra-playground/commit/1e48ce6c03513fe87ef14be3f751fe5031a7fd01) |

Aucun nouveau commit de `main` depuis C5. Le [comparatif GitHub](https://github.com/yannick-fontan-1981/sra-playground/compare/main...codex%2Fsic-clarity-lot-1) de `main` vers le lot confirme l’absence de retard. Les autres lots restent indépendants. Le travail commun sur l’intégration et le site est différé. Les commits postérieurs au gel ne modifient que les rapports et les relevés.

### Travaux parallèles et vérification finale

Le lot 2 a clos sa septième campagne. Le lot 3 a documenté les notes et les réserves de la série 21. Le lot 4 a figé ses repères sur grille et le lot 5 a consigné quatre relectures avant admission. La branche d’intégration demeure à `68e774ac`. Ces changements ne sont pas entrés dans main. L’avance du lot 1 sur main était de 83 commits au moment du contrôle avant ce relevé, sans retard.

Après la synchronisation, le contrôle des notes, le rapprochement des 21 fichiers de l’archive, le calcul du résumé ordinaire et le test de continuité ont été relancés. Une copie de travail réduite ne contenait pas les preuves natives du contrôle croisé. La vérification sur la copie qui les contient, avec les mêmes sources, scripts et données, restitue exactement le relevé d’Actions. Le registre commun reste inchangé. Les sept archives Chromium ont été téléchargées et leur SHA-256 a été vérifié. Chaque capture est reliée à son empreinte dans le reçu du navigateur et chaque cible de lien correspond au fichier conservé.
