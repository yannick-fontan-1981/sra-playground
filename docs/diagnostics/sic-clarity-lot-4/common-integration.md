# Remise commune · lot 4 · quatrième campagne

[Revue et notes](pass-4/review.md) · [99 exemples](pass-4/examples.md) · [Écran complet](pass-4/playground.md) · [Signatures à réexaminer](pass-4/recheck.json) · [Bilan précédent](pass-3/README.md)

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

Une signature exacte porte aussi sur la décision enregistrée. Si son contenu ou ses preuves changent, un champ dont les mots sont conservés peut donc repasser à l’orange. C’est notamment le cas des 100 Check de ZIPP. Il faut régénérer les signatures sur la source commune après rapprochement. La liste [recheck.json](pass-4/recheck.json) distingue les deux cas et fournit, dans l’ordre Why, Check, Observed, les numéros globaux. Les 629 champs figurent dans les propositions de la passe 4. La liste ne confère aucune admission. Aucun changement de registre ni publication n’a eu lieu.

## Points de jonction

- Conserver les règles de la PR #320 sur la préparation, le contact et les déplacements, ainsi que les contraintes de l’interface expérimentale. La rotation est reliée au témoin antérieur pendant l’approche de LS19. Recontrôler LS20 avec le lot 5. Le [témoin](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48652801121/job/149532668382) et la continuité couvrent cette dépendance.
- Reprendre les tests du [rejeu](pass-4/request.json) et la comparaison des trois champs, même pour un geste dont seul le Why change. À SS02, ne jamais déduire le mouvement de l’objet de la destination prévue, ni l’ouverture du passage du simple maintien des marques. Le constat de séparation est produit uniquement après retour. À AS66 le franchissement de la limite par l’un ne prouve rien sur l’autre.
- Après rapprochement, reprendre le contrôle commun du catalogue sur un seul SHA, vérifier les renvois et les couleurs dans le panneau. Les [347 gestes prioritaires](pass-4/focus.json) complètent la vérification de toutes les couleurs. Le témoin SK48 de la liste historique est hors total du lot.
- Les 68 écarts de compteurs de preuve par rapport à la référence historique, sur GARE et PIPE, sont les mêmes qu’à la passe 3. Vérifier distinctement les commandes, les effets physiques et les preuves ajoutées. À GABA A347, le motif qui différencie les associations testées reste à expliciter avant de proposer le Why.

L’intégration commune conserve la qualification de production, la fusion dans main et la publication. Le lot 4 n’a modifié aucune signature de production.
