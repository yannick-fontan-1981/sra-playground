# Cycle 33 — Couverture locale des marqueurs de SS10 à SS25

Le registre passe de **2 664/2 905 (91,70 %)** à **2 905/2 905 (100 %)**. Les onze nouveaux types portent le total à **59/59**. Les 128 lignes de niveau sont vérifiées et leur liste de marqueurs en attente est vide. SIC conserve le moteur `443108f7`. Les arènes sont synthétiques. Aucun niveau officiel de SS10 à SS25 n’a été chargé ni joué. [Registre de couverture](cycle-33-registre-marqueurs.json) · [Registre précédent](cycle-32-registre-marqueurs.json)

Chaque nouveau type réunit deux configurations physiques et deux strates distinctes. SIC doit gagner avec le marqueur présent dans la branche gagnante. Dans chacune de ces arènes, la recherche privée qui interdit ce seul marqueur épuise ses possibilités à 96 gestes. Le moteur joue à partir des retours publics, avec le même quota de 96 gestes et 90 secondes actives dans chaque lot. Undo et reset sont disponibles et les preuves sont ramenées à l’historique qui mène à la victoire. Les scellements précèdent les exécutions et leur empreinte est vérifiée par le registre.

## Les 241 occurrences ajoutées

| Interaction | Types nouvellement attestés | Occurrences |
| --- | --- | ---: |
| Déplacement d’un partenaire | Échange, traction | 76 |
| Chant et appui | Chant déplaçant un héros, un monstre ou agissant près d’un partenaire immobile, appui tenu par le Barde ou un monstre | 129 |
| Fermeture et piston | Piston déplaçant un monstre, un héros ou un miroir, écrasement | 36 |

Les essais d’échange opposent deux conséquences d’une même commande. L’échange du Magicien avec la caisse laisse le verrou fermé. L’échange avec le Marchand lui donne accès à la caisse et permet d’ouvrir la voie. Les deux formes de maintien par un monstre commandent respectivement une porte et une plateforme. [Partenaires](cycle-33-recu-partenaires.json) · [Frontière](cycle-33-recu-frontiere.json)

Le dernier type ajouté est `piston:monster`. Le piston pousse le monstre sur un contact. Ce contact ouvre la destination et déclenche un second piston qui y amène le partenaire. Deux contrastes gagnants font changer le déclencheur et l’ordre des obligations. Dans l’un, quitter la commande lance la cascade et atteint le but en 4 gestes. Dans l’autre, le contrôleur active la commande avant de rejoindre un objectif distinct. La cascade est observée au geste 4 et la victoire arrive au geste 18. [Reçu des cascades](cycle-33-recu-cascades.json) · [Scellement et contrastes](cycle-33-scellement-cascades.json)

| Lot scellé | Victoires SIC | Observations comparées pixel à pixel |
| --- | ---: | ---: |
| [Frontière](cycle-33-recu-frontiere.json) | 9/16 | 811 |
| [Témoins repris](cycle-33-recu-temoins.json) | 2/2 | 142 |
| [Contreparties](cycle-33-recu-contreparties.json) | 1/5 | 403 |
| [Arrivées](cycle-33-recu-arrivees.json) | 3/4 | 254 |
| [Partenaires](cycle-33-recu-partenaires.json) | 4/4 | 48 |
| [Cascades](cycle-33-recu-cascades.json) | 5/6 | 149 |
| Total | **24/37** | **1 807** |

La cascade après relâchement avec un déplacement supplémentaire du contrôleur épuise les 96 gestes. Elle reste un cas d’échec malgré la qualification du marqueur sur six strates. Le registre a été reproduit deux fois à l’identique, puis rapproché des 128 lignes de l’inventaire et des six scellements.

Les **2 905 paires** correspondent aux types d’effets inventoriés pour chacun des 128 niveaux. Leur couverture est locale et mesurée sur témoins synthétiques. Les ordres, alternatives et liaisons entre tous les effets requis dans un niveau restent à certifier à l’échelle du niveau.

## Reproduction

```sh
d=docs/diagnostics/sic-plan-arbitration
node scripts/audit-sic-reasoning-matrix.mjs matrice.json \
  "$d/cycle-30-recu-traversee-poids.json" \
  "$d/cycle-31-recu-effets-locaux.json" "$d/cycle-31-recu-appuis-circuits.json" "$d/cycle-31-recu-transports.json" \
  "$d/cycle-32-recu-releves.json" "$d/cycle-32-recu-rayons-menaces.json" \
  "$d/cycle-32-recu-commandes-locales.json" "$d/cycle-32-recu-dangers.json" \
  "$d/cycle-33-recu-frontiere.json" "$d/cycle-33-recu-temoins.json" "$d/cycle-33-recu-contreparties.json" \
  "$d/cycle-33-recu-arrivees.json" "$d/cycle-33-recu-partenaires.json" "$d/cycle-33-recu-cascades.json"
node scripts/audit-sic-requirement-ledger.mjs registre.json matrice.json
```
