# Qualification du moteur symbolique

[Plan U0 à U9](../MOTEUR-UNIVERSEL.md) · [Registre des 267 capacités](REGISTRE-267.md) · [Résultats détaillés](U9-ledger.json) · [Définitions](../INVENTAIRE.md) · [Mesures U0](U0.json)

## Bilan U9 du 16 décembre 2026

La campagne a testé chacun des 267 sujets de l’inventaire sur au moins un aspect. Les preuves restent fragmentaires. Seules deux entrées ont quatre axes positifs, **C02 · occultation et réapparition** et **R03 · coordination entre acteurs dépendants**. Aucune ne réunit les cinq. Sur 1 335 couples capacité et axe, 354 ont un résultat positif, 4 restent indécis et 977 sont encore sans essai. Les deux comparaisons défavorables à l’analogie restent visibles dans les cellules mixtes.

| Périmètre | Capacités | Correction | Autonomie | Influence | Transfert | Robustesse | Au moins une preuve positive dans le joueur |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Analogie et mémoires O, AA, AB | 30 | 13 | 6 | 2 | 15 | 4 | 0 |
| Construction du monde B, C, D, H, I | 47 | 28 | 11 | 10 | 8 | 10 | 4 |
| Réorganisation du modèle V | 8 | 3 | 8 | 4 | 1 | 2 | 0 |
| Ensemble du répertoire | 267 | 172 | 75 | 33 | 37 | 37 | 7 |

Les axes portent sur des fragments d’opérations. L’autonomie d’un module de recherche en simulation n’établit pas que le joueur sait quand l’appeler. Les quatre essais natifs sont ciblés sur DIM3. Ils concernent sept capacités. Sur 57 modules du dossier algébrique, 16 sont accessibles par les imports statiques depuis le moteur natif. Le chargement possible ne démontre aucune décision. Les 28 cohérences ont toutes un test local, sans attribution individuelle d’une action native et de son retour dans ce registre.

**Repères d’avancement.** Les pointages de développement dans [les résultats détaillés](U9-ledger.json) comptent les sujets ayant fait l’objet d’au moins un essai. Les rattachements ont été revus au cours de la campagne. Ces nombres renseignent l’avancement de la vérification.

| Pointage | Ensemble sur 267 | Analogie sur 30 | Monde observé sur 47 | Réorganisation sur 8 |
| --- | ---: | ---: | ---: | ---: |
| U0 | 13 | 4 | 0 | 0 |
| U1 | 46 | 4 | 1 | 0 |
| U2 | 68 | 26 | 1 | 0 |
| U4 | 113 | 26 | 21 | 0 |
| U6 | 151 | 27 | 25 | 6 |
| U7 après contrôle | 178 | 30 | 31 | 8 |
| U8 | 212 | 30 | 32 | 8 |
| U9 | 267 | 30 | 47 | 8 |

**Ce qui change une décision.** Sur [DIM3 à départ identique](U9-native.json), les trois premières actions et observations coïncident. Autoriser la superposition justifiée par les rôles change le quatrième geste et permet de terminer L1 en 15 commandes. En retirant cette possibilité, les 80 commandes ne suffisent plus. Le [contrôle des choix d’expérience](U9-order-inquiry.json) retrouve sur 21 jeux le même gagnant qu’une comparaison exhaustive, après 40 essais de paires au lieu de 236. Il en faut 63 pour examiner seulement les propositions distinctes et 45 avec le premier mécanisme d’élimination. Le nombre de comparaisons dans le monde est mesuré séparément du coût de recherche interne.

**Ce qui manque aux deux priorités.** Le [rappel entre jeux](U9-order-control.json) aide par rapport à trois stratégies locales dans deux jeux et ne gagne plus rien face au témoin local renforcé. La [révision des prévisions](U9-residual.json) porte les arrêts exacts de 272 à 275 sur 726 départs nouveaux, tous les gains venant de SS08. SS05 reste sans explication avec le modèle de mouvement testé. Aucun niveau supplémentaire n’est attribué à ces diagnostics.

**Reproduire le suivi.** Le registre final correspond à `1faa4a10f`. Les parcours natifs utilisent `861d4a933`. Les trois fichiers TypeScript ajoutés entre ces révisions sont hors du graphe statique du joueur. Dans l’arbre de travail partagé, deux fichiers de contexte modifiés ont été lus depuis Git à la révision testée. Un brouillon de convoi non suivi est exclu du chargement. Le champ `sourceIsolation` le consigne. Le fichier Markdown du bilan lui-même apparaissait aussi parmi les sorties de travail. Pour relire le rapport publié sans relancer les jeux, exécuter depuis la racine avec Node 24.

```sh
U=docs/diagnostics/gsr-algebra/cooperation/universal
node "$U/report.mjs" "$U/U9-ledger.json" registre.md
```

Pour une nouvelle campagne sur un arbre propre, lancer `node "$U/ledger.mjs" registre.json`. Fournir `GSA_NATIVE` et `GSA_NATIVE_SHA` selon la section sur le joueur natif, et `GSA_DEEP=1` pour les contrôles longs. Le présent relevé contient 101 épreuves indépendamment du nombre de rattachements. On y trouve 30 épreuves isolées, 44 en simulation, 23 contrôles et 4 épreuves natives. Deux résultats expérimentaux sont défavorables et deux indécis. Aucun test ne s’est interrompu sur une assertion en erreur.

### Ce qui a été rejoué

La compilation TypeScript et les 143 tests `gsr-algebra*.test.ts` passent sur une extraction Git de `1faa4a10f`. Les [mesures du lecteur](U9-reader.json) sont identiques sur cette extraction et sur la branche de travail locale. Ouvrir [DIM3 depuis L1](http://127.0.0.1:4186/?game=DIM3&level=1#playground), panneau de l’agent, mode GSR/SIC, puis utiliser « Run to next level » à chaque arrêt. Les compteurs indiquent 1, 2 et 3 niveaux terminés pour 15, 59 et 109 commandes cumulées, soit 15, 44 et 50 commandes par niveau. Le lecteur s’arrête au début de L4. Cette adresse locale dépend du serveur de développement de Yannick.

**Continuité à partir de L1.** La [comparaison avec C7](continuite-U9.json) retrouve les 226 crédits attendus, sur 36 jeux et 35 groupes, pour 11 553 commandes exécutées. Les 35 exécutions de la révision `861d4a933` passent le vérificateur indépendant, puis celui de l’extraction `1faa4a10f`. Il s’agit d’une seule campagne et de deux vérifications des mêmes tickets. Ce sous-ensemble local n’est pas la campagne stricte de tout le catalogue.

Les 210 niveaux protégés dans [la référence C7](../continuite-c7.json) conservent leurs actions physiques. Un seul regroupement des commandes est admis sur le préfixe DIMS L1. Il est confirmé par les tickets d’origine, avec 23 commandes de continuation au lieu de 22. Treize crédits supplémentaires sur cette référence concernent DIMS et DIM2, obtenus avant U0. Trois nouveaux crédits dans cette campagne concernent DIM3. Le contrôle retrouve DIMS L1–7 en 1 127 commandes, DIM2 L1–8 en 605, SS12 L1–5 en 286 et SS17 L1 en 201. Des jeux à clics ou mixtes restent dans le témoin, notamment SB26 L1–8 et DC22 L1–6.

**Deux questions documentées sur quatre axes.** C02 possède des indices sur quatre axes. Il manque encore l’activation autonome de la bonne hypothèse d’identité lors d’une occultation. Pour R03, il manque un transfert vérifié de la coordination entre acteurs dans un autre univers. Le nombre d’axes renseigne sur la diversité des vérifications. Il ne certifie pas la maîtrise de toute la capacité.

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

**Résultats U3.** [Capture du lecteur](dim3-l1.png) et [quatre contrôles](U3.json). Depuis L1 en SIC, 15 gestes et un crédit, 15 en miroir, 16 sous permutation des commandes et de la palette. Retirer uniquement l’autorisation d’occuper la même case reproduit l’échec au plafond de 80. La nouvelle série native comporte trois gestes poursuivis. Les variantes et le retrait ont été rejoués sur le code figé `dbf57ab3a`. Le lecteur local contient aussi le brouillon non livré des relais multiples. La branche figée confirme le niveau indépendamment. Le chemin algébrique sert à l’appariement des rôles, la recherche existante construit le trajet. Le retrait démontre la contribution du mécanisme physique. Il n’isole pas un avantage face à une autre implémentation de la même jointure. Le test de contrôle est `tests/gsr-algebra-support.test.ts`. Le panel conserve les huit niveaux DIM2 en 605 gestes et les premiers niveaux de HDLE, PRSM et SS18.

## U4 · Expérimentation sur les mondes possibles

Le module [inquiry](../../../../../src/sic/algebra/inquiry.ts) réunit la recherche conditionnelle existante et la mise à jour des croyances. Chaque branche conserve un état interne par modèle malgré un retour identique. L’action choisie doit rester admissible dans tous les mondes compatibles. Une prévision est réévaluée à la réception d’une mesure réelle. La recherche sur le produit de deux automates distingue une expérience discriminante, une équivalence sur tous les états accessibles, un défaut de mesure et une limite de calcul. La preuve d’équivalence suppose une clé d’état fidèle et des transitions déterministes sur le répertoire sûr commun.

[Épreuves](inquiry.probe.mjs). Trois lois proposées, mémoire du contact, phase d’une horloge ou absence de réaction persistante, sont distinguées en deux à quatre gestes. Une entrée qui dévoilerait tout mais détruirait le dispositif est exclue. Sur une seconde tâche, deux propriétés observées ensemble expliquent les mêmes sorties. Le moteur induit les deux règles, choisit une intervention qui les sépare et prédit correctement la combinaison encore inédite.

Sur le leurre de U2, une expérience tranche entre loi transférée et loi inverse. Selon le régime, le premier essai peut échouer. Les quinze choix qui suivent réussissent dans chacun des deux régimes fixes. Les deux régimes candidats et leur stabilité sont des hypothèses fournies. Ce test de laboratoire ne couvre pas une dérive en cours de séquence. U5 doit découvrir des états internes sans ces descriptions. Aucun nouveau crédit attribué au lot. Les 135 tests `gsr-algebra*.test.ts` et la compilation TypeScript passent.

## U5 · Inventer une variable d’état, puis changer de représentation

[Découverte d’automates](../../../../../src/sic/algebra/behavior.ts) · [Décomposition de l’historique](../../../../../src/sic/algebra/factoring.ts) · [Résultats complets et contre-exemples](U5.json)

Deux historiques sont initialement regroupés si les essais connus ont les mêmes suites de réponses. Un contre-exemple ajoute les préfixes manquants. Si deux passés jusque-là confondus réagissent différemment après une action, celle-ci enrichit les tests de distinction. Les nouvelles classes deviennent des états internes. Sur un compteur inconnu, le modèle passe d’un état à quatre. Chacune des six paires est séparée par une expérience indépendante. L’oracle de validation est borné. Les réinitialisations et les gestes d’apprentissage sont comptés.

Sur six jeux réels, le laboratoire n’observe que la différence entre deux images successives après les commandes 2 et 5 depuis L1. Il exclut du test tous les mots déjà vus, même comme préfixes d’une requête plus longue. Deux profondeurs de validation, 5 et 7, coûtent jusqu’à 600 expériences et 5 000 gestes chacune par jeu. **Cette modélisation expérimentale utilise des réinitialisations et n’est pas la stratégie de jeu autonome.** Les erreurs portent sur la séquence entière, dès le premier bit incorrect.

Sur DIM3 le modèle passe de cinq à sept états et les erreurs de prédiction passent de 46 à 0 sur les 496 séquences réservées de neuf commandes. Il reste exact sur 2 044 séquences de onze commandes. Sur DIM2 et DIMS, le modèle plus profond atteint la limite de 24 états. L’autre représentation teste chaque entrée comme sélecteur cyclique de un à quatre processus. Elle conserve toutes les décompositions compatibles et s’abstient sans accord ou sans observation locale. Elle retrouve deux historiques et le sélecteur 5 dans les trois jeux Dimensions. Sur HDLE huit découpages restent compatibles. Un simple état suffit déjà pour ce capteur.

| Univers | Séquences de 11 réservées | Prédictions exactes par décomposition | Abstentions |
|---|---:|---:|---:|
| DIM3 | 2 044 | 1 988 | 56 |
| DIM2 | 1 998 | 1 996 | 2 |
| DIMS | 2 015 | 2 015 | 0 |
| HDLE | 2 048 | 1 492 | 556 |
| SS12 | 2 048 | 1 816 | 232 |
| SS18 | 2 048 | 1 816 | 232 |

Les séquences partagent des préfixes et les jeux ont servi au développement. La décomposition a été introduite après le résultat à neuf gestes. La série à onze gestes est un contrôle supplémentaire. Aucun de ces scores ne mesure la prédiction des positions exactes ou le succès futur. Pour reproduire, exécuter `node docs/diagnostics/gsr-algebra/cooperation/universal/learn-worlds.mjs resultats.json`. Aucun crédit de niveau attribué à U5. La prochaine question est de transformer un modèle en une suite d’actions satisfaisant des contraintes conjointes.

## U6 · Plans sous contraintes et appuis mutuels

Pour chaque couple charge et cible compatible, on remonte les poussées possibles. Un prédécesseur exige de pouvoir se placer derrière la charge. On relâche les obstacles mobiles pour cette estimation, puis on minimise la somme des distances avec `minimumAssignment`. Les mouvements réels restent soumis à `advance`. Une affectation impossible dans l’image peut venir d’une occultation, elle dégrade le rang sans éliminer la branche. Cette priorité ne garantit aucune optimalité. Le moteur consacre le même plafond de 4 096 développements à davantage de profondeur en gardant 64 candidats par couche au lieu de 256.

[Ablation factorielle](U6.json) par `node docs/diagnostics/gsr-algebra/cooperation/universal/frontier.mjs campagne-DIM3.jsonl sortie.json`. Chaque essai repart de L1 et reproduit les gestes des niveaux antérieurs pour obtenir la même observation. Seule l’image est transmise au planificateur. Chaque proposition est rejouée dans le jeu. Une troncature ne prouve aucune impossibilité.

| Variante | L1 | L2 | L3 |
| --- | ---: | ---: | ---: |
| Compte, largeur 256 | 12 | tronqué | tronqué |
| Affectation, largeur 256 | 12 | tronqué | tronqué |
| Compte, largeur 64 | 15 | 64 | tronqué |
| Affectation, largeur 64 | 15 | 40 | 50 |

Les coûts ci-dessus concernent le plan seul. Sur L2 on passe de 3 270 états développés à 1 734 à largeur égale. Sur L1 le plan isolé coûte trois gestes de plus. Le lecteur SIC depuis L1 affiche [15 puis 44](dim3-l2.png) puis [50 commandes supplémentaires](dim3-l3.png), soit 109 pour trois niveaux. Le contrôle chronologique avec réflexion donne 109 et le changement combiné de palette et de commandes 107. Aucune généralisation à un jeu inédit n’en découle.

Le contrat conserve les seuils L1 et ajoute L2 et L3. Les maxima sont 44 et 50 gestes, avec au moins 16 et 37 continuations. Sur les images rejouées, cinq puis quatre passages sur un support doivent être constatés, dont au moins quatre en continuité sur chaque niveau. Le dernier demande aussi quatre paires de poussées liées. Un plan trouvé en simulation ne suffit jamais à passer ces contrôles.

### Des prévisions aux décisions

[Plans vérifiés sur six jeux](U6-plans.json). Pour reproduire, exécuter `node docs/diagnostics/gsr-algebra/cooperation/universal/plan-worlds.mjs resultat.json`. On prend 16 préfixes de longueur neuf absents de l’apprentissage par jeu. Pour chacun des huit motifs de trois changements ou immobilités, on gèle les plans avant d’énumérer les huit suites de commandes effectivement disponibles. Les préfixes sont réservés à l’intérieur de jeux connus. La sortie est binaire et l’alphabet contient deux commandes. Les plans sont mesurés sur une interrogation du jeu réinitialisé. Le jeu ne fournit ni la cible ni un crédit pour ce test.

| Modèle | Réussis sur 272 réalisables | Faux plans | Sans proposition sur 768 demandes |
| --- | ---: | ---: | ---: |
| Réponse initiale de chaque commande | 54 | 266 | 448 |
| Historiques séparés | 244 | 0 | 524 |
| Automate unique | 152 | 0 | 616 |
| Automate si disponible puis historiques séparés | 270 | 0 | 498 |

Les deux cas faisables sans proposition viennent de DIM2. 496 demandes sont impossibles dans cette expérience. On utilise la recherche conditionnelle existante pour exiger une branche sûre par retour prévu. Dans l’épreuve à deux phases cachées, la première lecture permet de conclure ou impose d’avancer puis de relire. L’horizon de deux gestes est insuffisant. La prévision seule ne constitue jamais un reçu.

Dans le cycle appris, les scores du parcours avec une lecture de trop sont −1, +5, +5, +5, +5. L’omission et le remplacement gardent le même préfixe. L’interaction de deux gestes vaut la somme de leurs contributions individuelles moins la contribution de leur retrait simultané, soit +6 pour deux préparations conjointes et −4 pour deux préparations substituables dans l’autre exercice. Une réponse absente laisse le score inconnu.

**Registre après ces essais** · 151 lignes ont au moins un aspect exercé contre 138 avant les essais de séquences. 116 restent sans essai. 32 contrôles passent. La planification par automates reste au laboratoire. L’étape suivante va diagnostiquer les échecs de modèle, éprouver l’analogie entre univers et mesurer qui décide réellement.

## U7 · Comparer les explications et transférer une prévision

**178 questions avec au moins une observation sur 267**, soit 27 de plus après U6. Les 30 lignes O, AA, AB et les huit lignes V ont toutes un premier exercice. Les neuf lignes W également. Ces exercices mélangent simulation, tests isolés et contrôles sur jeux publics. Ils ne valident pas une capacité dans toutes les situations. Sur l’axe de l’influence, 15 lignes ont un résultat positif, deux sont indécises et 250 sont encore sans essai. Un test partagé n’est pas une réplication.

### Ce que le moteur a retrouvé lui-même

L’hypothèse initiale de remplissage uniforme échoue sur HDL3 et SS16. Entre les deux observations un objet recouvre une région puis la libère. Les pixels de cette région ne sont pas tous identiques. On a d’abord proposé deux versions au moteur, l’une qui peint uniformément et l’autre qui restitue les valeurs recouvertes. La confrontation aux retours et la reprise du préfixe font changer de version dans les deux cas.

Pour réduire la part fournie à la main, on cherche ensuite d’où lire chaque valeur à reconstruire. Sur les deux dernières images et neuf décalages par image, le moteur n’en garde qu’un, pour chacune des trois familles exclues à tour de rôle. Si le dernier instant visible est t et le site libéré x, il prédit la valeur observée en x à t−1. Les rôles, les commandes et les couleurs ne sont pas transférés tels quels. La recherche est limitée à des copies dans un repère attaché au mouvement. La traduction de pixels, le repère et la lecture des surfaces restent fournis. Les essais n’établissent ni une loi générale d’occultation ni l’invention autonome du langage.

### Le bénéfice du souvenir

[Relevé des 24 jeux](U7.json) à reproduire par `node docs/diagnostics/gsr-algebra/cooperation/universal/motion-worlds.mjs resultat.json`. Dans chaque jeu, effectuer quatre expériences depuis L1. Chacune répète huit fois une commande. Les rôles sont appris uniquement sur les différences d’images. L’évaluateur exclut les autres sources de la famille cible avant la construction de la mémoire. Les sept jeux réservés SS02, SS03, SS05, SS06, SS08, SS09 et SS10 ne servent jamais de donneurs. Ils appartiennent à une seule famille. Ces jeux du projet ne sont pas une évaluation externe aveugle.

| Prévision de l’image entière | Développement, exactes / erreurs | Sept réservés, exactes / erreurs |
| --- | ---: | ---: |
| Image inchangée | 32 / 50 | 12 / 30 |
| Répéter le mouvement en restaurant la région | 45 / 36 | 29 / 13 |
| Rappel dans la seule trajectoire courante | 24 / 0 | 20 / 0 |
| Rappel des trajectoires antérieures du même jeu comprises | 48 / 0 | 30 / 0 |
| Souvenirs des autres familles, sans jeu cible | 73 / 0 | 41 / 0 |
| Autres familles et origine du champ apprise | 73 / 0 | 41 / 0 |
| Choix par comparaison de méthodes sur les donneurs | 73 / 0 | 41 / 0 |
| Règle fixe, poursuivre sur sol identique, sinon rester | 76 / 6 | 41 / 1 |

Les dénominateurs sont indispensables. Sur 476 fenêtres de développement et 196 réservées, 310 et 108 n’ont aucun mouvement initial. Une translation non ambiguë est identifiée dans 82 des 166 changements et 42 des 88 changements respectivement. Le reste ne donne lieu à aucune prévision dans ce test. Parmi les 41 succès réservés du rappel externe, 29 sont de vrais déplacements. Sur SS05, aucun mouvement n’est reconnu. Le rappel apporte onze réponses exactes de plus que l’historique local étendu. La règle fixe avec restauration fait aussi bien en nombre de succès réservés et commet une erreur de plus. Hors réserve elle obtient trois réponses exactes supplémentaires et fait six erreurs. Les résultats du rappel dépendent de son abstention en cas de conflit. Aucun gain de niveau n’est attribué à ce test.

La comparaison de méthodes associe chaque tentative à son témoin sur le même préfixe. La fréquence de succès lissée sur les donneurs vaut en moyenne 94,4 % sur les 41 prévisions réservées, contre 100 % observés, score de Brier 0,0033. Ce petit échantillon corrélé ne permet pas de conclure à une bonne calibration. Les 18 lectures ont été imaginées après l’échec sur deux jeux de développement. La règle apprise est évaluée par exclusion des familles, pas comme une découverte prospective indépendante.

### Réparer et arbitrer

Un test de composition récupère un passage et l’activation d’un dispositif dans deux souvenirs différents. Il remplace le lien direct interdit par deux liaisons locales. Enlever un des deux souvenirs ou contredire le mécanisme d’activation retire le plan. Il faut encore fournir les faits qui interagissent et les exigences inchangées. La proposition reste à confronter au monde.

La révision ne compte qu’une fois chaque retour observé. On injecte séparément une confusion de deux objets et une inversion de mouvement. En réévaluant le même préfixe avec une variante par mécanisme, on récupère le suivi dans le premier cas et la loi dans le second. Quand toutes les variantes échouent, le résultat est hors modèle. La localisation dépend des variantes disponibles. Sur une autre épreuve, le moteur conserve une explication minoritaire, choisit le test discriminant le moins coûteux, économise une commande pour conclure ou agit immédiatement en cas d’accord.

Le registre rejoue les comparaisons de jeux dans `measured.probe.mjs`. Il conserve les égalités comme résultats indécis, indépendamment du bon fonctionnement du test. Suite retenue pour U8 et U9, traiter les limites du domaine et reprendre les lacunes avant qualification.

## U8 · Où s’arrête chaque opération

Les 20 questions Y et Z ont une première épreuve. [Perspectives et coordination](perspective.probe.mjs) et [langage, calcul, ressources](limits.probe.mjs) n’ajoutent aucune commande au joueur natif. Elles précisent les domaines sur lesquels on sait déjà calculer et la limite à franchir. Les tests de l’algèbre existante et les expériences sur images et commandes publiques restent dans le contrôle croisé.

| Questions | Exercice réussi | Limite ouverte |
| --- | --- | --- |
| Y01, Y02 | Un acteur prépare le chemin de l’autre. Le seul but compatible avec le coût du préfixe est retrouvé. | Le modèle suppose un comportement optimal et des opérateurs donnés. |
| Y03, Y04 | La mise à jour des mondes accessibles distingue changement privé et annonce publique, y compris une croyance fausse. | Les événements et les accès perceptifs sont fournis. Une croyance impossible reste indéfinie. |
| Y05, Y07 | Calcul du pire cas et des équilibres purs sur deux matrices de gains. | Aucun équilibre mixte ni apprentissage des préférences d’autrui. |
| Y06 | Recherche des deux protocoles à un bit qui fonctionnent pour toutes les observations privées du test de parité. Aucun sans message. | Les messages et les rôles sont prédéfinis. |
| Y08, Z12 | Une interdiction et une échéance éliminent la commande la plus courte. | La norme est entrée à la main. Pas de maintien général des engagements. |
| Z01, Z02 | Une grammaire française contrôlée évalue conjonction, alternative, négation et référence au précédent. Une référence double déclenche une demande de précision. | Prédicats unaires et lexique fournis. Dialogue ouvert absent. |
| Z03 | Un automate de trois états, appris par 64 consultations, reconnaît les 256 mots binaires de longueur huit réservés. | Test d’un langage régulier de suffixes. |
| Z04, Z08 | Vérification de la base et du pas polynomial pour la somme des impairs. Deux faux certificats sont rejetés. La réduction de (x²−1)/(x−1) préserve l’exclusion de 1. | Le lemme est proposé, les polynômes sont univariés à coefficients rationnels. |
| Z05, Z06 | Quantification sur les seize prédicats de quatre éléments. Allocation exclusive de jetons individualisés. | Aucun vérificateur général de types dépendants ni calcul de séparation sur un tas mutable. |
| Z07, Z09 | Changement de vitesse au franchissement exact à 3/7 du pas. Deux propriétés peuvent chacune valoir 2/3. | Dynamique affine par morceaux, fonctions d’appartenance données. |
| Z10 | Par retours terminaux, un automate apprend une préparation suivie de deux attentes puis d’une prise. Le retrait de la première commande réduit la récompense. | Expériences réinitialisables, récompense déterministe. |
| Z11 | Génération de modèles finis, élimination des affectations impossibles et témoin de réparation sous capacité. | Table de valeurs finie et déclarée. Pas de complétude sur les mondes infinis. |

Le même travail reprend le produit cartésien de Logos, la recherche d’affectations conjointes, l’unification, la régression, les automates et la contribution causale. Le solveur fini retire les valeurs sans support avant la recherche. Sur trois acteurs contraints aux deux mêmes cibles, il distingue un noyau irréductible et une relaxation de coût minimal. La compilation des affectations interdites ne réalise pas un apprentissage général de clauses. L’optimisation d’affectation couvre le cas unitaire du flot.

Le dernier lot reprend les entrées sans épreuve et sépare couverture du registre, mécanismes disponibles et influence constatée dans le joueur.

## U9 · Qualification croisée

Le répertoire a désormais au moins un exercice par question. Une ligne peut porter sur un seul aspect de son exemple, parfois dans un domaine fini fourni à l’avance. Les essais partagés n’indiquent ni 267 fonctions distinctes, ni 267 capacités maîtrisées. Le premier passage complet comptait 83 épreuves et 218 lignes avec un seul axe positif. La reprise a resserré les rattachements, notamment sur les boucles, les rôles et le changement de loi. Le bilan par question est calculé à partir des tests rejoués.

Les ajouts mobilisent le suivi 06B, le noyau Logos, les règles rétractables, les hypothèses, les observations temporelles et les plans. Trois exemples de limites sont importants. La filiation des groupes suppose des identifiants d’éléments conservés. L’induction récursive cherche une règle initiale et une extension binaire. Les interventions causales portent sur des équations finies acycliques déclarées. Le contrôle d’une procédure hiérarchique vérifie ses effets avec ses instructions primitives. Une promesse ne devient jamais un fait. Le générateur de recherche existant est exposé pour conserver la frontière en cas de pause, sans changement d’arbitrage du joueur.

### Transférer une suite après un virage

[Mesures de simulation et de rejeu](U9-rollouts.json). Relancer `node docs/diagnostics/gsr-algebra/cooperation/universal/rollouts.mjs resultat.json`. Les sept jeux SS réservés reçoivent les 36 préfixes de trois commandes ayant deux changements de direction. On déduplique les images et la dernière commande par jeu. Sur 234 situations distinctes, une répétition sans effet apparaît dans 220 cas à l’horizon étudié. Le moteur voit les deux dernières images. Il doit prédire la suite et s’arrêter avant la première commande sans effet. Une commande supplémentaire du contrôleur mesure l’arrêt. Le plan est gelé avant d’obtenir ces réponses. On ne compte pas les observations de contrôle comme des choix natifs du moteur.

| Variante | Arrêts exacts | Trop tôt | Images contredites | Sans décision | Plafond |
| --- | ---: | ---: | ---: | ---: | ---: |
| Sans suivi des rotations | 0 | 0 | 0 | 234 | 0 |
| Calibration sur le jeu cible seul, 32 commandes | 104 | 4 | 7 | 107 | 12 |
| Mémoire externe sans la famille cible | 122 | 5 | 7 | 88 | 12 |
| Priorité géométrique fixe | 125 | 11 | 7 | 79 | 12 |

Le repère de direction changeait de position au virage. Le suivi 06B retrouve l’enveloppe. On impose une rotation exacte et on refuse tout changement résiduel inexpliqué dans les deux premières images. La mémoire externe livre 18 arrêts exacts de plus que la calibration locale et trois de moins que la règle géométrique. Elle est aussi plus prudente. Les trois variantes proposent les mêmes 360 gestes vérifiés jusqu’à une éventuelle réfutation, dont 353 concordent au pixel près. Le contrôle par transposition et changement de palette conserve les comptes. Les 36 situations SS05 restent sans réponse. Les sept réfutations SS08 comportent une modification distante de 13 pixels. C’est le prochain symptôme à expliquer. Ces scores portent sur la prévision et l’arrêt dans un protocole local. Aucun niveau officiel supplémentaire n’est crédité.

### Apprendre une conséquence à distance

[Essai et témoins](U9-residual.json) · [Protocole](residual-worlds.mjs) · [Révision locale](../../../../../src/sic/algebra/residual.ts). La bibliothèque de déplacement apprise sur deux familles extérieures reste gelée. Pour chaque jeu séparément, le moteur compare cette projection à l’observation jusqu’à la première erreur incluse. Logos extrait les composantes de l’écart. Deux positions actives distinctes et une observation négative sont nécessaires. La nouvelle règle peut conserver un motif à un endroit fixe ou lui appliquer une translation, une rotation ou une réflexion du mouvement. Une même trace peut s’expliquer par la position atteinte, l’entrée sur une ligne ou l’entrée dans un sens donné. Si les hypothèses survivantes divergent, la correction s’abstient et la prévision de départ reste disponible.

Sur SS08, 50 observations de calibration suffisent à retrouver une dépendance entre le déplacement et deux zones éloignées. Le modèle opère sur des positions relatives, sans recevoir le jeu, les couleurs attendues ni le numéro de commande. Les six autres jeux ne fournissent aucune règle locale de ce type. Cette correction utilise une expérience **dans le monde cible**. On ne l’attribue pas au seul transfert. Un contre-exemple a conduit à conserver plusieurs déclencheurs concurrents. Avec la position seule, cinq images d’un même trajet étaient dégradées, dont la première suffisait à réfuter le plan.

| Départ dédupliqué par jeu | Situations mobiles | Arrêts exacts avant puis après | Images contredites avant puis après | Arrêts prématurés après | Autres sans conclusion après |
| --- | ---: | ---: | ---: | ---: | ---: |
| Trois commandes, validation croisée par position | 234 | 122 → 129 | 7 → 0 | 5 | 100 |
| Quatre et cinq commandes, développement | 900 | 403 → 415 | 12 → 0 | 16 | 469 |
| Six commandes, contrôle réservé | 726 | 272 → 275 | 5 → 2 | 23 | 426 |

Pour la première ligne, chaque position prévue est retirée de toutes les trajectoires de calibration qui la visitent. Il s’agit d’un diagnostic par position. Pour les deux lignes suivantes, la règle apprise sur les seuls préfixes de trois commandes est gelée. Tout triplet déjà vu de deux images et dernière commande est exclu. La transposition avec permutation des couleurs conserve les totaux. Les 837 images exactes sur 839 évaluées dans le dernier contrôle ne concernent que les gestes proposés. Les abstentions et les arrêts anticipés restent visibles. Les trois corrections supplémentaires proviennent toutes de SS08. Rien ici ne démontre la cause physique du lien, sa généralisation à d’autres jeux ni un gain de niveau. Rejouer avec `node docs/diagnostics/gsr-algebra/cooperation/universal/residual-worlds.mjs resultat.json`.

### Effet isolé dans le joueur natif

[Mesures indépendantes](U9-native.json) · [Comparaison à départ identique](paired-native.mjs) · [Contrôles du registre](native.probe.mjs). Source du joueur `861d4a933`. Deux chargements peuvent produire des décors différents dans DIM3. Les parties indépendantes et les variantes d’interface restent des tests de robustesse. Pour attribuer un changement de décision au droit de rejoindre un support occupé, on réutilise un même environnement public avec `selectLevel` entre **deux agents neufs**, chacun sous le superviseur chronologique. Le contrôleur exige la même empreinte de l’observation initiale complète et les mêmes retours jusqu’au premier désaccord. Il n’intervient pas dans les décisions.

Le budget est de 80 commandes et 90 secondes actives par agent. Les commandes 1, 2 et 3 et leurs images concordent. Au quatrième geste, le joueur ordinaire choisit la commande 4 et l’autre la 5. L’ordinaire termine en 15 gestes. Retirer la possibilité de rejoindre un support occupé fait épuiser les 80 gestes sans succès. Ce retrait vise le droit d’entrée dans le simulateur. Il ne retire pas toute l’algèbre. Aucun gain ne peut être attribué ici à la mémoire inter-jeux.

Sur trois niveaux depuis L1, les rejoueurs normaux et réfléchis utilisent 15, 44 et 50 commandes. Avec couleurs et commandes recodées, les comptes deviennent 17, 40 et 50. Un contrôle indépendant des tickets trouve 3, 5 et 4 superpositions suivies de la réapparition du porteur. Il vérifie aussi 3, 16 et 37 commandes de continuation effectivement jouées. Ces observations ne prouvent pas la permanence pour une occultation arbitraire.

Pour les épreuves natives optionnelles, utiliser le même arbre source pour le joueur et ses essais. Avec `U=docs/diagnostics/gsr-algebra/cooperation/universal`, lancer `node "$U/paired-native.mjs" DIM3 "$GSA_NATIVE/paired.json" "$U/without-support.mjs"`. Placer dans ce dossier `living-support.jsonl` issu de la cohorte de continuité, et les trois sorties chronologiques SIC de DIM3 depuis L1, cible 3 et un seul travailleur. Les noms sont `base-DIM3`, `reflection-DIM3` et `palette-controls-DIM3`. Les deux dernières s’obtiennent en préchargeant `models/vary.mjs` avec la variable `M06_INTERFACE` correspondante. Indiquer le SHA du moteur par `GSA_NATIVE_SHA`. En l’absence de `GSA_NATIVE`, le registre omet ces preuves. Un changement du joueur ou de son vérificateur invalide leur réutilisation.

### Analogie et ordre des actions

[Choix initial](U9-order.json) · [Vérification locale et retraits](U9-order-control.json) · [Mémoire](../../../../../src/sic/algebra/order-memory.ts) · [Sélection appariée](../../../../../src/sic/algebra/verified-choice.ts).

Question expérimentale. Après avoir vu chaque commande agir seule, quelles deux commandes choisir pour que leur inversion change l’image finale ? Seconde question sur le même départ, chercher deux commandes qui produisent la même image dans les deux ordres. Égalité d’image et équivalence d’états cachés restent distinctes. Le testeur fixe ces deux buts. L’agent ne reçoit aucune réponse sur le couple demandé avant son choix. Les commandes sont renommées. Le capteur compare les cellules modifiées, leur intersection et les apparences en conflit. Les hypothèses lient deux rôles sans réutiliser les coordonnées, la palette ou les noms des commandes d’origine.

**Premier essai.** 190 comparaisons issues de DIMS, DIM2, HDLE et HDL2. DIM3 et HDL3 servent à sélectionner le meilleur témoin fixe sur validation. Les dix cibles, leurs familles et les jeux du second essai sont absents de la bibliothèque et de ce réglage. Les clics sont échantillonnés au centre de huit composantes au maximum. Sinon, on retient les commandes ordinaires 1 à 5 disponibles. Les réponses sont comparées par répétition du même préfixe depuis L1. On compte les choix seulement lorsqu’au moins une paire de chaque sorte est disponible. C’est un filtre de l’évaluateur après décision. Sur 54 départs comparables, 42 répondent à cette condition, dans PRSM et SS19 à SS25. RLAI et RSRV n’en présentent aucun. Deux autres départs ne permettaient pas une comparaison complète. Le contrôleur utilise 5 070 commandes de vérification et de préparation hors apprentissage.

| Choix du premier essai utile | Réussites sur 84 |
| --- | ---: |
| Ordre anonyme seul | 42 |
| Règle fixe retenue sur validation | 34 |
| Recouvrement relatif des zones modifiées | 74 |
| Rappel de cas | 39 |
| Efficacité passée des méthodes seules | 26 |
| Cas et méthodes avec refus des contradictions | 39 |
| Retours des donneurs permutés | 32 |

Le recouvrement est le rapport entre la taille de l’intersection et celle de l’union. Le rappel conjoint change six choix par rapport au témoin présélectionné et en améliore cinq. Il perd 35 bonnes réponses par rapport au recouvrement, témoin plus fort sur cette série. Les méthodes seules détériorent 13 choix du témoin présélectionné. La transposition avec recodage des couleurs reproduit les scores. C’est un transfert négatif à surveiller quand les interactions physiques et le sens des changements visuels varient.

**Deuxième essai.** 22 autres jeux, mêmes donneurs. Pour chaque jeu, calibrer les stratégies sur le seul départ initial. Le dispositif teste 236 paires dans les deux sens en tout, à observations égales pour les variantes. Retenir une méthode rappelée uniquement si elle réussit mieux sur les mêmes questions. Les ex æquo conservent la priorité locale. La méthode retenue est ensuite exécutée seule avant le calcul séparé des autres variantes. Les nouveaux départs suivent une première commande et excluent toute image initiale ou déjà examinée. Le contrôle compte 5 098 commandes au total. Trois états incomplets sont écartés. Sur 60 états ultérieurs, 45 sont discriminants, dans 17 jeux. SB26, LF52, AR25, CGWL et GRAV ne fournissent pas de choix comparable dans ce cadre.

Avec trois stratégies locales, 59 réussites sur 90. Le rappel contrôlé atteint 61, le rappel permuté 59. Sur quatre choix modifiés, un choix supplémentaire réussit dans GABA grâce à la comparaison des méthodes et un dans LKEY grâce au rappel de cas. Sur douze ordres des commandes, y compris celui d’origine, seuls deux montrent un avantage. Avec les huit règles locales et leur sélection sur validation, le contrôle sans mémoire obtient 69 sur 90 dans l’ordre d’origine et entre 62 et 70 sur les douze ordres. Ajouter la mémoire réelle ou permutée donne exactement les mêmes scores dans chaque ordre. Ces permutations partagent les mêmes observations. Elles ne constituent pas douze études indépendantes.

**Verdict.** Le recours à un souvenir est maintenant conditionné par un test dans la cible. L’avantage de l’analogie sur une politique locale solide reste à démontrer. Ce protocole utilise le moteur dans un banc expérimental. Il ne change pas l’arbitrage du joueur SIC. La prochaine comparaison devra également réduire le coût de calibration, en sélectionnant une seule expérience qui sépare les méthodes. Rejouer `order-worlds.mjs` puis `order-transfer.mjs` avec Node 24 et un chemin de sortie JSON par commande. Activer `GSA_DEEP=1` pour inclure le second essai dans le registre.

### Réduire les expériences nécessaires à la décision

[Résultats des interventions](U9-order-inquiry.json) · [Choix des questions](../../../../../src/sic/algebra/verified-choice.ts) · [Rejeu indépendant](order-inquiry.mjs).

Une méthode désigne une paire $p$ dont l’ordre devrait compter et une paire $q$ dont l’ordre devrait être indifférent. Notons $z(p)=1$ si les deux ordres donnent des images différentes et $0$ sinon. Son nombre de bonnes réponses aux deux questions vaut

$$s = z(p) + 1 - z(q).$$

Pour comparer deux méthodes, on soustrait les deux expressions **avant** d’encadrer les termes inconnus entre 0 et 1. Toute question commune de même signe disparaît. Une méthode est écartée dès que sa meilleure différence possible ne lui permet plus de gagner, avec la même règle de priorité en cas d’égalité. La première politique interroge la paire dont le coefficient cumulé est le plus élevé parmi les comparaisons encore ouvertes. La seconde réutilise le planificateur conditionnel quand cinq bits ou moins restent indéterminés. Elle envisage au plus 32 mondes et minimise le nombre maximal d’expériences restantes. Si le calcul ne rentre pas dans le budget, l’agent revient à la première politique sans annoncer de garantie.

Sur **21 des 22 jeux**, l’agent interroge uniquement les paires retenues. Une session indépendante examine ensuite toutes les paires. Les empreintes de la scène initiale et de chaque réponse commune doivent coïncider. GRAV présente des réponses incomplètes. Les comptes suivants l’excluent.

| Méthode de calibration | Paires vérifiées | Commandes, préparation comprise |
| --- | ---: | ---: |
| Toutes les paires disponibles | 236 | 1 051 |
| Union des seules propositions locales et rappelées | 63 | 359 par calcul |
| Comparaison des marges restantes | 45 | 287 |
| Plan conditionnel lorsque le budget le permet | 40 | 267 |

Chaque paire coûte quatre commandes. Les observations isolées de préparation en coûtent 107 en tout. Le chiffre de 267 commandes est une coïncidence avec la taille du répertoire. Les deux politiques adaptatives retrouvent le choix de l’examen exhaustif dans les 21 cas. La planification économise encore une comparaison dans chacun de SNAR, ETAG, SK48, WEAV et SIGN. Six choix exigent au plus une comparaison. Dans SB26, LF52 et DC22, il suffit déjà d’observer que les propositions sont équivalentes.

Le gain concerne **le coût de choisir entre des méthodes données**. La méthode ainsi retenue peut échouer sur un état futur. Les variantes avec et sans mémoire conservent ici le même gagnant. Un test séparé compare la règle d’élimination au résultat exhaustif sur les 5 832 configurations de trois candidats, trois questions binaires et toutes leurs réponses. Pour reproduire la mesure sur jeux, lancer `node docs/diagnostics/gsr-algebra/cooperation/universal/order-inquiry.mjs resultat.json`.
