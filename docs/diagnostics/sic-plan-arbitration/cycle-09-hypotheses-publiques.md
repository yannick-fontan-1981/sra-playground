# Cycle 9 · Garder les explications compatibles avec un retour

Le travail repart du moteur actif `d48edc32`. La question de ce lot est de savoir si une action doit changer quand deux explications différentes restent compatibles avec exactement la même observation. SS10 à SS25 restent sous scellés.

## Premier contre-exemple et changement

Le planificateur d'accès développait séparément des suites qui recevaient la même observation. Lors de la publication du plan, une suite écrasait l'autre sous cette observation. L'appelant peut maintenant fournir une opération qui réunit les états compatibles. Sans opération de fusion, un choix comportant des suites distinctes sous le même retour est écarté. Un résultat observable unique conserve son chemin habituel.

Le test adversarial emploie deux exécutions et le guichet natif V6. Dans chacune, le premier geste donne la même observation publique. Les deux parties utilisent alors le même geste de départage. Après le vrai retour de leur terrain construit, elles utilisent deux lois différentes. L'ancien plan publie une suite unique sous l'observation partagée, valable dans un seul des mondes. Le test utilise un terrain construit et les vrais tickets du service. Les deux consommateurs de production examinés, la marche d'approche et l'accès hydraulique, produisent actuellement une seule issue par commande dans ce module.

## Variation des relations entre mécanismes

Trois familles sont codées dans le pilote. La superposition pose la question du rôle conservé quand l'apparence est commune. La temporalité pose celle d'une fenêtre qui peut expirer avant l'accès. Le relais pose celle d'un appui qui doit rester valide jusqu'au transfert, avec une réserve finie. Toutes les paires ordonnées de familles différentes sont testées. À la jonction, la loi apprise reste valable, s'inverse, ou devient indépendante et doit être mesurée à nouveau. Cela donne 18 schémas de jointure avec des paramètres de fenêtres, de coût et de réserve. Le nombre de réglages et le nombre de schémas sont comptés séparément.

| Comparaison | Conditions | Mondes | Référence | Candidat | Gains / pertes appariés |
| --- | ---: | ---: | ---: | ---: | ---: |
| Mécanismes isolés, 12 gestes et 192 états | 52 | 104 | 56 | 84 | 30 / 2 |
| Deux mécanismes, 16 gestes et 256 états | 4 194 | 11 184 | 3 258 | 6 928 | 3 942 / 272 |

Sur les compositions à deux mécanismes, les continuations incompatibles avec le retour physique passent de 4 342 à 0. Les 2 986 victoires communes prennent 26 972 gestes côté référence et 29 796 côté candidat. L'abstention du planificateur est un résultat possible. Les pertes appariées et les gestes supplémentaires comptent dans le verdict. Le rapport JSON donne aussi le nombre de tests effectués au deuxième stade. Par exemple, superposition suivie d'une fenêtre donne 54/54 et aucun second test si la loi se transporte directement ou par inversion. La relation indépendante donne 108/108 avec 60 seconds tests.

Le pilote fournit les hypothèses possibles au planificateur, qui ignore laquelle l'exécution choisit. Les transitions de l'exécuteur et celles projetées sont définies par les mêmes fonctions du pilote. Ces chiffres mesurent une décision à information partielle sur un banc de développement. Une qualification du transfert exige des mécanismes réservés, un exécuteur indépendant et une acquisition issue de retours que le moteur sait lire.

Les 272 pertes appariées sont toutes classées « aucune politique complète trouvée » par le planificateur. Aucune n'est classée « plafond d'états atteint ». Un deuxième essai autorise un préfixe de départage lorsque chacun de ses retours conserve encore les possibilités matérielles. Après le retour public, la suite est recalculée sur les seules hypothèses compatibles. Chaque nouveau calcul vient en déduction du même plafond d'états. Ce bras produit 3 924 plans d'essai et fait passer la dépense totale de 67 422 à 80 262 gestes sur les 11 184 mondes, pour les mêmes 6 928 réussites. La possibilité de réduire l'incertitude ne rend pas automatiquement le but plus accessible. Ce bras reste une option du pilote.

## Témoins natifs

- SS09, départ N1, 160 gestes et 180 s actives par niveau. La référence gagne N1–N4, puis atteint 160 gestes au N5, 491 commandes cumulées. Une variation du classement des contacts selon les effets comparables rend les mêmes 491 commandes, le même score et la même empreinte. Elle a été retirée du candidat. La recherche diagnostique sur la mécanique du N5 trouve 22 commandes en terrain complet et 22 avec appuis fixes. Les recherches sans réflexion et à miroirs fixes épuisent leurs états sans victoire. La recherche hors moteur peut lire les lois du terrain. Elle ne fournit aucune solution au moteur actif.
- Une capture instrumentée du N5 voit quatre appels de recherche sans route, chacun sur un modèle de sol fixe à zéro réflecteur et zéro porte. Une fois le quota de quatre atteint, le moteur continue les essais de contact. Un rejeu avec le seul changement du planificateur conserve l'empreinte native de référence `0f1ef4a1dd76b585176406dfa51b46def8b5e6154bdbb9dbff13d048f81d37d5`. Autoriser le moteur à réexaminer ce choix n'a pas suffi. Il voit deux réflecteurs, une plaque et une porte ainsi que des retours de support et de déclenchement, mais le modèle de relais est écarté. L'admission actuelle lie la présence de plusieurs réflecteurs à des contrôles liés et exige alors une traction ou une paire poussée–échange. Les deux acquis de déplacement observés ici sont une poussée et un mouvement conjoint.
- Un bras expérimental admet cette seconde combinaison et rattache les mesures du mouvement conjoint au projet. Depuis N1, il conserve les quatre premières victoires en 331 gestes. Au N5, il s'arrête après 15 gestes sur un refus du garde `actor_or_contact_changed`, avec `no_admissible_prefix` et un score de 4/8. Un rejeu instrumenté reproduit le résultat. À la première commande du plan `compose_group_destination_after_access`, seul le contrôle d'accord avec le modèle de relais échoue. Aucun aperçu de réflexion n'est requis à cet instant, et l'`ACTION4` proposée reste sans ticket joué. Ce contrôle couvre le relevé des positions et les conditions de terrain, dont la porte. La sous-condition précise reste à isoler. À budget égal, les 346 commandes cumulées décrivent un abandon anticipé. L'élargissement de l'admission n'est pas conservé.
- SS07 et SK48 terminent leurs huit niveaux, respectivement en 549 et 348 gestes, au même plafond de 160 gestes et de 180 s actives par niveau. Dans SK48, la contradiction de contact survient à l'indice 7 d'une série et celle d'occupation conjointe dès l'indice 0 d'un autre plan. Le service scelle la série et repropose un ordre de contact dans les deux cas. Ce sont des écarts de projection suivis d'une récupération. Ils donnent deux motifs pour construire des contre-épreuves, avec des preuves à distinguer, et ne créditent aucun nouveau niveau transféré.
- SC25, CWSE, FOGW, COLM, ESCT et SB26 sont écartés comme sources de blocage dans la borne explorée. Le moteur gagne déjà les six premiers niveaux de chacun dans les captures du lot.

Le comparatif natif à budget égal, depuis N1, remplace uniquement le module de planification par son blob de référence ou de candidat. SK48, AS66, WA30, G50T et CWSE terminent chacun deux niveaux. Les deux bras donnent 10/10 et 224 gestes, avec les mêmes dix empreintes cumulées par niveau. Ce test protège cinq trajectoires existantes et ne mesure aucun gain de difficulté. TypeScript et 70 tests de planification, de composition et de contrats passent localement. [Continuité standard du moteur candidat](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/46309623450)

## Critère du cycle suivant

Le résultat recherché est un changement qui survit à un remplacement de la structure du problème. Pour SS09, un objet peut changer de position tout en gardant sa fonction de réflexion. Dans un autre mécanisme, un déplacement peut changer ou invalider sa fonction. Le banc doit faire jouer les deux possibilités au même moteur et enregistrer quel effet il vérifie, quelle prémisse il conserve et quel parent en consomme la preuve. Une autre famille doit rendre la difficulté différente, par exemple départager la cause d'un effet retardé ou transférer une obligation à un nouvel acteur sans perdre l'appui. Un nouvel ordre de présentation ou un nouvel emplacement restent des paramètres d'une même expérience lorsque la structure causale et le premier geste justifié sont identiques.

Chaque cycle conserve le premier écart de décision à budget égal, les victoires appariées, les pertes, les dépenses de recherche, et la référence de l'effet qui a réellement changé la suite du plan. Une réserve doit mélanger des relations inédites et des cas où le raisonnement doit s'arrêter faute de preuve. L'extension à grande échelle doit être évaluée par structures de dépendance, conditions de validité et décisions discriminantes. Le score du pilote ne qualifie aucun gain de niveau en jeu natif.

Pour passer à de grands volumes, le générateur doit modifier les dépendances elles-mêmes. Une superposition peut conserver deux rôles, en désactiver un ou créer un troisième rôle. Une même commande peut déclencher immédiatement, après une autre action ou à la condition qu'un autre acteur maintienne un appui. Un relais peut conserver une preuve, imposer sa revalidation ou changer la commande qui la consomme. La réserve doit garder des jointures entières, avec leurs échecs, et pas seulement d'autres réglages de jointures utilisées en développement. Le compte de structures doit fusionner les cas qui diffèrent par nom, motif ou emplacement sans changer les transitions observables, les preuves nécessaires ou les décisions admissibles. Les millions d'instances servent ensuite à exercer la robustesse à l'intérieur des structures effectivement couvertes.

La boucle de développement attribue chaque échec à l'une de ces décisions. Elle cherche une modification qui change la sélection de l'essai, la preuve retenue ou la reprise du sous-but, puis la requalifie sur des familles réservées à budget égal. La promotion exige des victoires supplémentaires sur des familles réservées distinctes, avec les pertes et la continuité documentées. Les niveaux SS10–SS25 restent hors de cette boucle.

## Reproduction

```powershell
$reference = Join-Path $env:TEMP 'sic-cycle09-access-reference.ts'
git show d48edc32:src/sic/access-policy.ts | Set-Content -LiteralPath $reference -Encoding utf8
node scripts/sic-public-reasoning-pilot.mjs $reference
node scripts/sic-public-reasoning-pilot.mjs $reference --active-probe
node --test tests/sic-access-public-outcomes.test.ts tests/sic-observed-timed-access.test.ts tests/p07-p09.test.mjs
npm run typecheck
```

Pour la comparaison native, exécuter le bloc suivant sur le moteur de référence puis sur le candidat, avec deux chemins de reçus distincts. Comparer `levelStats` par jeu et niveau sur `won`, `actions` et `prefixHash`.

```powershell
$env:SIC_COMPARISON_ACTION_CAP = '160'
$env:SIC_COMPARISON_TIME_CAP_MS = '180000'
$recu = Join-Path $env:TEMP 'sic-cycle09-controles-natifs.jsonl'
node scripts/check-sic-chronological.mjs 'SK48,AS66,WA30,G50T,CWSE' 2 $recu 1 sic
```
