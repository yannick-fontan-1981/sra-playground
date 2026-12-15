# RS-06A · Ce qu’il faut retenir d’une paire de commandes

[Protocole](PROTOCOLE.md) gelé en `d897b20cf` avant le contrôle des 95 autres jeux. [Calcul commun](../../../../src/sic/inner-voice-order-evidence.ts) · [Bilan par jeu](jeux.csv) · [Résultats des 95 jeux](results.json) · [Seize jeux de mise au point](../rs05z/results.json)

Le lecteur conserve une préférence si un ordre préserve davantage d’un effet sans perdre sur l’autre. Un échec des deux ordres reste local. Une préférence opposée rouvre les deux ordres. La mémoire reste propre au jeu, au type des commandes et à la relation entre les tailles des effets.

| Groupe | Niveaux considérés | Comparables | Réussites du critère visuel | Changements face au témoin simple | Gains / pertes |
|---|---:|---:|---:|---:|---:|
| 16 jeux de Z | 107 | 63 | 16 | 8 | 0 / 0 |
| 86 autres hors SS | 541 | 286 | 88 | 28 | 9 / 0 |
| SS01 à SS09 | 72 | 55 | 0 | 11 | 0 / 0 |
| Total | 720 | 404 | 104 | 47 | 9 / 0 |

Les 316 exclusions comprennent 296 paires sans effet propre mesurable de chaque côté, 19 changements de scène ou fins de partie, et une entrée avec une seule commande distincte. Les 16 jeux de Z sont relus sans nouvelle exécution. Les 95 autres font l’objet d’expériences appariées, hors résolution complète. RLAI et RSRV exigent un départ depuis L1. L’adaptateur de collecte reconstitue les deux départs avec les [commandes de P](starts.json) et vérifie les empreintes cumulées. La décision gelée n’a pas été modifiée.

## Le résultat dépend du témoin

- Sur les 63 situations de Z, les huit occasions manquées sont récupérées. La règle simple réussit également 16 fois.
- Sur les 86 autres jeux hors SS, le témoin simple perd cinq comparaisons sur DICO L2 à L6 et quatre sur HOLE L2, L3, L4 et L6. Ces deux jeux ont déjà été étudiés dans SIC. Ils étaient exclus de la mise au point de cette correction.
- Sur les 404 cas, le jugement change 37 préférences face à la dernière réussite exclusive. Le nombre d’effets intégralement conservés ne change jamais. Face à la dernière dominance partielle, **les 404 choix sont identiques**. Trois révisions retirent une préférence sur GRAV L6, SNAR L6 et SS05 L5. Leur utilité au choix suivant reste à démontrer.

Le résultat porte sur des pixels conservés après deux commandes. Sur HOLE, conserver ce qui a été peint avant une sélection pourrait conserver la mauvaise couleur. Il faut éprouver le rôle de chaque effet pour le crédit avant de changer la politique du moteur. Aucun gain de niveau ne peut être déduit de ces neuf différences.

## Reproduction

```powershell
$d = 'docs/diagnostics/sic-raisonnement-symbolique/rs06a'
node "$d/audit.mjs"
node --test tests/inner-voice-order-evidence.test.ts
```

L’audit recalcule chaque décision sans livrer les retours combinés au jugement avant le choix. Les [entrées](inputs.json) viennent des commandes de P, extraites par [extract.mjs](../rs05z/extract.mjs) avec le paramètre complémentaire `complement`. Pour une nouvelle collecte physique, indiquer un répertoire de reçus à [collect.mjs](collect.mjs), puis le même chemin à l’audit. Une interruption permet la reprise des niveaux manquants.
