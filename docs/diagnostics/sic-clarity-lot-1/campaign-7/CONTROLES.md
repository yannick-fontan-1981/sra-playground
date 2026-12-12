# Contrôles du lot 1 · C7

Le [run 48705036947](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48705036947) vérifie le [gel f4bce998](https://github.com/yannick-fontan-1981/sra-playground/commit/f4bce99884a4ac1e225b6dc2998ff67909b2a50f). Les huit jobs sont réussis, dont [l’audit des 21 jeux](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48705036947/job/149713941666) avec 448 tests réussis et zéro échec. Les comparaisons C6 de l’archive 16479879927, les reconstructions C6 sur le SHA de C7 et les reconstructions locales et distantes de C7 concordent pour chacun des 21 fichiers par génération. Le contrôle compare des octets et des empreintes, en plus des totaux.

## Exécutions et horloges

| Périmètre | Temps mural en s | Durée cumulée en s | Pic simultané |
|---|---:|---:|---:|
| 12 lots natifs antérieurs, 26 exécutions de 21 jeux | 3 082,893 | 2 422,627 | 4 |
| Rejeu REGN conservé de C6 | 55,737 | 33,072 | 1 |
| 8 jobs Actions de validation C7 | 719.227 | 2676.185 | 8 |

Les temps des jobs se lisent entre leurs premières et dernières lignes horodatées, de 2026-12-11T03:23:27.6040366Z à 2026-12-11T03:35:26.8311538Z pour la campagne, hors attente avant le premier démarrage. La durée cumulée correspond au temps des runners, installation et navigateur compris. Les durées des anciens jeux proviennent de leurs reçus. C7 a ajouté **zéro seconde de rejeu du solveur**. Seuls la lecture des preuves, les textes et les contrôles de revue ont évolué. Le [registre des contrôles](controles.json) conserve les horloges et les SHA-256 des archives.

Les 12 exécutions de lot repartent du L1 avec un worker et les jeux en série, selon le registre historique. Les comparateurs vérifient le parcours, les captures commande par commande, les images publiques, les choix antérieurs, les récupérations et les moments décisifs. Le rapprochement de REGN A83 et A84 réemploie le [rejeu complet C6](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48697500425/artifacts/16479318014) de `c6df899ce9bd9deaae1aee851dd2b9644029526e`. Le ZIP et le fichier natif extrait correspondent à leurs SHA-256 enregistrés. Aucun changement des limites, du moteur, des commandes ou des effets physiques.

## Périmètre de la preuve

- Les quatre producteurs de C7 sont [trial-reading](../../../../src/sic/trial-reading.ts), [contrast-reading](../../../../src/sic/contrast-reading.ts), [obligation-reading](../../../../src/sic/obligation-reading.ts) et [strategy-reading](../../../../src/sic/strategy-reading.ts). Les décisions et attentes reposent sur des faits déjà disponibles. Le retour peut vérifier les positions, les décomptes et les effets prédits. Les tests couvrent des comparaisons transposées, des preuves manquantes, des concurrents ambigus et des contradictions.
- Le [contrôle champ par champ](verifier-decisions.mjs) vérifie l’identité, le texte préécrit, le candidat antérieur, le texte effectivement affiché, le verdict et le motif. Les [mesures indépendantes](mesures.json) recomptent les deux projections et conservent les empreintes de leurs champs affichés. Les 81 témoins gardent leurs enregistrements complets identiques, notes incluses. Les deux sources de REGN restent liées. G50T A280 conserve son pas 11.
- La [lecture chronologique du panneau](concordances.json) retrouve les mêmes 1 143 concordances hors reset, les trois champs du reset et les 2 774 empreintes potentielles sans perte. Les 217 revalidations restent identiques. Le contrôle commun régénère les registres sans changement. Les deux catalogues historiquement absents sont toujours `review-root.json` et `review-architecture-b.json`. Les treize essais de grammaire isolée accordent zéro admission.
- La [preuve protégée](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634467558/artifacts/16454595897) contient les 26 fichiers de témoins du contrat de 27 jeux. Les empreintes du ZIP, des tickets et du récapitulatif ont été contrôlées. Le contrôle `npm run test:sic-continuity` a réussi en local et dans Actions sur 175 niveaux, 8 551 commandes, 4 945 prolongements et un maximum de 16. Les trois compteurs physiques de SS01 restent à 10 séries de caisse, 8 de miroir et 15 de positionnement. SS04 a 443 commandes, 374 prolongements et 32 séries. Le reset se place seul après A130, avant A131.

## Navigateur

Chaque mode de lecture parcourt 3 886 commandes, 3 887 opérations, 136 niveaux, 11 661 champs approuvés et 7 774 images. Les deux passages donnent chacun 3 751 raccords internes et 115 changements de niveau. Les sept groupes refusent un correctif altéré.

Les contrôles ciblés de Chromium couvrent 452 ancrages plus le reset, 1359 champs, 906 images et 106 liens. Les 452 captures ont été rapprochées de leur empreinte dans les archives. Tous les résumés s’ouvrent. Le panneau ordinaire affiche 120 compositions, 1 239 champs préécrits et aucune absence dans cet échantillon. Les styles de revue, l’ordre de navigation et les correspondances de source sont contrôlés indépendamment des couleurs du panneau.

Une tentative locale avec trois navigateurs a épuisé les ressources du poste. Un contrôle local ultérieur s’est interrompu à SB26 A57. Le rejeu ciblé en série d’A55, A57, A58 et A74 a réussi, tout comme le groupe complet sur Actions. Seuls les sept rapports distants du même gel entrent dans les totaux. Après le gel, la justification française de la note de GIGO a été précisée pour distinguer la salle déplacée des quatre salles intérieures. Les scores et les explications anglaises sont identiques.

## Archives

| Archive | Identifiant | Octets |
|---|---:|---:|
| [lot1-audit](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48705036947/artifacts/16483650960) | 16483650960 | 496,942 |
| [reading-1](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48705036947/artifacts/16484217497) | 16484217497 | 23,176,301 |
| [reading-2](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48705036947/artifacts/16483344284) | 16483344284 | 27,609,208 |
| [reading-3](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48705036947/artifacts/16483656262) | 16483656262 | 4,159,690 |
| [reading-4](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48705036947/artifacts/16484077387) | 16484077387 | 7,072,218 |
| [reading-5](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48705036947/artifacts/16482213825) | 16482213825 | 11,860,881 |
| [reading-6](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48705036947/artifacts/16484037294) | 16484037294 | 8,855,175 |
| [reading-7](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48705036947/artifacts/16484016725) | 16484016725 | 9,630,323 |

## Reproduire les contrôles

Depuis la racine, après installation des dépendances, utiliser un dossier temporaire pour les comparaisons. Le [workflow](../../../../.github/workflows/sic-lot1-final.yml) décrit les tests antérieurs, le contrôle de continuité et les sept lots Chromium.

```bash
D=docs/diagnostics/sic-clarity-lot-1/campaign-7
OUT=$(mktemp -d)
node scripts/sic-lot1-fourth.mjs --seventh verify "$OUT"
node "$D/verifier-decisions.mjs" "$OUT"
node "$D/verifier-notes.mjs"
node "$D/resume-ordinaire.mjs"
node "$D/rapprochement.mjs" --check
node "$D/mesurer.mjs"
node "$D/concordances.mjs"
```

## Synchronisation de main vers le lot après validation

GitHub a confirmé que [main 1e48ce6c](https://github.com/yannick-fontan-1981/sra-playground/commit/1e48ce6c03513fe87ef14be3f751fe5031a7fd01) est déjà ancêtre de la branche du lot. Aucun commit de main n’a été ajouté depuis la reprise. Aucun conflit ni fusion supplémentaire. La branche d’intégration des 109 jeux reste à 68e774ac. Le contrôle final porte sur les grammaires, producteurs, signatures et catalogues. L’historique du lot est conservé intégralement.

| Lot | Départ | Tête relevée | Commits | Dernier travail |
|---|---|---|---:|---|
| 2 | 2646d1dd | [adb559af](https://github.com/yannick-fontan-1981/sra-playground/commit/adb559af3c176092e2fef0861d8f1d1a743052b0) | +6 | SIC lot 2 C8 · Regenerate the review index after rebinding the two rendering sources |
| 3 | cf378199 | [9b606026](https://github.com/yannick-fontan-1981/sra-playground/commit/9b6060268b9ea117e32245c7700f1fded4ff5bb7) | +1 | SIC lot 3 — clore la série 21, 175 niveaux de continuité inchangés et 221 décisions vérifiées dans Chromium |
| 4 | 69478c02 | [2b2eca5e](https://github.com/yannick-fontan-1981/sra-playground/commit/2b2eca5ebac33b916c6d16c8ebcc682958beeebe) | +6 | SIC 4.7 · Conserver 9 634 positions, certifier 128 ajouts et expliquer les 470 pertes d’affichage |
| 5 | e26cfb96 | [caccb07d](https://github.com/yannick-fontan-1981/sra-playground/commit/caccb07d4505498138c8dd7233cc2585c4f9e871) | +3 | Close lot 5 campaign 5 with 116 new admissions, 17 revisions and 2192 reconstructed signatures |

Les branches des lots 2 et 5 touchent notamment les signatures de champs. Elles conservent leurs propres révisions hors de main. Une intégration commune devra comparer les signatures sur la même grammaire. Le lot 1 n’a fusionné aucune de ces branches et n’a rien publié.
