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

## U2 · Transférer une hypothèse et la contredire

[Mesures](U2.json) · [Contrôle du rejeu](check-transfer.mjs) · [Mémoire relationnelle](../../../../../src/sic/algebra/analogy.ts) · [Comparaison de méthodes](../../../../../src/sic/algebra/method-effect.ts).

Les noms de rôles deviennent des variables. L’unification cherche une correspondance injective entre les prémisses et les relations de la cible. Un rôle absent, plusieurs commandes admissibles, des preuves incompatibles ou un calcul incomplet empêchent la proposition. Un retour contraire local réfute la prédiction. Les méthodes sont comparées à préfixe, budget et version identiques, avec un vote par groupe. Une duplication, une version ancienne ou un effet isolé ne justifient pas une préférence par défaut.

Les deux adaptateurs fournis extraient des relations d’un alignement de cellules ou d’événements ordonnés. Dans chaque modalité, le premier choix générique fixé sur validation est utile 8 fois sur 16. Rappel structuré, méthodes et combinaison réussissent chacun 16 fois, soit 16 essais au lieu de 24. Même loi simulée et symétries répétées, sans découverte autonome de la lecture ni réplication indépendante. La modalité a été retravaillée pendant la mise au point. Le coût du rappel atteint 104 comparaisons de faits, contre une décision immédiate pour le choix fixe. Il n’y a donc pas de gain de temps démontré. **Inverser la loi cachée produit 16 erreurs initiales sur 16**, contre 8 pour le témoin. La correction testée porte sur le retour local. La détection anticipée d’un changement de régime reste ouverte.

Sur les véritables traces, le schéma appris avec SS07 propose deux fois l’affectation en rejouant DIM2 depuis L1. Les rôles sont fournis par le lecteur. Renommer le transport conserve la proposition, dissocier l’entité mobile de l’entité attendue ou séparer les buts la bloque. Même préfixe que le témoin, gain nul. Un seul donneur. Ce bras expérimental ne modifie pas la politique native par défaut. Le rejeu FT09 confirme le même préfixe en quatre commandes après extraction du solveur binaire. Le registre touche une partie de 26 questions sur 30 en U2. O08, O10, AA05 et AA09 restent sans épreuve dans ce bilan.

Pour reproduire, ajouter le bras `structural` au protocole U0, reprendre la même banque filtrée et mesurer FT09 L1 dans les révisions avant et après sous les noms `base-FT09` et `binary-FT09`. Générer `ledger.json` puis lancer `node docs/diagnostics/gsr-algebra/cooperation/universal/check-transfer.mjs sortie-U0 sortie-U2 mesures.json`.

## U3 · Rôle relatif, superposition et réapparition

Le premier échec DIM3 survient dès la constitution du modèle. Le lecteur supposait un sol commun. La nouvelle lecture conserve une légende par acteur lorsqu’une jointure de la bande des supports avec l’identité d’un autre acteur fournit une hypothèse d’appui. Le calcul réutilise `witnesses` de U1 et la recherche `cooperativeSuffix`. Une même matière peut être une charge pour l’un et un sol pour l’autre. Une pile de deux acteurs conserve l’ordre, la position du porteur et le matériau masqué. Le retour doit restituer la bordure, le motif interne et la marque de contrôle prévus. L’agent recalcule les relations à partir des observations locales. Aucune commande du donneur ne figure dans le modèle.

Le contrôle de continuité ajoute DIM3 L1, au plus 15 commandes dont au moins deux poursuivies. Un vérificateur indépendant cherche l’arrivée d’un petit motif sur un acteur, puis la réapparition du porteur après la séparation. Il exige deux passages et une sortie continue au minimum. Sur la trace initiale ce phénomène est visible aux gestes 3–4, 8–9 et 11–12. Le retrait ciblé modifie uniquement l’admission d’une case occupée dans le simulateur.

La même révision protège les crédits C17 et C18 acquis avant U0 depuis DIMS L1. Le rejeu de référence `be948c815` atteint le niveau 8 en 1 127 commandes. Les deux nouvelles lignes du contrat reprennent les mesures physiques L6 et L7, respectivement 325 et 169 commandes dont 265 et 143 en série, 27 et 1 répétitions de changement de contrôle et 63 et 10 paires de poussées enchaînées. Le plafond de collecte DIMS passe de 228 à 355 pour enregistrer le parcours de 325 gestes et sa marge de 30. Les cinq seuils de contrôle précédents sont inchangés.
