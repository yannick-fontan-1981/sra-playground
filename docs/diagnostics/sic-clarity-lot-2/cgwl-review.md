# CGWL — priorité donnée aux obligations successives

## Source et preuve relues

Source de travail : main `966661d1a2537918c5bb9be20f980efafdabd2ef`. Reçu historique F : `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`, 6 niveaux, 167 actions ; note F 1,9/5 sur trois échantillons. Les 167 lignes du journal F ont été indexées par phase ; lecture détaillée de A1–2 et A104–106, A166–167. Ce n'est pas encore une revue chronologique complète des candidats du lot.

## Défauts et correction propre à la famille

À L5 A105, le texte composé perd l'identité du passager libéré et de celui à reprendre. À L6 A167, le même producteur annonce une nouvelle traversée alors que le dernier dépôt est précisément le but. Le nouveau certificat `carry_identity` distingue ces cas à partir du plan retenu, de l'état avant/après projeté et de l'identité des objets. Il conserve ces données dans `facts.display`, sans changer ni chercher un autre parcours.

L'ancien Why dynamique A167 disait en substance que libérer l'objet prépare la prochaine traversée. Le nouveau candidat doit dire que le plan prévoit tous les objets dans leurs récepteurs après la libération du dernier objet. Son Check nomme ce dernier récepteur, le porteur vide, tous les récepteurs et la confirmation officielle. Cet exemple est attendu du producteur et testé ; il attend encore son rejeu natif.

À A106, les données du contre-factuel sont les mêmes que celles de `explainGuardedFerryLeg` : traverser sans reprendre l'objet laisserait la paire retenue ensemble. La référence du reset est conservée comme témoin de la disposition projetée, pas comme preuve définitive de sa cause.

## Contrôle

Cinq contre-exemples locaux passent : dépôt terminal / dépôt intermédiaire, paire retenue / paire déjà séparée, mouvement préparatoire, capture immuable et refus de preuve future. Il reste à vérifier le typecheck et le rejeu complet CGWL L1, avec les mêmes 167 commandes et retours publics que F.

Les 101 actions F du parcours gardé sont le périmètre du producteur modifié ; les autres producteurs restent à relire lors du rejeu. `Observed` demeure soumis à la qualification commune du retour physique. Aucun registre d'admission et aucune note ne sont modifiés par ces tests.

## Prochaine action exacte

Inclure CGWL dans la série CGWL/COLM/COMB/CONN après les priorités et AR25/BP35/CATL. Relire ensuite les 167 actions dans l'ordre, comparer Why, Check et chaque candidat Observed séparément, inspecter en particulier L5 A104–106 puis L6 A166–167.


## Complément avant rejeu

Lecture ordonnée F terminée sur les167actions. Les dépôts finaux séquentiels A31/A46/A64 annonçaient une autre traversée : le producteur propre distingue maintenant le dernier dépôt de la collecte suivante. Il conserve le nom du prochain objet, la position immédiate et les livraisons antérieures. Les positions d'un objet tenu viennent de sa boîte courante. Les mouvements gardés précisent aussi le transfert après traversée et le nombre de mouvements de l'autre côté ; un dépôt sur le côté de départ ne devient pas un récepteur inventé. Dix contre-exemples passent. Statut toujours : en attente du rejeu de la série3. Note et blancs inchangés.
