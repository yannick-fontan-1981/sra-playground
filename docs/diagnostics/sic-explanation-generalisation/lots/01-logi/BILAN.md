# Lot 01 · LOGI · Pourquoi garder 22 et abandonner 19 ?

**Verdict · comparable dans LOGI.** À 29, SIC a réussi son geste et changé de cible. La nouvelle mesure rend 21 préférable. Rien n’établit que 19 aurait échoué.

## Cinq décisions, retour masqué puis révélé

But en L4 · allumer le voyant (11, 6). Nouveau but en L5 · allumer les trois ensemble. Les réglages codent les commandes. H compte les hypothèses locales compatibles, additionnées sur les sorties finales. Le classement donne les deux premiers scores nets avant de connaître l’effet final.

| Source | Avant le geste · réglage, H, classement | Commande et attente | Retour observé | Conséquence |
|---|---|---|---|---|
| [L4 A14](donnees.json#L42-L154) | 63, H=3 · **22** (0,4984) devant 54 (0,1620) | (6, 51) au gris → 62, premier des trois clics vers 22 | 62 atteint, trois entrées changent, voyant gris | H=2, encore deux clics vers 22 |
| [L4 A15](donnees.json#L157-L264) | 62, H=2 · **22** (0,8800) devant 54 (0,3819) | (32, 51) au gris → 54, préparer 22 | 54 atteint, deux signaux changent, voyant gris | H=1, 54 testé, 22 toujours premier |
| [L4 A16](donnees.json#L267-L369) | 54, H=1 · **22** (1) devant 38 (0) | (50, 51) au gris → 22, tester le voyant | Image 2, commande grise et voyant actif | L4 terminé |
| [L5 A20](donnees.json#L634-L739) | 28, H=10 · **19** (0,1400) devant 21 (0,1374) | (6, 51) au vert → 29, premier des quatre clics vers 19 | 29 atteint, deux signaux changent, voyant gauche éteint, droit allumé | H=5, 19 reste accessible en trois clics, 21 le dépasse |
| [L5 A21](donnees.json#L742-L832) | 29, H=5 · **21** (1) devant **31** (0,2500) | (39, 51) au gris → 21, tester les trois voyants | Image 2, commande grise et trois voyants actifs | L5 terminé, 19 non testé |

[Sources appariées](PREUVES.md#provenance-et-périmètre) · Choix, *Why* et *Check* de `a988df13` (48483478029). *Observed* d’une autre exécution, `01422dd5` (48634502982).

## Du but au prochain geste

**Calcul natif.** [LOGI](../../../../../src/sic/logic-cascade.ts#L147) multiplie les activations estimées sur un même réglage inédit dans le budget, puis déduit 0,12 par clic supplémentaire. Vers la meilleure cible accessible, SIC préfère une étape inédite puis la commande la plus à gauche. Il reclasse après chaque clic. À A15, 54 arrive deuxième comme cible et premier comme étape vers 22. Pour 22, l’estimation passe de 0,7384 à 1 puis reste à 1. Le coût tombe de 0,24 à 0,12 puis 0. En L4, aucun contrôle n’isole le rôle du filtrage.

**Intervention locale à A21.** Le pas de 28 à 29 raccourcit les trajets vers 19 et 21 d’un clic chacun. Sans la dernière mesure dans les filtres, ces deux cibles gagnent chacune 0,12. **19 conserve 0,00255 d’avance** (0,2600 contre 0,2574) et SIC irait à 31. L’image, les visites, le budget, les 27 options et leurs distances restent fixes. Le filtre 1 seul ramène 19 à −0,2400. Pris isolément, les filtres 2 et 3 relèvent 21 à 0,4604 et 0,5591 respectivement. Chacun suffit à inverser le choix, aucun n’est indispensable. Les trois ensemble donnent −0,2400 pour 19 et 1 pour 21. [Huit variantes](reference.json#L82) vérifiées par [le contrôle](controle.mjs) sur cinq choix L5 reconstruits. La cause physique des signaux reste ouverte.

**Limite du geste seul.** SIC révise malgré la réussite d’A20. Il poursuit malgré la baisse de H après A14 et A15. Même le clic vers 21 réduit la distance à 19 de trois clics à deux. Lire `choice.ranking.goalSetting` avant le retour lève l’ambiguïté.

**Relation candidate.** À but constant, conserver les faits valides et poursuivre si la suite accessible reste strictement préférable pour l’effet recherché, coût restant compris. Réviser si une autre la dépasse. Un prérequis démenti impose de réexaminer la suite dépendante même sans alternative connue. En cas d’incertitude décisive, chercher un essai abordable dont les modèles prédisent des retours distincts. Ces deux derniers cas restent à tester.

## Anglais · ajouts humains proposés au Why

**[A15](donnees.json#L262-L264)** · L’ordre est expliqué, la continuité reste implicite. “We reached 62 as planned. Even after allowing for the extra click, setting 22 still ranks above 54 for lighting the final indicator. Of the two controls we need to turn gray, (32, 51) is on the left. Clicking it takes us to 54, leaving only (50, 51) to change.”

*Check* conservé · vérifier (32, 51) et comparer le voyant sans exiger son allumage. *Observed* conservé · les deux signaux changent et “The final indicator at pixel (11, 6) remained gray.”

**[A21](donnees.json#L830-L832)** · “This comparison selects a different setting” laisse la raison ouverte. “We reached 29 on the way to 19. The left indicator went out and the right one lit up. With that reading, setting 21 now ranks ahead of 19 for lighting all three. We can test 21 in one click by turning the control at (39, 51) gray.”

*Check* conservé · vérifier la commande et tester les trois voyants ensemble. *Observed* conservé · seule l’image 2 confirme “All 3 final indicators were active. SIC completed level 5.”

**Demande au lot 2 d’explicabilité.** Relier la cible précédente, l’étape prévue et atteinte, la mesure et la cible réévaluée. Pour chiffrer l’écart, tracer le score actualisé de l’ancienne cible dès qu’elle quitte les deux premières places.

**Prédiction réfutable.** Sur un autre épisode à but, accès et coûts fixes, si la mise à jour fait passer une autre suite devant, SIC devrait changer de cible. Sans cette mesure, il devrait garder la précédente. Si celle-ci retrouve un avantage strict et un premier geste disponible mais que SIC choisit encore l’autre, rejeter le rapprochement. Aucun transfert établi.
