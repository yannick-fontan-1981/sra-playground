# U774 · Quelle interprétation vaut la peine d’être développée ?

[Source du besoin](U773-resultats.md) · [Distillation](GSA-distillation-bidirectionnelle.md) · [Principe](../../src/gsa/knowledge/common/attainable.mjs) · [Premier emploi](../../src/gsa/knowledge/common/witnesses.mjs)

## Hypothèse et conditions de validité

Dans U773, deux images représentant le même monde peuvent avoir un nombre différent de branches disponibles après les premières mesures. Le choix d’une affectation repose déjà sur deux propriétés. La liaison doit être cohérente avec tous les sites où elle s’applique. Entre les liaisons cohérentes, le moteur ne retient que les scores d’induction maximaux. Ce score est indépendant du calcul d’affectation. Construire toutes les conséquences des candidats moins soutenus peut donc épuiser la comparaison avant même la première décision.

Le [calcul différé](../../src/gsa/knowledge/common/attainable.mjs) regroupe les candidats par valeur de preuve connue avant leur réalisation. Il débite l’indexation, le classement et les branches réellement ouvertes. Il ouvre un groupe entier ou suspend la décision. Si aucun candidat de ce groupe n’est réalisable, il descend au suivant. Dès qu’une réalisation est trouvée, toutes celles à égalité sont encore examinées. En cas de conclusions incompatibles, le consommateur s’abstient comme avant. Le candidat qui n’est pas développé n’est jamais présenté comme réfuté.

Ce principe ne s’applique que si la réalisation ne peut pas relever le score et si les candidats inférieurs n’apportent pas une contribution complémentaire. Dans cet essai, chaque hypothèse de liaison est complète sur les observations concernées et la règle de choix par score existait auparavant. Étendre le principe à une sélection de moyens partiels sans revoir cette prémisse serait incorrect. Les décisions futures d’autres mécanismes peuvent changer du fait du budget disponible.

## Comparaisons

Tous les programmes et les plafonds de U772 sont conservés. À paramètres antérieurs, les empreintes du comportement doivent retrouver les témoins archivés. Le registre conserve également les versions historiques de la liaison au code. La procédure expérimentale de décision est la seule à recevoir les options supplémentaires.

| Facteur | Calcul immédiat | Calcul différé |
|---|---|---|
| Sans prévision du silence | prior | lazy |
| Avec prévision du silence | explicit | model |

Le bras paid construit également les rangs dominés et en débite les opérations, avec les mêmes règles de classement. Un refus pour manque de ressources n’élimine aucune loi du monde. Comparer aussi au premier projet, au direct et à la permutation. C ajoute les contrôles de révision, de portée, de signe, de valeur, de monotonie, de reconstruction et l’arrêt du consommateur. L’option de délai ne change jamais le nom d’un effet, sa cible, la commande ou la priorité d’un fournisseur.

- **C exposé.** Les 112 bases de U773, mêmes paires, mêmes rendus et 20 traitements, permettent de localiser les interventions. Critère principal identique, les deux rendus doivent réussir. Mesurer gains, pertes, arbitrages différents et appels effectivement économisés. Ces mesures ne portent aucune prétention de confirmation indépendante.
- **Rendu C contrôlé.** Sur les mêmes données synthétiques, fixer la palette du premier rendu et l’origine, puis comparer un motif de trois pixels de côté au pas de quatre, le même motif au pas de sept, et un motif de six au pas de sept. Le premier contraste change le pas. Le second conserve le pas et change l’occupation de la cellule. Aucun rendu d’un jeu natif n’est ajouté.
- **A+B.** Comparer les huit [conditions](../../scripts/unified/attainable-policies.mjs) depuis les 40 ouvertures autorisées. Refaire les contrôles sur événements, accès, coûts, budget et rejouabilité. Viser la conservation des huit jeux terminés par K. Un changement de geste ou de coût sans crédit supplémentaire devra apparaître séparément.

Les 289 tests du moteur commun ont réussi avant campagne. Les tests de l’opérateur comparent le calcul différé à la construction complète, y compris sur 256 problèmes à convention variable, une première liaison impossible et un groupe à égalité trop large. La vérification du gel U773 emploie le graphe original archivé, les fragments de mesure du lecteur courant et le rejeu d’un premier cas à options identiques. Les 448 épisodes de chacune des trois conditions inchangées sont revérifiés dans la campagne.

## Reprise

Sur une copie propre de la révision de ce protocole, Node 24. Les répertoires de collecte doivent être neufs. Les sorties C ne contiennent aucune donnée du jury.

```sh
node --max-old-space-size=4600 scripts/unified/attainable-study.mjs --run ../u-lab/U774-twins.json.gz
node scripts/unified/attainable-scale.mjs --run ../u-lab/U774-pitch.json.gz
node scripts/unified/attainable-trials.mjs ../u-lab/U774-matrix model,prior,explicit,lazy,paid,direct,permuted,first 4
```
