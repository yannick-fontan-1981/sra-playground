# U863b · Apprendre quand tenter une vérification

[Situation initiale et deux sens du mot égal](U863-portee.md) · [Fiche CATL](distillation/CATL.md) · [Mandat de distillation](GSA-trois-niveaux-enrichissement-intellectuel.md) · [Programme](../../scripts/unified/relational/opportunities.mjs) · [Décisions et consommations](evidence/U863b-choices.json.gz)

## Premier usage réflexif sur le diagnostic exposé

Le premier coût inattendu de U863a est celui du contrôle local effectué même lorsqu’il ne débouche sur rien. Deux opérations peuvent-elles se composer sans perdre l’identité requise ? [GSA décrit la difficulté](../../src/gsa/knowledge/common/observation-support.mjs) avant la comparaison, puis [apprend à distinguer les occasions](../../src/gsa/knowledge/common/conditional-distinction.mjs) où la vérification supplémentaire a une chance d’aboutir. Le calcul [induceClasses et classify](../../src/gsa/knowledge/common/descriptive-classes.mjs) est le même que pour CATL. L’analogie et les propriétés observables ont été proposées par le développeur. Le code de l’expérience ne charge ni les exemples de CATL, ni sa fiche, ni le cours, ni l’annexe E. Les réponses du comparateur externe ne sont jamais fournies à l’apprentissage.

**Origine.** Le développeur choisit la famille de besoins, la preuve des invariants, la décomposition des exemples mixtes en deux questions, la possibilité de conditionner la classification et le droit de tenter une vérification. L’entrée contient les mesures passées et la propriété exigée. Le lecteur vérifie la présence d’un candidat et l’absence de preuve globale. Il calcule le nombre de signes, de signes fixés, de groupes, la taille du plus grand groupe, la longueur et la population. La condition d’emploi du contrôle varie avec l’expérience. Aucun classement n’a le droit de valider une égalité à lui seul.

**Données.** Les 512 matrices sont celles déjà étudiées. Parmi elles, 64 sont présentées pour la mise au point par les indices 73 × i modulo 512 à partir de zéro. Ce choix et les propriétés ont été examinés sur le domaine de développement. Les 448 autres, dont des variantes de structures communes, servent à comparer les retraits. Aucune ne constitue une confirmation indépendante. La politique d’exploration initiale impose la vérification des 48 occasions où la preuve globale manque. Résultat local payé, 29 vérifications aboutissent, 19 restent ouvertes. Aucune branche abandonnée ne devient un échec. Coût de cette collecte sur les 64 questions, 15 861 transitions et 221 branches, quatre au plus par demande. Coût de la formation du classifieur, 1 223 transitions et 11 branches. Aucun geste physique. Ces débits s’ajoutent aux tableaux d’usage.

**Construction.** Les 48 observations ont six descriptions distinctes, dont une est ambiguë. L’induction directe d’un résultat unique échoue. Le programme tente deux distinctions révisables. Un contrôle a-t-il déjà abouti pour des cas semblables ? A-t-il aussi été laissé ouvert ? Quand une seule règle ne suffit pas, le calcul choisit une propriété qui réduit les contradictions, puis appelle à nouveau le classifieur sur chaque groupe. Le nombre de groupes est choisi à cette étape. Pour deux groupes, le nombre de signes fixés sépare les possibilités déjà observées. Pour trois groupes, le calcul anticipe une vérification favorable. Un groupe seul n’a pas fourni de preuve locale. Les conditions s’appliquent à ce petit domaine. Leur extension doit être testée.

### Premier choix modifié

Sur 100, 000, 000, avec le sens littéral, les deux prévisions sont positives. Il y a une chance d’obtenir la preuve et un risque de ne pas l’obtenir. Avant influence, les deux bras ont dépensé 185 transitions, une branche et une vérification. Le bras actif dépense le contrôle, confirme le maintien des identités et obtient 1–2 par analogie. Le bras sans influence réutilise le calcul littéral. Dépenses totales de 288 et 275 transitions. Quand le calcul littéral est retiré, seul le premier conclut, en 269 transitions contre 228 pour l’abstention. Le cas 001, 100, 000 partage les mêmes six propriétés. Le contrôle refuse pourtant la conversion. La recommandation reste donc soumise à la preuve locale.

## Coûts, retraits et ambiguïté

| Bras sur les 448 | Vérifications locales | Indécises | Usages compacts | Réponses avec / sans littéral | Transitions avec / sans littéral |
|---|---:|---:|---:|---:|---:|
| Garde globale seule | 0 | 0 | 28 | 448 / 28 | 88 676 / 68 404 |
| Contrôle local systématique seul | 420 | 209 | 239 | 448 / 239 | 103 529 / 89 165 |
| Adaptateur conservé sans classifieur commun | 0 | 0 | 28 | 448 / 28 | 113 494 / 93 222 |
| Résultat unique directement induit | 0 | 0 | 28 | 448 / 28 | 111 394 / 91 122 |
| Deux questions sans conditionnement | 0 | 0 | 28 | 448 / 28 | 116 854 / 96 582 |
| Classement effectué, influence retirée | 0 | 0 | 28 | 448 / 28 | 120 344 / 100 072 |
| Priorité inversée | 187 | 187 | 28 | 448 / 28 | 123 326 / 103 054 |
| Exclure les avis mixtes | 90 | 0 | 118 | 448 / 118 | 120 254 / 102 502 |
| Classement effectué, tout contrôler | 420 | 209 | 239 | 448 / 239 | 125 117 / 110 753 |
| Classement puis contrôle si prometteur | 233 | 22 | 239 | 448 / 239 | 122 135 / 107 771 |

Aucune fausse réponse. Comparé à tout contrôler avec le même classement, le tri écarte 187 vérifications et économise 2 982 transitions. Comparé à la vérification systématique **sans** classement, il paie 18 606 transitions de plus, avant même la formation. La politique de conserver immédiatement le calcul littéral s’il est disponible revient à 96 236 transitions, dont la détection des voies. Elle est encore plus chère que la garde globale seule. Aucun intérêt économique net sur ces situations. L’interaction sur les réponses entre droit d’usage et disponibilité de la voie littérale est 448 − 448 − 239 + 28 = −211 (termes corrigés au contrôle U878, résultat et mesures inchangés). Les moyens se remplacent. Les retraits étayent l’effet sur le choix du contrôle, sans avantage de résolution propre face au calcul direct équipé de cette même preuve.

Les 24 conditions comportent 10 752 décisions, quatre branches au maximum par demande. Les données conservent les facteurs, les deux premières divergences, les contrôles, la charge et la matrice des 448 × 24 choix. La comparaison porte sur la dépense logique. La parité en temps réel, l’invention autonome de l’analogie, la rétention et l’amélioration d’une acquisition ultérieure restent à éprouver. Le volet N3 du classement atteint **V1 pour cette utilisation** avec correspondance fournie, sans transfert indépendant. Le retour des observations vers la méthode se limite à cette induction en développement. Pour la suite, la priorité est de choisir une mesure qui sépare des hypothèses lorsque les possibilités sont plus nombreuses que les sondes disponibles, puis de mesurer la compétence acquise sur une autre demande.

Vérifications Node 24, 23 tests, reprise exacte des deux archives antérieures.

```sh
node --test --test-concurrency=1 tests/unified/composition-scope.test.mjs tests/unified/relation-properties.test.mjs tests/unified/label-induction.test.mjs tests/unified/order-withdrawals.test.mjs tests/unified/opportunity-learning.test.mjs
node scripts/unified/relational/opportunities.mjs
node scripts/unified/relational/relevance.mjs
node scripts/unified/relational/contracts.mjs
```
