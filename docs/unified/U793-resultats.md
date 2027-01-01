# U793b · Le modèle trouve trois usages supplémentaires pour cinq charges

[Gel aac6720b4](https://github.com/yannick-fontan-1981/sra-playground/tree/aac6720b466e1b78d2cf0f1685936c8c724a5c5e) · [Protocole](U793-protocole.md) · [Archive native](evidence/U793b-native.json.gz) · [Distillation SS02](distillation/SS02.md)

**K passe de quatre à cinq niveaux sur huit sur SS02, depuis la première image.** Les 39 autres trajectoires sont inchangées. Niveau 5, les objectifs de maintien sont les sites 130 et 268 sur cette observation. Même en supposant une prise de contrôle déjà acquise, les charges les mieux placées ne peuvent avoir l’effet attendu si l’opérateur n’a aucun appui pour les pousser. Deux supports répondent à ce manque. Le troisième provient de la marche finale.

| Besoin né du calcul inverse | Ressource proposée | Condition | Mesure |
|---|---:|---|---|
| Amener la charge 170 à 130 | 144 | Produire un appui en 190 | Changement au geste 221 |
| Amener la charge 228 à 268 | 204 | Produire un appui en 208 | Changement au geste 282 |
| Passer après les occupations | 264 | Produire un appui en 272 | Changement au geste 265 |

Le premier geste différent est le 185, commande 2 au lieu d’un arrêt. L’ordre d’exécution résulte de la simulation. Il diffère de l’ordre de construction de la liste. L’image établit les changements de matière et l’état des charges, dont les identités peuvent être interchangeables. Vérifier seulement la présence finale des marques aurait laissé passer une attribution de ressources impossible.

Après 7 500 développements de recherche ordinaire et 250 pour l’approche, la nouvelle représentation produit un placement en 101 gestes, 153 développements et 612 transitions simulées. K complète lui-même le trajet en 17 gestes. Le premier choix a coûté au total 7 925 développements et 98 569 unités de transition. Les 117 retours intermédiaires confirment la prévision et le dernier donne le crédit. Il reste 34 gestes sur les 152 permis.

## Attribution

| Essai depuis les 40 ouvertures | Jeux | A sur 80 | B sur 190 | Gestes |
|---|---:|---:|---:|---:|
| Référence U792 | 9 | 32 | 48 | 2 398 |
| Sans demande de livraison ou d’arrivée, ou sans les deux | 9 | 32 | 48 | 2 398 |
| Sans côté de l’opérateur, ou avec double emploi autorisé | 9 | 32 | 48 | 2 398 |
| Ensemble | 9 | 32 | 49 | 2 516 |
| Calcul direct ou permutation | 9 | 32 | 49 | 2 516 |
| Première offre | 7 | 25 | 38 | 2 030 |

L’interaction sur les crédits vaut 5 − 4 − 4 + 4 = **+1** pour les deux sources de demandes, arrivée et livraisons. La distinction entre les ressources est également nécessaire à cette projection dans la version étudiée. Le calcul direct, qui partage la même attribution numérique, et l’ordre permuté reproduisent les 40 parcours. La comparaison ne démontre pas de bénéfice spécifique à l’organisation de l’atlas.

Au total 400 départs, 23 966 gestes contrôlés. K produit une action sur 17 ouvertures, un premier crédit sur 14 et 328 arbitrages multiples. Zéro annulation et zéro réinitialisation. Pour 2 547 événements, 520 088 développements, 7 549 537 unités de transitions, largeur maximale 29 sur 32, médiane 6,53 ms, p95 12,45 ms, maximum 1 572 ms. Temps CPU du pilote mesuré dans le banc 49,40 s.

Le lien qui rend un support transformable est écrit dans le calcul. K établit les affectations locales sans exemple ni projet fourni. Au niveau suivant, la position requise pour une livraison peut encore utiliser une marque déjà promise à une autre charge. Vérifier la compatibilité de la circulation et du maintien, y compris avec plusieurs attributions concurrentes. Développement A+B uniquement. Aucun nouveau jeu ou transfert indépendant, aucune promotion.

```sh
node scripts/unified/prerequisite-verdict.mjs
node --test tests/unified/common-prerequisite-verdict.test.mjs tests/unified/common-prerequisites.test.mjs
```
