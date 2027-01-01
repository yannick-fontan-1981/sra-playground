# U823a · Mettre à l'épreuve la question construite en U821

[Origine et limites](U821-resultats.md) · [Générateur](../../scripts/unified/correspondence-reserve.mjs) · [Juge indépendant](../../scripts/unified/correspondence-judge.mjs) · [Campagne](../../scripts/unified/correspondence-challenge.mjs) · [Protocole partagé](../../scripts/unified/public-campaign.mjs)

## Décision avant tirage

Les 160 couples d'U819 sont exposés. Une validation porte maintenant sur cinq nouvelles structures d'assemblage et des effets qui peuvent démentir la projection initiale. Les primitives visuelles, le dessin des commandes et la famille générale des relations restent communs. Tester le programme U821a sans le modifier. Aucune mémoire entre essais. Le modèle reçoit une copie de l'image, le menu, le nombre de gestes restants et les retours ordinaires. La nature du monde, le tirage et les calculs du juge sont inaccessibles au décideur.

**Critère principal.** Sur les structures sans recouvrement, compter les bases dont les cinq lois principales réussissent dans les deux présentations. Comparer d'abord le modèle à la révision temporelle seule, puis au ciblage équipé du simple réessai. Rapporter les bascules dans les deux sens, même à total égal. Compter aussi les couples structure–loi, par famille et en tout, sans fusionner les stress avec le critère principal. Conserver en parallèle le tableau sur l'ensemble du tirage. Un succès limité à une vue reste une divergence. Le seul résultat d'une recherche de distance n'est jamais une réussite du modèle.

## Structures et lois

Huit tirages par famille, une seule graine aléatoire de 256 bits obtenue après gel. Deux présentations corrélées par cas. Quatre cas supplémentaires à deux découpages et conclusions incompatibles. Les 44 structures seront toutes conservées. Comparer les signatures à U817–U821, aux tests de géométrie du générateur et aux bases antérieures du même tirage. Cette distance oublie la position, l'ordre des exemples, les couleurs, le renommage au sein d'un type et la loi de commande. Elle conserve les égalités, les longueurs et le rôle des termes. Elle ne suffit pas à certifier une indépendance sémantique.

- `fan` met en relation trois têtes distinctes sur deux transformations.
- `relay` demande de modifier les exemples d'une chaîne de trois transformations.
- `bundle` couple plusieurs signes dès l'entrée. Sa maille peut changer.
- `merge` fait converger deux valeurs vers une conséquence identique.
- `terminal` rend la conséquence éditable après trois codes d'entrée de longueurs différentes.

Les cinq conditions principales sont l'inversion ordinaire, une répétition préalable obligatoire, une polarité distincte par support, une polarité et un délai variables ensemble, et deux commandes d'édition de même effet. Un cycle comporte trois ou quatre formes. Les perturbations de deux unités se défont par rotation, dans les deux sens ou par le sens commun, à temps pour la limite de 32 gestes. Les stress portent sur la butée, la butée avec délai variable et un délai de trois essais identiques. Les butées peuvent rendre un objectif inatteignable. L'évaluation de distance par recherche d'états est plafonnée à 60 000 développements. Distinguer objectif atteint, distance finie, impossibilité démontrée et coupure. Tout résultat à distance inconnue reste au dénominateur. Conserver à part la commande sans effet et les ambiguïtés. Vérifier l'abstention et son coût.

## Retraits, limites et reproduction

Treize conditions, 9 464 épisodes prévus. K10, révision temporelle seule, imagination seule, les deux, déduction passive, première hypothèse, fragments sans type, exemples figés, recalcul de la question, direct à déduction égale, simple réessai avec et sans ciblage, spécialiste historique isolé. Le spécialiste conserve ses propres calculs et son plafond de commandes. Il ne possède pas le même décompte symbolique. Calculer l'interaction des deux mécanismes par couple, son total et les réussites qui exigent chacun. Vérifier le premier changement et son lien à l'interrogation du modèle. Si seul le choix du support est utile, conserver cette distinction.

Plafonds communs du lecteur de recherche inchangés. Chaque épisode part d'une mémoire vide et d'un budget de 32 gestes, quatre enquêtes et douze sondes. Les calculs optionnels consomment le même budget. Geler l'empreinte des modules accessibles après retrait des fournisseurs de commandes. Première série puis seconde à partir du même plan dans de nouveaux processus. Ordre des politiques tournant par structure, loi et présentation. Exiger les mêmes traces hors mesures de temps. Ne pas compter deux fois les répétitions. Les coupures et premiers échecs sont conservés. En cas d'interruption de calcul, reprendre le même plan avec `resume` et un dossier déjà initialisé.

```sh
node --test --test-concurrency=2 tests/unified/correspondence-verdict.test.mjs tests/unified/correspondence-judge.test.mjs tests/unified/correspondence-world.test.mjs tests/unified/operation-window.test.mjs tests/unified/response-strata.test.mjs tests/unified/response-revisit.test.mjs tests/unified/term-deficits.test.mjs tests/unified/common-term-relations.test.mjs tests/unified/common-term-readings.test.mjs tests/unified/correspondence-reserve.test.mjs
node scripts/unified/correspondence-challenge.mjs draw ../u-lab/U823-C 4
node scripts/unified/correspondence-challenge.mjs repeat ../u-lab/U823-confirm 4 ../u-lab/U823-C
```

47 tests préalables, y compris sur la phase muette du troisième essai. Collecte uniquement dans une copie propre détachée de ce gel. Aucun nouveau droit de lecture natif. Aucune promotion.