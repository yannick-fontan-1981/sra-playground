# Remise commune · lot 4 · cinquième campagne

[Parcours et méthode](../pass-5/README.md) · [Décisions sur les 21 jeux](../pass-5/review.md) · [Couleurs réelles](../pass-5/playground.md) · [Références](../pass-5/source.json)

Le gel [c9ccd37c](https://github.com/yannick-fontan-1981/sra-playground/commit/c9ccd37ccd19d2802dbe173c186a628a284916d3) a rejoué les 21 jeux et LS20. Les 265 tests ciblés et les 872 tests de contrats passent. Le catalogue historique de 4 727 signatures du lot est inchangé. La sélection éditoriale compte 9 551 propositions, dont 2 505 déjà blanches. Parmi les 7 046 propositions orange, 2 215 emplacements ont une autre signature et 4 831 sont sans signature. Sept signatures installées n’ont pas de proposition correspondante dans cette campagne. Les préserver lors de la réconciliation initiale et examiner la cause de chaque écart.

## Travail de qualification commun

1. Reconstituer les propositions par `python3 docs/diagnostics/sic-clarity-lot-4/pass-5/qualification.py --certificates`. Les données ont été rapprochées des journaux par [le contrôle de qualification](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48678889610). Ce sont des candidats à présenter à la revue commune.
2. Comparer séparément les références d’avant, les preuves citées, la clause, le texte courant et l’hérité. Pour Observed vérifier en plus l’image de retour. Recalculer les signatures avec le moteur commun sur les journaux de la source intégrée. Le contexte de décision participe à la signature de chaque champ. Une phrase inchangée ne suffit pas à rétablir une admission.
3. Examiner les 629 positions historiques grâce à l’option `--historical`. Pour les 540 pertes supplémentaires, les listes `lostEdited` et `lostSame` dans [summary.json](../pass-5/summary.json) donnent les numéros par champ. Commencer par les 306 textes identiques, puis les 234 modifiés. Les nouvelles pertes concernent WA30 (344), PORT (128), CRAF (52), PIPE (12) et S5I5 (4).
4. Sur la source combinée, protéger les autres lots et les décisions communes, en particulier la reprise de la rotation pour LS19 et LS20, les comparaisons de contact, les associations observées et la grammaire de l’omission d’un geste. Le lot 4 ne pousse aucun changement du registre et ne publie aucun site.

Les points de sauvegarde des producteurs sont `a867d34d` pour les arrêts, `f82f28d5` pour les contacts, `23a317a3` pour les transferts et égalités, `e9720ad4` pour les rotations, `8837ca05` pour les tracés, jauges et passages, puis `0a8826fd` pour les recettes, demandes et essais.

---

# Remise commune · lot 4 · quatrième campagne

[Revue et notes](../pass-4/review.md) · [99 exemples](../pass-4/examples.md) · [Écran complet](../pass-4/playground.md) · [Signatures à réexaminer](../pass-4/recheck.json) · [Bilan précédent](../pass-3/README.md)

Rejeu depuis L1 sur `f0c2ff2bd74787ec316ee23b91af7d8ab214163e` avec main `1e48ce6c03513fe87ef14be3f751fe5031a7fd01` inclus. La campagne de 21 jeux conserve les 136 niveaux et les 3 882 gestes. Les 9 476 propositions de lecture sont conservées séparément des 4 727 inscriptions au registre.

## Effet des signatures

Le [panneau réel](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48656850666) conserve **3 045 blancs sur 11 646 champs**. L’affichage des journaux de la troisième campagne fusionnée avec ce même panneau en donnait 3 674. Les 629 retours à l’orange portent sur six jeux.

| Jeu | Texte modifié | Texte inchangé | Total à réexaminer |
|---|---:|---:|---:|
| WA30 | 118 | 119 | 237 |
| ZIPP | 100 | 100 | 200 |
| S5I5 | 47 | 47 | 94 |
| SERI | 0 | 40 | 40 |
| CRAF | 17 | 17 | 34 |
| CN04 | 24 | 0 | 24 |
| **Total** | **306** | **323** | **629** |

Une signature exacte porte aussi sur la décision enregistrée. Si son contenu ou ses preuves changent, un champ dont les mots sont conservés peut donc repasser à l’orange. C’est notamment le cas des 100 Check de ZIPP. Il faut régénérer les signatures sur la source commune après rapprochement. La liste [recheck.json](../pass-4/recheck.json) distingue les deux cas et fournit, dans l’ordre Why, Check, Observed, les numéros globaux. Les 629 champs figurent dans les propositions de la passe 4. La liste ne confère aucune admission. Aucun changement de registre ni publication n’a eu lieu.

## Points de jonction

- Conserver les règles de la PR #320 sur la préparation, le contact et les déplacements, ainsi que les contraintes de l’interface expérimentale. La rotation est reliée au témoin antérieur pendant l’approche de LS19. Recontrôler LS20 avec le lot 5. Le [témoin](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48652801121/job/149532668382) et la continuité couvrent cette dépendance.
- Reprendre les tests du [rejeu](../pass-4/request.json) et la comparaison des trois champs, même pour un geste dont seul le Why change. À SS02, ne jamais déduire le mouvement de l’objet de la destination prévue, ni l’ouverture du passage du simple maintien des marques. Le constat de séparation est produit uniquement après retour. À AS66 le franchissement de la limite par l’un ne prouve rien sur l’autre.
- Après rapprochement, reprendre le contrôle commun du catalogue sur un seul SHA, vérifier les renvois et les couleurs dans le panneau. Les [347 gestes prioritaires](../pass-4/focus.json) complètent la vérification de toutes les couleurs. Le témoin SK48 de la liste historique est hors total du lot.
- Les 68 écarts de compteurs de preuve par rapport à la référence historique, sur GARE et PIPE, sont les mêmes qu’à la passe 3. Vérifier distinctement les commandes, les effets physiques et les preuves ajoutées. À GABA A347, le motif qui différencie les associations testées reste à expliciter avant de proposer le Why.

L’intégration commune conserve la qualification de production, la fusion dans main et la publication. Le lot 4 n’a modifié aucune signature de production.
