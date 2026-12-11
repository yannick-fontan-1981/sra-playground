# Lot 1 · Repartir après la huitième campagne

Vérifier la tête de `codex/sic-clarity-lot-1` dans `yannick-fontan-1981/sra-playground`, main et les autres lots avant modification. Lire `AGENTS.md`, cette fiche, [le bilan des 21 jeux](BILAN-21.md), [les contrôles](CONTROLES.md), [le panneau ordinaire](../../sic-clarity-integration/lot-1-campaign-8.md) et [le barème](../../sic-choice-rationale-109/explainability-rubric.md). Extraire seulement les passages utiles des registres.

## Références

| Étape | Commit |
|---|---|
| Départ C7 | `ab4aa8a2a1630ea370fc04cb78ae191675b127b8` |
| Observation des quatre priorités | `91938fbbf79498d4b118f1a3c96b441339399ac7` |
| Confrontation des propositions | `03b87d15c34690ce78e86101d1895661c4c2b828` |
| Préservation du chemin projeté | `12a3b607ed4f243303ce0ecbf08ccb4f79f54a8e` |
| Arbitrage des trois séries | `7f0c51f93e9a905730157b277cc069a94102b294` |
| Gel technique testé | `0b42d55215b144f0ff29d485df2f6f305367c5a8` |
| Comparatif et expérience | `2708f7277292f36a0f153670333f0e55c8942ad5` |

L’audit Actions conserve 468 tests réussis et huit jobs réussis. Les sept archives Chromium portent sur 469 ancrages, 1 410 champs, 940 images et 106 liens. Le run dure 921,128 secondes depuis le premier début jusqu’au dernier contrôle. Le pic est de sept jobs simultanés et le cumul de 2 907,588 secondes.

| Contrôle | Artefact |
|---|---|
| Audit | 16485954246 |
| Chromium 1 | 16486782731 |
| Chromium 2 | 16487071647 |
| Chromium 3 | 16486179341 |
| Chromium 4 | 16486487790 |
| Chromium 5 | 16486523711 |
| Chromium 6 | 16486254306 |
| Chromium 7 | 16486771657 |

Main était toujours `1e48ce6c03513fe87ef14be3f751fe5031a7fd01` à la clôture et le retard était nul. Les autres branches relevées et leurs signatures sont dans [synchronisation.json](synchronisation.json). Aucun changement ne touche les signatures des 21 jeux.

Le commit contenant cette fiche est documentaire. Relever son SHA distant et vérifier que les fichiers de production, les sceaux et les requêtes de validation sont inchangés depuis le gel. Le [run 48711166137](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48711166137) vérifie ce gel. Les références et empreintes des huit archives figurent dans [controles.json](controles.json). La capture REGN conserve le SHA `c6df899ce9bd9deaae1aee851dd2b9644029526e`, run 48697500425 et artefact 16479318014.

## Résultats

21 jeux, 136 niveaux, 3 886 commandes et un reset autonome. 11 661 champs blancs, zéro orange et 3 887 triplets. 1 306 moments sur 1 306 couverts. Les 81 champs témoins sont inchangés. 180 révisions acceptées, réparties en 104 Why, 15 Check et 61 Observed. Les 77 refus comprennent 32 signatures, 26 concordances potentielles et 19 variantes qui ne justifient pas le changement. Aucune admission ajoutée ni perdue.

Les 180 textes passent de 6 835 à 5 796 mots. La réduction de 15,2 % concerne ces champs. Moyenne des notes arrondies par jeu de 4,71/5. Minimum 4,7. Trois jeux à 4,8. Les cinq axes restent dans [notes.json](notes.json), avec les empreintes de 469 ancrages.

| Jeu | C8 |
|---|---:|
| G50T | 4,8 |
| SS03 | 4,8 |
| DC22 | 4,8 |
| FUIT | 4,7 |
| REGN | 4,7 |
| SS04 | 4,7 |
| EVAS | 4,7 |
| KLOT | 4,7 |
| TU93 | 4,7 |
| CD82 | 4,7 |
| ETAG | 4,7 |
| GIGO | 4,7 |
| ISOS | 4,7 |
| SB26 | 4,7 |
| THER | 4,7 |
| GORI | 4,7 |
| KEYD | 4,7 |
| FITE | 4,7 |
| HOLE | 4,7 |
| SWCH | 4,7 |
| SP80 | 4,7 |

## Reprise de C9

1. Relire la chaîne KEYD A43–44, A51, A54, A57–66, A99, A105 et A118. Le stockage, la recharge, le dépôt, la consommation et la conservation d’un objet sont des preuves différentes. A8 fournit la première consommation observable. Rechercher les dépendances encore implicites sans présumer une règle universelle.
2. Revenir sur les 21 parcours. SP80 A95–98, TU93 A178–198 et SB26 A44, A57 et A74 ont produit des variantes qui auraient rompu les concordances. Étudier leurs faits et le coût de la lecture sans modifier ces signatures par défaut. Dans FITE, les repères des deux axes sont donnés une première fois pour les quatre directions. Les essais suivants ne doivent pas les répéter sans apport.
3. Pour HOLE A31, conserver le centre entre lignes et le pixel cliqué distincts. À A78, le groupe qui change ne prouve pas une règle générale de propagation. EVAS A47–50 précède toute période confirmée dans cette séquence. A63 conserve son Why signé sur le cycle de 160 images. REGN A50–55 conserve la perte du suivi et le contour initial. Dans THER, des nombres de pixels égaux ne prouvent pas une même répartition.
4. Préserver G50T A280 au pas 11, REGN A83–84, SS03 A167 et A169 et SS04 A130–131, reset compris. Les 180 améliorations de C8 et les acquis de C6–C7 restent le point de comparaison.
5. Le raccord se trouve dans `scripts/sic-lot1-eighth-readers.mjs`. Les producteurs sont `impact-reading.ts`, `plan-evidence-reading.ts` et `choice-evidence-reading.ts`. L’exception de chemin projeté dans `sic-lot1-fourth.mjs` lit le chemin scellé avant commande. Ne pas utiliser la réussite future pour motiver le choix.
6. Le résumé ordinaire garde 1 146 compositions, 10 515 textes préécrits, 1 143 concordances hors reset, 217 revalidations et 2 774 correspondances potentielles. Les 7 741 autres restent à rapprocher. Préserver les 13 reproductions et leurs 91 refus, puis les 29 nouvelles correspondances de SS03 et leurs contrôles inclus dans les 2 979 altérations rejetées. Les 42 correspondances distinctes demeurent expérimentales. Les différences de SS03 A49, A167 et A169 montrent ce qui manque encore au motif du panneau.

## Validation et clôture

Créer `campaign-9/`. Réutiliser les preuves et les reçus, comparer chaque champ à la projection `eighth/` et conserver les motifs de refus et les empreintes. Les chiffres historiques sont dans [le comparatif](comparaison-C1-C8.csv) et [l’historique éditorial](historique-editorial.csv).

Vérifier les six scripts repris de C7 et le diagnostic complémentaire, les tests synthétiques, les deux modes du viewer, les couleurs, images, liens et correctifs altérés, ainsi que l’ouverture réelle du résumé ordinaire. La continuité conserve le contrat de 27 jeux, 175 niveaux, 8 551 commandes, 4 945 prolongements et les effets physiques. Figer les modifications cohérentes et vérifier toute la campagne sur GitHub Actions. Repartir du L1 si une nouvelle preuve native est nécessaire. Ne pas modifier les budgets.

À la fin, contrôler les dernières têtes des autres lots et intégrer les nouveaux commits de main vers le lot 1 s’il y en a. Vérifier le retard nul directement sur GitHub. Ne fusionner ni le lot dans main ni les lots voisins par défaut. Ne pas publier. Donner les 21 notes, les cinq axes, les chiffres, les limites, les exemples et un prompt autonome C10. Maintenir un suivi court et pousser régulièrement pour garder la conversation maîtrisée.
