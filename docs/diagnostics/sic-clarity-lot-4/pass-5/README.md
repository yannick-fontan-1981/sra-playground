# SIC · lot 4 · cinquième campagne

[Notes et décisions](review.md) · [256 actions comparées](examples.md) · [Chronologie AS66](controle.md) · [Contacts](contacts.md) · [Transformations](transformations.md) · [Transferts](transport.md) · [Longueur par famille](length.md) · [Rendu et certificats](playground.md)

La [campagne native](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48676243130) sur [c9ccd37c](https://github.com/yannick-fontan-1981/sra-playground/commit/c9ccd37ccd19d2802dbe173c186a628a284916d3) retrouve les 21 jeux, les 136 niveaux et les 3 882 commandes. Le témoin LS20, sept niveaux et 393 commandes, est compté à part. Les [dix groupes](receipts.json) démarrent au niveau 1 avec un seul worker par jeu. Leurs préfixes, les mouvements physiques, les budgets et les traces publiques concordent. Les anciens écarts de comptage des preuves par rapport au témoin F de PIPE (43) et GARE (25) sont identiques à la campagne 4. Aucun renvoi antérieur n’a été retiré. Sept choix de LS19 ajoutent le témoin de la sortie mémorisée.

## Ce qui change pour un lecteur

À A347 de GABA, les deux indicateurs n’ont pas la même largeur. C’est ce qui distingue les deux essais au même endroit. Le retour de LS19 A324 vérifie la cible mémorisée et le sens de rotation. L’approche et le contact de SS02 A9–12 sont maintenant reliés par le coût des deux gestes possibles. Les 35 Check A6–40 sont inchangés. À AS66 A2, deux formes ont des correspondances distinctes. L’hérité garde la précision fournie par l’animation en attendant que la version composée l’explique aussi.

| Champ | Proposés avant | Proposés après | Réservés après | Textes modifiés | Blancs visibles | Orange visibles |
|---|---:|---:|---:|---:|---:|---:|
| Why | 2 839 | 2 889 | 993 | 1 326 | 1 132 | 2 750 |
| Check | 3 684 | 3 704 | 178 | 29 | 1 370 | 2 512 |
| Observed | 2 953 | 2 958 | 924 | 16 | 3 | 3 879 |
| Ensemble | 9 476 | 9 551 | 2 095 | 1 371 | 2 505 | 9 141 |

Les trois compositions existent pour les 3 882 gestes. Les 1 371 changements de texte concernent 1 333 gestes distincts. Les 75 propositions supplémentaires donnent 82,01 % des 11 646 champs contre 81,37 % précédemment. Les 911 moments décisifs ont trois textes et des preuves. Les changements de structure des clauses modifient la détection de ces moments sur SS02 et GARE. La différence avec les 905 de la campagne 4 ne mesure pas six nouvelles réussites de jeu.

La revue associe des comparaisons exhaustives par script et une relecture des séquences prioritaires et des variantes. Le dossier de 256 actions présente l’hérité, le texte de la passe 4 et chaque nouvelle formulation avec la décision par champ. Les notes sont des estimations éditoriales internes. La reconduction de décisions sur les variantes comparables garde une part de jugement, surtout pour les longs trajets.

## Concision

Le nombre de Why au-dessus de 500 caractères passe de 502 à 367, une baisse de 26,9 %. WA30 passe de 127 à 57, ZIPP de 96 à 45, LS19 de 52 à 41 et S5I5 de 33 à 30. ZIPP A69 passe de 871 à 721. GARE conserve 23 longues justifications et PORT 55. À GARE, localiser une charge peut demander quelques mots supplémentaires. Le plus long Why de l’ensemble est celui de GARE A33 avec 1 027 caractères. Le seuil est un signal de relecture.

## Contrôles

- Les 265 tests ciblés passent et le contrôle TypeScript aboutit sur les runners. Le typage local complet a été interrompu par manque de mémoire. Le rejeu initial d’AS66 a aussi identifié une variable hors portée et un échantillon absent, tous deux corrigés avant le gel. Les reçus définitifs remplacent les essais de développement interrompus.
- Le panneau Chromium parcourt les 11 646 champs. Le contrôle approfondi vérifie 360 gestes ciblés et huit renvois. Les journaux rapportent 368 lignes lues, 1 104 champs vérifiés avec le texte, le libellé et la couleur et 1 093 images comparées. Les liens cliqués concernent GRIL et PIPE. Les renvois LS19 vers A272 et A278 sont vérifiés dans les preuves natives.
- Les [certificats](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48678889610) ont été calculés hors production sur les journaux archivés. Les 629 retours historiques sont toujours orange, ainsi que 540 pertes nouvelles. Le registre commun et les autres lots restent intacts. Les 7 046 propositions encore orange doivent être qualifiées en commun.
- Les dix groupes occupent 14 min 57 s du début de la première tâche de rejeu à la dernière fin de tâche. Le pic est de huit groupes. Le cumul des durées des tâches, installations et Chromium compris, atteint 55 min 32 s. Les niveaux ont pris 19 min 58 s de temps actif cumulé, dont 2 min 39 s pour LS20.

## Reproduction

Exécuter depuis ce dossier avec Python 3, sans lancer les jeux de nouveau.

```sh
python3 verify.py
python3 verify.py AS66 1 2 3 4 91 95 99 103 110 126 127 147 153
python3 verify.py LS19 315 316 317 318 319 320 321 322 323 324
python3 qualification.py --historical --certificates > historical.jsonl
```

Les [décisions](decisions.json) ajoutent ou retirent des numéros aux propositions de la campagne précédente. Les [matrices](pairs/) stockent les différences avec la base post-fusion de la passe 3, les preuves supplémentaires et les empreintes des lignes natives. Le [contrôle](verify.py) reconstruit les phrases et les compare à la passe 4, vérifie les empreintes des matrices puis rapproche les couleurs des pages entières et des visites ciblées. Le [détail chiffré](summary.json) permet de cibler la prochaine revue. Les [artefacts](artifacts.json) identifient les journaux d’origine.

Aucune fusion vers main ni publication du site. Voir la [remise de branche](../progress.md).

Le fichier de ciblage conserve une position historique de SK48 hors des 21 jeux. Cette position ne figure dans aucun total. LS20 sert exclusivement de témoin de parcours.

## Continuité et remise

Les [30 tâches](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48676243019) ont réussi sur le gel. La [réconciliation](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48676243019/job/149627199761) retrouve exactement les 175 lignes du contrôle précédent, 27 jeux, 8 551 commandes et 4 945 poursuites. Les [empreintes et chronologies](continuity.json) couvrent 26 min 50 s du premier début enregistré au dernier contrôle. Le pic de continuité est de huit tâches avec 1 h 40 min 34 s cumulées, dont 1 h 29 min 53 s pour les groupes de rejeu. Les deux campagnes parallèles réunies ont atteint onze tâches simultanées, hors planification. Ces durées incluent les installations et les contrôles et restent distinctes du temps natif actif.

La [vérification distante](sync.json) confirme que main est intégralement inclus. Les seuls changements après le gel concernent les diagnostics et les workflows de contrôle. La référence de clôture et son contrôle sont accessibles depuis [progress.md](../progress.md).
