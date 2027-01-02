# U938b · Vérifier toutes les lois vivantes avant de reprendre

[Engagement](U938-protocole.md) · [Quatre diagnostics](U937-resultats.md) · [Dossier SS08](distillation/SS08.md) · [200 parcours](evidence/U938b-stability.json.gz) · [Suivi](U932-suivi.md) · [R138 en préparation](U935-R138-2027-01-02.md)

**K prudent atteint 250/270 niveaux et 35/40 jeux terminés sur A+B.** Un niveau supplémentaire sur SS08, zéro perte et 39 suites de gestes inchangées. Aucun nouveau jeu terminé. Sur les 36 autres départs, aucun geste changé par cette règle prudente. Une tolérance à une loi qui prévoit un blocage fait perdre sept niveaux et une fin sur SS18. Elle est écartée des suites candidates. Les deux versions restent des interventions expérimentales.

## Résultats appariés

| K seul | Niveaux | Dont partiels | Jeux | Gestes | Développements | Recherches de trajet | Transitions | Tests | CPU processus (s) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Référence U924b, old | 249 | 17 | 35 | 6 319 | 667 175 | 579 | 21 758 571 | 129 781 | 108,950 |
| Prudente sans droit d'agir, quiet | 249 | 17 | 35 | 6 319 | 667 122 | 579 | 21 759 065 | 129 781 | 106,970 |
| Prudente, careful | **250** | 18 | **35** | 6 328 | 710 698 | 583 | 22 062 221 | 129 806 | 106,945 |
| Conditionnelle sans droit d'agir, silent | 249 | 17 | 35 | 6 319 | 667 122 | 579 | 21 759 185 | 129 781 | 109,276 |
| Conditionnelle, active | 243 | 19 | 34 | 5 989 | 679 963 | 560 | 20 989 627 | 128 926 | 104,280 |

Les plafonds sont identiques. La prudente paie 303 650 transitions de plus, dont 300 000 à la première décision du niveau 5 désormais atteint. Elle consomme une investigation de plus, autant de sondes et 25 tests de plus. Le maximum de branches est de 32. Le coût de fin de parcours intègre les niveaux atteints. Le temps CPU enregistré dans les sessions ne qualifie aucune différence de vitesse. Le nombre réduit de gestes du dernier bras provient d'une interruption précoce.

## Fécondité hors des quatre diagnostics

La prudente retrouve le parcours de référence sur les 36 autres jeux, 234/238 niveaux et 35/36 fins. La conditionnelle tombe à 227 et 34. Ces jeux ont déjà été employés en développement.

* Sur 34 ouvertures aucune occasion candidate. Sur SS05 une suite est bloquée. Sur SS18, des trois occasions recensées, une n'engage aucun contrôle et deux déclenchent une projection. Le premier de ces deux recalculs s'arrête à l'opération 11 sur 29.
* Au choix 17 du niveau 1 de SS18, il reste cinq recherches de trajet. À l'opération 11 sur 43, les hypothèses encore vivantes divergent sur la possibilité de bouger. La prudente s'arrête après 24 transitions de projection. La conditionnelle paie les 56 transitions de la séquence, comme son témoin sans autorité. La prise en compte de cette séquence change les prévisions puis le geste 21, de 2 à 3. Le niveau 1 est terminé en 59 gestes au lieu de 57.
* Le niveau 2 repart au même budget et avec la même première observation publique. Les sept premiers gestes et les images obtenues concordent, le coût et les tentatives internes diffèrent dès le premier choix. Le huitième geste passe de 5 à 3. La conditionnelle ne produit que douze gestes et aucun crédit à ce niveau. Le retrait du droit d'agir restaure les huit niveaux. La part d'une modification précise de mémoire entre niveaux dans cette perte reste à tester.

Sur les 40 départs, 16 occasions dans le parcours prudent, dont 15 réellement examinées sur cinq jeux, deux projections utilisables et deux reprises, toutes deux sur SS08. La version conditionnelle en autorise trois au total sur deux jeux. La comparaison payée vérifie le même passé, les mêmes soldes et le même calcul jusqu'à la première autorisation dans chaque paire. La suite de ces calculs et les coûts ultérieurs peuvent diverger. Le témoin payé prudent n'atteint donc que 15 occasions.

## Preuves et limites

Les 40 références retrouvent gestes et preuves de [U924b](evidence/U924b-general.json.gz). Les vingt répétitions des quatre diagnostics reproduisent également leurs empreintes. Le [vérificateur](../../scripts/unified/readiness/reproject-results.mjs) relie le [gel d71b1e59e](https://github.com/yannick-fontan-1981/sra-playground/commit/d71b1e59e5af7b78fc190c7aa11ed0858c3e85f7), l'ordre des conditions, les modules, les reçus et le rejeu de chacune des 31 274 commandes. Pour vérifier les archives avec Node 24.22.1 sans relancer les jeux, exécuter depuis la racine du dépôt les deux lignes suivantes.

~~~sh
node scripts/unified/readiness/reproject-results.mjs pilot
node scripts/unified/readiness/reproject-results.mjs full
~~~

Le principe de conservation a été enseigné. Les opérations conservées, les hypothèses révisées et les gestes sont construits par K seul. Le contraste utile sur SS08 a orienté l'essai. Aucune attribution de transfert indépendant ou d'apprentissage durable. Aucun changement du pilote, de H, de F ou de U447z. D et confirmations fermés.
