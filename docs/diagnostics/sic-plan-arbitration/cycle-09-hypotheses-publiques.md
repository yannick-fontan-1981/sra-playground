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

## Témoins natifs

- SS09, départ N1, 160 gestes et 180 s actives par niveau. La référence gagne N1–N4, puis atteint 160 gestes au N5, 491 commandes cumulées. Une variation du classement des contacts selon les effets comparables rend les mêmes 491 commandes, le même score et la même empreinte. Elle a été retirée du candidat. La recherche diagnostique sur la mécanique du N5 trouve 22 commandes en terrain complet et 22 avec appuis fixes. Les recherches sans réflexion et à miroirs fixes épuisent leurs états sans victoire. La recherche hors moteur peut lire les lois du terrain. Elle ne fournit aucune solution au moteur actif.
- SS07 et SK48 donnent des contradictions natives de projection dans les passages examinés. Les niveaux qui portent ces contradictions ont été gagnés. Ces retours peuvent servir à construire des contre-épreuves, mais ils ne suffisent pas à créditer un blocage natif résolu ni un nouveau niveau transféré.
- SC25, CWSE, FOGW, COLM, ESCT et SB26 sont écartés comme sources de blocage dans la borne explorée. Le moteur gagne déjà les six premiers niveaux de chacun dans les captures du lot.

## Critère du cycle suivant

Le résultat recherché est un changement qui survit à un remplacement de la structure du problème. Pour SS09, un objet peut changer de position tout en gardant sa fonction de réflexion. Dans un autre mécanisme, un déplacement peut changer ou invalider sa fonction. Le banc doit faire jouer les deux possibilités au même moteur et enregistrer quel effet il vérifie, quelle prémisse il conserve et quel parent en consomme la preuve. Une autre famille doit rendre la difficulté différente, par exemple départager la cause d'un effet retardé ou transférer une obligation à un nouvel acteur sans perdre l'appui. Un nouvel ordre de présentation ou un nouvel emplacement restent des paramètres d'une même expérience lorsque la structure causale et le premier geste justifié sont identiques.

Chaque cycle conserve le premier écart de décision à budget égal, les victoires appariées, les pertes, les dépenses de recherche, et la référence de l'effet qui a réellement changé la suite du plan. Une réserve doit mélanger des relations inédites et des cas où le raisonnement doit s'arrêter faute de preuve. L'extension à grande échelle doit être évaluée par structures de dépendance, conditions de validité et décisions discriminantes. Le score du pilote ne qualifie aucun gain de niveau en jeu natif.

## Reproduction

```powershell
$reference = Join-Path $env:TEMP 'sic-cycle09-access-reference.ts'
git show d48edc32:src/sic/access-policy.ts | Set-Content -LiteralPath $reference -Encoding utf8
node scripts/sic-public-reasoning-pilot.mjs $reference
node --test tests/sic-access-public-outcomes.test.ts tests/sic-observed-timed-access.test.ts tests/p07-p09.test.mjs
npm run typecheck
```
