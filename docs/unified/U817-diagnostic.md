# U817 · La commande sans changement visible

[Cas de départ connu](distillation/TR87.md) · [Hôte C et recherche indépendante](../../scripts/unified/correspondence-world.mjs) · [Politique commune et spécialiste](../../scripts/unified/correspondence-episode.mjs) · [Exemples exposés et résultats reproductibles](../../scripts/unified/correspondence-exhibit.mjs)

**K10, son calcul direct et le spécialiste de correspondance isolé réussissent chacun huit des dix problèmes solubles.** Le modèle suspend aussi le choix lorsque deux résultats sont compatibles. Les deux situations solubles restantes révèlent la même rupture. Un réglage atteint une butée ou demande deux impulsions. Dès le premier geste sans effet visible, le modèle jette la relation entière.

### Protocole de développement

Douze constructions exposées, chacune représentée horizontalement puis verticalement avec changement de palette. L'hôte produit le tableau de pixels, les quatre actions du menu et le retour de chaque commande. Les modèles ne reçoivent ni type de problème, ni mots, ni fonctionnement, ni critères de réussite. En cas de crédit, ils ne reçoivent pas d'image intermédiaire. Départ à mémoire vide, 32 commandes disponibles. Les deux vues sont liées. Aucune transformation de jeu natif.

L'hôte calcule par concaténation exhaustive les conséquences compatibles avec les longueurs visibles. Une table modifiée doit aussi rester fonctionnelle. Une autre recherche en largeur parcourt les positions de contrôle, les valeurs et l'état latent de chaque problème pour obtenir le nombre minimal de gestes ou constater l'impossibilité. Elle n'est jamais une aide aux décisions. Le spécialiste est la procédure historique de [reconstruction](../../src/gsa/factors/reconstruction.mjs) seule. Il a le même budget de gestes, son coût de recherche interne ne peut pas être assimilé à celui de K. Le contrôle direct a les mêmes hypothèses et budgets que K10.

### Résultats

Les nombres de gestes par vue coïncident entre présentations. « Arrêt » signifie absence de crédit. Les 192 parcours sont contrôlés par réexécution des commandes dans le monde synthétique. Le modèle en chargement ordinaire et celui sans les propositions du spécialiste rendent les mêmes traces.

| Structure | Minimum | K10 | Spécialiste |
|---|---:|---:|---:|
| Une relation | 3 | 5 | 5 |
| Deux relations | 5 | 5 | 5 |
| Deux relations et blocs de longueurs différentes | 5 | 5 | 5 |
| Trois relations | 5 | 8 | 8 |
| Exemples modifiables | 5 | 9 | 9 |
| Exemples modifiables avec blocs liés | 5 | 9 | 9 |
| Ordre de sélection inversé | 5 | 18 | 17 |
| Deux commandes au même effet | 7 | 10 | 10 |
| Butée | 5 | arrêt à 2 | arrêt à 2 |
| Effet après répétition | 8 | arrêt à 1 | arrêt à 1 |
| Contrôle inerte | impossible | arrêt à 1 | arrêt à 1 |
| Plusieurs conséquences compatibles | impossible | abstention | abstention |

| Condition | Succès dans les deux vues | Gestes au total |
|---|---:|---:|
| Parent K9i | 0 | 0 |
| K10 | 8 | 146 |
| Direct | 8 | 146 |
| Une seule relation autorisée | 1 | 102 |
| Exemples immuables | 4 | 54 |
| Sans hypothèse inverse | 7 | 194 |
| Sans acquisition locale | 4 | 148 |
| Spécialiste | 8 | 144 |

### Sens de la distillation

Le modèle retrouve le rôle de la marque et compose des liaisons sur d'autres exemples. Il n'emprunte aucune commande. La procédure de composition et les capteurs lui ont été fournis. Ces problèmes ont été conçus pour tester cette déduction. Ils ne démontrent ni acquisition durable, ni indépendance du transfert.

Sur la butée, le premier déplacement de valeur est mesuré. À la deuxième impulsion, la sélection, les positions et toutes les valeurs restent stables. La conclusion `wrong-mutable-support` coupe alors l'accès à toute l'expression. Le spécialiste s'arrête également. Un retour identique survient dès la première impulsion dans les deux mondes retardé et inerte. Réessayer peut aider le premier et coûter au second. La comparaison suivante devra dissocier conserver l'interprétation, suspendre un effet et tester une durée inconnue. Seul C est concerné.

```sh
node scripts/unified/correspondence-exhibit.mjs
node --test tests/unified/correspondence-world.test.mjs
```

Cinq tests. Aucun accès à une source native pendant cette épreuve.