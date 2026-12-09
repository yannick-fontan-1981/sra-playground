# Candidate E — contrôle des reçus et des parcours

Source mesurée : `d634ed055be4d381f9fcf57d31f436cc0c84a3a8`. Référence : `0fd59fb43e7c613a619e1eee74c2c8197c44210c`.

[Run GitHub 48378843208](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48378843208). Contrôle effectué le 9 décembre 2026. Run terminé à 19:54:09 UTC : **failure**, uniquement parce que la qualification des formulations reste ouverte. Les contrôles de parcours, d’intégrité et de continuité passent.

## Résultats acquis

Les 26 lots ont terminé. **109 jeux / 708 niveaux terminés, 19 768 actions, cinq récupérations**. Les 29 archives (inventaire, continuité et rapport inclus) concordent avec les SHA256 et tailles donnés par GitHub ; les 130 membres des lots concordent avec leurs reçus. Toutes les sources mesurées sont propres au SHA E et tous les budgets sont ceux de l’inventaire figé.

- **KA59 : 7/7 niveaux, 311 actions** ; par niveau : 15, 43, 37, 38, 20, 51, 107.
- **ESCT : 6/6 niveaux, 118 actions** ; par niveau : 16, 17, 21, 22, 17, 25. Niveau 6 : **15 667 ms actifs**, plafond original de 18 000 ms.
- **708/708 préfixes de niveau**, **109/109 traces intégrales de commandes et retours publics** et **109/109 traces d’événements** sont identiques à la référence `0fd59fb4` conservée par le rapport C vérifié. Le rapport GitHub final a aussi vérifié les reçus bruts de référence et confirme zéro parcours modifié ou incomparable.

La réussite des parcours ne vaut pas admission des explications. Le gel E conserve **19 031 raisons composées**, **737 raisons composées absentes** et **zéro raison admise en blanc**. Les 737 absences concernent le contenu dynamique et ne disent pas que le texte hérité est absent. Les cinq récupérations sont conservées comme lacunes de qualification. Les admissions FT09 postérieures au gel restent séparées.

## Continuité et verdict final

Le job protégé `148572136077` termine avec le code 0 au même SHA E. L’archive `16329821251` est vérifiée par SHA256 et taille. **SS10 L1–L5 : cinq victoires, 307 actions**, soit 73, 114, 62, 40 et 18. Le témoin ESCT répète aussi les six victoires et 118 actions.

Le rapport final `16329786065` (SHA256 `4fe374f365b445c83f49ee42e1ae503be7ff350e3dfc3fc07653c05fa572cda8`) confirme zéro problème d’intégrité, zéro jeu changé et zéro jeu incomparable. Les trois portes qui restent ouvertes sont `candidate_action_qualification`, `candidate_recovery_qualification` et `channel_qualification_not_verified`. Aucun échec de jeu n’explique la conclusion rouge du workflow.

## Trois champs du gel E

L’index complet a recompté les **19 773 opérations** (actions et récupérations). Ces chiffres décrivent le registre figé E, avant les admissions FT09 postérieures.

| Champ | Blanc | Orange hérité | Absence affichée | Texte composé en attente |
| --- | ---: | ---: | ---: | ---: |
| Why | 0 | 19 773 | 0 | 19 036 |
| Check | 0 | 19 768 | 5 | 1 881 |
| Observed | 0 | 19 768 | 5 | 19 773 |

Les cinq absences affichées dans Check/Observed sont celles des récupérations sans héritage disponible. La présence du composé ne vaut pas admission. Les observations génériques restent comptées comme textes candidats, sans crédit de clarté. Les index par jeu conservent les trois textes, les faits et les références exactes. Le lecteur utilise une adaptation d’entrée gzip pour les seuls caches de variantes ; leurs octets décompressés sont vérifiés contre les mêmes empreintes originales.

## Chronométrie

Pic de **19 jobs de lots** et de **19 rejeux natifs simultanés**. Durée cumulée des rejeux E : **7 361,395 secondes** (2 h 02 min 41,395 s). Les temps muraux des jeux totalisent 6 664,430 secondes ; la différence inclut la préparation et la terminaison des processus de lot. Dernier job de lot terminé à 19:09:50 UTC. Le contrôle de continuité a duré **54 min 02 s**. L’intervalle entre inventaire et contrôle final est de **3 670,167 s** (61 min 10,167 s), selon le rapport officiel ; le workflow complet a duré **62 min 54 s**.

## Périmètre par jeu

| Jeu | Niveaux | Actions | Why dynamique absent | Préfixes référence |
| --- | ---: | ---: | ---: | --- |
| AMZE | 6/6 | 34 | 0 | identiques |
| AR25 | 8/8 | 255 | 0 | identiques |
| AS66 | 9/9 | 161 | 0 | identiques |
| BP35 | 9/9 | 397 | 0 | identiques |
| CASC | 6/6 | 95 | 0 | identiques |
| CATL | 6/6 | 48 | 0 | identiques |
| CATR | 6/6 | 121 | 1 | identiques |
| CAVA | 6/6 | 83 | 0 | identiques |
| CD82 | 6/6 | 111 | 0 | identiques |
| CGWL | 6/6 | 167 | 0 | identiques |
| CLRS | 6/6 | 84 | 0 | identiques |
| CN04 | 6/6 | 240 | 0 | identiques |
| COLM | 6/6 | 103 | 0 | identiques |
| COMB | 6/6 | 90 | 0 | identiques |
| CONN | 6/6 | 66 | 0 | identiques |
| CRAF | 6/6 | 106 | 0 | identiques |
| CWSE | 6/6 | 195 | 0 | identiques |
| DAME | 6/6 | 65 | 0 | identiques |
| DC22 | 6/6 | 630 | 0 | identiques |
| DICO | 6/6 | 71 | 0 | identiques |
| DNOI | 6/6 | 59 | 0 | identiques |
| ELAS | 6/6 | 268 | 0 | identiques |
| ESCT | 6/6 | 118 | 101 | identiques |
| ETAG | 6/6 | 274 | 0 | identiques |
| EVAS | 6/6 | 86 | 0 | identiques |
| FITE | 6/6 | 64 | 0 | identiques |
| FOGW | 6/6 | 173 | 0 | identiques |
| FT09 | 6/6 | 75 | 0 | identiques |
| FUIT | 6/6 | 190 | 0 | identiques |
| G50T | 7/7 | 301 | 0 | identiques |
| GABA | 6/6 | 447 | 0 | identiques |
| GARE | 6/6 | 56 | 56 | identiques |
| GIGO | 6/6 | 70 | 0 | identiques |
| GLOB | 6/6 | 79 | 2 | identiques |
| GMAP | 6/6 | 69 | 0 | identiques |
| GORI | 6/6 | 46 | 32 | identiques |
| GRAV | 6/6 | 80 | 0 | identiques |
| GRIL | 6/6 | 74 | 71 | identiques |
| HANO | 4/4 | 60 | 0 | identiques |
| HOLE | 6/6 | 78 | 0 | identiques |
| HPDL | 6/6 | 54 | 0 | identiques |
| ISOS | 6/6 | 33 | 0 | identiques |
| KA59 | 7/7 | 311 | 11 | identiques |
| KATA | 6/6 | 144 | 0 | identiques |
| KEYD | 6/6 | 153 | 0 | identiques |
| KLOT | 6/6 | 100 | 100 | identiques |
| LF52 | 10/10 | 713 | 8 | identiques |
| LIFE | 6/6 | 139 | 0 | identiques |
| LKEY | 6/6 | 119 | 0 | identiques |
| LOGI | 6/6 | 30 | 0 | identiques |
| LP85 | 8/8 | 189 | 0 | identiques |
| LS19 | 8/8 | 332 | 0 | identiques |
| LS20 | 7/7 | 393 | 0 | identiques |
| M0R0 | 6/6 | 210 | 0 | identiques |
| MEMO | 6/6 | 60 | 0 | identiques |
| MIND | 6/6 | 93 | 0 | identiques |
| MOTO | 6/6 | 57 | 57 | identiques |
| ONDE | 6/6 | 44 | 0 | identiques |
| PIPE | 6/6 | 84 | 1 | identiques |
| POLA | 6/6 | 40 | 0 | identiques |
| PORT | 6/6 | 116 | 0 | identiques |
| PRTL | 6/6 | 108 | 100 | identiques |
| R11L | 6/6 | 97 | 97 | identiques |
| RE86 | 8/8 | 561 | 0 | identiques |
| RECR | 6/6 | 134 | 0 | identiques |
| REGN | 6/6 | 132 | 2 | identiques |
| REWI | 6/6 | 31 | 0 | identiques |
| RSWP | 6/6 | 110 | 0 | identiques |
| S5I5 | 8/8 | 252 | 0 | identiques |
| SB26 | 8/8 | 124 | 0 | identiques |
| SC25 | 6/6 | 153 | 0 | identiques |
| SELE | 6/6 | 117 | 0 | identiques |
| SEQN | 6/6 | 46 | 0 | identiques |
| SERI | 6/6 | 54 | 0 | identiques |
| SIGN | 6/6 | 271 | 0 | identiques |
| SK48 | 8/8 | 348 | 0 | identiques |
| SKBN | 6/6 | 109 | 0 | identiques |
| SMLP | 6/6 | 59 | 0 | identiques |
| SNAR | 6/6 | 163 | 0 | identiques |
| SP80 | 6/6 | 110 | 0 | identiques |
| SPOR | 6/6 | 121 | 0 | identiques |
| SS01 | 8/8 | 444 | 0 | identiques |
| SS02 | 8/8 | 546 | 0 | identiques |
| SS03 | 8/8 | 491 | 0 | identiques |
| SS04 | 8/8 | 443 | 0 | identiques |
| SS05 | 8/8 | 393 | 0 | identiques |
| SS06 | 8/8 | 405 | 0 | identiques |
| SS07 | 8/8 | 549 | 0 | identiques |
| SS08 | 8/8 | 463 | 0 | identiques |
| SS09 | 8/8 | 739 | 0 | identiques |
| STCK | 6/6 | 52 | 0 | identiques |
| SU15 | 9/9 | 122 | 0 | identiques |
| SWCH | 6/6 | 198 | 0 | identiques |
| SYME | 6/6 | 78 | 0 | identiques |
| TEQU | 6/6 | 106 | 0 | identiques |
| THER | 6/6 | 47 | 0 | identiques |
| TICT | 6/6 | 58 | 0 | identiques |
| TN36 | 7/7 | 138 | 0 | identiques |
| TR87 | 6/6 | 199 | 0 | identiques |
| TRCP | 6/6 | 240 | 0 | identiques |
| TRIA | 6/6 | 119 | 0 | identiques |
| TU93 | 9/9 | 205 | 0 | identiques |
| UPST | 6/6 | 72 | 41 | identiques |
| VALV | 6/6 | 57 | 57 | identiques |
| VC33 | 7/7 | 192 | 0 | identiques |
| VOIS | 6/6 | 196 | 0 | identiques |
| WA30 | 9/9 | 613 | 0 | identiques |
| WEAV | 6/6 | 199 | 0 | identiques |
| ZIPP | 6/6 | 101 | 0 | identiques |

## Contrôles encore ouverts

- Revue éditoriale des trois champs ; leurs compteurs historiques E sont acquis ci-dessus, sans transfert automatique vers la version livrée. Les notes historiques et les deux notes natives E déjà publiées restent inchangées par cet audit.
- Qualification indépendante de chaque formulation et de sa preuve, y compris pour les cinq récupérations. Les portes rouges du rapport sont des lacunes éditoriales ; les reçus, les parcours, la continuité et le témoin SS10 sont contrôlés et terminés.

Le JSON associé conserve les empreintes, budgets, temps, résultats par niveau, identifiants d’archive et limites de comparaison.
