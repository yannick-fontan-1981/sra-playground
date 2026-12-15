# RS-05J — Essayer avant la première victoire

Le critère du [protocole](PROTOCOLE.md) est atteint. Les trois jeux gardent leurs 18 crédits, en 288 gestes au lieu de 306. Sur les deux témoins, le gain de 13 gestes vient entièrement de TEQU. Les trois jeux étaient connus. Le choix des commandes a été figé avant les témoins. Les deux domaines, catalogue et assemblage, disposent chacun d’un lecteur spécifique. Le transfert porte sur le contrôle des hypothèses et le réemploi des réglages observés. L’accès au second domaine a été programmé avant la mesure.

| Jeu depuis L1 | RS-05I par niveau | RS-05J par niveau | Total I → J | Gain | Décisions J |
| --- | --- | --- | --- | ---: | ---: |
| COMB, développement | 8, 7, 11, 15, 23, 26 | 3, 7, 11, 15, 23, 26 | 90 → 85 | 5 | 2 |
| TEQU, transfert | 8, 18, 23, 22, 15, 20 | 8, 17, 19, 18, 13, 18 | 106 → 93 | 13 | 5 |
| RSWP, témoin | 3, 8, 8, 11, 30, 50 | 3, 8, 8, 11, 30, 50 | 110 → 110 | 0 | 0 |

Les [reçus consolidés](report.json) donnent les empreintes et les prédictions évaluées. Sur TEQU, les cinq retours confirment le maintien du réglage protégé. Le retrait de J sur les six niveaux redonne les 106 gestes et l’empreinte de [RS-05I](../rs05i/audit.json). RSWP utilise sa procédure de mise en correspondance de panneaux, qui ne sollicite pas ce nouveau contrôle. Son empreinte reste strictement identique. Aucun niveau supplémentaire n’a été gagné.

| TEQU | Geste depuis L1 | Choix antérieur | Décision exécutée | Valeur conservée | Gestes économisés sur le niveau |
| --- | ---: | --- | --- | --- | ---: |
| L2 | 13 | Clic en (14,6) | Poser | Position 9 | 1 |
| L3 | 29 | Réduire | Poser | Position 0 | 4 |
| L4 | 50 | Agrandir | Poser | Position 0 | 4 |
| L5 | 64 | Clic en (46,6) | Poser | Position 0 | 2 |
| L6 | 80 | Agrandir | Décaler à gauche | Largeur 5 | 2 |

Au L2 de TEQU, le geste 12 réduit la largeur de 7 à 5 sans déplacer la pièce ni entamer le stock. Le moteur pose la pièce sur le support déjà aligné. Le stock descend de 6 à 5, la position et la largeur restent lisibles et inchangées. Au L6, le même raisonnement porte sur la largeur pendant un déplacement.

## De la relation visible au geste

Dans [le catalogue](../../../../src/sic/visible-configuration-coverage.ts), J peut proposer un geste avant le premier crédit. Il faut des commandes avec leurs valeurs lisibles, un catalogue complet sans ambiguïté et une carte active unique qui correspond aux réglages. La carte quittée doit apparaître visitée et les autres visites doivent rester compatibles. On peut alors tester une carte inédite accessible en un seul geste sur un autre axe. Le détecteur générique de déplacements de I ne relevait son premier déplacement sur COMB qu’au geste 9, en L2. Ici, le lien entre la carte active et les valeurs des réglages fournit la preuve supplémentaire dès le L1.

[Le contrôle commun](../../../../src/sic/selective-dependence.ts) applique trois conditions aux faits mesurés. C08 exige une seule variation entre deux observations distinctes. C25 exige que l’état à réutiliser corresponde toujours au dernier retour et à sa référence. C13 exige deux prédictions distinctes sur la même commande. Inner Voice vérifie ensuite quelle prédiction tient, sous réserve que l’action ait produit l’édition attendue et que le retour soit lisible. Une seule observation ne prouve aucune indépendance universelle.

Sur COMB, ACTION1 fait passer les réglages de (4,4) à (9,4). Au geste 2, le clic (38,20) remplace ACTION3. Le second réglage change et le premier reste à 9. Le clic (24,20) donne ensuite le crédit. Le passage de niveau clôt l’essai, sans compter comme une deuxième mesure de stabilité. Retirer séparément C08 ou C25, ou rendre les deux prédictions de C13 identiques, reproduit à chaque fois les huit gestes et l’empreinte du L1 de I.

Dans [le planificateur des supports](../../../../src/sic/supported-span.ts), les observations portent sur la position, la largeur et le stock. [La comparaison des ordres](../../../../src/sic/setting-order.ts) estime les réglages restant à faire. Elle conserve la structure supérieure, l’ordre des pièces qui se superposent, la hauteur d’arrivée et les contraintes de stock. Elle exige un coût strictement plus faible et une première commande différente. Le gain prévu est une estimation, le gain rapporté est celui des gestes exécutés.

## Contrôles et limites

Les [deux scènes synthétiques](native.mjs) passent dans le moteur natif avec d’autres dimensions, palettes et emplacements, à partir de clics seuls. Les tickets 2 et 3 réemploient les références des observations précédentes. Avec le mécanisme désactivé, l’exploration termine également les deux scènes en trois gestes, avec un dernier point différent. Ces essais démontrent le réemploi, sans avantage en gestes. Si les deux réglages changent ensemble, aucun essai J n’est déclenché. Si le réglage protégé change pendant le test, J cesse de proposer un geste. Dans les deux variantes, l’exploration ordinaire essaie ensuite le même clic. Les deux scénarios négatifs par variante restent sans crédit à dix gestes.

Le choix d’une carte voisine et le calcul du coût sont des procédures existantes ou déterministes. Les retraits mesurent l’effet du nouveau mécanisme dans SIC. Ils ne démontrent pas une supériorité sur toute règle directe qui aurait accès aux mêmes faits. Il n’y a pas de nouvelle campagne sur les 111 jeux, ni de conclusion sur les 28 cohérences prises ensemble.

## Traçabilité et reproduction

[Premier lancement](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49181654729) sur `ba0edc695`. COMB et RSWP se terminent. Les deux parcours de TEQU rencontrent au L3 une valeur absente dans l’état natif. La [correction](https://github.com/yannick-fontan-1981/sra-playground/commit/2f57a87994abf20f276d642d26022843651a803b) écrit `null` quand l’observation manque. Les critères et les coûts sont inchangés. [Seul TEQU a été repris](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49181962393), depuis L1 avec et sans J. Les empreintes des L1 et L2 concordent avec celles des deux parcours interrompus. COMB et RSWP n’ont exécuté aucune action de la famille corrigée. Le bilan associe donc explicitement deux révisions.

Les trois parcours retenus représentent 127,947 s de temps cumulé par niveau, auxquels s’ajoutent 66,235 s de retraits. Le comparatif a pris 6 min 37 s entre la création du premier lancement et la fin du dernier lot, incident compris, avec un pic de trois lots. Les huit tests locaux et les huit scénarios natifs sont distincts.

Le [contrôle de continuité](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49181962071) a réussi sur `2f57a8799`, 32 tâches sur 32, dont TypeScript, les parcours protégés de SS10 jusqu’au L7 et de SS11 jusqu’au L5, et la réconciliation finale par `npm run test:sic-continuity`. Le contrôle initial a été annulé après l’erreur de sérialisation. Le contrôle corrigé a pris 19 min 17 s. Il s’est écoulé 22 min 28 s entre le lancement du comparatif et la fin de la réconciliation. Aucun changement du moteur après le contrôle.

## Suite proposée

Pour RS-05K, transmettre les réfutations à l’exploration commune. Après une contradiction, écarter la répétition immédiate du même test si les faits pertinents sont inchangés. Rouvrir le choix si une condition a changé. Mesurer le premier choix après réfutation, les gestes redondants, les crédits et le coût. Comparer avec une règle directe disposant des mêmes observations, des mêmes ordres réalisables et du même budget. Conserver un témoin où une répétition devient utile.

Pour une vérification à partir des artefacts GitHub avec Node 24, sans relancer de jeu, utiliser les commandes suivantes. Les artefacts sont conservés 30 jours.

```sh
d=docs/diagnostics/sic-raisonnement-symbolique/rs05j
gh run download 49181654729 -D initial
gh run download 49181962393 -D repair
node "$d/compare.mjs" initial repair
```

Pour jouer les cas de contrôle locaux, exécuter séparément les commandes suivantes.

```sh
node --test tests/sic-selective-dependence.test.ts tests/sic-span-retention.test.mjs tests/sic-supported-span.test.ts tests/sic-visible-configuration-coverage.test.ts
node docs/diagnostics/sic-raisonnement-symbolique/rs05j/native.mjs
```
