# CGWL L5 · Deux retours au départ

Les quatre gestes A76–77 et A93–94 ont été relus dans l’ordre avec le reçu 16460431831, source `bdb3c184`, et les textes C7. La grille avant A65 sert de référence à tout le niveau. Le dernier écran de chacune des deux animations lui est identique pixel par pixel, empreinte `db0c1878a43ebcce`. Le [lecteur](../../../../src/sic/observed-carry-reset.ts) utilise la grille d’entrée déjà capturée dans le résumé et les positions retenues pour la décision. Les hypothèses sont celles de [observeGuardedFerry](../../../../src/sic/guarded-ferry.ts). Aucun texte hérité ni choix ultérieur ne sert à identifier la paire.

## A76–77 · Après le dépôt tenté

- **Why A76.** Le texte hérité explique le dépôt du gris foncé par la traversée suivante à vide vers le vert. La composition conservée localise le porteur en (41, 41), le vert en (13, 45) et les sept commandes prévues. C’est encore un projet.
- **Check A76.** L’hérité demande un dépôt et un porteur libre. Le texte composé conservé pointe le récepteur gris foncé en (53, 13) et demande de contrôler les deux conditions.
- **Observed A76.** L’hérité signalait le retour initial et une cause possible. La composition antérieure se limitait à « 519 pixels changed. ». L’image 12 rétablit le plateau initial, avec le porteur en (21, 21) et le gris foncé en (13, 13). Le dépôt attendu ne tient donc pas sur la grille de reprise. La seule paire projetée dans une même colonne réunissait les deux gris en colonne 53. Son rôle dans l’échec reste hypothétique.
- **A77.** Le Why C7 ajoute à l’approche héritée la précaution de séparer les gris. Down engage les six pas vers le vert dans une route de 22 commandes. Le Check localise le centre attendu en (21, 25) et surveille les passagers. Le retour mesure ce déplacement depuis (21, 21), les objets restant en place. Il vérifie le premier pas, sans établir la cause de l’échec.

## A93–94 · Après la traversée à vide

- **Why A93.** L’hérité invoque une traversée déjà vue, les passagers pouvant attendre. La composition conservée expose la première précaution, maintenir les deux gris séparés, dans une fin de route à six commandes.
- **Check A93.** L’hérité demande de retrouver le porteur sur la rive de départ et les passagers en place. La composition conservée situe le centre attendu en (21, 17).
- **Observed A93.** L’hérité précisait la possible implication du vert et du gris clair. La composition antérieure « 528 pixels changed. » perdait la contradiction. La lecture proposée relie le retour exact à la prévision démentie et circonscrit l’incertitude.

> Frame 22 restored the initial board. The carrier ended at pixel (21, 21). The green object returned from pixel (53, 45) to pixel (13, 45). The plan would leave the green object and the light gray object together in column 53. This pairing may explain the reset.

- **A94.** Le Why C7 conserve l’objectif hérité d’approcher le gris foncé en deux pas sur 32 commandes. Il explique la double précaution. Up doit garder le gris clair séparé à la fois du gris foncé et du vert. Le Check vise (21, 17), comme à A93. Cette fois le déplacement part de (21, 21) et aboutit bien là, sans déplacer les objets en attente. Le premier échec ne suffit pas à expliquer le second.

## Portée de la revue

Deux propositions individuelles pour les Observed de A76 et A93. Les autres champs de ces quatre gestes restent inchangés. Les [contre-épreuves](carry-reset.test.mjs) retirent notamment l’entrée du niveau, modifient un seul pixel de cette entrée, interrompent l’animation et introduisent plusieurs paires possibles. Les faits natifs et les commandes restent intacts.

Les trois champs se répondent désormais sur les deux révisions. L’image finale et les positions remplacent les totaux de pixels dans le raisonnement. La prudence sur la cause est justifiée. Les termes « carrier » et « receiver » demandent encore au lecteur de reconnaître les rôles, et le constat du retour au départ nécessite de comparer le plateau entier au début du niveau. Les quatre gestes ne couvrent pas toutes les traversées. Les neuf Observed C7 et les 30 Why et Check C6 doivent garder leur texte et leur signature.
