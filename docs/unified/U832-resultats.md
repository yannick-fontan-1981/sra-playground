# U832b — Une expérience de contact en deux temps

[Protocole](U832-protocole.md) · [Source gelée](https://github.com/yannick-fontan-1981/sra-playground/commit/73103d968cfa8dcb513913572996157ade339863) · [Preuves des 400 parcours](evidence/U832b-native.json.gz) · [Registre](distillation/registre.md)

Les dix bras du modèle isolé terminent chacun **15 jeux sur 40 et 109 niveaux sur 270**, sans écart de crédit par ouverture. 36 730 commandes vérifiées à partir de la première image. Aucun undo ni reset. A+B est un corpus de développement, distinct du pilote intact et de la qualification externe. Aucun droit nouveau, aucune mémoire du jury ni promotion.

## Trois décisions différentes

**SS10.** Au départ, deux signes discutés. La demande de comprendre un contact voisin de l’acteur renforce le contrôle de celui du haut. Geste 1, clic en (12,33) qui ne transfère pas la commande. Geste 2, clic en (12,45) qui la transfère. Les signes reçoivent des rôles différents. Sans le lien entre les questions (`unlinked`), les clics s’inversent et les gestes 3 à 6 sont identiques. La présence de la question suffit à changer le premier clic même sous observation seule.

Au geste 3, cinq lois d’action restent possibles. Les trois directions informatives laissent au pire 4, 3 et 4 possibilités. Le geste 3 du menu, vers la gauche, laisse les positions suivies intactes et en élimine deux. Le projet avait déjà prévu, sous cette réponse, le test vers la droite. La réception confirme les positions et les trois lois. Le moteur revérifie la signature des effets et choisit ce test. Il ne reste alors que la traction, au sein des lois proposées. Les deux gestes débitent 72 puis 12 transitions pour les alternatives, une enquête et deux essais. Si la suite préparée est oubliée à calcul payé, trois lois restent à cette étape. Si le nombre de lois éliminées perd son poids, le geste 3 va vers le haut et en conserve quatre.

Le geste 6 contredit ensuite l’état projeté. Une condition devient visible. Le prochain projet exige quatre supports pour la marche vers les deux marques, alors que le stock compte deux unités. L’exploration s’épuise après 37 494 développements de cette décision. L’identification de l’effet d’un acteur ne règle donc pas la préparation du passage.

**SS03.** Sur [ce succès](distillation/SS03.md#u832), le bras `adjacent` dépense un geste pour distinguer des lois. Le premier geste du témoin les départage déjà en chemin. Les 494 commandes suivantes et leurs retours sont identiques. Le gain d’information ne justifie pas ici une interruption.

**SS08.** Le même élargissement change le geste 24. Deux expériences puis un retour à la position antérieure précèdent les 150 gestes finaux communs. Le calcul passe de 52 288 à 30 350 développements et de 589 228 à 475 385 arêtes, les gestes de 173 à 176. Le modèle conserve trois crédits. Cette économie de recherche a un coût d’action.

## Mesures par bras

Le coût inclut la recherche et la vérification. Une arête débitée peut aussi payer une comparaison, une lecture ou un calcul de distance. Une question désigne ici une décision portant le besoin de départager les effets, même quand une autre obligation passe en premier. Une suite désigne la seconde mesure d’une enquête déjà engagée.

| Bras | Gestes | Questions | Mesures jouées | Suites | Lois isolées par ces mesures | Développements | Arêtes débitées | CPU pilote en ms |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| model | 3673 | 31 | 2 | 1 | 1 | 433139 | 10110375 | 61986 |
| prior | 3671 | 0 | 0 | 0 | 0 | 433429 | 10106366 | 62157 |
| observe | 3671 | 30 | 0 | 0 | 0 | 433325 | 10110375 | 60438 |
| unlinked | 3673 | 31 | 2 | 1 | 1 | 433137 | 10110375 | 61200 |
| myopic | 3672 | 31 | 1 | 0 | 0 | 433253 | 10110375 | 61673 |
| equal | 3674 | 33 | 1 | 0 | 0 | 431441 | 10110375 | 59376 |
| unexplained | 3673 | 31 | 2 | 1 | 1 | 433139 | 10110375 | 58582 |
| adjacent | 3677 | 34 | 6 | 3 | 2 | 411109 | 9997725 | 59547 |
| direct | 3673 | 31 | 2 | 1 | 1 | 433139 | 10110375 | 61221 |
| permuted | 3673 | 31 | 2 | 1 | 1 | 433139 | 10110375 | 61816 |

Trente et une occasions sur neuf jeux pour le modèle principal, puis deux expériences jouées sur une seule ouverture. Une laisse l’état des corps intact. Le bras élargi active trois paires sur SS03, SS08 et SS10. Les six révisions concordent avec leurs prévisions, dont trois sans déplacement des corps. Le contrôle de population et l’ancienne politique d’arbitrage restent disponibles. Les quinze jeux terminés gardent tous leurs trajectoires sous `model`. [SS03](distillation/SS03.md#u832) est la seule réussite modifiée sous `adjacent`.

Le direct doté des mêmes hypothèses retrouve les commandes sur les quarante ouvertures, tout comme la permutation. Dix-huit formes de l’atlas apparaissent dans la politique principale. La comparaison comporte 394 décisions à plusieurs projets joués, contre 393. Maximum 29 branches sur 32, quatre coupures mesurées dans les deux cas. Temps relevés sur un seul passage concurrent. L’écart entre calcul équipé et atlas n’établit aucun avantage de vitesse. Aucune supériorité de l’index ni acquisition durable établie.

## Contrôles et poursuite

Le [protocole](U832-protocole.md) donne la campagne et les 73 tests de la source. Neuf tests ciblés à la remise, dont deux sur la comparaison des groupes de lois et le débit effectif des mesures. Le premier archivage prend `../u-lab/U832-matrix` en argument si le fichier de résultats est absent. La lecture des preuves livrées reconstitue l’empreinte `187dbcd5460598092de914b71ae857f416067bee74d363a23cf3d950841bed7c`, vérifie la politique U831 et imprime les suffixes communs et les coûts.

```sh
node --max-old-space-size=5632 scripts/unified/contact-diagnostic-results.mjs
node --test --test-concurrency=2 tests/unified/contact-diagnostic-results.test.mjs tests/unified/common-contact-diagnostic.test.mjs tests/unified/membership-results.test.mjs
node --max-old-space-size=5120 scripts/unified/distillation-register.mjs
```

Deux questions restent ouvertes. Une entrée intermédiaire initialement inaccessible peut-elle devenir utilisable en mobilisant à son tour un autre moyen de déplacement ? Lorsque le trajet est déjà réalisable, son premier geste peut-il remplacer une enquête dédiée ? Éprouver la première en dissociant préparation de l’entrée, attribution des rôles et capacité à réutiliser le dispositif.