# Cycle 23 — Des pixels à une hypothèse de mécanisme

SIC gagne deux nouvelles arènes physiques sur la réserve de ce cycle, en passant de **2/4 à 4/4**. La référence est le moteur actif du cycle 22, `bcc34198`. Cette réserve ajoute des problèmes d’alignement et de transformation isolés pour mesurer le passage de la perception à une expérience jouable. Les neuf arènes du cycle 22 mélangent aussi commandes, circuits et états d’appui.

## Ce que SIC compose

Le moteur déduit des conditions de test à partir de la grille visible. Pour une réflexion, il cherche le premier occupant sur chacun des deux bras, départage les distances et vérifie le couloir de sortie. Une attribution ambiguë ou un acteur prioritaire suffit à écarter cette expérience de transformation. Si la charge est inaccessible au rayon, SIC cherche un état qui l’expose, au moyen de déplacements observés, puis revalide la configuration après chaque geste.

Pour un appui mobile, la forme alternée propose une hypothèse de surface. Un déplacement de l’acteur sélectionné permet de tester son pouvoir à distance. Le retour doit montrer la même forme à l’arrivée et sa disparition au départ. La référence de ce retour est réutilisée pour proposer la traversée. Chaque essai explicite lie les motifs source et destination et, le cas échéant, la pose du réflecteur. Un retour contraire clôt l’essai à cette configuration. [Géométrie des rayons](../../../src/sic/observed-pixel-transport.ts) · [Raccord à la décision et au retour natifs](../../../src/sic/observed-actor-composition.ts)

## Résultat sur la réserve

| Famille physique | Référence | Candidat | Effet observé |
| --- | ---: | ---: | --- |
| Déplacer le réflecteur et aligner la charge | 0/1 | **1/1** en 35 gestes | Réflecteur déplacé au geste 4 et appui créé au geste 21 |
| Réinterpréter le matériau projeté | 0/1 | **1/1** en 35 gestes | Appui créé au geste 21 avec le réflecteur déjà aligné |
| Déplacer une surface pour ouvrir le franchissement | 2/2 | **2/2** en 12 gestes par arène | Déplacements de la surface confirmés au geste 3 et au geste 5, preuve consommée à partir du geste 8 |

Le protocole fixe 96 opérations et 180 secondes actives par départ et par bras. Undo et reset sont proposés par le même hôte et débités du même quota. La référence consomme 216 opérations, dont deux resets. Le candidat en consomme 94. Aucun undo ne se déclenche sur cette réserve. [Reçu comparatif et sceau de la réserve](cycle-23-recu-pixels.json)

Les deux victoires optiques utilisent cinq gestes de préparation proposés par le nouveau calcul. Le mécanisme de réflexion et la création de l’appui au geste 21 sont vérifiés par rejeu de la physique. L’étape de réflexion est prise en charge par les offres existantes de SIC sur ces deux trajectoires. Une ablation qui conserve la détection des destinations voisines et retire les offres de mécanisme reproduit les deux échecs optiques et conserve les deux autres victoires. La référence conserve donc le même score lorsque seule la lecture des destinations change.

L’hôte présente au service natif la vue pixellisée et les actions publiques. L’exploration de la vérité physique sert à qualifier les arènes avant la mesure et à vérifier leurs effets après la partie. Sur neuf arènes candidates dans trois familles, cinq satisfont toutes les ablations de leurs effets requis dans la borne de 34 gestes et 110 000 états. Les quatre premières selon la règle prédéfinie de deux arènes au plus par famille constituent la mesure. Les expériences utilisent les règles physiques partagées avec les mondes synthétiques. Les parties officielles SS10 à SS25 restent sous scellés.

## Portée du gain

Deux compositions deviennent faisables en partant d’une relation géométrique visible. SIC utilise la même préparation pour une charge isolée et pour une charge dont l’accès nécessite un réflecteur déplacé. Il apprend à traiter une surface matérialisée comme candidat à la traversée, avec une preuve de déplacement vérifiée dans deux configurations. La capacité à réviser une hypothèse optique dépendante de plusieurs dispositifs ou d’un appui qui disparaît reste ouverte.

Sur le moteur `ffaeb56f`, les **neuf arènes réservées du cycle 22 restent à 0/9**. Les trois familles du lot combinent rayon et appui temporaire, rayon et cascade de piston, ou déplacement d’appui et maintien d’une charge. Le rejeu consomme 855 opérations dont sept resets et aucun undo. Les neuf trajectoires sont identiques au premier passage de ce cycle. [Reçu comparatif](cycle-23-recu-pixels.json)

Les deux témoins de continuité `gate-WM` et `platform-WM` restent gagnés en 27 et 40 gestes. Le raccord réutilise le planificateur de déplacements et l’affectation des acteurs existants. Le changement concerne les hypothèses qu’ils reçoivent et le contrôle de leurs retours.

Le prochain raccord à éprouver est le passage de l’effet local à un mécanisme en chaîne. Une surface produite ou déplacée doit devenir une condition suivie par le moteur, y compris quand un acteur change, qu’un circuit se déclenche ou qu’une récupération restaure une vue ancienne.

## Reproduction

```sh
node scripts/measure-sic-pixels-mechanisms.mjs seal reserve.json
node scripts/measure-sic-pixels-mechanisms.mjs measure reference.json reserve.json bcc34198c202e64c8ed6e8ffa281a7f97ea95a30
node scripts/measure-sic-pixels-mechanisms.mjs measure candidat.json reserve.json
node scripts/measure-sic-pixels-mechanisms.mjs goals-only destinations-seules.json reserve.json
node scripts/measure-sic-physical-transfer.mjs qualify cycle-22-reserve.json
node scripts/measure-sic-physical-transfer.mjs recover cycle-22-rejeu.json cycle-22-reserve.json
node --test tests/sic-pixel-transport.test.ts tests/sic-generated-hazard-recovery.test.mjs tests/sic-recovery.test.ts
npm run typecheck
```
