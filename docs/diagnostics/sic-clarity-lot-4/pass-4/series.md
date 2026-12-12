# Décisions de la première série

[Suivi](../progress.md) · [Données de départ](../pass-3/merged/README.md) · [Revue des obstacles](actors.md) · [Rotations](rotation.md) · [Transferts](transfers.md)

Les numéros A comptent depuis le premier geste de L1. Les pixels sont donnés en (colonne, ligne), à partir de 1. Les commandes, plafonds et critères de fin ne changent pas.

## SS02 et SKBN

Le [rejeu 43](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48653781595) sur `0ed0a93248238c8223bf488c9e68c9f3813ee4ed` retrouve les 655 commandes des 14 niveaux. Les 153 champs et 151 images de ce contrôle sont lus par Chromium. Les corrections de SKBN interviennent dans la série suivante. Sur SS02, 77 raisons, 35 attentes et 34 constats ont évolué. Les 35 attentes manquantes se composent désormais avant le geste.

- **A6–7**. Rejoindre (18, 30) prépare la séparation. Dès A6, la destination immédiate est (15, 30). Le motif à surveiller est déjà visible en (21, 30).
- **A8**. L’ancien constat ne localise que dix pixels modifiés. « The controlled piece moved from pixel (18, 30) to pixel (15, 30). The pattern at pixel (21, 30) stayed in place and the object did not follow into pixel (18, 30). » Il faut à la fois un départ effectivement mesuré, la case revenue au sol, le motif inchangé et le verdict négatif. L’absence de suivi vaut pour cet essai.
- **A9–12**. Les candidats comparés précèdent le déplacement. A9 donne 10 + 4 × 10 = 50 contre 52, A10 donne 6 + 4 × 10 = 46 contre 50. Le premier pas n’atteint pas encore le point de contact. Les raisons chiffrées gardent une répétition et n’explicitent pas pourquoi la distance pèse quatre points. On ne déduit aucune règle de poussée de l’échec du suivi.
- **A13–22**. Un déplacement d’approche nomme la position requise pour pousser, le bloc et la case qui doit rester libre. Le contrôle du pas, distinct de cette cible, précise l’occupation prévue. A20 propose une recherche de placement simultané. La formule sur l’acteur stationnaire reste trop abstraite.
- **A23–33**. Le premier appui doit tenir après le départ de la pièce contrôlée. A33 distingue les deux marques occupées de l’ouverture. « Check whether the passage opens. » Le lecteur de positions n’affirme aucune ouverture à partir du seul nombre de marques. L’ancien constat de fin de niveau à A40 reste utile pour le détail physique visible dans l’animation.
- **A34–40**. Les positions des pièces immobiles sont relues sur le plateau rendu. À la transition de niveau, le nouveau plateau ne fournit pas la position finale du niveau précédent.
- **Au-delà du niveau 1**. Une impossibilité de rejoindre la destination en marchant n’est formulée que si la recherche l’a mesurée au départ du premier contact du plan. Une pose sur l’eau reste un effet possible. Les anciens tests de l’explication de base vérifient toujours le lien au contact antérieur. Leurs assertions complémentaires examinent aussi la version finale enrichie.

## AS66, LS19 et témoin LS20

Le [rejeu 42](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48652801121) sur `545cb239d9068d1d1150166acdb54aedb7213afe` retrouve les parcours physiques et les budgets. Le témoin LS20 passe. La comparaison de LS19 s'arrête à A315 sur l'ajout de la preuve de rotation A272. Le contrôle combiné exige que tous les renvois antérieurs restent présents dans leur ordre, vérifie l’antériorité et conserve les ajouts dans le dossier de preuve. Le décompte final repose sur la source combinée.

## Ordre des séries suivantes

| Source | Jeux et contrôle à poursuivre |
|---|---|
| `d496280fe1a5456522a08ddd4ae5397b2c875fc5` | GRIL et WA30. Vérifier les exclusions de cartes, le dernier choix, les orientations et les déplacements de préparation. |
| `33516398ed72f9f59af82b5f02a8da4f97da41c7` | SKBN, SERI, GARE et SC25. Vérifier les contacts prévus, les appuis maintenus et les transferts successifs. |
| `0030f23769f91f72bd42bf0afa89209550785b1d` | PIPE, GABA et TICT, puis CN04 et HPDL. Contrôler les premières expériences, les essais répétés et les réglages. |
| `7107755b79b33fb43054c5eff130aff90a27e7c6` | CRAF, S5I5 et FOGW. Contrôler la contribution d’un symbole, les jauges et le premier pas. |
| `7e0fca764d1986a612be6ae0fc290d26d1c8a337` | MIND, ZIPP, HANO et PORT. Examiner la révision après retour, la trace, le support et la portée de la préparation. |

Le [rejeu sur une seule source](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48654132941) départage les propositions et les contre-exemples. Les notes et décisions globales figurent dans le [bilan](README.md).
