# Cycle 48 — Appui collectif et contrôles SS01–SS09

Le moteur de référence est `9a03a071dde138398760889739a5cb9b9fa10022`. Le candidat est `8e471fbcb06a6fd23e026986754d6cd1385390a4`. Aucun des 128 niveaux SS10–SS25 n’a été démarré. L’arène à trois acteurs utilise les règles physiques de SS19 sur une carte synthétique.

## Appui collectif

À l’ouverture, le Barde est visible sur un piston et le Magicien sur une plaque. Les deux lectures retrouvent chacune ces corps séparément en les rattachant au Guerrier sélectionné. Le candidat réunit les lectures quand leur grille, leur motif et le fond concordent et qu’elles partagent un corps. La sélection et les effets des commandes restent à vérifier par les retours publics.

Après la poussée, le Barde est déplacé par le piston. Le Guerrier, la caisse et le Magicien occupent alors trois sites de pression. La case de sortie du Barde est déjà reconnue comme destination et elle est libre, mais son dessin ne la fait pas apparaître comme sol ordinaire. Le contrôle d’arrivée admet cette destination à l’acquisition et au réemploi de la preuve. Les obstacles, objets transportables, autres acteurs et pertes d’appui continuent d’invalider le trajet. Le témoin physique confirme que relâcher l’appui trop tôt replace le Barde à son point de départ.

À 80 opérations et 70 s actives, l’arène avec un troisième acteur qui tient l’appui passe d’un arrêt au plafond à une victoire en 8 opérations. Le moteur a été testé à partir de la seule observation publique, avec undo et reset disponibles et comptés dans le budget.

Dans le trajet autonome, l’opération 4 pousse la caisse, déplace le Guerrier et le Barde et met le circuit sous pression. L’opération 6 fait sortir le Barde avant que le retour n’éteigne la pression. Le Magicien change aussi de case dans ce retour. Le Guerrier finit le placement à l’opération 8. Le témoin à deux passagers conserve ses 49 opérations et sa trajectoire exacte. Le témoin porte, porte, plateforme conserve ses 69 opérations et sa trajectoire exacte avec son budget de 108 opérations et 100 s. TypeScript et les neuf tests ciblés passent.

Le rapprochement fondé sur l’effectif exact inclut les deux profils et reste à **8 signatures adjacentes sur 831**. Aucune signature à trois ou quatre acteurs et aucun parcours entier sur les 128 niveaux cibles ne sont encore attestés. Cette victoire démontre une articulation réutilisable sur l’arène. [Reçu de l’appui](cycle-48-recu-appui-collectif.json) · [Rapprochement strict](cycle-48-frontiere-transfert.json)

## Intégration de SS01 à SS09

[L’inventaire statique](cycle-47-ss01-ss09-inventaire-statique.json) couvre 72 niveaux, dont 41 à un acteur et 31 à deux. Les neuf effectifs distincts sont les cinq rôles en solo et les quatre associations du Marchand. Ils sont absents des archives SS10–SS25. Le relevé compte 37 niveaux avec circuit, 35 avec piston déclaré, 33 avec miroir et 8 avec plateforme. Ces groupes se recoupent.

Ces neuf effectifs élargissent les contrôles de perception et de calibration. Ils permettent de faire varier séparément la sélection du porteur, l’effet à distance et la dépendance entre acteurs. Pour le raisonnement composé, une variante compte quand elle change notamment qui produit ou conserve l’effet, quand la preuve doit être consommée ou comment une erreur peut être récupérée. Une nouvelle carte garde son intérêt si elle force une décision différente.

Les N1 officiels de SS01–SS09 servent de contrôle public sur le candidat. Le budget est le même que pour l’arène collective. Chaque N1 reçoit une session isolée. Un arrêt au temps est signalé distinctement. Les 63 autres niveaux ont seulement été inventoriés dans ce cycle. Leur intégration peut employer le même lanceur à froid, puis une seconde mesure continue pour contrôler le transfert entre niveaux.

| Jeu | N1 | Opérations avant et après |
| --- | --- | ---: |
| SS01 | Gagné | 36 |
| SS02 | Gagné | 40 |
| SS03 | Gagné | 47 |
| SS04 | Gagné | 51 |
| SS05 | Gagné | 36 |
| SS06 | Gagné | 42 |
| SS07 | Gagné | 55 |
| SS08 | Plafond de temps actif | 55 |
| SS09 | Plafond d’opérations | 80 |

Les neuf empreintes de trajectoire concordent sur les commandes, les observations et les retours des récupérations. [Comparaison SS01–SS09](cycle-48-recu-ss01-ss09.json)

## Reproduction

```powershell
node scripts/measure-sic-early-coverage.mjs <revision> SS05 <recu.json> 1
node scripts/measure-sic-exact-roster-load.mjs stationary-holder <recu.json> <revision> <profil-local.json>
```
