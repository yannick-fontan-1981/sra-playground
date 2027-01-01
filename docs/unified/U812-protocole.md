# U812a · Déduire une valeur absente à partir de relations visibles

Suite de [K8](U808-resultats.md) et du [diagnostic passif](U811-resultats.md) dans les seuls départs ouverts de développement. Le pilote ordinaire reste gelé. Les exemples de SERI, TR87 et SB26 ont déjà servi à la conception. Premier essai exploratoire de la suite sur SERI à 6 crédits en 24 commandes. Cette répétition n'est donc pas un test indépendant.

## Prédiction et rival

Une place vide, ses alignements et les valeurs extérieures qu'on peut y reporter permettent parfois plusieurs lectures simultanées. Extrapoler une propriété explique une partie du motif. Si une autre propriété laisse subsister une autre ambiguïté, l'intersection peut désigner une seule réalisation. Attente forte sur les 24 situations de SERI. Une seule règle ou la répétition d'un symbole indivisible devraient y être insuffisantes. Les six trous accidentels de SB26 devraient rester sans effet. L'édition séquentielle d'une correspondance n'a ici aucun réalisateur.

Le modèle reprend la mesure historique des champs, les projections de suites et l'induction d'une combinaison binaire. Ces primitives restent programmées. Il forme ses lignes, indexe les valeurs visibles sans connaître la solution, construit des restrictions et demande à l'atlas quelles liaisons respectent simultanément les indices. La force vaut le nombre de vérifications diminué du coût de description rapporté à la longueur de la ligne, avec pénalité pour la composition. Les restrictions qui acceptent tout ou rien sont ignorées, donc une hypothèse impossible ne réfute pas encore la représentation elle-même. Un même ensemble de valeurs ne compte qu'une fois. Conflit à force égale ou ambiguïté résiduelle entraînent une abstention. L'arrêt au premier singleton peut laisser de côté des contradictions plus faibles.

La détection part de l'index géométrique d'ouverture. Le modèle reprend ensuite la lecture lors de sa propre prévision de substitution. Les autres commandes ne lui fournissent aucun ordre de travail. On vérifie la position et le contenu de la place à l'image suivante quand elle existe. Le crédit vaut constat de réussite par l'hôte, sans observation inventée. Les nouvelles lectures partagent les mêmes budgets. L'expérience ne mesure aucun apprentissage persistant.

## Comparaisons figées

Départs complets A+B depuis le début, mêmes plafonds, contrôle détaché des anciens choix. Comparer les 40 trajectoires, niveaux, coûts et premiers écarts au contrôle antérieur et à l'usage H. Distinguer contrôle d'égalité avec H et attribution au moyen.

- `model` emploie les relations. `prior` rétablit K8. `watch` conserve l'examen et retire le droit de proposer.
- `existing` ne cherche la nouvelle lecture qu'en l'absence des précédentes. `ungated` retire le filtre d'ouverture. `geometry` exige l'uniformité du support des termes connus.
- `whole` garde l'identité seule. `one` garde la première contrainte de force maximale. `flat` traite toutes les contraintes à égalité. `first` tranche aussi les ambiguïtés par ordre d'apparition.
- `nopaint`, `nocount`, `noangle` et `nopair` retirent chacun une famille de mesures ou de composition. Les mesures restantes peuvent contenir de l'information corrélée.
- `direct` remplace l'atlas à mêmes déductions. `permuted` inverse la présentation au mécanisme commun. Contrôler les choix même à score identique.

```sh
node scripts/unified/expression-projects.mjs ../u-lab/U812-matrix model,prior,watch,existing,ungated,whole,one,flat,geometry,nopaint,nocount,noangle,nopair,first,direct,permuted 4
```

Aucune lecture réservée, aucun transfert entre épisodes de jeu, aucune promotion. Un effet dans ces départs constitue une preuve de développement. Le passage à d'autres circonstances devra être évalué séparément.