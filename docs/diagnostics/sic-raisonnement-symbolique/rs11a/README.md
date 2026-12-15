# RS-11A · Identifier les appuis nécessaires et répartir les charges

[Partie native](HDL2.json) · [Images et tickets](HDL2.observations.gz) · [Contrôle des décisions](verification.json) · [Variantes](transfers.json)

**HDL2 depuis le début, GSR**. Le L1 conserve ses 48 gestes et son empreinte de RS-10Z. Le L2 est crédité en 41 gestes, soit 89 au total, en 22 puis 18 plans. Aucun undo ni reset. Un travailleur, 80 gestes et 90 secondes actives par niveau. Version moteur `468a3d236`. Vérification locale dans l’onglet SRA Agent Native TS avec deux demandes successives de passage au niveau suivant.

## Premier raisonnement perdu

L’ancien accès au passage intervenait lorsque la lecture habituelle ne trouvait pas toutes les cibles. Au L2 les deux cibles sont déjà visibles. En diagnostic depuis la mémoire du L1, l’agent essayait l’interaction sur les stations vides, écartait une caisse au geste 8 et perdait la validité de son plan au geste 11. Cette observation partielle ne mesure pas le score final de l’ancienne version.

Le [lecteur de circuit](../../../../src/sic/handle-circuit.ts) recherche une coupure entre deux murs et une correspondance entre bordure et motifs de pression. Une prise peut masquer des pixels si le profil est connu et que le reste du motif concorde. Une seule décomposition doit convenir. L’acteur reste identifiable sur sa silhouette exposée. Sur le L1, les quatre pixels jaunes de la prise au-dessus du bouton persistent aux gestes 11 et 12 tandis que le centre de sélection change.

## De la présupposition à la décision

C08 suggère un lien, C23 plusieurs conditions. Le [calcul de pression partagé](../../../../src/sic/pressure-hypotheses.ts) forme quatre explications pour les deux contacts A et B. A seul, B seul, au moins un des deux ou les deux ensemble. C13 prépare les prévisions qui diffèrent, P30 qualifie le retour avec `review`. La [mesure de RS-11B](../rs11b/README.md) corrige l’attribution antérieure de ce calcul à P26. Le trajet de sondage privilégie les comparaisons utiles à la conjonction.

| Geste du L2 | Observation | Conséquence |
| --- | --- | --- |
| 2 puis 3 | Acteur sur B seul puis aucun appui, porte fermée | Deux hypothèses restent |
| 8 | Caisse sur A seule, porte fermée | Seule la conjonction reste dans ce modèle. Il faut encore voir l’ouverture |
| 10 | Caisse sur A et acteur sur B, intérieur passé du mur au sol | Deux comparaisons à une variable justifient les deux appuis |
| 15 puis 16 | La seconde caisse puis son porteur entrent dans le passage | L’ouverture est utilisable |
| 19 puis 25 | La station transfère la caisse et son porteur, puis la première livraison aboutit | L’autre caisse devient disponible pour la cible locale |
| 27 | Le départ de B referme la porte | Le passage a fini de servir |
| 36 puis 37 | Un acteur remplace la première caisse sur A puis quitte le contact | L’occupation est distincte du mouvement de la caisse |
| 41 | Deuxième livraison | Crédit officiel |

[Inner Voice](../../../../src/sic/inner-voice-joint-condition.ts) utilise P29 pour garder un même occupant sur le contact constant. Remplacer cet occupant dans l’une des comparaisons fait passer le nombre d’appuis démontrés de deux à un. Le [planificateur](../../../../src/sic/handle-access.ts) emploie P18 pour affecter deux caisses de même couleur aux deux cibles sans doublon. Deux affectations injectives restent possibles. La caisse sur A est réservée au maintien, l’autre peut changer de région. C25 intervient avant le relâchement. La sélection du trajet tient encore compte de la géométrie propre aux prises et aux stations.

## Quelles preuves changent le plan ?

Le [vérificateur](verify.mjs) retire des observations sur des copies de la mémoire au même point de décision. Zéro dans la colonne `alternative` signifie que ce planificateur ne propose plus de suite. On ne déduit pas de ces retraits le score d’une partie entière.

- Avant le geste 11, retirer l’essai isolé du geste 2, celui du geste 8 ou la preuve d’ouverture supprime le plan. Un retour illisible, un retour fermé au test conjoint ou une prévision absente ne valident pas l’ouverture.
- Au geste 12, supprimer la traction infructueuse du L1 au geste 34 réduit le plan de cinq gestes à un. Supprimer la réussite de poussée du L2 au geste 8 le réduit à trois.
- Le L1 apporte deux observations de transport, l’acteur seul au geste 23 et la charge avec son porteur au geste 41. La commande doit rester disponible et le profil des deux stations doit correspondre. Retirer un seul prérequis empêche de rattacher cette connaissance. Sans le transfert, au geste 17 le plan passe de deux gestes à six. Au geste 19 la commande de transfert disparaît. Les positions du L1 ne sont pas utilisées.

## Portée

Deux rotations avec changement de palette et d’un mur aboutissent chacune en 41 gestes. Une variante déplace le deuxième bouton et modifie la palette et le mur. Elle aboutit aussi, avec ouverture au geste 14, franchissement au 19 et transfert au 23. Les variantes utilisent le simulateur et le planificateur avec la mémoire du premier niveau.

Sur les [observations archivées de SS15 L5](../rs09u/parcours.json), le schéma généralisé à partir de HDL2 établit deux appuis nécessaires pour chacune des deux portes. Les preuves locales citent uniquement SS15. En reprenant les commandes des gestes 2, 3, 4 et 6, le module de pression commun retrouve les huit prévisions archivées et les mêmes explications restantes. Retirer un des deux appuis isolés ou l’ouverture supprime la justification de franchissement pour chaque porte. La décision finale du planificateur de SS15 n’est pas rejouée. Retirer un prérequis du schéma source bloque son application. Ce transfert expérimental concerne l’explication de la conjonction. Aucune partie supplémentaire de SS15 n’est créditée.

Le lecteur demande encore un passage unique, un motif de plaque témoin et deux stations analogues. Une relation à seuil différent peut rester inexploitable. Les retraits mesurent des dépendances locales. Le compteur global des cohérences ne dénombre pas ces décisions spécialisées. Aucun nouveau principe, retrait de lecteur ou progrès de verbalisation n’est compté.

Avec Node 24 dans ce dossier, `node verify.mjs` contrôle les images, les commandes, les sélections, les frontières et les décisions sans lancer de partie. `node transfer.mjs` exécute les deux rotations et `node transfer.mjs --shift` la variante déplacée. La relecture des archives de HDLE conserve cinq niveaux en 404 gestes.

## Point de départ de RS-11B

Sur la [première image du L3 et la réponse à un essai isolé](premiere-decision-L3.json), le lecteur retrouve les deux stations sous deux caisses, trois porteurs et les deux cibles. Les deux motifs correspondent à celui du L1. La mémoire rétablie à partir des observations du parcours n’entraîne aucune proposition de ce planificateur.

Une sonde séparée, depuis la salle initiale du L3, a comparé les deux affectations injectives des charges aux deux stations avec P18. Pour chaque option, les porteurs conservent leur décalage par rapport à leur charge. L’essai de la commande apprise au L1 confirme l’échange des deux charges et les trois positions prédites. Il reste à faire proposer cette expérience par GSR, à traiter les trois sorties du même circuit et à valider la partie continue. Cette sonde ne rapporte aucun crédit.

## Contrôles de développement

La [campagne du moteur figé](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49593806325) conserve les 35 empreintes des trajectoires témoins, 244 niveaux et 11 162 gestes. SS10 et SS11 conservent huit niveaux en 562 et 325 gestes, PRSM six en 26. Le contrôle de continuité a repris 31 parties, sans en lancer. Le périmètre est celui des 34 jeux protégés et de PRSM.

Le workflow a duré 10 min 45 s jusqu’au contrôle final. Les vingt lots ont pris 8 min 06 s du premier départ à la dernière fin, avec un pic de vingt lots simultanés et 87 min 52 s cumulées, installation comprise.