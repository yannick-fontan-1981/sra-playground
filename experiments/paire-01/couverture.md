# Paire 01 — notes à lire après l’essai

## Corpus inspecté

Point de référence GitHub `d0e7527ca8033bd805a6d7a8bb021eff62e87021`. Les 125 identifiants distincts du catalogue se répartissent entre les jeux officiels et Custom 1 à 4, à raison de 25 par groupe. Ils totalisent 836 niveaux déclarés. Les 25 jeux qui porteraient ce total à 150 n’ont pas été retrouvés dans ce catalogue.

La présélection porte sur les descriptions du catalogue, les titres de sections et les passages pertinents de 89 dossiers de raisonnement du dépôt ARC-AGI-3-Yannick-Fontan, ainsi que les spécifications de SS02–SS25. SS01 dispose d’une intégration et de niveaux spécifiques. Les descriptions officielles du catalogue sont génériques. Les 25 jeux officiels ont chacun un dossier de raisonnement. Cette revue documentaire ne constitue pas un rejeu exhaustif.

## Hypothèse

Capacité visée : déterminer expérimentalement la priorité entre des effets concurrents sur une même case. Dix des 89 dossiers contiennent dans un titre la priorité, la simultanéité ou la non-commutativité, y compris des priorités de stratégie. RSWP (§4.3) arbitre des demandes de routes simultanées avec une priorité fixe. LKEY (niveau 4) demande d’ordonner des opérations non commutatives. DICO emploie des interventions pour localiser un défaut. Aucun des cas documentés examinés n’a fourni cette paire de deux conventions opposées à matériel et géométrie constants. La rareté précise reste une hypothèse à réviser si un contre-exemple ou un catalogue complémentaire apparaît.

Références : `src/games/catalog.ts`, `experiments/sinking-star-ss*/` et, dans l’autre dépôt, `docs/oracles/{RSWP,LKEY,DICO}/`.

## Construction et validation humaine

Trois graines fixes génèrent des plaques connexes sur une grille de 5 × 5. Chaque planche a une intersection propre à chaque paire de plaques et une intersection triple. La planche d’essai laisse permuter les plaques et observer immédiatement le nouveau tirage. Les deux planches de transfert masquent toutes les intersections. Elles diffèrent par leur géométrie et leur ordre. La même séquence de planches est présentée dans les jeux A et B. A donne la priorité à la dernière plaque qui couvre la case, B à la première. La réponse diffère sur chacune des quatre cases masquées.

Les deux jeux restent des candidats en essai. Après la partie, demander quelle observation a changé le choix, si une stratégie de contournement a fonctionné, et si le joueur souhaite conserver, modifier ou écarter la paire. Les essais et les remarques facultatives restent dans le navigateur jusqu’à la copie volontaire du bilan. Un succès après plusieurs propositions ne prouve pas à lui seul que le joueur a appris la règle.
