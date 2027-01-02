# MIND · Reconstruire ce qui a été pris et ce qui reste à placer

[U868, protocole](../U868-protocole.md) · [Résultats appariés](../U868-resultats.md) · [Gel](https://github.com/yannick-fontan-1981/sra-playground/commit/180408da2a3ce7c1ae11e0e8b87b6230f68d20bd) · [Hors décision, H](../evidence/U865a-inquiries.json.gz) · [Retraits](../evidence/U868b-cases.json.gz)

Développement B, six niveaux. H termine en 80 commandes. K contemporain sans nouvel enseignement en émet deux sans crédit. K instruit isolé termine en 92. Le redémarrage sans mémoire de partie reproduit les gestes et les retours. H, ses spécialisations et leurs commandes n’entrent dans aucune de ces décisions.

| Élément | Apport de conception | Construction ou correction par K | Conservation |
|---|---|---|---|
| Perception | Composantes, rangées parallèles de même maille, marque autour d’un écho nouveau | Sépare une réserve, une saisie et une référence, mesure le pas et l’ancrage | À refaire à chaque ouverture |
| But | Hypothèse de conformité avec un contenu inconnu et test de validation | Forme une proposition, choisit le signe et sa position actuelle | Durée du projet |
| Modèle | Deux régimes de disponibilité, quantités compatibles avec des retours localisés | Vérifie le maintien ou le retrait dès la première prise et recalcule les bornes | Durée du niveau |
| Recherche | Grammaire de contraintes et de questions, valeur des partitions, priorité finale aux cas identifiables | Construit les affectations restantes, simule les retours et compare les expériences | Preuve liée à la situation |
| Validation | La position exacte réserve sa ressource avant l’allocation des autres copies | Chaque prise est vérifiée, chaque écho resserre la recherche. Une réponse non prévue peut clore le projet | Programme figé, preuves d’épisode séparées |
| Transmission | Deux hypothèses explicites parmi 22, sans palette ni localisation | Remplit les variables depuis les seuls pixels et le menu | Aucune mémoire d’une partie dans une autre |

## N1 · Savoir-faire natif

Au premier geste, le témoin essaie la position (10,46) de la saisie. Le projet instruit essaie (4,54) sur la réserve. Avant émission, la consultation passe de 15 à 20 branches, les transitions de 5 519 à 6 032, les tests de 63 à 68, avec une recherche et un développement supplémentaires. L’entrée 8 apparaît et le stock passe de [8,14,9] à [14,9]. Un second clic au même endroit entre 14. Le témoin à adresse fixe entre 9, constate la contradiction et s’arrête. Après validation au geste 4, la première position est exacte et les deux autres valeurs sont présentes ailleurs. Une seule affectation survit. La validation du geste 8 prévoit le crédit et l’obtient.

| Niveau | Gestes / plafond | Stock après prise | États compatibles lors des reconstructions | Enquêtes / sondes | Développements / transitions | Première distinction utile |
|---|---:|---|---|---|---|---|
| 1 | 8/13 | Diminue | 1 | 3 / 2 | 6 / 8 156 | Même commande, deux valeurs successives |
| 2 | 12/13 | Diminue | 3 → 1 | 4 / 3 | 18 / 9 922 | Une valeur absente complète deux présences déplacées |
| 3 | 15/20 | Diminue | 9 → 1 | 4 / 3 | 55 / 14 767 | Le dernier retour seul ne suffit plus |
| 4 | 15/25 | Stable | 21 → 1 | 4 / 3 | 86 / 22 537 | Une copie peut être déplacée et l’autre manquer |
| 5 | 18/23 | Stable | 9 → 1 | 4 / 3 | 116 / 17 326 | L’accord conserve une position pendant la recherche |
| 6 | 24/29 | Stable | 52 → deux réponses au test préparé → 1 | 4 / 4 | 195 / 46 810 | Une seconde lecture est préparée avant la première |

Les six validations terminales confirment le crédit, aucune ne livre d’image de la référence suivante au raisonnement sortant. Les 86 autres gestes possèdent un retour mesuré. Le [vérificateur indépendant](../../../scripts/unified/transmission/resource-results.mjs) énumère à nouveau les affectations compatibles, contrôle les multiplicités et vérifie les partitions prédites avant les retours. Il prend le contenu du dernier essai accepté comme témoin observable. L’unicité est relative au modèle retenu.

**N1 V1.** Preuve d’utilisation et d’influence sur les actions. L’enseignement est explicite. Le programme ne retrouve pas de lui-même le vocabulaire des trois rôles à partir d’un ensemble de pixels sans hypothèse d’alignement. Une sortie opaque ou une nouvelle convention de marquage pourrait interrompre l’enquête.

## N2 · Montée et redescente

Le parent proposé est une **affectation avec quantités et retour local**. À chaque essai, conserver ce qui occupe déjà une ressource, borner le nombre d’emplois et leurs emplacements, puis vérifier la disponibilité physique avant d’en réaliser l’affectation. Les noms des signes, la forme de la réserve et les quantités ne font pas partie de la règle. Une copie inconnue ne peut pas être comptée comme une absence. Un retour ambigu doit rester ouvert. Une réserve stable ne permet pas d’inférer que le contenu recherché est sans répétition.

- **Montée explicite.** Le développeur a séparé l’[inférence de contraintes](../../../src/gsa/knowledge/common/local-constraints.mjs) de l’[alignement perceptif](../../../src/gsa/knowledge/common/parallel-fields.mjs). Les deux propositions sont nécessaires dans cette édition. L’une seule ou l’autre seule donne zéro niveau. Ensemble elles en donnent six, interaction de +6 due à leurs conditions conjointes de mobilisation. Cela ne suffit pas à attribuer une synergie au-delà de ce protocole. Les retraits de calcul isolent les contributions.
- **Redescente depuis HOLE.** Le même calcul de [préparation d’un contraste](../../../src/gsa/knowledge/common/prepared-contrast.mjs) travaille sur des retours de quantité et de position. Il change la suite du raisonnement. Le sous-problème, le lien et les fournisseurs ont été proposés explicitement. Les termes de la question, les affectations, les prédictions et la suite sont construits par K. Cette adaptation croisée se fait sur une cible de développement.
- **Retour du nouveau parent vers une autre spécialité.** Les variations construites couvrent changements d’axe, de couleurs, de largeur, de sens d’écriture et disparition de ressources. La qualification fonctionnelle indépendante, le maintien après redémarrage d’une règle induite et l’usage hors de cette lignée restent à éprouver. DICO reste à zéro dans cette édition. Un bilan de retenue exige un canal capable d’exposer la différence cherchée.

**N2 V1 sur le mécanisme remobilisé, descendance hors de la nouvelle spécialité encore ouverte.** Le rapprochement est fourni et la règle générique reste une hypothèse révisable.

## N3 · Décider quelles mesures méritent une enquête

L’obstacle apparaît lorsque la première observation du niveau 6 laisse 52 possibilités et une seule enquête. Les 23 gestes restants permettent trois lots de six commandes. Avant la commande 75, le calcul retient 13 propositions, 676 projections d’un retour et 12 combinaisons avec une suite. Parmi les 52 possibilités, le premier test en isole dix. Le couple retenu en isole 48 et produit 50 signatures distinctes. Les quatre autres ne sont pas prétendues résolues. La seconde proposition est inscrite à cette date et encore vérifiée avant la commande 80.

À 80, l’écho du premier test laisse deux réponses possibles pour le second. La commande 81 engage le contenu déjà prévu. À 86, la seconde sonde est payée, sans nouvelle enquête. La commande 87 part d’une seule possibilité et la 92 confirme le crédit. L’agent n’a pas observé les autres branches. Leurs signatures sont des simulations vérifiées dans le modèle de l’examinateur.

| Aspect réflexif | Verdict |
|---|---|
| Validité du calcul | Les réponses constatées appartiennent aux projections, l’examinateur retrouve les partitions et la solution relative au modèle |
| Effet sur la demande | La priorité aux cas identifiables et le budget de l’enquête modifient la consultation. Un premier couple possible suffit aussi |
| Premier choix décisif | Retirer la suite au retour 80 conserve les 80 commandes, les calculs et le solde. À 81, 308 transitions pour engager la suite contre 815 pour une nouvelle recherche qui s’abstient |
| Effet de résolution | Retrait seul ou enquêtes indépendantes, 5/6. Le regroupement de deux sondes sans prévision conjointe donne également 6/6 en 92, avec 140 015 transitions contre 119 518. Le premier second test admissible suffit en 113 259 transitions |
| Apprentissage ultérieur | Révision locale réelle, supériorité du classement et bénéfice sur un apprentissage futur non établis |
| Inversion, rétention | Tester un témoin devenu obsolète, une information masquée et une reprise hors source, en C isolé |

**N3 V1 sous liaison fournie.** La préparation est utilisée et le chemin causal est observable. La comparaison au regroupement seul empêche d’attribuer la sixième réussite à la qualité de la sélection conjointe. La priorité suivante est de déterminer avant intervention quelle information le support peut réellement produire et quand il faut interrompre une composition.

## Calcul partagé après U870

Le même [répartiteur](../../../src/gsa/knowledge/common/finite-allocations.mjs) traite les quantités d’un symbole et les contributions multiples de [THER](THER.md). Les 92 gestes et les ensembles compatibles vérifiés par l’examinateur sont conservés. La comparaison [U870b](../U870-resultats.md) porte sur une factorisation réalisée par le développeur et deux instanciations locales. La règle n’a pas été extraite ni transmise par une mémoire autonome.

### [U879b · Contrôle des bénéfices croisés](../U879-resultats.md)

N2. La seconde mesure de HOLE sert si elle sépare les hypothèses encore utiles. Distinguer 17 affectations sur 52 donne 5/6, contre 6/6 avec 34 ou 48. Le bénéficiaire THER exige la multiplicité à l’intérieur de chaque option. N3 et rétention non testés par ces interventions.
