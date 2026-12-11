# Prismes dans le SRA Playground

**Version 385 vérifiée sur le site privé.** PR #326 intégrée sur [main](https://github.com/yannick-fontan-1981/sra-playground/commit/7a2ff5950a1dcd0eb5a18fb483719ae0952e9fb6). [Jouer depuis L1](https://sra-playground.yannick-fontan.chatgpt.site/?game=PRSM#playground) dans Experimental → PRSM — Prismes.

[Synthèse G03](BILAN.md) · [Reprise et contrôles](REPRISE.md) · [Session publiée](site-sic.json) · [Contrôle manuel](site-manuel.json).

**SIC obtient 1/6 en 494 gestes**, avec un arrêt au plafond de temps actif du L2. Le bouton de navigation historique est supprimé. Les six voyants sont passifs. L’archive citée dans le texte historique ci-dessous reproduit l’ancienne interface. Ne pas l’utiliser pour tester les voyants actuels.

## Archive du premier essai à 104 clics

**Résultat sur le jeu humain ARC-3. Un niveau distinct validé sur six.** Depuis une session vierge sur L1, SIC termine le premier tableau au clic 34. Au deuxième tableau, il revient au premier puis le termine une seconde fois. Le compteur reste à 1. Le jeu affiche alors le tableau 2. Le message « Level completed. » concerne le dernier passage du tableau 1.

### Reproduire

[Télécharger la copie locale pour Prismes](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48861814609/artifacts/16562926762) depuis GitHub avant le 10 janvier 2027. Décompresser le ZIP et lancer `Prismes.py` avec Python 3. Le lanceur utilise la bibliothèque standard, sert uniquement le dossier `app` sur 127.0.0.1 et ouvre le plateau. Fermer le serveur avec Ctrl+C. Le paquet vise le jeu natif PRSM et SIC. Les ressources WebAssembly des jeux Python ne sont pas préparées dans ce paquet.

Dans la branche `experiment/prismes-sra-playground-20261211`, choisir **Experimental → PRSM — Prismes** ou ouvrir `/?game=PRSM#playground`. L’entrée reste séparée de la galerie et des effectifs de référence. Les commandes manuelles sont dans le canevas 64 × 64. L’onglet **SRA Agent** conserve les commandes du Playground. Lancer **SIC → Solve All** sur un chargement neuf depuis L1. Pour commencer une autre partie, recharger le jeu.

Le [protocole de cet essai](../../../experiments/sic-g03-r04/README.md) est antérieur au premier parcours. Le jeu reprend la [version humaine](https://github.com/yannick-fontan-1981/sra-playground/tree/5fa920c9ec60e446a5e78e0c7768ea0d073ae2ca/experiments/sic-g03-r04/arc3-v3), avec relectures libres, indices et retour aux tableaux déjà terminés. Le moteur est celui de `a892ea9f7bde40ee8f3b8d13615660591a5d0441`. Aucun changement des stratégies, des déclarations de raisonnement ou du budget. Le worker de jeu est séparé du worker de raisonnement. La projection V6 copiée ne comporte que les images, la palette, les actions disponibles, l’état public, le niveau, le nombre de niveaux crédités et l’indice de pas.

### Ce que montrent les retours

| Séquence | Résultat observé | Clics | Image finale identique à l’image précédente |
| --- | --- | ---: | ---: |
| A1 à A34 | L1 terminé une première fois | 34 | 26 |
| A35 à A70 | L2 quitté sans réponse par sélection de L1 | 36 | 32 |
| A71 à A104 | L1 terminé une deuxième fois | 34 | 26 |
| Total | 1 niveau distinct, retour à L2 | 104 | 84 |

Les 84 images finales inchangées incluent des animations de relecture. Elles ne prouvent pas que les 84 gestes étaient tous inutiles. Le jeu n’a déclenché aucune reprise sur réponse erronée. Les 104 clics ont reçu un retour et SIC n’a ordonné aucun reset. L’interface regroupe les passages par numéro de niveau, d’où les 68 actions affichées pour L1.

**Perception.** Les 21 premiers clics précèdent la première lecture effective. Ils ne changent aucun pixel. La première proposition visible dans le résumé rapproche des marques carrées répétées. Les coordonnées seules ne suffisent pas à établir l’hypothèse que le moteur se faisait de la fonction du lecteur.

**Choix.** Sur les deux premiers tableaux, les 25 premières coordonnées sont identiques dans le même ordre. Le premier lecteur est activé en A22 puis en A56. SIC sollicite aussi l’indice en A24 et A58. La seconde lecture effective se fait à droite dans les deux cas. Le tableau 1 demande de changer pour obtenir le côté manquant. Sur le tableau 2, le fil a bougé et c’est la répétition à gauche qui apporterait l’autre mesure.

| Essai hors moteur au même préfixe | Répéter à gauche (12, 36) | Changer à droite (47, 36) | Geste effectué par SIC |
| --- | --- | --- | --- |
| L1 avant A25 | Réponses fermées | Réponses ouvertes | Droite |
| L2 avant A59 | Réponses ouvertes | Réponses fermées | Droite |

Le [vérificateur](replay.mjs) rejoue chaque préfixe de la [trace](trace.json) depuis le L1 dans le jeu seul, puis change un seul clic. Il compte dans l’image les pixels des deux faces de réponse. Les deux emplacements restent vides ou contiennent respectivement 24 et 33 pixels de leur couleur de signe. Ce comptage spécialisé sert uniquement au contrôle après l’essai.

**Consommation.** Au L1, les réponses apparaissent en A25, puis sont sélectionnées correctement en A31 et A34 après de nouvelles lectures et un indice. Au L2, A59 puis A69 visent le lecteur qui ramène encore le côté connu. Les choix restent indisponibles. En A70, le clic (12, 3) sélectionne le voyant du premier tableau. A71 à A104 reproduisent exactement les coordonnées de A1 à A34. Les coordonnées de ce document sont comptées depuis zéro. Le résumé de l’interface numérote les lignes et les colonnes à partir de un.

**Pourquoi l’arrêt.** Le passage de L1 à L2 interrompt naturellement une séquence V6. La commande Solve All compare le niveau et le crédit en fin de séquence à ceux du début. Tous deux sont inchangés sur la deuxième séquence, commencée et terminée à L2 avec un niveau validé. La boucle rend donc la main sans épuiser les 600 gestes autorisés par niveau. Il n’y a aucune observation de L3 à L6 pour SIC.

### Portée

Le parcours manuel automatisé gagne en 26 clics, soit 4, 4, 4, 4, 5 et 5. Il confirme la jouabilité et l’identité des images avec le jeu autonome. Il n’est jamais fourni au solveur. La victoire sur L1 ne démontre pas qu’une règle de répétition a été apprise. Le choix en A59 montre une occasion manquée, sans identifier à lui seul ce qui manquait entre lecture, mémorisation et décision. Le voyant interactif et la règle d’arrêt expliquent pourquoi L2 n’a pas été mené jusqu’au bout. Conserver séparés le jeu humain, le contraste contrôlé G03 et toute réserve future.

### Contrôles et reçus du 11 décembre 2026

- [Essai initial](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48860472593) sur `7c2435ca346838e1d9cf15da7bd650493d790378`. Le contrôle natif a abouti. Le premier lancement du navigateur n'a pas atteint le jeu, la version de Playwright refusant Ubuntu 26.04. Le runner est fixé à Ubuntu 24.04 pour la suite.
- [Première concordance](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48860802992) sur `a83d0d7ed042e8433c3aca9c66766c61cd8e5154`. Le test TypeScript, le build, le parcours manuel et le parcours SIC sont passés. La trace archivée dans ce dossier vient de ce run. Un avertissement de compilation concernait un fichier de référence V7 hors de l’extraction. Le run suivant l’inclut.
- [Vérification finale](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48861814609) sur `fd410e37cb1a95e567e024cf59c1920b224a16d7`. Compilation TypeScript et Vite réussie. Les deux jobs ont testé le même commit. Le serveur local de la copie distribuée a été exercé avec Chromium en mode de contrôle sur port fixe. Le test manuel vérifie le changement d’échelle, les 26 retours par comparaison RGBA, le trophée, le redémarrage et le sélecteur. Le contexte du solveur est neuf. Aucun état injecté. La session Solve All de Chromium prend 86,87 secondes, affichage compris. Le contrôle natif distinct relève 60,78 secondes actives.
- [Captures, résumé et contrôles Chromium](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48861814609/artifacts/16563886848) et [journal natif](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48861814609/artifacts/16561969863). Le journal regroupe gestes, variations de pixels, durées et motifs d’arrêt. Les archives de test sont temporaires. La trace versionnée est une extraction ciblée durable.
- Trajectoire du transport natif, SHA-256 `95a52d39c044bcfb8cbc140dc8f190ca71a774f12a9a96ce582698a537e0917e`, identique sur les trois exécutions. La reproduction compare les 104 transitions, les changements de niveau, les deux séries de 34 clics, puis les quatre essais à choix opposés. Lancer `node docs/diagnostics/prismes-playground/replay.mjs` avec Node 24. Les essais hors moteur ne modifient ni le score ni le parcours de SIC.

Cette copie expérimentale demeure séparée de main et du site. [Registre et reprise](https://github.com/yannick-fontan-1981/sra-playground/tree/5daf535d499dfbb7322e13cc4f7642d64c2a1a46/docs/diagnostics/sic-generalisation). Pour un diagnostic ultérieur, conserver le cas original. Distinguer l’effet du choix de lecteur de celui de la navigation en ne faisant varier qu’une condition à la fois.
