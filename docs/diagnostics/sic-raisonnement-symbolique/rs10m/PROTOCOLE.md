# RS-10M · Prédire une arrivée collective à partir de passages observés

## Premier écart avant modification

Le parcours 10G sur SMLP donne six crédits en 59 gestes, dont 28 au seul L2. Au geste 4, le lecteur public extrait trois mobiles distincts reliés par des trajets de 17, 21 et 37 pas à un récepteur. Quatre cellules portent une marque sur le réseau. Le réseau ne présente pas le mécanisme de temporisation. Avant même de construire les questions, le lecteur exige alors deux mobiles exactement. Les gestes 4 à 31 relèvent de l’exploration publique. Le lien entre le changement du geste 2 et les passages disponibles n’est pas réutilisé. Les trois dernières interventions de cette exploration rendent praticables des cellules marquées. Les longueurs deviennent 17, 17 et 17. Le geste 31 lance les mobiles et obtient le crédit.

Avec seulement l’image publique du geste 4, énumérer les changements de praticabilité des quatre marques donne deux paires minimales menant à des distances égales. Aucun changement seul ne suffit. La prévision suppose des trajets minimaux, sans obstacle mobile ni attente additionnelle. Elle ne donne ni un horaire vérifié ni un crédit.

## Rôle et test

1. **C14** ouvre la question quand plusieurs arrivées concernent le même récepteur. **C07** exige des contributions distinctes et une affectation d’ensemble cohérente, même pour trois mobiles ou davantage. **C23** permet de tester la coïncidence des conditions variables. Comparer ce que chaque retrait modifie sur les propositions connues, y compris la distinction entre vérifier une hypothèse et appliquer une configuration connue.
2. **P11** vérifie l’existence d’une suite de réglages respectant le budget et laissant une tentative de départ. **P22** compare les dates projetées de toutes les contributions. Un temps inconnu, un chemin rompu ou une recherche incomplète ne constitue pas un accord. Le test de la vitesse reste distinct de la prévision de distances.
3. Au L1 la trajectoire expose un changement local de passage. Retenir les formes observées avant et après, l’intervention physique et la preuve d’une application créditée à longueurs égales. **C11** distingue la variation mesurée de l’explication présumée. **P08** permet de retrouver une commande sur les passages visibles. **C01 et C24** exigent une marque correspondante et les observations d’origine. **C26** autorise à tester l’ouverture d’une cellule bloquée quand le lien avec un réglage est justifié. Le fait qu’une fermeture ait été observée ne prouve pas l’ouverture inverse.
4. Sur la première décision compatible, départager les réglages par les suites qu’ils autorisent. Distinguer le premier essai de l’application d’un effet contrôlé. Contrôler chaque changement réel sur le réseau, ses autres cellules, les mobiles et le récepteur. Un effet absent, une marque ambiguë, une seconde modification ou une contradiction locale suspend la suite qui en dépend. Ne conserver ni adresse antérieure ni valeur arbitraire pour prédire le nouveau trajet.

## Évaluation annoncée

Départ L1 sans saut, moteur natif, budgets 10G. Comparer les crédits et les coûts par niveau aux observations archivées. Isoler le transfert et la preuve collective au premier choix utile puis dans des trajectoires de contrôle. Faire varier la disposition, les marques, la palette et les commandes, tester aussi ambiguïté et contradiction. Mesurer séparément les consultations, les choix réellement modifiés et la suite physique. Vérifier que la temporisation, les préparations légitimes et les contrôles de continuité restent valides. Le résultat attendu est une baisse du coût du L2 sans perte de crédit et sans règle d’effectif spécifique.

## Complément après le premier essai

Le moteur `75e34d563` a obtenu les six crédits en 34 gestes sur la vue ordinaire et le miroir, dont trois gestes au L2. Les axes échangés ont donné les cinq premiers crédits puis atteint le plafond mural du L6 après sept gestes du niveau. Au geste 27 de la vue ordinaire, P22 compare 20 680 groupes d’arrivées. Les mêmes arêtes et les mêmes horaires d’admission sont recalculés dans de nombreux ordres encore possibles.

Conserver les modèles de déplacement distincts, la cadence C12, les histoires d’ouverture P24, les configurations étudiées, l’ordre de départage et le plafond de temps. Partager le graphe de transitions dans chaque décision et les réponses à une même admission à un même instant. Une variation de réglage doit reconstruire les distances, une variation de phase doit invalider le calcul temporel. Ne jamais assimiler deux parcours parce que les seuls totaux coïncident. Contrôler la parité contre le calcul antérieur sur de petites topologies variées et les trajets ordinaires. Refaire la vue interrompue sur le nouveau calcul, avec le même budget.
