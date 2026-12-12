# PRSM · Protocole IV-06 avant activation

La famille [measure-and-match](../../../../src/sic/measure-and-match.ts) enregistre un changement de liaison quand elle vérifie aussi une mesure ou un nouvel accès. Un échec de lecture peut effacer cette préférence. La proposition suivante ne la lit que si les deux lecteurs visent une seule source, sans mesure connue, et si une seule signature de forme correspond. Une absence de séparation dans cette même portée contredirait le rappel. Une mesure gagnée sur une autre source doit survivre.

Le [banc](prsm.mjs) reprend l'audit natif IV-03 et l'adaptateur IV-05. Un processus neuf par session depuis L1, six niveaux, 600 gestes par niveau, un worker. Seule la préférence de forme de la session expérimentale peut être révisée après le retour natif, avant la prochaine proposition. Le registre des valeurs, les commandes, les gardes, le budget et l'arbitrage restent natifs. Les comparaisons sur copie ne sont jamais envoyées. Plafond de 2 000 ms par session pour l'instrumentation directe, sondes et prévisions comprises. Temps mural séparé.

## Avant le choix

[Le prévisionniste](prsm-policy.mjs) examine chaque lecteur admissible avant la proposition de la famille. Il croise les lectures vérifiées et manquées avec les configurations des deux liaisons. La simulation emploie le sélecteur natif de besoins, les faits et les exclusions du contexte. Une valeur hypothétique sert uniquement à compter une source acquise. Elle ne fournit aucun symbole. Si les deux sources sont renseignées, une réponse exige l'ouverture effective des choix et une correspondance unique. Si une réponse est refusée, suspendre. Une image hors des hypothèses reste non classée.

L'horizon de coût va jusqu'au premier geste de reprise inclus. Zéro préparation, un test, une reprise si admissible, zéro restauration de position. Après crédit, aucune reprise dans le niveau. Une préférence peut être retirée sans geste. Les coûts réels jusqu'au crédit sont mesurés séparément. On compare la première proposition attendue au ticket réel suivant. En cas d'ouverture des réponses on vérifie seulement la nature de la proposition, jamais un bouton inconnu. Aucun gain au score n'est déduit d'une prévision correcte.

## Retraits et seuils

Après l'observation seule, comparer neuf sessions avec les mêmes limites. Référence, observation, induction complète, trois retraits au seul apprentissage, restauration, induction avec restitution du dialogue masquée et retour à la référence. Seul l'échantillon reçu par la fonction d'induction varie entre les cinq régimes d'apprentissage visibles. Toutes les autres preuves physiques restent disponibles pour le contrôle local.

- **Preuve**. Cacher la première étiquette positive de séparation tout en conservant l'épisode et son contexte. Garder à part le retrait IV-05, plus précoce, de la preuve au contrôleur lui-même.
- **Exemple positif**. Retirer la première ligne positive de l'échantillon.
- **Exemple négatif**. Retirer la première ligne négative de l'échantillon.
- **Restauration**. Reconstituer l'étiquette depuis le retour conservé après vérification de l'absence de règle sans cette étiquette.

Deux classes observées et un seul littéral compatible sont exigés parmi mesure absente, liaisons groupées, signature disponible. Sans condition identifiée, la piste large est réfutée par un échec de séparation. Le consommateur existant n'accepte qu'une portée compatible avec une égalité initiale. Il faudra publier séparément l'hypothèse produite et le résultat de son usage. Exporter le premier littéral appris à la première opposition entre exemples bruts dans un fichier séparé. Aucune position, commande, signature ni source de preuve ne sera conservée dans ce fichier.

Prévisions sur le jeu connu. À A2 changer de lecteur, à A6 garder le même. A17 sépare sans valeur, A18 ne teste pas la séparation. A19 donne une lecture. À A20 la séparation échoue avec une lecture déjà connue. Induction complète, restauration et voix masquée doivent identifier la condition de mesure absente, lire le retour A17 à A24, et économiser un clic. Attendu 28 gestes au lieu de 29, six crédits et mêmes 23 premiers retours. Les trois retraits doivent tous maintenir la préférence provisoire à A17 et la perdre à A20. Leurs trajectoires doivent rejoindre la référence. Vérifier les signatures IV-05 des trajectoires et des trois formulations historiques, les sept statuts séparés et les absences. Toute perte de crédit, surcoût, divergence de la trajectoire protégée ou dépassement de plafond exclut la promotion. Archiver le premier écart et contrôler le retour arrière même en cas d'échec.
