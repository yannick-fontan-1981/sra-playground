# Prismes · La première décision qui aurait pu changer est A24

[Contrôle chronologique](prismes.mjs) · [Relevé des prédictions, témoins et deux branches](prismes.json) · [Archive native](../preuves/integration.json) · [Hypothèse initiale](../BCA-02/A17.md)

À l’entrée du niveau 6, les deux lecteurs visent la droite. Les deux gestes valent une source potentiellement nouvelle. La question est de savoir si une expérience antérieure peut départager cette égalité, alors que la dernière tentative de mesure de ce type a échoué.

## Ce qui a été vérifié

À chaque préfixe, la famille isolée reçoit l’observation publique. Sa proposition, son contrôle préalable, les preuves du choix et sa prédiction sont examinés avant exécution de la commande archivée. Les 29 propositions, références, commandes et retours concordent avec les tickets. La prédiction additionnelle de séparation est calculée dans le banc et conservée séparément. Elle ne figurait pas comme verdict autonome dans le moteur.

| Geste | Liaison après le geste | Mesure et conséquence |
| --- | --- | --- |
| A13, L4 | Les deux lecteurs initialement liés à gauche se séparent. Le lecteur droit a la silhouette réutilisée ensuite. | La gauche confirme les quatre blocs. Le moteur conserve la silhouette. |
| A17, L5 | La silhouette a changé de place. Le rappel d’A13 départage l’égalité en faveur du lecteur gauche. La séparation prévue se produit. | Les indicateurs sont inchangés. Aucune valeur attestée. Le moteur efface le rappel, tandis que le banc conserve le constat local. |
| A19 | Les liens étaient déjà distincts avant la commande. | Le losange de droite est confirmé. |
| A20 | Même silhouette et deux lecteurs de nouveau confondus. Ils restent confondus. | La tentative à gauche échoue. Le losange de droite et sa preuve d’A19 subsistent. |
| A21 | Trois arêtes. L’un des lecteurs a deux destinations possibles. Le test de séparation est indéterminé. | Le choix cite le fait d’A19 et la révision d’A20. La gauche confirme aussi un losange. Deux provenances demeurent. |
| A24 puis A25, L6 | Le premier essai historique à gauche maintient les liens confondus. La droite les sépare ensuite. | Deux échecs de mesure. Aucune valeur acquise par séparation seule. |

**A20 discrimine les hypothèses.** Pour un lecteur de silhouette déjà associée à une séparation, unique dans la vue, avec une destination commune non ambiguë, l’attente de séparation réussit à A5, A9, A13, A17 et A25 et échoue à A20. Restreindre le rappel aux situations sans valeur acquise exclut A20, seul contre-exemple. Ces cinq prévisions favorables sur une trajectoire connue ne démontrent ni la cause de la séparation ni la nécessité de cette restriction. La conjecture est testée sur les commandes choisies, sans échantillonnage indépendant.

## Intervenir sur le rappel à préfixe égal

De A18 à A23, conserver le seul témoin de séparation d’A17 ne change aucune proposition. Une réinsertion ponctuelle serait de nouveau effacée à A18 et à A20 par la règle actuelle. Le banc rétablit donc le même rappel dans une copie à chaque préfixe. Il teste sa **disponibilité durable**.

Après les 23 commandes archivées, les deux copies ont exactement la même vue `556d30bb6677ec9f`. Le champ `changedLink` est la seule différence de mémoire. Les deux gardes autorisent le clic. La famille sans rappel propose (12,36). La famille avec rappel propose (51,36), cite le retour d’A17 et prédit une mesure à droite. Le banc prédit en plus la séparation. Le contrôle avec le seul rappel d’A13 propose lui aussi (51,36). La disponibilité de la silhouette change la proposition, l’origine A17 n’est pas indispensable.

Le clic droit sur une copie du jeu sépare immédiatement les lecteurs sans confirmer la mesure. La sortie du jeu est identique à celle d’A25 historique, animations comprises, à l’exception du compteur de gestes. **Un geste au lieu de deux jusqu’à la séparation.** Cette intervention ne démontre ni réduction du coût d’une session SIC complète, ni modification effective des tickets natifs, ni victoire nouvelle. Le banc des conduites n’a fourni aucune information à cette expérience.
