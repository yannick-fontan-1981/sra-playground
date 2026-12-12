# Campagne 8 · Série D · Retours, essais unitaires et tours communs

Les 96 décisions relues ici couvrent 10 niveaux. Les 96 décisions de contrôle de la campagne 7 et les 46 contrôles de campagne 6 ne sont pas des lectures supplémentaires. Le [vérificateur](verify-c8-d.py) réemploie ces deux contrôles sur les reçus natifs, sans imposer le texte remplacé. L’option `--rendered` examine séparément les changements de la campagne 8 dans Chromium.

## GMAP A16–20 et CASC A66–68

**GMAP.** A16 laisse la correspondance des deux pièces en suspens. A17 change 1 196 pixels dans la région haute et 22 dans la région basse. A18 ne modifie aucune des deux. À A19, les 1 196 positions du haut reprennent chacune leur valeur antérieure à A17. À A20, les 22 du bas font de même. Les deux ensembles sont disjoints. Les quatre pixels de la ligne 60, colonnes 55, 53, 51 et 49, passent du jaune au gris, à raison d’un par geste. La réversibilité est démontrée pour les deux régions. Elle ne fournit aucune trajectoire d’objet. Les Why et Check de comparaison restent pertinents. L’Observed de chaque geste conserve ses mesures locales. La preuve réunissant les quatre gestes reste dans le diagnostic.

**CASC.** A67 place le masque de l’acteur en colonne 9 au contact de la pièce en colonne 8. Sur les neuf pixels de la pièce, huit ont l’indice 14 et celui du milieu en bas a l’indice 0. Pour l’acteur, huit ont l’indice 10 et le centre a l’indice 6. À A68, le second masque occupe la colonne 8 et les neuf pixels de la colonne 7 conservent l’indice 4 du sol. La pièce n’est donc pas identifiée à la destination testée. Les trois textes hérités conservent l’intention, les deux positions à contrôler et l’incertitude du retour. Aucune conclusion de disparition.

## DICO A1–71

Les 28 essais unitaires retenus pour la comparaison sont A4, A11, A19, A23–27, A33–34, A40–47 et A62–71. À chaque fois, les cellules proposées recouvrent exactement l’ensemble courant, sans doublon et dans l’ordre des lignes puis des colonnes. Aucun test de groupe connu ne le partage dans cette vue.

- **Why.** L’ancien « this hypothesis » demandait de retrouver la règle. L’hypothèse d’un déclencheur unique est maintenant nommée. A62 suit quatorze essais d’accès A48–61. La liste comporte encore 37 cellules et commence au pixel (57, 39). Aucun reçu de réponse immédiatement antérieure ne justifie ici un rappel du dernier résultat.
- **Check.** L’ancien contrôle était identique pour les huit essais de A40–47. Chaque essai cite maintenant son pixel, la portée générale à vérifier, le nombre de possibilités laissé par une réponse locale et la progression du jeu comme contrôle séparé. À A26, le test au pixel (53, 38) laisserait 12 des 13 possibilités si la réponse restait locale. À A27 il en laisserait 11 des 12, alors que le retour réel est général. La prévision ne reprend donc pas le résultat futur.
- **Observed.** Conserver les mesures déjà admises. A27 et A32 distinguent la première réaction à l’image 2 et la portée générale à l’image 8. À A62, la réponse locale laisse 36 possibilités. La conclusion reste conditionnelle. A63 peut s’appuyer sur ce reçu.

## RSWP A34, A38, A44, A48, A52, A55–56, A60, A67, A75, A80, A85, A89, A96, A100, A106 et A110

- **Why.** Garder les arbitrages et les capacités des salles. À A96, le Why hérité précise que la salle cyan occuperait deux de ses quatre places. La composition candidate perdrait cette indication.
- **Check.** Pour les tours lancés par Space, l’état attendu du récepteur est maintenant rattaché à sa signature visuelle même quand la salle est vide ou ne contient qu’un type de pièce. A96 prévoit deux récepteurs en refroidissement, en jaune et en magenta. A106 prévoit trois motifs initiaux et une pièce brune dans chaque salle.
- **Observed.** A34 sélectionne le transfert sur le deuxième panneau. Le stock jaune conserve une pièce orange et une brune. Seul le lancement du tour permettrait le déplacement de la brune vers la salle cyan. À A55, le troisième panneau est en pause, les trois pièces brunes restent en jaune et ni les positions des travailleurs ni les états des récepteurs ne changent. À A56, Space exécute les deux transferts, laissant une brune dans chaque salle. À A44 deux arrivées en jaune coïncident avec une consommation en cyan. À A52 les trois panneaux indiquent le jaune et son récepteur refroidit. À A75, le départ simultané permet les deux arrivées en cyan. Les occupations finales sont de 4, 3 et 1. À A85 le jaune refroidit, à A89 il retrouve le motif initial, à A100 le cyan refroidit.

La mesure est indépendante du stock. Les neuf pixels de chaque récepteur sont comparés à sa tuile initiale dans le niveau. Le motif initial indique la disponibilité dans le modèle du tour, un changement indique le refroidissement quand la projection conjointe est vérifiée. Pour les sorties, la comparaison porte sur l’image commune au stock, aux panneaux et aux récepteurs. A60 utilise l’image 21 et A110 l’image 18. À A110 les deux flashes à 18 et 20 et la persistance de 21 à 28 restent distincts.

## Limites

L’enchaînement de GMAP et les masques de CASC sont des preuves de relecture. Leur communication en production exige un historique des régions et une identité de pièce suffisamment étayée. Dans DICO, les conditions restent répétées pour permettre la lecture isolée. Dans RSWP, la précision supplémentaire allonge certains contrôles. Les témoins GRAV et TR87 et les 267 ouvertures distinctes parmi 460 détections de TRIA restent couverts par les vérifications précédentes.
