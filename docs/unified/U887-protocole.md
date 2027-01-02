# U887a · La différence entre un désaccord et un manque utile

[U885](U885-resultats.md) · [Apprentissage](U860-apprentissage.md) · [Filiation](GSA-filiation-specialisation-apprentissage-continu.md) · [Trois niveaux](GSA-trois-niveaux-enrichissement-intellectuel.md) · [Croissance](U880-croissance.md)

Essai de développement en C isolé. La question ouverte par U885 concerne quinze demandes où le lecteur renonçait à tort faute d'une convention unique. Éprouver si les désaccords de ses modèles influent sur ce que le lecteur peut accomplir.

## Avant décision

Les demandes contiennent la population, les offres, les quantités à satisfaire, le budget, des observations et d'éventuelles dépendances. Aucune méthode ni paire attendue. Le lecteur commence avec les mêmes termes que dans U885. Le concepteur fournit la dépendance conditionnelle, les lois possibles, les opérations et la valeur d'une séparation. Les contrastes utiles sont calculés à l'occasion de la demande.

1. Sur les demandes déjà tranchées par équivalence des termes ou dominance d'une majorité, réutiliser le chemin de U883. Sinon, comparer les prédictions des hypothèses sur la situation courante. Une prédiction imaginaire ne constitue pas une acquisition.
2. Si les effets divergent, chercher un plan avec les ressources inconditionnelles. Son existence dispense de trancher. Si même les ressources possibles ne suffisent pas, la conclusion négative est également indépendante du désaccord.
3. Si le partage des hypothèses compte, construire des expériences à partir des propriétés de couverture et de relais. Éviter les groupes qui rendent l'intersection inévitable. Chercher les paires de lois dont les conséquences pour la demande diffèrent. Choisir le test qui sépare le plus de ces paires. Répondre seulement d'après une conclusion commune aux termes restants.
4. Comparer le résultat immédiat et les conséquences ultérieures. Le lecteur peut avoir assez appris pour répondre et trop peu pour aider une demande nouvelle.

La réduction des candidats est justifiée dans le domaine des transferts disjoints à cardinalité commune. Elle ne s'étend pas à des prémisses temporelles quelconques. Une visibilité incomplète ou un calcul interrompu n'autorise pas une réponse arbitraire.

## Périmètre

- 348 demandes de U883, 36 extensions de U885 et 48 variations de ressources. Dans ces dernières, la même possibilité dépend ou non d'un relais. Comparer l'offre indispensable, le substitut, le substitut de provenance commune et une dépense impossible. Une sonde au plus par demande dans le bras principal. Les tâches sont réinitialisées séparément avec la même mémoire initiale.
- Contrôles sans enquête, calcul direct, ordre inverse, attributs hérités seuls, énumération sans réduction, séparation générale sous une ou deux sondes, recherche même sans utilité et choix du premier terme. Ce dernier est un contrôle volontairement risqué.
- Réemploi dans 384 processus distincts. Chacun ne reçoit que les termes restants d'une des 48 variantes, puis une autre demande à sept porteurs où l'autorisation est orientée dans un sens ou dans l'autre. Aucune nouvelle mesure. Comparer à froid, après question ciblée et après séparation générale sous une ou deux sondes. Les 96 lignes de chaque bras réutilisent deux entrées physiques. Les mémoires et lois ne sont pas toutes distinctes.
- Examiner les effets du choix sur la nouvelle tâche même si le premier résultat est juste. La rétention porte sur les hypothèses de convention, pas sur l'apprentissage de la fonction de valeur elle-même. Tous les exemples ont servi au développement. Aucun résultat de généralisation indépendante.

Le budget d'épisode est commun aux contrôles initiaux, aux prévisions, à la génération, au retour et à la décision. Seul un retour reçu permet une consultation supplémentaire. Même plafond de 32 branches et mêmes plafonds cumulés pour tous. Aucun geste natif, aucune mémoire vers le natif, aucune lecture de D ou des confirmations. H, U447z, site et défaut préservés.

```sh
node --test --test-concurrency=1 tests/unified/composed-services.test.mjs tests/unified/invent-observations.test.mjs tests/unified/service-acquisition.test.mjs tests/unified/disagreement-value.test.mjs
node scripts/unified/relational/useful-missions.mjs ../u-lab/U887-decision.json.gz
node scripts/unified/relational/useful-retention.mjs ../u-lab/U887-retention.json.gz ../u-lab/U887-decision.json.gz
```

Node 24, copie propre du gel, sorties neuves. Vérification de la salle en lecture restreinte et de la filiation des deux fichiers.
