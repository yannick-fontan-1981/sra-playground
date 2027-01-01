# U777 · Que faut-il réviser lorsqu’une prévision est contredite ?

[Protocole](U777-protocole.md) · [SS07, les deux sens](distillation/SS07.md) · [Projections](evidence/U777b-projections.json.gz) · [Révision](evidence/U777c-renewal.json.gz)

**Prévision passive uniquement.** La représentation commune conserve les 3 743 familles de positions, leurs multiplicités et leurs alertes de risque sur les dix parcours reconnus par U762. L’ancien et le nouveau calcul partagent la même physique locale. Ils présentent donc aussi 110 démentis communs sur 3 669 observations exploitables. La seule concordance entre les deux programmes ne suffit pas. Sur ces démentis, le fait restreint aux charges et aux appuis est encore prévu par toutes les hypothèses dans 66 cas.

## U777b · Compatibilité sur les actions publiques

Le [nouveau calculateur](../../src/gsa/knowledge/common/surface-facts.mjs) reconstitue le terrain depuis l’assertion de mobilité sérialisable et les effets possibles. Le script vérifie les 4 330 gestes par rejeu de H. Les prévisions s’appuient sur les hypothèses antérieures au retour. Sur les 3 747 commandes avec une telle géométrie, quatre clics ne sont pas rattachés à un acteur. Même défaut du capteur initial. Pour les 3 743 restantes, 70 crédits sans image et quatre mesures manquantes ne sont pas comptés comme des confirmations. Le SHA du banc est `ffb6067c66291a3050755768fd14975b5f5170ad`. Les dix rejeux instrumentés prennent ensemble 24,31 secondes écoulées dans ce relevé. Le coût d’un projet de décision reste à mesurer.

Pour une conversion visible unique, isoler le sous-ensemble dont la prévision de position et le solde sont contrôlables ensemble. La colonne région compte les soldes vérifiés sur ce sous-ensemble. Les deux dernières colonnes comparent la réserve disponible après dépense au stock initialement disponible moins une unité, puis à tout le stock visible moins une unité. Le dénominateur de ces comparaisons est 65. La région ignore les obstacles temporaires. Une unité que cette mesure rend accessible peut encore être impossible à déplacer.

| Source | Gestes | Prévisions | Compatibles | Lus | Conversions | Région | Réouvertures | Stock fixe | Tout visible |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| SS02 | 444 | 444 | 436 | 436 | 19 | 19 | 6 | 13 | 11 |
| SS03 | 475 | 475 | 461 | 467 | 0 | 0 | 0 | 0 | 0 |
| SS04 | 402 | 402 | 393 | 394 | 4 | 3 | 0 | 3 | 2 |
| SS05 | 379 | 379 | 358 | 371 | 3 | 1 | 0 | 1 | 1 |
| SS06 | 346 | 298 | 270 | 291 | 10 | 10 | 1 | 9 | 8 |
| SS07 | 569 | 569 | 537 | 561 | 10 | 9 | 2 | 7 | 5 |
| SS08 | 279 | 279 | 237 | 271 | 11 | 8 | 1 | 7 | 6 |
| SS09 | 393 | 332 | 317 | 324 | 5 | 5 | 0 | 5 | 5 |
| SS10 | 618 | 306 | 301 | 301 | 8 | 8 | 1 | 7 | 8 |
| SS18 | 425 | 259 | 249 | 253 | 2 | 2 | 0 | 2 | 2 |
| Ensemble | 4330 | 3743 | 3559 | 3669 | 72 | 65 | 11 | 54 | 48 |

Sur SS07 le premier départ présente une borne de trois appuis pour atteindre chacune des deux destinations en marchant, avec deux charges visibles dont une dans la région des acteurs. Un signe sans lien connu ne requiert qu’un appui. Au quatrième, le même besoin de trois appuis s’accompagne d’une unité accessible et de trois distantes. Au huitième, même l’hypothèse d’un financement illimité des supports ne relie pas les régions à pied. Ces calculs ne présument aucune intention du témoin.

## U777c · Une erreur globale peut épargner une prémisse

Analyse consécutive, formulée après examen du geste 143. [Lecteur de suivi](../../scripts/unified/surface-lineage.mjs). La comparaison de U776 s’applique ici aux deux seuls ensembles d’occupations nécessaires à ce suivi. Sur les 110 démentis complets, 66 confirment à l’unanimité la projection des charges et appuis, six donnent des prévisions mixtes et 38 sont incompatibles. Coût de la confrontation locale, 926 unités de comparaison hors pilote. Les mesures absentes ne sont jamais remplacées par une projection. La preuve du changement d’identité reste limitée par les substitutions invisibles.

| Règle de suivi des 18 unités accessibles après les 11 dépenses | Converties ultérieurement | Mesure manquante | Démenti |
|---|---:|---:|---:|
| Exiger la concordance de l’état complet | 7 | 8 | 3 |
| Conserver seulement la projection locale unanime et inchangée | 9 | 8 | 1 |
| Conserver toute projection locale unanime et vérifiée | 9 | 8 | 1 |
| Ignorer tous les démentis | 10 | 8 | 0 |

Sur SS07, la comparaison locale garde la charge du geste 136 jusqu’à sa conversion au geste 155, puis suit la suivante jusqu’au geste 188. SS06 conserve également une charge libérée au geste 216 jusqu’au geste 242. Le contrôle plus simple à positions inchangées donne le même résultat sur ces deux suites. Sur SS08 au geste 249, le modèle de contact laissait la charge au site 273, l’image la montre au site 253. Ignorer l’écart donne un rapprochement apparent au geste 253 mais franchit une contradiction matérielle. Il faut d’abord proposer et tester une explication de ce déplacement.

Ces résultats motivent une épreuve active, sans modifier le pilote historique ni l’attribution de ses crédits. Les gestes du témoin ne deviennent pas des ordres pour le lecteur autonome.

```sh
node scripts/unified/surface-agreement.mjs
node scripts/unified/surface-lineage.mjs
node --test tests/unified/common-surface-facts.test.mjs tests/unified/common-surface-lineage.test.mjs
node scripts/unified/distillation-register.mjs
```
