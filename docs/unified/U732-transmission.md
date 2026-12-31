# U732 · Un acquis de K survit au changement de décideur

[Mandat P5 et P6](GSA-unification-modelisation-raisonnement-decision.md) · [Perte au relais froid](U730-secours.md) · [Diagnostic de la mémoire](U731-memoire-du-relais.md) · [Preuves des deux séries](evidence/U732b-recall.json.gz). Gel `6bd782592a28b5e5436df53aed81397162924582`, preuves U732b.

**Un crédit sur une figure ne prouve pas que cette figure est le but.** K anticipe une arrivée, effectue lui-même le geste puis constate un crédit, sans image permettant de confirmer la position finale. La figure visible sur la case juste avant l'action devient un candidat au rôle de destinataire. Un rôle accidentel reste possible. Deux épisodes distincts présentant la même figure et les mêmes teintes lui donnent un droit de transmission limité à la partie courante. Le nombre deux est un seuil fixé pour l'essai. Son optimalité et sa nécessité restent inconnues. Une variation contradictoire suspend l'usage de la correspondance. Des grilles concurrentes donnant des figures incompatibles provoquent une abstention.

## Essai exécuté depuis la première image

Sur les 40 départs autorisés, K agit seul jusqu'à sa première abstention. À ce moment, un nouveau H se charge du reste du parcours. Si K n'a fait aucun geste, le pilote retrouve sa configuration ordinaire, vérifiée jusque dans les questions et décisions. Après des gestes de K, le processus isolé repart sans les images antérieures ni le savoir privé d'une autre instance. Il reçoit ses exemples ordinaires et, en supplément, le même paquet validé dans les deux conditions. Seul le droit de le placer dans la mémoire des destinations change. Voir [acquisition](../../src/gsa/knowledge/common/role-evidence.mjs), [schéma de passage](../../src/gsa/knowledge/common/role-token.mjs) et [exécution](../../scripts/unified/recall-rescue.mjs).

Le paquet contient uniquement les pixels relatifs du motif avec ses canaux, leur teinte et celle du support. Aucune position dans le monde, trajectoire, loi de mouvement, préférence, commande ou identité. La segmentation et la règle d'association sont fournies. La figure, les épisodes concordants et le lien avec l'obtention d'un crédit sont acquis. Le raccord à la mémoire de H et son interprétation historique sont programmés. La délégation reste opaque.

| Population | Sans lecture | Avec lecture | Gestes sans / avec | Crédits de K | Crédits du secours sans / avec |
|---|---:|---:|---:|---:|---:|
| A | 10/10 · 80/80 | 10/10 · 80/80 | 4 165 / 4 165 | 0 | 80 / 80 |
| B | 29/30 · 186/190 | 30/30 · 190/190 | 2 870 / 2 913 | 34 | 152 / 156 |
| A+B | 39/40 · 266/270 | 40/40 · 270/270 | 7 035 / 7 078 | 34 | 232 / 236 |

**Une seule occasion réelle de changer le résultat.** Sur 34 crédits propres à K, 14 coïncident avec une arrivée anticipée. Deux emplacements sans figure, deux ambigus et dix associations. Six signatures distinctes dans les mémoires locales. Trois sont répétées dans des épisodes différents, deux dans AMZE et une dans CAVA. Seule celle de CAVA trouve un relais différé. Aucun souvenir ne passe d'un jeu à un autre.

Les 19 premiers gestes sur CAVA, les preuves de choix et le paquet appris sont identiques. Le septième geste libre du secours, au geste global 26, passe de (27, 28) à (41, 28) à état public identique. Le bras autorisé reproduit l'empreinte du diagnostic U731 « motif seul » sans en importer les faits. Le troisième niveau se termine en 17 gestes, puis les trois suivants en 13, 15 et 20. Sans lecture, le troisième niveau épuise ses 22 gestes. Aucun des 39 autres parcours ne change de commande entre les deux bras.

Tous les parcours sans lecture reproduisent le secours U730b. Face au pilote intact, le bras avec lecture retrouve le même score et la même dépense par départ. Cinq trajectoires diffèrent. K produit 415 commandes et le secours 6 663. Les deux séries comptent chacune trois annulations et aucun reset. Aucune victoire nouvelle sur un jeu inconnu. Le gain de quatre niveaux mesure la réparation du relais sur une situation de développement déjà étudiée. Il ne mesure ni un gain face à H ni une acquisition indépendante de la méthode de mémorisation.

## Facture et vérification

80 parcours réels et 14 113 commandes rejouées. Chaque série ajoute à la consommation de K 14 branches, 14 tests et 57 344 unités de lecture de l'image, débitables sur le solde des épisodes clos. Maximum 29 branches par commande, acquisition incluse. Dans les deux bras, l'autorité du secours reste associée à un compte de recherche séparé. Durée du lot à quatre travailleurs 547,885 s.

| Mesure par parcours | Lecture | Droit retiré |
|---|---:|---:|
| Durée vive médiane | 9,225 s | 9,274 s |
| p95 | 76,039 s | 75,971 s |
| Maximum | 102,143 s | 100,620 s |
| CPU conducteur cumulé hors sous-processus | 251,205 s | 249,202 s |
| Pic RSS conducteur | 960 820 Kio | 969 032 Kio |

Le bilan reconstruit le solde à partir du passage de relais et des gestes effectivement débités. Le travailleur n'enregistre pas un second exemplaire du solde dans chaque proposition. Ni le temps de ces parcours de longueur différente ni un seul relais ne permettent une conclusion d'efficacité générale. La prochaine contre-épreuve doit inverser la convention d'une figure familière pour savoir quand ignorer un acquis. Maintenir H, U447z et les exclusions. Aucune candidature D.

Node 24.22.1. Première ligne sur U732a propre, suivantes à la révision des preuves. Les 21 tests ont été contrôlés avant le gel. Créer les nouvelles archives à des emplacements libres.

```sh
node scripts/unified/recall-rescue.mjs ../u-lab/U732a-native read,withhold 4
node scripts/unified/recall-verdict.mjs ../u-lab/U732a.json.gz ../u-lab/U732a-native
node scripts/unified/recall-verdict.mjs
node --test --test-concurrency=2 tests/unified/common-evidence.test.mjs tests/unified/common-rescue.test.mjs tests/unified/common-fallback.test.mjs tests/unified/common-recall.test.mjs tests/unified/common-handover.test.mjs tests/unified/common-decision.test.mjs
```
