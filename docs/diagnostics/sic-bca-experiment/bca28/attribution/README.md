# Qu’est-ce qui a fait gagner SS10 L7 et SS11 L5 ?

Le changement décisif est la nouvelle lecture des mécanismes et la façon dont le planificateur s’en sert. On peut retirer en bloc le contrôle des 28 familles, la récupération des explications et la nouvelle mémoire des réfutations tout en conservant les deux parcours gagnants. La lecture des correspondances, l’inférence d’une porte masquée et la simulation des mouvements restent alors actives.

## Comparaison depuis le L1

Le moteur de la version 398 et la PR 337 partagent le même arbre Git `0de6050a74e7400c498414e8ee6a364917e573e6`. Les plafonds sont de 150 et 240 gestes par niveau avec un seul worker par session. Les 380 et 140 gestes jusqu'aux niveaux précédents sont identiques dans les quatre conditions.

| Condition | SS10 L7 | SS11 L5 |
| --- | ---: | ---: |
| Avant la PR 337 | Sans crédit à 150 | Sans crédit à 240 |
| Version 398 intégrale | Crédit en 82 | Crédit en 40 |
| Version 398 sans contrôle C01–C28, ni transfert explicatif ou mémoire de réfutation ajoutés | Crédit en 82 | Crédit en 40 |
| Version 398 sans la nouvelle préparation des accès conditionnels | Sans crédit à 150 | Sans crédit à 240 |

Le test `model-only` conserve le modèle du monde, les règles de mouvement et les vérifications de l’exécution. Il neutralise `explainRoute`, la production et la consultation des trois explications et la mémoire locale `disputes`. Le test `off` empêche seulement la construction du nouveau plan dans `prepareConditionalAccess`. Les stratégies antérieures restent disponibles. Les termes « sans contrôles » désignent ces contrôles précis. Les relations logiques exploitées dans la recherche ne sont pas neutralisées.

Pour les deux jeux, le test `off` reproduit exactement l’ancien parcours et `model-only` reproduit exactement le parcours publié sur les champs comparés. Les [empreintes](parcours.json) comparent dans l’ordre les niveaux, commandes, paramètres, nombres de redémarrages, empreintes des images de retour et verdicts de correspondance. Aucune comparaison de temps d'exécution, de phrases ou d'états cachés n’est déduite de ces empreintes.

## Tests ciblés à l’entrée du nouveau niveau

Le [second protocole](mecanismes.mjs) reprend le rôle attesté par les niveaux précédents du test natif, ouvre le niveau concerné et modifie une condition à la fois. Le résultat « aucun plan » signifie que cette recherche n'a pas abouti avec la limite de 65 000 retraits de la file. Il ne prouve pas que le jeu est impossible. On ne laisse pas d’autre stratégie prendre le relais dans ce protocole.

| Variation | SS10 L7 | SS11 L5 |
| --- | --- | --- |
| Recherche complète | 45 926 états examinés, 82 gestes | 433 états examinés, 40 gestes |
| Sans le contrôle des 28 attentes seul | Trajectoire identique | Trajectoire identique |
| Sans enregistrement et consultation des explications seuls | Trajectoire identique | Trajectoire identique |
| Sans effet mécanique de la porte initialement masquée | Aucun plan | Aucun plan |
| Sans déplacement forcé d'un acteur par la porte | Aucun plan | — |
| Sans traction | Aucun plan | — |
| En interdisant le remplacement direct acteur ↔ charge sur un contact | — | Aucun plan |
| Sans réflexion | — | Aucun plan |
| Sans permutation | — | Première contradiction au geste 5 |
| Sans création d’appui par une charge | — | Aucun plan |
| Avec le classement usuel du planificateur de relais | Aucun plan | Crédit en 40, trajet différent |
| Avec la seule distance aux destinations comme guide | Aucun plan | Crédit en 40, trajet identique |
| Recherche sans estimation de la progression | Aucun plan | Aucun plan |

**Interprétation.** Sur SS10, le classement favorise le placement des charges dans l’axe qui mène au contact tant que l’acteur est isolé. Sur SS11, plusieurs classements fonctionnent dès lors que les transitions adéquates existent dans le modèle. Le remplacement d’un porteur par l’autre illustre la différence entre savoir simuler une relation et vérifier cette relation après avoir trouvé un plan.

Dans ces essais, les gestes sont choisis avant que les explications de succès soient formées. Le contrôle complet produit deux explications distinctes au L7 de SS10 et trois au L5 de SS11. La mémoire de contradiction a une utilité démontrée dans un essai perturbé distinct. Aucun écart ne l’active sur les deux niveaux gagnants ordinaires. Inner Voice et le Resolution Summary ne pilotent pas ces essais natifs. On ne peut leur attribuer aucun des deux crédits sur cette base.

## Reproduction

Les scripts n’écrivent dans aucun fichier du moteur. Les substitutions s’effectuent au chargement dans un processus de test isolé, et chaque point d’instrumentation doit être unique. Les chemins ci-dessous sont relatifs à la racine du dépôt. Utiliser Node 24 sur la branche de mesures, avec un répertoire de travail vide pour les reçus.

- Exécuter `node docs/diagnostics/sic-bca-experiment/bca28/attribution/parcours.mjs MODE SS10 DOSSIER/test28-MODE10.jsonl` avec `MODE` égal à `off` ou `model-only`. Faire de même avec SS11 et le suffixe 11.
- Pour reproduire les deux références, utiliser `node scripts/compare-source100.mjs . . DOSSIER/NOM10.jsonl SS10 1 7 150` et son équivalent `SS11 1 5 240`, avec `SIC_STUDY_SOLVER=sic`, `SIC_STUDY_WORKERS=1` et `SIC_STUDY_CONTINUITY=1`. Le préfixe NOM vaut `nxt` pour le moteur avant la PR (`72bff7b27`) et `ci28-` pour les reçus de la PR.
- Comparer par `python docs/diagnostics/sic-bca-experiment/bca28/attribution/comparer.py DOSSIER parcours.json`.
- Lancer `node docs/diagnostics/sic-bca-experiment/bca28/attribution/mecanismes.mjs mecanismes.json` pour les [20 essais ciblés](mecanismes.json).
