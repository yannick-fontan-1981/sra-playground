# HANO · P13 · résumé ordinaire

[Tester les quatre niveaux](https://sra-playground.yannick-fontan.chatgpt.site/?game=HANO&runThrough=4#playground) · [PR #338](https://github.com/yannick-fontan-1981/sra-playground/pull/338) · [Relecture](review.md) · [Mesures](ordinary.json) · [Fichiers du build](checksums.sha256) · [Contrôle HTTP](live.json)

| Étape | Référence |
|---|---|
| Branche codex/sic-clarity-lot-4 | 0a25b0b6add9754f19918cb365c170c170845751 |
| Base main | d4ea40169ff5b5bba31714f8d91048ad0f0aa6f3 |
| Intégration GitHub | 86d017595074beaf93dee3e555c12a16639c9ad1 |
| Version privée | v399 |
| Source du site | 26d301ba913635811116e76fbf7569f1699e7c48 |
| Arbre commun | 61b1c163f767a3df2853ce6d5297c34718e8bc80 |

## Ce que lit le joueur

| HANO | Why | Check | Observed ou Outcome | Blanc | Orange | Dynamique |
|---|---:|---:|---:|---:|---:|---:|
| Avant | 0 | 0 | 0 | 0 | 180 | 0 % |
| Après | 60 | 60 | 60 | 180 | 0 | 100 % |

Les 180 textes sont produits par les lecteurs existants et correspondent aux propositions P11. Les signatures couvrent chaque choix entier, le canal, les références de preuve et le retour pour le résultat. Le libellé « Prewritten explanation » reste orange dès qu’un héritage est affiché. Seuls deux fichiers de production changent, les registres d’empreintes du lot 4.

**Note de lecture du rendu 4,6/5**. L’évaluation éditoriale P11 était de 4,7/5. La sélection et le mouvement sont distincts. La couleur, la largeur et la position permettent d’identifier les pièces. Les sous-objectifs explicitent pourquoi certains passages par la droite restent provisoires. Les Why atteignent 81 mots et les rappels de prédiction se répètent. Les 56 paires de vignettes « Board evidence » cadrent le support fixe et leurs empreintes visuelles avant et après sont identiques. Pour constater le mouvement, consulter la grille de décision suivante. La séquence finale montre la pile dans l’animation de victoire.

- [A34](HANO-A34.png) explique pourquoi poser la jaune à droite. [A35](HANO-A35.png) montre la nouvelle position avant de sélectionner la verte.
- [A42](HANO-A42.png) place la jaune sur la pièce de 15 pixels au centre. [A43](HANO-A43.png) montre le résultat.
- [A60](HANO-A60.png) donne la dernière condition de taille et la pile terminée. Le troisième champ est intitulé Outcome en fin de niveau.

## Contrôles

- [Rejeu et Chromium](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49061914126) · [preuves](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49061914126/artifacts/16654781811) · [build](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49061914126/artifacts/16654677282). 113 tests croisés et 870 refus attendus. 272 doubles signatures vérifiées, dont les 92 de GRIL.
- HANO depuis L1, un worker, 6 / 10 / 14 / 30 gestes, sans reset ni annulation. Trace F `3a543fb12eab86430572d635d4ae17daa7d702b6137b58dfaea981b5946707fb`. Pour 80 actions et 90 s autorisées par niveau, temps comptés de 1 502, 1 651, 2 620 et 6 738 ms. Les quatre niveaux sont remportés. Chromium 141.0.7390.37 affiche VICTORY, avec 90 liens de grille et 30 retours au début du plan suivis.
- GRIL et SERI sont les seuls témoins ordinaires rejoués. Les 331 admissions précédentes tiennent. Ensemble des trois parcours dans Chromium, 91,647 s de rejeu, 501,703 s avec les visites, un seul jeu à la fois. 135 liens, 79 vues.
- [Continuité SIC](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49061938026) · 30 tâches listées, verdict global réussi. [Plafonds stricts](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49061937998) · 11 tâches, [archive](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49061937998/artifacts/16653724709). Arbre du commit de fusion testé `91814f3a3b4996ef40814998367682506fa752b1` identique à celui du candidat.
- Reconstitution de la v398 sur sa base. Les deux registres historiques générés sont identiques sur la base et le candidat. Les 512 fichiers du build Chromium et de publication ont été recomptés et vérifiés par SHA-256. Empreinte du manifeste `f00b522566b1dab1d94eb0fd14151660ff46b585e1ac550a864d00698eb3735c`. Accueil après retrait du seul script de transport et 19 ressources JS/CSS identiques. Le client HTTP automatisé a reçu 403 (1010) sur le lien paramétré. Le navigateur interactif a ouvert ce même lien sur le domaine privé, atteint WIN en 60 actions et 30 plans et affiché 60/0/0 pour chacun des trois canaux. La chronologie complète des quatre niveaux donne 180 textes visibles en blanc et autant de variantes distinctes. La somme de contrôle des champs, statuts, variantes, couleurs et textes ordonnés vaut `c66c46c4` en ligne et dans le rapport Chromium. Le lien A34 vers A33 a été suivi sur le site. Le bandeau « Dynamic explanation quality · 2.0/5 · provisional · candidate F » reste l’indicateur historique affiché. La note P13 est une appréciation éditoriale distincte.

## Lot 4

21 jeux, 136 niveaux, 3 882 actions, 11 646 champs. Les mesures de GRIL et SERI sont reconfirmées sans nouvelle note. Les 18 autres jeux hors HANO sont reportés depuis le [tableau P11](../delivery/table.md). Les notes P11 portent sur la relecture éditoriale. Celles de P12 et P13 portent sur le résumé affiché.

| Jeu | Blanc | Orange | Note sur 5 | Origine de la note |
|---|---:|---:|---:|---|
| AS66 | 0 | 483 | 4,4 | P11 |
| CN04 | 76 | 644 | 4,6 | P11 |
| CRAF | 112 | 206 | 4,5 | P11 |
| FOGW | 0 | 519 | 4,6 | P11 |
| GABA | 662 | 679 | 4,4 | P11 |
| GARE | 0 | 168 | 4,5 | P11 |
| GRIL | 185 | 37 | 4,5 | P12 |
| HANO | 180 | 0 | 4,6 | P13 |
| HPDL | 12 | 150 | 4,5 | P11 |
| LS19 | 0 | 996 | 4,6 | P11 |
| MIND | 0 | 279 | 4,6 | P11 |
| PIPE | 0 | 252 | 4,5 | P11 |
| PORT | 84 | 264 | 4,7 | P11 |
| S5I5 | 247 | 509 | 4,5 | P11 |
| SC25 | 172 | 287 | 4,4 | P11 |
| SERI | 146 | 16 | 4,3 | P12 |
| SKBN | 0 | 327 | 4,5 | P11 |
| SS02 | 0 | 1638 | 4,6 | P11 |
| TICT | 67 | 107 | 4,5 | P11 |
| WA30 | 307 | 1532 | 4,5 | P11 |
| ZIPP | 0 | 303 | 4,6 | P11 |
| **Total** | **2 250** | **9 396** | | |

19,3 % de champs dynamiques et neuf jeux encore entièrement orange. Pour la suite, MIND est un candidat compact avec 279 positions certifiées pour 279 champs orange et une note éditoriale de 4,6/5.
