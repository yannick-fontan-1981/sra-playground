# Cycle 32 — Relèves et transferts de SS10 à SS25

La mesure conserve les 2 905 paires niveau–marqueur et le même SIC `443108f7`. Chaque nouvelle arène est scellée avant son rejeu. Les niveaux officiels restent sous scellés. Les quatre lots emploient chacun 96 opérations et 90 secondes actives par arène.

Le registre passe de **2 273 à 2 664 occurrences attestées sur 2 905**, soit **78,24 % → 91,70 %**. Douze nouveaux types sont attestés et le total monte à **48 sur 59**. Il reste **241 occurrences sur onze types**. [Registre actualisé](cycle-32-registre-marqueurs.json)

Pour qualifier un marqueur, le banc exige deux configurations physiques et deux strates distinctes. SIC doit gagner et le marqueur doit être présent dans la branche gagnante. La recherche sans le marqueur doit être épuisée dans le quota de 96 opérations. Le registre vérifie les empreintes des scellements. Il réunit les témoins de lots différents lorsque le moteur, le quota d’opérations, le quota de temps et le cycle concordent. Une même configuration physique ne compte qu’une fois, même si son nom change.

## Relève d’un détenteur

L’état de recherche retient le dernier détenteur par commande, y compris lorsque la commande est vide. Deux plateaux identiques peuvent produire des marqueurs différents si leur dernier détenteur diffère. L’empreinte des états inclut cette mémoire dans les contre-épreuves de relève. Sur le rejeu natif, undo rétablit le plateau, le détenteur mémorisé et la liste de marqueurs. Reset revient à la mémoire initiale.

La relève continue compare chaque phase du geste. En cas d’interruption, la prise par le détenteur suivant relève du marqueur après relâchement. La sortie provisoire d’un but exige qu’un acteur ait occupé ce but puis quitté sa case avant la victoire. Les deux portes où un but intermédiaire se trouve sur le seul chemin vers le suivant fournissent deux contrôles directs. [Scellement des relèves](cycle-32-scellement-releves.json) · [Reçus](cycle-32-recu-releves.json)

Les deux arènes où l’échange d’acteurs est indispensable restent en échec au quota de gestes. Dans chacune, SIC sélectionne le Magicien et produit un échange avec une caisse. Aucun échange d’acteurs n’apparaît dans les reçus. Le prochain test devra isoler la cible de l’échange lorsque le partenaire est la seule cible qui permet au pousseur d’accéder à la ressource.

## Rayons, sorties et commandes

Deux arènes demandent que deux héros passent en même temps par réflexion. Dans chacune, interdire la réflexion groupée fait disparaître la victoire sous le plafond. Les essais de rayon coudé utilisent une obstruction qui rend indisponible la réflexion globale. Le Magicien doit donc employer l’échange dirigé. Les deux variantes sont gagnées.

Dans les deux arènes de commande locale gagnées par le Magicien, il traverse d’abord une plateforme, maintient la commande qu’il atteint puis échange sa place avec la caisse de l’autre côté. La plateforme se retire. La caisse maintient la commande pour la suite. [Rayons et menaces](cycle-32-recu-rayons-menaces.json) · [Commandes locales](cycle-32-recu-commandes-locales.json)

| Lot scellé | Victoires SIC | Retours publics comparés |
| --- | ---: | ---: |
| Relèves et départ provisoire | 8/14 | 914 |
| Rayons et menaces | 7/10 | 584 |
| Commandes locales | 3/4 | 310 |
| Dangers et poids déplacés | 2/7 | 616 |

La réflexion qui déplace une menace est attestée dans deux arènes gagnées par le Marchand, avec deux orientations de miroir. La destruction d’une menace par fermeture gagne dans une seule des deux arènes prévues. Le Barde prend la pression dans plusieurs essais, avec une seule victoire. Les deux marqueurs restent en attente d’un deuxième témoin. Les essais de piston qui déplace un monstre et ceux de pression tenue par un monstre montrent l’effet dans les images et épuisent ensuite le quota de SIC. [Reçu des dangers](cycle-32-recu-dangers.json)

L’échange de héros, le chant qui déplace un héros et le chant qui déplace un monstre restent les trois plus grandes cases ouvertes. Elles représentent 123 des 241 occurrences manquantes. Les démonstrations doivent désormais distinguer le choix du sujet utile et l’utilisation effective du déplacement qui a suivi.

## Reproduction

```sh
node scripts/audit-sic-reasoning-matrix.mjs matrice.json docs/diagnostics/sic-plan-arbitration/cycle-30-recu-traversee-poids.json docs/diagnostics/sic-plan-arbitration/cycle-31-recu-effets-locaux.json docs/diagnostics/sic-plan-arbitration/cycle-31-recu-appuis-circuits.json docs/diagnostics/sic-plan-arbitration/cycle-31-recu-transports.json docs/diagnostics/sic-plan-arbitration/cycle-32-recu-releves.json docs/diagnostics/sic-plan-arbitration/cycle-32-recu-rayons-menaces.json docs/diagnostics/sic-plan-arbitration/cycle-32-recu-commandes-locales.json docs/diagnostics/sic-plan-arbitration/cycle-32-recu-dangers.json
node scripts/audit-sic-requirement-ledger.mjs registre.json matrice.json
```
