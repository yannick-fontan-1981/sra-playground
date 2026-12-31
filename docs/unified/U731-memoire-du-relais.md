# U731 · Le premier choix et le choix décisif

[Suite du secours](U730-secours.md) · [Mandat P5 et P6](GSA-unification-modelisation-raisonnement-decision.md) · [36 interventions, décisions et rejeux](evidence/U731b-handover.json.gz). Diagnostic local avec préfixes imposés, révision `690bb050d5e6c1ef895c31663c4361c90d9fc3e2`, vérification U731b.

L'examinateur retient tout relais déficitaire survenu à un début de niveau avec exactement la même ouverture publique que celle de H. Une seule occasion sur les 40, CAVA. Aucun cas réservé. La définition se trouve dans [comparable](../../scripts/unified/handover-probe.mjs). Le processus de décision reçoit les observations des commandes qu'il a lui-même choisies, les exemples ordinaires et la coupure expérimentale. Il ne reçoit ni nom, ni geste prescrit, ni intention externe. Des instances indépendantes repartent de la première image. Le diagnostic principal suit le préfixe imposé de K, y compris après l'écart avec H, et agit librement sur le solde. Les 36 bras ne constituent pas 36 mondes.

## Intervention à ouverture et budget égaux

Les 15 premières commandes de H correspondent à K, puis les parcours diffèrent. Limiter les retours d'apprentissage à la portion commune. Ne rien attribuer aux gestes suivants. Le premier crédit clôt une expérience de sept gestes, avec six déplacements mesurables. Le septième donne le crédit sans image terminale exploitable. Dans le témoin avec apprentissage, le modèle est conservé après ces sept gestes et ne reçoit plus rien jusqu'à l'ouverture du troisième niveau au geste global 20. Dans les quatre lignes ci-dessous, ne garder de cette expérience que les éléments spécifiés. Toutes reprennent avec 22 gestes encore disponibles. Dans chaque ligne, le premier geste libre vient de H en isolation.

| Contenu conservé | Premier clic du suffixe | Premier écart au secours froid | Crédits supplémentaires | Coût du suffixe |
|---|---|---:|---:|---:|
| Rien | (34, 21) | aucun | 0 | 22 |
| Loi du déplacement | (41, 28) | 1 | 0 | 22 |
| Motif de destination et teintes associées | (34, 21) | 7 | 4 | 65 |
| Les deux | (41, 28) | 1 | 4 | 65 |

Avec la loi déjà acquise, ajouter le motif change le deuxième clic de (34, 42) à (48, 42). Sans loi acquise, l'effet se manifeste au septième clic, de (27, 28) à (41, 28). Les deux récupérations coûtent 17, 13, 15 puis 20 gestes. L'interaction sur les niveaux vaut 4 − 0 − 4 + 0 = 0. Aucune victoire ne requiert ici les deux composants ensemble. Le rétablissement du premier geste historique seul aurait mal identifié la cause.

Omettre seulement les repères mémorisés reproduit la série « loi seule ». Omettre seulement les lois reproduit la série « motif seul ». Le numéro de niveau, le rang de l'observation et leur combinaison reproduisent le parcours froid. Un oubli après les sept gestes produit le même résultat. Quinze gestes communs ne font pas mieux que sept. Le repère d'orientation est nul dans ces deux conditions. Les retraits et réintroductions testent une collection précise de l'organe spatial. Ils ne prouvent ni la nécessité de toute sa représentation ni la cause isolée de chaque clic suivant l'écart.

Dans [transport](../../src/gsa/factors/transport.mjs), la loi influe sur les origines et déplacements plausibles. Une signature associée à un crédit antérieur modifie la valeur d'une destination. Si un canal de cette signature a changé, elle permet aussi de proposer des conditions liées aux autres objets portant la teinte. Le retrait porte sur le paquet mémorisé. Il ne départage pas ces deux utilisations. La causalité de l'arrivée physique au dernier geste du premier niveau reste inconnue.

## Vérifications et suite

2 250 commandes exécutées et rejouées, dont 684 dans les préfixes de contrôle. Le travailleur a proposé 252 de ces gestes vérifiés avant de recevoir leur résultat. 1 566 commandes de suffixe. Le pilote réinstancié reproduit H et le secours froid sur leurs deux trajectoires complètes. Dans le processus de décision, durée cumulée des appels 79,799 s. Médiane par intervention 1,498 s, p95 3,429 s et maximum 3,647 s. CPU des processus isolés incluant le chargement 173,144 s, maximum RSS 426 256 Kio. Aucun classement de vitesse à déduire de suffixes de longueurs différentes.

Ne pas importer l'état privé du témoin dans K. Tester si la projection propre à K et le seul crédit observé permettent de publier une association, sans position, loi de déplacement, commande, ordre ni plan. Vérifier au départ réel la transmission au relais et le retrait du droit de la lire. Puis opposer une convention trompeuse en synthétique. Aucun transfert indépendant ni candidature D à ce stade.

Node 24.22.1. Première commande sur le gel propre U731a. Les suivantes sur U731b. Ne pas écraser une archive existante. Neuf tests réussis.

```sh
node scripts/unified/handover-probe.mjs ../u-lab/U731a.json.gz
node scripts/unified/handover-verdict.mjs ../u-lab/U731b.json.gz ../u-lab/U731a.json.gz
node scripts/unified/handover-verdict.mjs
node --test --test-concurrency=2 tests/unified/common-handover.test.mjs tests/unified/common-recall.test.mjs tests/unified/common-rescue.test.mjs tests/unified/common-fallback.test.mjs
```
