# U831b · Une identité corrigée, une intention encore incomplète

[Protocole](U831-protocole.md) · [Parcours](evidence/U831b-native.json.gz) · [Calcul](../../scripts/unified/membership-results.mjs) · [Registre de distillation](distillation/registre.md)

Le modèle pose quatre questions, obtient quatre mesures sur trois départs et corrige un groupe. **Aucun effet sur les crédits**, ni gain ni perte sur les quarante départs A+B. Le modèle actif consomme un geste de plus que K10. Ce résultat autorise à poursuivre le diagnostic sur l'utilisation des nouveaux rôles. Il ne justifie aucune activation sur le pilote habituel.

## Du manque à la décision

Sur SS10, un signe est interprété comme condition sans destinataire. Sa forme est aussi compatible avec celle d'un participant présumé. Leur couleur est différente. La reconnaissance transmet une paire de positions et conserve les lectures ultérieures. Le modèle engendre quatre combinaisons de présence et d'absence, y compris la possibilité que les deux interprétations antérieures soient erronées. Les deux premières expériences possibles divisent ces quatre hypothèses en deux groupes égaux. Celle qui teste le signe encore sans effet répond aussi à une question d'usage de ce signe.

1. Le premier geste devient la sélection en (12,45) au lieu du déplacement 2. Le contrôle passe du site 223 au site 283. Le modèle ajoute provisoirement ce dernier.
2. La sélection suivante en (12,33) maintient le contrôle sur 283. Ce contraste retire 203 du groupe et le réintroduit comme élément dont la fonction est inconnue.
3. La nouvelle projection utilise bien les deux participants 223 et 283. Le système reprend le premier pour aller vers 203. Le contact expose une condition. Les 227 868 transitions de la recherche suivante ne suffisent pas à fournir un trajet. Zéro crédit.

Le bras de poids égaux teste d'abord 203, puis 283. La même substitution est justifiée. Un défaut du premier examinateur exigeait à tort que le refus vienne en dernier. La correction contrôle les deux observations sur des signes associés, avant la libération et sans franchir un crédit ou une rupture de mesure. Aucun parcours n'a été modifié.

Sur SS08 et SS09 l'indicateur reste sur le participant initial. Aucun acteur n'est ajouté, aucun retiré. Les deux parcours coûtent chacun un geste supplémentaire. Sur SS10, un geste de moins correspond à un arrêt plus précoce. Le contrôle avec concurrence ordinaire évite de tester le signe au premier geste de SS09. Un gain marginal de longueur sur un échec ne suffit pas à conclure que la politique est meilleure.

## Comptes complets

Chaque ligne couvre 40 départs et 270 niveaux disponibles. Les onze bras atteignent tous **15 jeux et 109 niveaux**. Toutes les différences de niveaux par jeu sont nulles. Chaque parcours recommence au premier niveau sans mémoire importée d'un autre jeu. Aucune conclusion sur D.

| Bras | Gestes | Trajectoires identiques à K10 | Tests de rôle exécutés | Ajouts / retraits |
|---|---:|---:|---:|---:|
| K10 reproduit | 3 670 | 40 | 0 | 0 / 0 |
| Capteur seul | 3 670 | 40 | 0 | 0 / 0 |
| Calcul sans droit d'émettre | 3 670 | 40 | 0 | 0 / 0 |
| Modèle | 3 671 | 37 | 4 | 1 / 1 |
| Une sélection | 3 668 | 37 | 3 | 1 / 0 |
| Maintien des anciens participants | 3 669 | 37 | 4 | 1 / 0 |
| Reclassement refusé | 3 668 | 37 | 3 | 0 / 0 |
| Poids égaux | 3 667 | 37 | 5 | 1 / 1 |
| Concurrence avec le trajet | 3 667 | 38 | 2 | 1 / 0 |
| Calcul direct | 3 671 | 37 | 4 | 1 / 1 |
| Ordre inversé | 3 671 | 37 | 4 | 1 / 1 |

Le direct retrouve les 40 suites de décisions du modèle, reçus compris après exclusion des appels au catalogue. L'inversion retrouve les 40 trajectoires. Des 4 mesures, 3 sont suivies immédiatement d'une projection de déplacement avec la population mesurée. L'autre conduit à la deuxième mesure de SS10. Cela prouve l'emploi de la population, sans attribuer la réussite à l'atlas.

* K10 puis modèle, 416 667 puis 433 429 développements, 10 033 413 puis 10 106 366 arêtes, 232 puis 227 recherches, 127 puis 131 investigations, 152 puis 155 sondes. Pic 29 branches sur 32. Temps CPU du pilote sur ce passage, 61,561 puis 61,202 s. P95 des décisions et retours, 12,579 puis 12,668 ms. Aucune revendication de vitesse.
* Modèle, 393 gestes avec plusieurs commandes proposées, 18 formes citées dont deux supplémentaires (analogie et pire cas de l'enquête). Parmi 3 562 retours avec image, 3 530 entièrement confirmés, 25 avec contradiction et 7 incomplets. Les 109 crédits terminaux restent séparés.
* Les 15 parcours terminés conservent chaque commande de K10. Sur SS07, les analyses de ressemblance aux gestes 1, 215 et 432 consomment 185 arêtes supplémentaires au total sans changer ni candidat, ni décision, ni prévision, ni projet. Conserver les [deux verdicts K10](distillation/K10.md) et leurs limites. Le mouvement spécialité vers généralité porte ici sur le calcul de populations rivales. Le retour vers une spécialité est mesuré sur SS10 au niveau de l'action. Le transfert de résolution reste à démontrer.

## Reproduction et suite

[Source du gel](https://github.com/yannick-fontan-1981/sra-playground/commit/9b9f7f0c1855976374da01ba6bdb4991adee931b). Node 24, 66 tests au gel, 440 parcours et 40 362 gestes vérifiés. Refaire la campagne par le protocole, puis fournir `../u-lab/U831-matrix` au premier script pour un nouvel archivage en l'absence de fichier de sortie. Pour vérifier le dossier livré, utiliser les commandes suivantes. Onze tests du rapport et du mécanisme, dont deux nouveaux sur les preuves opposées et les révisions incompatibles. Empreinte du rapport `47bb6ea70651dc38f1d20317a0db9062888dd5377abb5c2e9382a840fd27d2b3`.

```sh
node --max-old-space-size=5632 scripts/unified/membership-results.mjs
node --test --test-concurrency=2 tests/unified/membership-results.test.mjs tests/unified/common-membership.test.mjs tests/unified/missing-opening.test.mjs
node --max-old-space-size=5120 scripts/unified/distillation-register.mjs
```

Essai suivant, faire rechercher par le modèle la loi d'action d'un participant avant de l'employer. Comparer une mesure unique à une enquête où les suites recevables sont calculées avant le premier geste puis vérifiées sur le nouvel état. Vérifier si la loi acquise aboutit à une composition de moyens réalisable.