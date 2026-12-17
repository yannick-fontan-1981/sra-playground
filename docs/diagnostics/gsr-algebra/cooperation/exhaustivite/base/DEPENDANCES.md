# B3 · Dépendances des constructions proposées

[Bilan](README.md) · [Définitions](OPERATIONS.md) · [443 questions](CARTE.md)

Les dépendances vont des entrées vers le résultat. Pour chaque opération, la portée compte une seule fois chaque question qui l’appelle en direct ou par un détour. Les colonnes ne sont pas additives. Retirer une opération invalide ces constructions tant qu’on ne les remplace pas. Ce calcul ne prouve pas que leur résultat est impossible par une autre voie.

| Opération | Type | Appelle | Utilisée par | Questions directes | Portée |
|---|---|---|---|---:|---:|
| nom | S | — | fait · egal · barre · terme | 1 | 436 |
| fait | S | nom | joint · filtre · inclut · ouvert · archive | 2 | 386 |
| egal | B | nom | unique · injectif · substitue | 5 | 69 |
| barre | B | nom | non · et · ou · si · existe | 0 | 386 |
| non | D | barre | et · ou · si · existe · tous · moins · separe · ouvert · stable · ordre | 2 | 386 |
| et | D | non · barre | unique · joint · filtre · equiv · sur · ouvert | 4 | 374 |
| ou | D | non · barre | ferme · atteint · victoire | 5 | 57 |
| si | D | barre · non | unique · inclut · commun · injectif · quotient · concept | 5 | 209 |
| existe | D | barre · non | tous · unique · compose · commun · contre · separe · victoire · ordre · poids | 9 | 334 |
| tous | D | non · existe | unique · inclut · commun · injectif · quotient · concept | 9 | 215 |
| unique | D | existe · et · tous · si · egal | affecte · morphisme | 3 | 34 |
| joint | D | fait · et | moins · compose · separe · injectif · quotient · ordre · poids · unifie · contraste | 42 | 324 |
| filtre | D | fait · et | compatible · temoins · ordre · rappel | 17 | 213 |
| moins | D | joint · non | contre · coupe · rappel · revise · contraste | 15 | 129 |
| compose | D | joint · existe | image · avant · ferme | 12 | 133 |
| inclut | D | tous · si · fait | equiv · residu · sur · compatible · sous · morphisme | 15 | 181 |
| equiv | D | inclut · et | — | 13 | 13 |
| residu | D | inclut | — | 2 | 2 |
| image | D | compose | cause · simule | 11 | 69 |
| avant | D | compose | sur · atteint | 4 | 26 |
| sur | D | avant · inclut · et | commun · victoire | 1 | 15 |
| commun | D | sur · tous · si · existe | politique | 2 | 11 |
| contre | D | existe · moins | cherche | 24 | 55 |
| compatible | D | filtre · inclut | affecte · bayes · reduire · revise · branche · diagnostic · plan · transfert · interprete | 43 | 142 |
| separe | D | existe · joint · non | sonde | 3 | 9 |
| injectif | D | tous · si · joint · egal | affecte | 4 | 32 |
| quotient | D | joint · tous · si | aligne | 20 | 41 |
| ouvert | D | fait · non · et | — | 3 | 3 |
| fixe | E | — | ferme · atteint · victoire · stable · engendre | 11 | 70 |
| liste | E | — | temoins · sous · affecte · morphisme · cherche · engendre · simule | 16 | 136 |
| pli | E | — | calcule | 0 | 95 |
| terme | E | nom | preuve · substitue · cherche · engendre · interprete | 16 | 156 |
| trace | E | — | archive | 0 | 113 |
| lire | A | — | observe | 0 | 25 |
| agir | A | — | essai | 0 | 10 |
| mesure | A | — | calcule · borne | 1 | 118 |
| loi | A | — | cause | 1 | 14 |
| langue | A | — | interprete | 0 | 23 |
| axiomes | A | — | borne · preuve | 0 | 100 |
| controle | A | — | arbitre | 0 | 13 |
| temoins | M | liste · filtre | concept | 1 | 3 |
| ferme | M | fixe · ou · compose | coupe · origine | 10 | 42 |
| atteint | M | fixe · avant · ou | — | 7 | 7 |
| victoire | M | fixe · sur · ou · existe | — | 3 | 3 |
| stable | M | fixe · non | — | 8 | 8 |
| ordre | M | filtre · non · existe · joint | sous · optimise · invente · plan · arbitre | 16 | 98 |
| sous | M | liste · ordre · inclut | coupe · diagnostic | 6 | 16 |
| affecte | M | liste · compatible · unique · injectif | aligne | 7 | 29 |
| morphisme | M | liste · inclut · unique | — | 2 | 2 |
| aligne | M | affecte · quotient | transfert | 14 | 22 |
| coupe | M | sous · moins · ferme | — | 1 | 1 |
| calcule | M | pli · mesure | poids · optimise | 50 | 95 |
| poids | M | calcule · joint · existe | bayes | 29 | 34 |
| bayes | M | poids · compatible | — | 5 | 5 |
| optimise | M | ordre · calcule | — | 15 | 15 |
| borne | M | mesure · axiomes | — | 37 | 37 |
| preuve | M | terme · axiomes | — | 77 | 77 |
| substitue | M | terme · egal | unifie · reduire | 20 | 28 |
| unifie | M | substitue · joint | — | 5 | 5 |
| reduire | M | substitue · compatible | — | 3 | 3 |
| cherche | M | liste · contre · terme | invente | 7 | 33 |
| invente | M | cherche · ordre | apprend | 11 | 26 |
| engendre | M | fixe · liste · terme | — | 3 | 3 |
| concept | M | temoins · tous · si | — | 2 | 2 |
| archive | M | trace · fait | origine · rappel · branche · observe · audit | 22 | 113 |
| origine | M | archive · ferme | revise | 18 | 32 |
| rappel | M | archive · filtre · moins | transfert | 16 | 24 |
| revise | M | origine · compatible · moins | — | 15 | 15 |
| branche | M | archive · compatible | — | 8 | 8 |
| observe | M | lire · archive | essai | 15 | 25 |
| essai | M | agir · observe | — | 10 | 10 |
| cause | M | loi · image | — | 13 | 13 |
| contraste | M | joint · moins | apprend · audit | 19 | 45 |
| apprend | M | invente · contraste | — | 15 | 15 |
| diagnostic | M | sous · compatible | — | 9 | 9 |
| simule | M | liste · image | plan | 18 | 45 |
| plan | M | simule · compatible · ordre | sonde · politique | 12 | 27 |
| sonde | M | separe · plan | — | 6 | 6 |
| transfert | M | rappel · aligne · compatible | — | 8 | 8 |
| politique | M | plan · commun | — | 9 | 9 |
| arbitre | M | controle · ordre | — | 13 | 13 |
| audit | M | archive · contraste | — | 14 | 14 |
| interprete | M | langue · terme · compatible | — | 23 | 23 |

## Repères appelant directement chaque opération

- **nom** · A01
- **fait** · A01, A03
- **egal** · E01, H01, Q01, AB02, E15-03
- **non** · E14-04, E22-04
- **et** · E02, G03, N03, P02
- **ou** · E02, E07, I04, E3-01, E15-03
- **si** · E06, P03, E2-04, E4-12, E7-04
- **existe** · C05, D02, E03, E04, G02, E2-01, E4-02, E4-13, E25-03
- **tous** · E04, P03, V07, E2-04, E4-01, E4-02, E4-13, E7-04, E14-07
- **unique** · E12-09, E21-02, E21-04
- **joint** · A04, B05, C05, C06, C07, D02, E01, E03, E07, G04, H01, H05, H07, I01, I04, J03, N01, P01, Q01, R03, S09, U03, V06, W07, Y01, Y06, Z06, AA09, E2-04, E2-08, E4-01, E8-05, E11-08, E13-09, E14-02, E14-04, E14-07, E14-12, E15-04, E21-02, E23-01, E25-03
- **filtre** · A04, D10, F03, F08, G02, H05, H10, I02, M04, Y08, Z12, AA07, E5-03, E8-02, E11-11, E22-07, E24-04
- **moins** · A07, B05, E09, F04, G03, H07, J02, J08, O05, R10, X03, Z06, E14-03, E14-14, E25-01
- **compose** · H06, I07, S01, U07, E5-09, E6-04, E6-12, E14-11, E15-14, E19-03, E20-13, E21-03
- **inclut** · E06, H07, P08, U03, X04, E2-07, E2-08, E3-02, E4-12, E14-03, E15-13, E15-15, E16-10, E22-05, E25-10
- **equiv** · A09, E06, I07, E2-10, E4-03, E5-09, E6-04, E6-12, E14-11, E15-04, E20-06, E21-03, E21-05
- **residu** · E3-07, E21-12
- **image** · J02, J03, M10, P04, R02, S09, Y04, E4-05, E12-13, E21-05, E23-05
- **avant** · D06, P03, R01, S09
- **sur** · U07
- **commun** · K03, E6-09
- **contre** · C04, F06, L08, M01, M04, N04, O10, P09, S07, U08, V07, V08, X06, X07, E5-05, E6-07, E8-08, E13-08, E14-12, E15-08, E15-13, E24-02, E25-04, E25-08
- **compatible** · B04, B06, C01, C02, C08, D05, F02, I06, J06, K01, L01, M01, O01, O03, Q04, Q06, R06, U04, V02, Y02, Y04, Z11, E2-01, E4-04, E4-05, E5-02, E5-05, E6-07, E11-13, E13-11, E14-05, E15-02, E15-03, E16-08, E21-04, E22-01, E22-13, E23-07, E24-01, E25-02, E26-03, E26-07, E26-31
- **separe** · K08, P05, E5-15
- **injectif** · AA06, E2-13, E19-07, E25-08
- **quotient** · B09, C07, G06, H08, I08, N04, N05, N08, S06, S07, V08, E4-06, E6-05, E11-05, E14-15, E20-02, E21-01, E21-06, E25-04, E26-07
- **ouvert** · E05, F08, K02
- **fixe** · E07, E09, J08, M07, Q04, X06, E3-11, E4-01, E4-03, E15-04, E23-10
- **liste** · C01, G10, M01, N04, Q06, R06, T07, V08, Z11, E2-01, E4-02, E4-03, E14-05, E23-12, E25-02, E25-04
- **terme** · A06, D09, G09, L07, M06, N03, N09, U06, Z03, AB01, E2-11, E7-01, E7-10, E8-05, E21-09, E21-11
- **mesure** · A08
- **loi** · E5-01
- **temoins** · G02
- **ferme** · A07, B01, E11, H01, R02, W06, E2-07, E8-03, E11-14, E23-01
- **atteint** · I09, P04, R10, E2-06, E5-15, E13-16, E15-15
- **victoire** · R09, T09, Y05
- **stable** · I08, I09, N08, P08, R09, E2-06, E3-11, E4-06
- **ordre** · C01, F07, G01, I01, L01, M05, S06, S10, U04, Y05, Y07, AA05, E3-04, E5-14, E11-10, E25-04
- **sous** · F06, J07, Q06, X07, E6-02, E23-10
- **affecte** · C04, P01, Q02, Q03, Q05, Q08, E8-08
- **morphisme** · V06, E4-07
- **aligne** · B03, B05, C03, H04, H08, H09, O02, O03, O05, O06, O07, AA04, AA06, E6-02
- **coupe** · H02
- **calcule** · G01, G05, G06, G07, G08, G09, G10, H04, H06, H10, I03, I06, J01, J10, N07, P02, Q07, R07, T08, W01, Y07, Z09, AB03, AB05, E5-12, E7-08, E8-10, E11-02, E11-03, E11-05, E11-08, E11-09, E11-13, E12-02, E12-06, E12-08, E12-15, E14-02, E19-01, E19-02, E19-03, E19-08, E20-07, E20-12, E21-06, E21-07, E23-05, E23-10, E24-01, E26-07
- **poids** · G04, R09, W04, Z10, AB06, AB08, E2-10, E5-03, E5-07, E6-06, E8-03, E15-07, E15-08, E20-02, E20-03, E20-04, E20-05, E20-06, E20-07, E20-09, E23-04, E23-07, E23-12, E24-02, E24-03, E24-04, E24-06, E26-03, E26-18
- **bayes** · K05, K06, T02, E22-11, E23-08
- **optimise** · D07, F09, K07, L07, P07, Q05, Q08, Q09, T02, T06, E4-04, E5-12, E19-10, E25-05, E26-03
- **borne** · G05, J09, K07, S05, T08, Z07, AB07, E5-02, E11-10, E11-11, E12-02, E12-03, E12-05, E12-06, E12-07, E12-08, E12-10, E12-11, E12-13, E12-14, E12-15, E15-14, E16-07, E19-07, E20-03, E20-04, E20-05, E20-09, E20-10, E20-12, E20-13, E20-14, E21-13, E21-15, E23-05, E24-06, E26-18
- **preuve** · E08, E10, E12, G07, G08, H11, K08, N09, Q07, S05, U06, U09, X05, Z04, Z05, Z06, Z08, E2-13, E3-10, E4-07, E4-12, E4-13, E5-11, E7-02, E7-03, E7-04, E7-07, E7-08, E7-10, E11-02, E11-03, E11-09, E11-14, E12-03, E12-05, E12-07, E12-09, E12-10, E12-11, E12-14, E14-07, E14-09, E14-10, E14-11, E14-15, E15-02, E15-03, E15-11, E16-07, E19-01, E19-02, E19-05, E19-08, E19-09, E19-10, E20-08, E20-09, E20-10, E20-14, E21-02, E21-03, E21-04, E21-05, E21-06, E21-07, E21-08, E21-09, E21-11, E21-12, E21-13, E21-15, E23-03, E23-04, E25-06, E25-09, E26-18, E26-31
- **substitue** · A09, E11, H11, M06, M09, O01, Q03, R05, U01, U02, V05, Z05, E3-01, E3-08, E7-01, E7-07, E13-14, E25-06, E25-09, E26-31
- **unifie** · A02, A08, E08, Q07, E8-10
- **reduire** · U09, Z08, E3-10
- **cherche** · B06, M07, P05, U05, U08, E3-02, E5-11
- **invente** · B08, K09, L04, N01, N02, N06, N07, T05, Z04, E7-02, E25-08
- **engendre** · E25-01, E25-05, E25-10
- **concept** · E3-03, E3-04
- **archive** · A05, A06, C06, C07, D03, D10, F09, I02, N02, N07, S06, S09, V05, W09, AA01, AB02, E2-11, E8-02, E13-10, E16-10, E20-08, E22-09
- **origine** · D07, F01, F05, L06, M09, W03, W06, W07, X05, AA01, AA02, AA03, AB06, E7-03, E14-14, E15-07, E15-11, E22-02
- **rappel** · D01, D05, D06, D08, I05, O02, X08, Z02, AA02, AA03, AA04, AA05, AA08, AB07, AB09, E13-05
- **revise** · D08, D09, F02, F03, F05, F07, L02, M08, R08, V01, V03, AA10, AB10, E8-01, E13-04
- **branche** · E12, L02, V01, V04, Y03, E13-03, E13-12, E16-08
- **observe** · B01, B02, B03, B04, B06, B07, B08, B09, K05, S02, S08, T05, X01, X09, E5-01
- **essai** · J11, M03, T03, T04, T07, T08, U01, X02, AA10, AB08
- **cause** · I05, J04, J05, J06, J07, N06, V03, E5-05, E6-02, E6-05, E6-06, E6-07, E24-03
- **contraste** · B04, B07, D03, F02, J01, J05, J11, L06, M02, P06, S02, T03, T07, V02, X01, X08, AA08, AB04, E23-12
- **apprend** · B02, D04, F04, I03, J02, J10, M03, M05, M08, M10, P06, U02, W08, Z03, Z10
- **diagnostic** · F09, J04, K09, L03, L05, Q09, W03, W05, AB01
- **simule** · C02, C03, C08, J09, L04, L08, N05, O04, S03, S07, U01, U05, X09, Y02, Z07, E5-07, E14-05, E23-03
- **plan** · H03, O08, P09, R03, R05, R07, R08, S08, S10, S11, W02, Y01
- **sonde** · M03, T01, T05, T06, T09, V04
- **transfert** · O04, O08, O09, O10, AA07, AA09, E6-06, E6-09
- **politique** · K04, R04, T02, T04, Y03, Y06, E14-09, E14-10, E23-08
- **arbitre** · D10, P07, S03, S04, S11, T01, T09, W02, W05, W09, Y08, Z12, AB09
- **audit** · O09, S04, W01, W04, W08, X02, X03, X04, X09, AB03, AB04, AB05, AB08, AB10
- **interprete** · O07, Z01, Z02, Z09, E8-01, E13-03, E13-04, E13-05, E13-08, E13-09, E13-10, E13-11, E13-12, E13-14, E13-16, E22-01, E22-02, E22-04, E22-05, E22-07, E22-09, E22-11, E22-13
