# Relecture de la campagne F · 109 jeux

[Catalogue interactif autonome](catalogue.html) · Ouvrir le fichier HTML dans un navigateur. Filtrer par jeu, lot, mot-clé ou désaccord. Les critères identifiés couvrent 104 jeux. GARE, KLOT, MOTO, R11L et VALV ont uniquement des gestes sans identifiant. La vue bascule alors vers ces gestes. Pour régénérer le fichier, lancer `python -B docs/diagnostics/sic-bca-experiment/extraction-109/afficher.py` après le contrôle des tables.

**Après le [premier lot](README.md)** · [Catalogue des 609 critères](catalogue-609.csv) · [359 à interpréter](a-lire-359.csv) · [708 niveaux](couverture-708.csv) · [636 gestes sans critère](sans-identifiant.csv)

Les 26 archives GitHub de [F](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48395000648) contiennent les preuves qui manquaient aux extraits initiaux. Les 359 critères de la liste historique « à retrouver » ont maintenant un témoin avec ses faits, sa question et son retour. Leur attente logique reste à formuler. Un critère est un identifiant de décision. Plusieurs décisions portant le même identifiant peuvent avoir des attentes différentes.

| Périmètre | Gestes | Contrôles positifs | Négatifs | Sans verdict |
| --- | ---: | ---: | ---: | ---: |
| Ensemble historique | 19 768 | 17 310 | 196 | 2 262 |
| Dont les 138 critères du lot | 4 794 | 4 103 | 71 | 620 |
| Dont les 359 restant à lire | 6 446 | 6 012 | 38 | 396 |
| Dont les gestes sans identifiant | 636 | 546 | 6 | 84 |

Ce sont les verdicts historiques du contrôle natif de chaque geste. Un contrôle positif peut porter sur un pas vers le contact. Il ne valide pas forcément le contact, la relation proposée, une prédiction anticipée ni une phrase générée. Le champ d’attente du résumé est conservé tel quel, y compris les textes préécrits.

## Ce qui change dans le travail BCA

- **305 lectures sur 201 niveaux dans les 109 jeux.** Les 113 lectures initiales, les dix compléments et les 182 occurrences des 138 critères couvrent 250 identifiants distincts. Les [44 lectures complémentaires](comparaisons.csv) couvrent 27 critères. Cinq compléments suggèrent une bifurcation de l’attente. Dans AS66 L4 A34 par exemple, identifier le sujet commandé et vérifier son entrée dans une ouverture sont deux épreuves différentes.
- **16 critères à confronter en priorité.** Les [71 désaccords du lot](desaccords-138.csv) sont rapprochés de l’occurrence positive la plus proche du même critère dans le même jeu, de préférence au même niveau (69 sur 71). La proximité n’est pas une preuve de causalité. L’objet atteignable, la position pour pousser et la livraison complète concentrent 36 de ces désaccords. Séparer la commande, l'approche, le déplacement de l'objet et le résultat final.
- **359 attentes à formuler.** Commencer par le transport solidaire (GABA, 374 gestes), l’accès à la barrière ou à la position de traction (SS03, 222) et la préparation de la remise entre porteurs (WA30, 183). Pour chaque témoin, écrire une relation conditionnelle, une hypothèse concurrente et un changement observable qui les départage. Les 636 gestes sans identifiant restent séparés.
- **Validation indépendante.** [SS10 et SS11](mesures.md) éprouvent la réutilisation de rôles entre niveaux. PRSM reste le témoin historique de l’association avec Inner Voice. Aucun des trois ne fait partie de F.

## Vérification

Le [corpus compact](faits-f.jsonl.gz) contient un objet par geste, trié par jeu et séquence, dont les faits structurés du choix quand ils existent (19 132), la commande, le retour et l’empreinte de l’événement exécuté. Les cinq récupérations sont contrôlées dans l’index d’origine et exclues du décompte des gestes. Chaque archive est vérifiée par SHA-256, puis chaque segment détaillé, exécuté et acquis par position, longueur et SHA-256 contre l’index figé. Les images et états internes complets restent dans les archives d’origine.

Depuis la racine, avec Python 3.10 ou plus, `python -B docs/diagnostics/sic-bca-experiment/extraction-109/bilan.py` compare les clés, empreintes de référence et tables dérivées. L’option `--ecrire` régénère les tableaux. Pour reconstruire le corpus si les archives GitHub sont encore disponibles, exécuter `python -B docs/diagnostics/sic-bca-experiment/extraction-109/recuperer.py DOSSIER_TEMPORAIRE --telecharger` avec gh authentifié. Utiliser un dossier vide hors dépôt. L’option `--reprendre` réutilise les lots déjà contrôlés dans ce dossier.
