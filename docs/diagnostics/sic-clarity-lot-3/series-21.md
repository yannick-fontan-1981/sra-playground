# Série 21 du lot 3 · SS01 et SS05

## Ce qui change pour le lecteur

Sur SS01, le résultat précise désormais si la pièce a quitté sa case, si la forme a seulement changé sur place ou si un transfert a abouti. Sur SS05, le trajet vers la marque distingue l’approche, l’entrée dans la portée du contour, l’alignement et le maintien. Un mouvement du contour seul ne démontre pas que le transport a commencé.

| Jeu | Clarté | Fidélité | Enchaînement | Utilité des preuves | Couverture | Moyenne exacte | Note publiée |
|---|---:|---:|---:|---:|---:|---:|---:|
| SS01 | 4,1 → 4,2 | 4,3 → 4,4 | 4,1 → 4,3 | 4,2 → 4,4 | 5,0 → 5,0 | 4,34 → 4,46 | **4,3 → 4,5** |
| SS05 | 4,0 → 4,3 | 4,3 → 4,5 | 3,9 → 4,3 | 4,3 → 4,4 | 5,0 → 5,0 | 4,30 → 4,50 | **4,3 → 4,5** |

Le [barème commun](../sic-choice-rationale-109/explainability-rubric.md) donne un cinquième à chaque axe et publie une décimale. SS01 atteint 4,5 par arrondi. SS05 atteint ce seuil avant arrondi. Les quatre premières appréciations sont éditoriales. Le calcul de couverture compte les trois champs composés liés aux faits et aux preuves antérieures. Le nombre de champs blancs n’entre dans aucune moyenne.

La [couverture](series-21-coverage.json) conserve chacun des 97 moments de SS01 et des 68 de SS05. SS05 ajoute A20, A162 et A173 par changement de forme de clause. Les 71 moments sont complets. Le reset de SS01 est compté comme moment de décision et reste hors des 444 commandes.

## Comparaison champ par champ

Les [837 décisions](series-21-review.json) relient chaque texte à l’hérité, au [candidat de série 20](series-20-review.json), aux références des observations et aux signatures exactes. Les [motifs et comptes par niveau](series-21-fields.json) couvrent les 638 réserves initiales. Les 2 511 textes hérités restent identiques. Le même champ peut être amélioré en restant orange, ou garder le même texte et devenir recevable grâce à une preuve désormais visible.

| Jeu et champ | Textes modifiés | Anciens blancs à signature renouvelée | Anciens blancs au texte modifié | Nouveaux blancs | Blancs | Orange |
|---|---:|---:|---:|---:|---:|---:|
| SS01 Why | 0 | 0 | 0 | 23 | 360 | 84 |
| SS01 Check | 0 | 0 | 0 | 24 | 403 | 41 |
| SS01 Observed | 40 | 0 | 0 | 64 | 376 | 68 |
| SS05 Why | 208 | 135 | 127 | 25 | 254 | 139 |
| SS05 Check | 64 | 213 | 60 | 4 | 392 | 1 |
| SS05 Observed | 179 | 161 | 65 | 114 | 342 | 51 |

Le choix capturé participe à la signature des trois champs. Sur SS05, 509 signatures antérieures ont donc été réexaminées, dont 252 textes modifiés et 257 textes identiques. Les 1 364 autres signatures antérieures sont inchangées. Les 1 873 admissions subsistent. Les 254 nouvelles portent le total à 2 127 sur 2 511. Les 384 autres champs continuent d’afficher le texte hérité.

## SS01 · Voir ce qui a bougé

**Clarté.** À A13, « 2 pixels changed. » devient « The controlled piece stayed at row 9, column 6. Pixel (19, 27) and pixel (20, 28) exchanged their colors. The mark at row 8, column 15 stayed unchanged. » Up n’a pas sorti la pièce de sa case. L’essai n’établit aucun accès à la marque. Les 29 débuts numériques ont disparu. La précision a un coût. Les Observed de plus de 45 mots passent de 5 à 10. Les 38 Why de plus de 45 mots restent à traiter, en particulier A38–41 et A51–56.

**Fidélité.** À A4–6 et A193–196, la lecture suit le centre et les motifs des formes ou un échange local de couleurs. À A7 et A197, deux lignes changent de couleur. Ces retours ne permettent pas d’affirmer un changement de sélection. La sélection effective reste liée à la marque qui quitte une pièce et apparaît sur l’autre. À A375, un pixel orange isolé reste insuffisant pour valider le contour entier. A376 conserve l’observation qui motive la nouvelle tentative.

**Enchaînement.** A42–44 et A57–60 distinguent la poussée de la pièce mobile du déplacement de la pièce contrôlée. Les coordonnées du centre mesuré et de la case prévue peuvent différer. A44 et A60 constatent la mise en place qui autorise le test. À A49, Space déplace la pièce contrôlée de (39,5 · 16) à (24,5 · 31) et laisse la pièce mobile en (24,5 · 15,5). À A66, l’arrivée mesurée en (40 · 27,5) appartient à la case prévue autour de (39,5 · 28). C’est le retour du test qui confirme le transfert. A50 et A67 décrivent ensuite l’utilisation de cet accès. Les 13 interruptions de marche situent le changement extérieur qui conduit à vérifier le trajet, notamment avant la poussée prévue après A91 et avant le transfert envisagé après A217. A324 décrit la position encore requise avant le transfert. Le geste suivant garde son propre contrôle.

**Utilité des preuves.** Sur les 31 gestes sans vignette en série 20, la référence de retour était connue mais le résumé n’avait pas de champ de preuve visuelle. Le recadrage de secours compare le motif au départ et à l’arrivée ainsi que le fond libéré et la case cible dans les deux cadres publics. Il intervient seulement en l’absence d’une preuve plus précise.

- 28 gestes récupèrent une comparaison. La translation est confirmée dans 27 cas. À A3 la forme se retrouve ailleurs, mais le rôle de la commande demeure incertain. Ses trois champs restent orange.
- Sur ces 84 champs désormais vérifiables, 71 sont admis. Les autres conservent notamment une formulation trop chargée ou moins instructive que l’hérité. A443 distingue la pièce qui avance de celle qui garde l’appui à la ligne 6, colonne 5.
- A191, A269 et A298 ont un seul cadre de retour égal au plateau de départ. Leurs neuf champs restent orange. À A269 et A298, les cinq images de l’animation précédente se trouvent encore dans l’enveloppe de départ. Le contrôle vérifie son identité avec le retour précédent, puis compare l’état public entier hors historique d’animation et exige une unique image de retour inchangée.
- Les 29 comptages appartenaient tous aux 413 gestes disposant déjà d’une vignette. Parmi les 413, 25 recadrages étaient identiques avant et après. Cela peut attester une stabilité locale. Pour A13, A270 et A299, les différences se vérifient sur les planches natives et les décisions suivantes A14, A271, A300. La vignette seule ne montre pas le changement.

### L6 · Pourquoi un reset à la séquence 279

A279 déplace l’objet de la ligne 7 à la ligne 6, colonne 5. La pièce contrôlée rejoint la case libérée. La décision de récupération, distincte, compare les deux observations successives. Quatre directions de poussée étaient disponibles dans l’état antérieur. Aucune ne subsiste dans la recherche de réparation. Celle-ci n’a trouvé aucun trajet parmi 97 configurations avec les règles mesurées. Ce constat ne démontre pas une impossibilité universelle. Le trajet antérieur était prédit. Undo est indisponible. Le reset rétablit le plateau initial de L6 référencé par A251, avec 126 pixels changés et une correspondance exacte. A280 repart dans ce niveau.

La première reformulation du blocage a échoué à la comparaison avec la récupération historique F. La version stricte rétablit mot pour mot le motif approuvé. Les contrôles historiques conservent les 5 récupérations et 11 champs blancs sur 15. L’audit natif conserve sa réserve sur la qualification sémantique du critère de récupération. Cette réserve est indépendante du contrôle de l’état restauré.

## SS05 · Suivre le transport

**Clarté.** À A261, l’hérité indiquait où atterrir mais demandait seulement de comparer les pièces. La série 20 vérifiait deux fois la case (8, 8). La version actuelle demande « Check whether the piece with the outline reaches row 13, column 15 while the movable piece stays on the mark at row 8, column 8. » Même condition à A286, A288 et A294, avec un titulaire unique à la ligne 11, colonne 12. La pièce qui tient la marque doit rester en place. Un autre occupant ne suffirait pas.

Les Why de plus de 45 mots passent de 104 à 9. A19, A328–330, A368 et A390–393 gardent les conditions conjointes nécessaires. Le maximum passe de 82 à 56 mots. Les 29 Check qui énuméraient plusieurs marques passent de 1 316 à 1 200 mots avec les mêmes coordonnées et multiplicités. Les Check de plus de 45 mots passent de 17 à 15. A383 et A388 restent difficiles à parcourir.

**Fidélité.** Sur A153–229, 72 Why sur 77 changent. Le contour peut se rapprocher sans atteindre la pièce (A162), entrer dans sa portée (A168), la transporter (A169) ou la laisser immobile malgré sa proximité (A181). A170 et A229 anticipent un alignement. A173 réduit la distance. Le producteur n’attribue pas un rapprochement à un détour. Un repère libre n’est qualifié de vide qu’après comparaison de sa tuile complète. La stabilité du titulaire et celle des autres pièces sont distinguées.

**Enchaînement.** A229 aligne la pièce en (10, 11). La marque (10, 12) reste vide. À A230 Right pose la pièce sur la marque et le passage (12, 14) s’ouvre. A231 permet de viser la sortie à condition de préserver l’appui. À A330, la pièce mobile atteint sa marque, le contour reste à sa position antérieure, un support apparaît et le passage s’ouvre. Ce succès partiel est décrit. A331 explique encore mal le lien entre le retour inattendu et le trajet révisé.

**Utilité des preuves.** Les deux pièces à rapprocher sont repérables même pendant les pas où elles restent immobiles. Les 393 gestes disposent d’une comparaison visuelle. Les vérifications de plusieurs supports restent parfois longues. La répétition de « The return of action… » en tête de 351 Why n’explique pas à elle seule pourquoi poursuivre. Les 15 transports préparant un contact, dont A107, les 48 Why de trajets vers des arrivées appariées et les huit Observed de fin de niveau restent des priorités. Le Check de A393 reste équivalent à l’hérité.

## Validation et synchronisation

1. Le ZIP de série 20 (16479487415, SHA-256 `975f79eef61bf6bf89e3ccdb8206a8f50f5943fd44b4ddad4381682dbd5e4956`) a été contrôlé avant le premier rejeu. Les [lectures](series-20-readings.json.gz) en fixent les commandes, les états et les trois textes initiaux. Les groupes de réserve de [série 21](series-21-fields.json) ont été comparés à ces lectures.
2. Le [premier rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48699799648) sur `fb03190c2d634391160cef0ffd471b135443d7b5` correspond à l’artefact 16479744937. Les positions en octets de la revue, les empreintes des résumés et le fichier de couverture se rapportent à ce rejeu. Le registre final reprend les mêmes champs, liens, observations publiques et signatures aux 837 gestes. Le reset est examiné séparément.
3. Après la campagne et au dernier contrôle, `origin/main` à `1e48ce6c03513fe87ef14be3f751fe5031a7fd01` était déjà ancêtre de la branche. Le contrôle historique a conduit au rétablissement du motif F dans `5d7912f4`. Deux catalogues ont reçu la nouvelle empreinte du producteur de vignettes. L’inversion des seules empreintes déclarées reconstitue les catalogues historiques octet par octet. Les décisions de FT09, SPOR et ESCT restent identiques sur leurs 942 champs.
4. Le [rejeu strict](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48700960456) sur `7fd52f2c6e063591594bdfb0bec5f39f1f8ffee5`, [artefact 16482769258](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48700960456/artifacts/16482769258), porte le SHA-256 `640cf0464c376979de476d96d1f9fea3a79a1be0758a48784cbc1d87bf42986a`. La [validation](series-21-validation.json) compare les reçus distants au rejeu local du même code et aux références de série 20. TypeScript, 249 tests ciblés dans le job GitHub, 140 tests locaux avec recouvrement, registre historique, 58 admissions témoins, projection exacte et 2 502 retraits de preuve sont contrôlés. Chaque retrait bloque la signature correspondante. Le navigateur local étant indisponible, le rendu vérifié est celui de Chromium sur GitHub Actions, avec 221 décisions, 663 champs, 654 images et 1755 liens de preuve.
5. Depuis L1, SS01 conserve 36, 32, 42, 79, 61, 116, 37 et 41 gestes, 200 reprises et un reset. SS05 conserve 36, 65, 51, 87, 31, 26, 59 et 38 gestes, 41 reprises et aucun reset. Aucun Undo. Les limites initiales d’actions et de temps sont respectées à chaque niveau. Les 600 et 1 217 images natives, toutes les preuves préexistantes et les préfixes de parcours sont conservés.
6. La [continuité](series-21-continuity.json) repose sur les 28 archives de chaque série, contrôlées par taille, empreinte, SHA source et manifeste. Le contrat `npm run test:sic-continuity` appliqué aux 26 groupes retrouve les mêmes 175 mesures par niveau, sur 27 jeux, 8 551 gestes, 4 945 gestes enchaînés et 866 séries. Les parcours complémentaires de SS08 (463 gestes) et SS09 (739) conservent leurs 16 niveaux et leurs empreintes.

La branche de travail reste `codex/sic-clarity-lot-3`. Aucune fusion vers main ni publication du site.
