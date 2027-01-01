# U819a · Épreuve C de composition et de délai de réponse

[Antécédent TR87](distillation/TR87.md) · [Exemples exposés](U817-diagnostic.md) · [Choix des conditions](U818-retour.md) · [Générateur](../../scripts/unified/correspondence-draw.mjs) · [Hôte](../../scripts/unified/correspondence-world.mjs) · [Second juge](../../scripts/unified/correspondence-judge.mjs) · [Collecte](../../scripts/unified/correspondence-campaign.mjs)

### Hypothèses et critères avant tirage

Le point principal est le nombre de bases pour lesquelles le modèle obtient un crédit dans les deux vues sous **chacune** des cinq lois actives. Le même point est rapporté sur les bases dont l'examen indépendant confirme qu'elles admettent ces cinq solutions sous 32 gestes. L'analyse globale conserve tous les tirages. Comparer les succès et pertes appariés par base et loi. Présenter à part les répétitions structurelles.

- Le candidat fixé est la condition locale de U818. Il devrait dépasser K10 sur les lois qui comportent des gestes silencieux. Il pourrait perdre si la latence dépend de la valeur plutôt que de la position. Toute perte sera publiée.
- Une amélioration sur la répétition simple exige plus de bases complètes ou, à couverture identique et sans perte appariée, moins de gestes sur les seuls succès communs. Rapporter la dépense sur les contrôles sans solution. Un arrêt plus tôt sur un échec ne compte pas comme gain de vitesse.
- Pour attribuer un succès à la composition ou au changement de rôle, comparer aux retraits correspondants sous la même politique de délai. Donner les premières divergences et les contre-exemples. Le calcul direct avec les mêmes lois doit être contrôlé geste par geste. La supériorité du répertoire ne se déduit pas d'une égalité avec le direct.
- Une abstention initiale est attendue pour des analyses concurrentes. Sur un mécanisme inerte, compter les gestes inutiles. Sur la première forme présentée, les agents ne peuvent pas déduire la durée avant tout retour. Vérifier l'identité du premier choix à monde visuellement identique.

### Population et rôles

Huit tirages dans chacune de quatre familles. `wide` et `zip` demandent de produire une conséquence sur trois liaisons avec dilatation ou contraction des segments. `swap` et `block` modifient des exemples sous les deux termes imposés, avec un changement conjoint de plusieurs composantes requis dans la construction de `block`. Plusieurs réalisations peuvent convenir. Le témoin de génération n'est pas une cible communiquée au joueur. Les conditions hors des exemples U817 comprennent la chaîne de trois correspondances de longueurs différentes et une réponse qui dépend de la valeur.

Pour chaque base, cycle avec commandes opposées, butée, délai constant, délai par position, délai par valeur, contrôle inerte. Quatre bases à segmentation ambiguë ajoutées sous cycle. Les deux vues synthétiques changent l'axe de présentation et la palette. Elles partagent la même structure. Contrôle du recouvrement avec U817–818 et entre tirages par renommage des lettres par type et permutation des exemples en conservant les deux termes. La signature ignore le placement, la loi et la position initiale. Les supports génériques sont communs aux diagnostics. Ce contrôle ne prouve pas une nouveauté absolue.

### Ressources et gel

11 conditions, 392 épisodes par condition. `prior` est K10. `retain`, `exclude`, `repeat`, `infer` et `local` conservent respectivement le sens sans restriction, écartent au premier silence, autorisent un second essai, utilisent le délai de la classe, utilisent celui du site. `direct` reprend le dernier calcul sans l'index des formes. `onehop` et `rigid` retirent la composition ou les exemples variables. `unbound` retire le mécanisme complet de correspondance. `specialist` utilise seul le calcul historique, avec le même plafond de commandes et ses coûts de recherche propres. Ce dernier n'entre pas dans le modèle commun.

Chaque départ dispose de sa propre mémoire vide, du menu et des images. Aucune mémoire entre deux conditions, entre deux vues ou entre deux lois. Les plafonds du modèle restent ceux du contrat, 32 branches, 60 000 développements, 300 000 transitions et 32 commandes par épisode. Fin par crédit, absence de proposition ou épuisement. Le minimum du juge est cherché en largeur à concurrence de 60 000 états. Une coupure reste indéterminée. Le second juge vérifie les actions, les silences et les crédits par une autre implémentation, indépendamment de l'interprétation de GSA.

Un seul tirage aléatoire après gel du code, de l'évaluateur et des critères dans une copie détachée propre. Les reprises exigent la même révision et réutilisent la graine enregistrée avant le premier essai. Les mesures temporelles ne font pas partie de l’empreinte des décisions. Vérifier par un second passage dans des processus neufs.

```sh
node --test --test-concurrency=2 tests/unified/correspondence-judge.test.mjs tests/unified/correspondence-world.test.mjs tests/unified/operation-window.test.mjs
node scripts/unified/correspondence-campaign.mjs draw ../u-lab/U819-C 3
node scripts/unified/correspondence-campaign.mjs repeat ../u-lab/U819-repeat 3 ../u-lab/U819-C
```

14 tests sur les cas déjà exposés. Zéro trace ou transformation native nouvelle. Aucune modification du défaut ni qualification sur D. Une amélioration ici signifierait une adaptation sous les conditions du générateur C. Elle ne pourra pas établir un apprentissage persistant, ni un nouveau jeu natif résolu.