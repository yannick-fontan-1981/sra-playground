# Qualification du moteur symbolique

[Plan U0 à U9](../MOTEUR-UNIVERSEL.md) · [Répertoire](../INVENTAIRE.md) · [Mesures U0](U0.json)

## U0 · Mesurer la première rupture

Le registre exécutable relie les 267 entrées à un lot, une question, une épreuve et, pour 92 entrées, au point d’appui historique du répertoire. Il vérifie les identifiants et les totaux, retrouve les chemins d’import à HEAD et rejoue les épreuves sur les fichiers présents. Il signale un arbre modifié. Un chemin de fichier accessible ne constitue pas une preuve d’appel. Les 28 cohérences sont une collection distincte. Pour chacune, le retrait de chaque prémisse et l’inversion d’un retour binaire changent le résultat local attendu. La décision native et son retour restent à attester séparément.

Avec Node 24 à la racine, exécuter `node docs/diagnostics/gsr-algebra/cooperation/universal/ledger.mjs registre.json`. Le fichier contient les résultats par entrée, leur portée, les échecs et les totaux par famille et par axe. Un positif indique uniquement qu’une épreuve sur cet axe a réussi. Le registre ne déclare aucune entrée acquise. Chaque fichier `*.probe.mjs` ajoute des vérifications exécutées de nouveau à chaque mesure.

Sept épreuves initiales couvrent un aspect de 13 questions, dont les neuf X. Les simulations utilisent deux codages d’un automate à quatre états. Les 48 prévisions à un pas et 32 à deux pas correspondent à la table indépendante. Masquer le retour ou injecter une contradiction interrompt la vérification. Ces tests utilisent des transformations fournies. L’apprentissage reste à éprouver. Les 64 tests existants de `gsr-algebra-causal-contribution` et `sic-expected-coherences` passent aussi.

### Comparaison contrôlée

La référence native est `62b6125b6`, qui ajoute le jeu expérimental DIM3 de main `ed8ff8d43` à la révision `8c619f4e9`. Les fichiers du jeu ont la même empreinte Git. Le moteur de référence exclut les brouillons. Quatorze modules de l’algèbre sur 28 ont un chemin depuis V6. Les deux modules de rappel de méthode sont hors de ce chemin.

Les huit choix de [C8–C10](../C8-C10.md) sont rejoués depuis L1 avec la même observation source SS07 compilée à nouveau, la même exclusion familiale et les mêmes plafonds. Les empreintes du donneur et de L1 coïncident. Historiquement, le rappel battait le comptage et égalait l’affectation générique. Désormais **les huit variantes obtiennent exactement la même empreinte de L2 en 66 gestes**. Le choix de méthode change encore, son avantage sur cette tâche est nul. Les bras sont instrumentés. Le témoin générique est le choix natif. Pour reproduire, suivre le protocole C8–C10 dans chacune des révisions et utiliser une sortie neuve par bras.

Sur des faits fournis, le rappel tolère le renommage des rôles mais rejette l’affectation après le seul remplacement du transport par un autre verbe. La relation commune n’est donc pas découverte indépendamment du vocabulaire. U1 prépare les preuves rétractables. U2 doit transférer une relation par sa structure, confirmer le résultat et mesurer l’effet de son retrait.

Le panel natif court depuis L1 conserve HDLE en 82 gestes, PRSM en 4 et SS18 en 41. DIM3 échoue en 80 commandes sans série. Sur la première image publique, la lecture des rôles par `readBoard` ne produit pas de modèle. Le premier travail utile sur cette grille relève de la perception et de la réutilisation des rôles. Il faudra distinguer cette absence d’une erreur de planification. Aucun nouveau niveau qualifié.

Pour reproduire le panel dans le dossier de sortie courant, lancer `node docs/diagnostics/gsr-algebra/cooperation/suite.mjs sortie/panel HDLE PRSM SS18` et `node scripts/check-sic-chronological.mjs DIM3 1 sortie/start-DIM3 1 sic`. Placer les sorties de comparaison des bras et leur `cases.json` à la racine de chaque dossier de révision. Exécuter `node docs/diagnostics/gsr-algebra/cooperation/universal/compare.mjs historique sortie mesures.json`. Les sorties sont refusées si les niveaux sont dupliqués, le donneur différent ou le budget modifié.

## U1 · Preuves sous hypothèses et calcul binaire

Le rejeu neuf des huit bras sur `10efbf4a9` donne exactement le même fichier U0 que les traces archivées. La perte du pouvoir discriminant sur DIM2 est reproduite.

Le [calcul relationnel](../../../../../src/sic/algebra/inference.ts) s’appuie sur l’unification de Logos. Il accepte les règles à variables liées, la récursion positive et l’absence sur relations closes de strate inférieure. Il distingue confirmation, réfutation, conflit local et ignorance. La [révision](../../../../../src/sic/algebra/theory.ts) repart des observations et recalcule la clôture après retrait ou ajout. Sur le diamant cyclique testé, le nombre de supports d’un même fait passe de 2 à 1 puis 0 et revient à 2. La règle de secours se rétracte. La preuve par cas reste conditionnelle à l’exhaustivité déclarée de la partition. Un budget épuisé ne fournit aucune conclusion partielle.

Le solveur binaire utilisé par SIC est extrait dans [binary.ts](../../../../../src/sic/algebra/binary.ts). Les 4 096 systèmes à trois variables et trois équations sont confrontés à une énumération indépendante, dont 1 477 impossibles. Quand la limite de dimensions libres est dépassée, le minimum n’est pas garanti. Le choix historique est conservé. Les 23 tests ciblés de logique, effets binaires et preuves FT09 passent, de même que la compilation TypeScript.

Une épreuve locale touche 29 des 40 entrées du lot. Restent A08, E10, E11, F02–F03 et G01, G03, G05, G08–G10. Reprendre la révision ciblée en U4, les bornes et le dénombrement en U6, les unités et preuves plus générales en U8. Seul le calcul binaire a ici un usage natif vérifié dans le code existant. Les opérateurs logiques restent à tester en décision. Aucun crédit de jeu attribué.

### Critères arrêtés avant le premier test U2

Le premier banc est un essai de transfert contrôlé avec relations fournies. Comparer à préfixe et budget égaux les choix fixes concurrents, l’ordre sans mémoire, la ressemblance de surface, le rappel structurel, les méthodes seules, leur combinaison et les résultats permutés. Masquer la famille entière avant lecture des résultats. Mesurer la première expérience utile, l’économie de tentatives jusqu’au retour positif, les erreurs sur contre-exemples et les abstentions. Geler le comparateur sur une famille de validation séparée. Utiliser deux modalités réservées, grille et événements. Une régression sur le leurre doit rester visible. Une même loi encodée deux fois ne vaut qu’une famille de mécanismes. Ne pas extrapoler à un gain inter-jeux natif.
