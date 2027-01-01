# U784b · Quand le chemin doit mener au moyen de traverser

[Gel 13a3d586e](https://github.com/yannick-fontan-1981/sra-playground/tree/13a3d586ebee7a8ac1f7cd96b1ae3b73220bd24f) · [Protocole et témoins](U784-protocole.md) · [800 parcours](evidence/U784b-native.json.gz) · [Fiche SS07](distillation/SS07.md) · [Registre](distillation/registre.md)

K seul termine **9 jeux sur 40 et 78 niveaux sur 270**. Il en terminait 8 et 75. Les deux parcours qui changent sont ceux de SS07 et SS08. Les 38 autres conservent leurs commandes. Le groupe A passe de 29 à 32 niveaux sur 80 et B conserve 46 sur 190. Vingt conditions, 42 436 gestes contrôlés en rejeu natif. Aucun crédit perdu par le nouveau modèle sur ces ouvertures. Aucune nouvelle victoire indépendante. H réussissait déjà ces 40 jeux et conserve son implémentation. Les essais de développement ne modifient ni le jury ni U447z.

## Effet attribuable à la composition

Sur SS07 le premier écart d'action avec U783 survient à l'occasion 457, après 456 commandes identiques. K monte au lieu de s'abstenir. Dans sa représentation, il lui manque une unité pour atteindre le but à pied. En déplaçant un moyen d'une case, une projection à six cases d'un même centre relie deux régions. Pour l'utiliser il faut quitter un appui. GSA compose donc du même coup le maintien d'un accès, le déplacement du moyen et son utilisation. Les types d'opérateurs, la procédure de recherche et les rôles des marques sont fournis. Le modèle déduit les sites, les bénéficiaires et l'ordre effectif des mouvements dans la partie. L'analyse des réussites antérieures par le développeur a guidé ce travail.

| Lecture du terrain | Sans construction du moyen | Avec construction |
|---|---:|---:|
| Locale | 7 en 456 gestes | 7 en 456 |
| Avec les transformations précédentes | 7 en 456 | 8 en 567 |

L'interaction vaut +1 niveau à comparaison compacte constante. Avec la mémoire historique seule et le nouvel opérateur, les huit niveaux et les 567 commandes sont retrouvés. La construction de trajet a aussi lieu aux gestes 22 et 110, sans modification des actions. Le calcul direct et le premier projet obtiennent le même parcours ici. Le choix du premier projet partout coûte deux jeux et dix-huit niveaux sur le panel.

| Retrait sur SS07 | Dernier geste exécuté | Ce qu'il permet de conclure |
|---|---:|---|
| Mémoire des rôles entre niveaux | 216 | La dernière occasion n'est plus atteinte |
| Déplacement du moyen | 456 | La position initiale ne suffit pas |
| Dépendance du passage, proximité du contrôle ou construction progressive, séparément | 456 | Chacun des retraits empêche de finir la recherche dans le budget |
| Projet payé puis inutilisable | 456 | Les 111 gestes ont été calculés, le choix ne peut plus les employer |
| Terrain en caractères ou même débit avec représentation compacte | 497 | Le calcul aboutit, la poursuite cesse faute de budget de comparaison |
| Refus de la continuité sous un masque ou suppression de sa détection | 523 | La projection est perdue avant la réapparition de l'appui |
| Modèle complet | 567 | 8/8, deux gestes de moins que H |

Pour le trajet de 111 gestes, les phases engagent 1 035 développements et 6 210 transitions. Le contrôle de l'itinéraire ajoute 111 transitions. L'occasion complète, géométrie et mesures comprises, débite 23 402 unités d'arêtes avant réception. Le nouveau trajet utilise trois stabilisations en 8, 24 et 38 gestes, puis un positionnement en 14 et un aboutissement en 27. Sur cette suite, 109 mesures sont entièrement observables, une est partielle et le crédit final n'a pas d'image de vérification. L'appui provisoire retenu sous une caisse au geste 523 est confirmé au 524. Il reste 9 322 unités d'arêtes à la fin de la partie.

## Ce que le gain de SS08 mesure

SS08 passe de 1 à 3 niveaux. La première différence par rapport à U783 vient au geste 56. Avec l'ancien tarif il reste 508 unités d'arêtes à cet instant, insuffisantes pour la lecture complète. Même avec les tableaux compacts, facturer les caractères du texte redonne 1/8. À l'inverse, les deux crédits supplémentaires sont présents sans construction du moyen à distance, avec le débit par valeur comparée. Le nombre d'opérations débitées change d'unité pour cette comparaison précise, sans changement des plafonds. Les trois crédits ne peuvent donc pas être attribués entièrement à une compétence intellectuelle nouvelle.

Au geste 139 un nouveau moyen est envisagé. Son itinéraire change la commande au 146 face au seul changement de coût. Sur 38 gestes proposés, 29 sont effectivement suivis et confirmés. Une reprise différente est calculée au geste 168. Les démentis de 170 et 172 précèdent un arrêt de recherche. Le parcours avec le nouvel opérateur s'arrête après 172 gestes contre 178 sans lui, au même score. Il reste à savoir si un lien faux a été conservé, si une condition a changé ou si la révision a pris trop de ressources.

## Mesures et coûts

Sur les projets de mobilité, 1 413 annonces, 1 371 confirmations, 16 contradictions et 26 crédits sans observation complète. Le total des confirmations du journal inclut la lecture partielle signalée. Huit suites d'au moins deux gestes sont interrompues avant leur terme et hors crédit. Seize formes distinctes sont citées par K dans les traces générales. Une citation seule ne mesure aucune causalité. Les décisions et révisions du direct à connaissances égales et de la permutation concordent. Temps en millisecondes sous charge, pointes au-delà de deux secondes. La réduction des arêtes débitées ne démontre pas une baisse du coût CPU.

| Départ | Niv. | Gestes | Occasions | Recherches | Développements | Transitions | Suites reprises | Confirmés | Démentis | Non mesurés | Autre issue prévue | Arrêt |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| SS02 | 2 | 51 | 52 | 4 | 67353 | 270100 | 49 | 49 | 0 | 2 | 0 | development-budget |
| SS03 | 0 | 16 | 17 | 2 | 60000 | 244876 | 15 | 15 | 1 | 0 | 1 | development-budget |
| SS04 | 6 | 259 | 260 | 11 | 84382 | 351906 | 253 | 253 | 0 | 6 | 0 | development-budget |
| SS05 | 6 | 281 | 282 | 10 | 11168 | 61650 | 275 | 275 | 0 | 6 | 0 | abstention |
| SS06 | 0 | 0 | 1 | 1 | 47258 | 283593 | 0 | 0 | 0 | 0 | 0 | surface-budget |
| SS07 | 8 | 567 | 567 | 25 | 34262 | 219275 | 555 | 555 | 4 | 8 | 0 | end |
| SS08 | 3 | 172 | 173 | 14 | 52494 | 278155 | 164 | 165 | 4 | 3 | 1 | search-budget |
| SS09 | 1 | 58 | 59 | 4 | 49792 | 348650 | 56 | 56 | 1 | 1 | 1 | surface-budget |
| SS10 | 0 | 5 | 6 | 8 | 25506 | 174064 | 1 | 1 | 4 | 0 | 1 | search-budget |
| SS18 | 0 | 4 | 5 | 3 | 44960 | 270796 | 2 | 2 | 2 | 0 | 2 | surface-budget |

| Bras | Niv. A | Niv. B | Jeux | Niv. | Gestes | Départs actifs | Max branches | Recherches | Développements | Arêtes débitées | CPU ms | Médiane ms | p95 ms | Max ms | Processus Kio |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| model | 32 | 46 | 9 | 78 | 2265 | 17 | 29 | 183 | 502970 | 7014904 | 59230 | 8.885 | 17.837 | 2043.493 | 994100 |
| prior | 29 | 46 | 8 | 75 | 2037 | 17 | 29 | 167 | 510300 | 8028605 | 54325 | 8.348 | 17.224 | 2054.854 | 1016804 |
| initial | 31 | 46 | 8 | 77 | 2160 | 17 | 29 | 176 | 530908 | 7025897 | 57472 | 8.683 | 17.601 | 2081.73 | 1016804 |
| compact | 31 | 46 | 8 | 77 | 2160 | 17 | 29 | 176 | 529716 | 7025982 | 57638 | 8.656 | 17.339 | 2327.756 | 1016804 |
| present | 31 | 46 | 8 | 77 | 2154 | 17 | 29 | 179 | 528990 | 7024147 | 58391 | 8.661 | 17.957 | 2077.584 | 1016804 |
| inherited | 32 | 46 | 9 | 78 | 2265 | 17 | 29 | 183 | 502970 | 7013073 | 59504 | 8.609 | 17.365 | 2067.779 | 994100 |
| direct | 32 | 46 | 9 | 78 | 2265 | 17 | 29 | 183 | 502970 | 7014904 | 56577 | 8.515 | 16.846 | 2137.086 | 994100 |
| permuted | 32 | 46 | 9 | 78 | 2265 | 17 | 29 | 183 | 502970 | 7014904 | 59783 | 9.343 | 18.28 | 1917.219 | 1016804 |
| first | 25 | 35 | 7 | 60 | 1779 | 17 | 29 | 166 | 490194 | 6212103 | 49075 | 8.675 | 17.094 | 1976.504 | 1016804 |
| fixed | 31 | 46 | 8 | 77 | 2160 | 17 | 29 | 176 | 529558 | 7028160 | 56752 | 8.471 | 16.85 | 2043.457 | 1016804 |
| separated | 31 | 46 | 8 | 77 | 2154 | 17 | 29 | 181 | 527788 | 7024226 | 61815 | 8.818 | 17.644 | 2163.805 | 1016804 |
| together | 31 | 46 | 8 | 77 | 2154 | 17 | 29 | 180 | 527789 | 7024226 | 59951 | 8.502 | 17.469 | 1973.036 | 994100 |
| local | 31 | 46 | 8 | 77 | 2154 | 17 | 29 | 180 | 527789 | 7024226 | 61267 | 8.577 | 17.58 | 2127.762 | 994100 |
| paid | 31 | 46 | 8 | 77 | 2160 | 17 | 29 | 186 | 529678 | 7034820 | 61523 | 8.796 | 17.463 | 2084.957 | 1016804 |
| exposed | 31 | 46 | 8 | 77 | 2221 | 17 | 29 | 184 | 510915 | 7024226 | 61221 | 8.757 | 17.785 | 2096.813 | 1016804 |
| refused | 31 | 46 | 8 | 77 | 2221 | 17 | 29 | 184 | 510913 | 7024226 | 58190 | 8.612 | 17.154 | 2122.465 | 1016804 |
| characters | 29 | 46 | 8 | 75 | 2078 | 17 | 29 | 172 | 490491 | 8029693 | 53158 | 8.422 | 16.845 | 2136.577 | 978044 |
| tariff | 29 | 46 | 8 | 75 | 2078 | 17 | 29 | 172 | 490491 | 8029693 | 53860 | 8.449 | 16.835 | 2113.941 | 1016804 |
| forget | 20 | 46 | 8 | 66 | 1563 | 17 | 29 | 156 | 520325 | 6179024 | 48954 | 7.77 | 17.799 | 2066.101 | 979564 |
| unread | 31 | 46 | 8 | 77 | 2143 | 17 | 29 | 180 | 530309 | 7022395 | 59844 | 8.625 | 17.778 | 2080.484 | 994100 |

364 tests communs réussis, dont quatre contrôles sur cette archive. L'assemblage a utilisé les chemins de sortie et d'entrée indiqués par le protocole dans un répertoire de travail à part. Commandes de vérification de l'archive conservée et du registre avec Node 24.

```sh
node --max-old-space-size=7400 scripts/unified/crossing-realization-verdict.mjs
node --test --test-concurrency=3 tests/unified/common-*.test.mjs
node scripts/unified/distillation-register.mjs
```