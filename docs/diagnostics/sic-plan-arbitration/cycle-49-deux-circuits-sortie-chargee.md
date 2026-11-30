# Cycle 49 — Sortie chargée et circuits indépendants

Référence du moteur `68f93981c10714df24749763c8b26ae2676f3818`. Candidat `86df2669b74df932d2d3120bd588688ecaf0fe92`. Les règles physiques de SS19 sont exécutées sur des cartes créées pour le banc. Aucun niveau officiel de SS10–SS25 n’est instancié.

## Du circuit unique aux effets indépendants

Le profil d’appui collectif du cycle 48 active et relâche le même circuit. La signature archivée qui s’en approche demande deux circuits distincts. Le premier reçoit une caisse et déplace le Barde. Le deuxième est déjà tenu par le Magicien. Le mouvement du Barde libère ce deuxième circuit sans décharger le premier et déplace une autre caisse. L’arrivée du Guerrier est également visible dans l’intervalle correspondant. Le test physique rejoue en plus un retrait prématuré de la première charge. Le Barde revient alors sur le piston d’origine.

La nouvelle configuration avec deux circuits et une caisse sur la sortie est gagnée en 12 opérations sur la référence et 13 sur le candidat. Les deux relectures établissent la même relation entre les signatures archivées. Le vérificateur attribue cette paire à effectif exact à SS19 N3, paire 6. Le cas où le deuxième piston reste lisible la reproduit aussi et ajoute la paire 16 de SS19 N2, deux déplacements consécutifs du Guerrier puis du Magicien sans changement de matière ni de pression. Il s’agit de deux intervalles de physique ordonnés dans une arène gagnée. La composition entière du niveau archivé reste à établir.

## Appui maintenu pendant une question de déplacement

Dans le cas à circuit unique, la même sortie est physiquement franchissable quand le mouvement du passager entraîne la caisse. Le moteur de référence rejetait l’arrivée dès qu’un objet occupait sa sortie. Il relâchait alors l’appui avant de traiter l’obstacle. Le candidat admet un essai unitaire si un objet occupe l’axe de sortie et si une case libre existe derrière. Il revalide auparavant le circuit et les occupants qui le maintiennent. L’essai se clôt sur le retour physique et une direction connue ne convertit pas à elle seule l’essai en projection de franchissement.

Avec 80 opérations et 70 s actives, l’arène à circuit unique passe d’un échec au plafond à une victoire en 9 opérations. L’opération 4 active la pression et entraîne le Barde. L’opération 6 déplace le Barde, le Magicien et la caisse de sortie. L’opération 7 confirme un second déplacement de cette caisse. Le Guerrier termine à l’opération 9. La caisse placée à côté de la sortie laisse le témoin inchangé à 8 opérations. Le témoin sans caisse de sortie du cycle 48 garde aussi ses 8 opérations.

La brique élargie est la composition d’une preuve de maintien avec un essai sur un obstacle. Elle utilise les reconnaissances de terrain, de charge et de mouvement déjà en place. Les cas qualifiés ne requièrent pas de primitive nouvelle.

## Mesure et portée

| Arène | Référence | Candidat |
| --- | ---: | ---: |
| Appui collectif, sortie libre | Gagnée en 8 | Gagnée en 8 |
| Appui collectif, caisse à côté de la sortie | Gagnée en 8 | Gagnée en 8 |
| Appui collectif, caisse sur la sortie | Arrêt à 80 | Gagnée en 9 |
| Deux circuits, destination superposée au deuxième piston | Arrêt à 80 | Arrêt à 80 |
| Deux circuits, deuxième piston visible avant la destination | Gagnée en 11 | Gagnée en 11 |
| Deux circuits, caisse sur la sortie et deuxième piston superposé | Gagnée en 12 | Gagnée en 13 |

La victoire en 9 opérations a été rejouée avec une empreinte de trajectoire identique. Les N1 de SS01, SS05, SS06 et SS07 gardent chacun leur victoire et leur empreinte exacte. TypeScript et neuf tests ciblés passent. Le contrôle portant sur une destination superposée au deuxième piston isole une difficulté restante quand aucune caisse ne matérialise le sous-but de sortie. Les deux cartes ne suffisent pas à attribuer l’écart exclusivement au dessin du piston.

Avec les cohortes antérieures conservées, l’audit passe de 8 à 10 paires strictes sur 831, dont les premières 2 sur 299 à trois acteurs. Les 245 paires à quatre acteurs restent sans témoin strict. Aucun enchaînement intégral des 128 niveaux scellés n’est attesté par cette mesure. [Reçus](cycle-49-recu-circuits.json) · [Rapprochement cumulatif](cycle-49-frontiere-transfert.json)

## Reproduction

```powershell
node scripts/measure-sic-exact-roster-load.mjs cargo-on-exit <recu.json> <revision> <profil-local.json>
node scripts/measure-sic-exact-roster-load.mjs dual-circuit-loaded-exit <recu.json> <revision> <profil-local.json>
```
