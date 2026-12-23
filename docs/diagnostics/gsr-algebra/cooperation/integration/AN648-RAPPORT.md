# AN637–648 · Chaînes causales et attribution d'une victoire

**12 premiers niveaux réussis sur 137 à froid, contre 11 avec AN636.** SP80 est le seul gain. Aucune régression dans les deux séries. La suppression de la source ELAS fait perdre SP80 au moteur testé. Une durée constante de trois gestes retrouve la victoire. **Aucune réussite exclusivement attribuable à l'analogie après ce dernier contrôle.**

[Protocole initial](AN637-PLAN.md) · [Politiques avant campagne](AN643-POLITIQUES.md) · [Mesures appariées](AN648.json) · [Rejeux et substitutions](AN647.json) · [Seconde série](AN647-alt.json)

## AN637 · Périmètre

Le banc natif GSA reprend les deux séries d'[AN636](AN636-RAPPORT.md). Trois essais au maximum, huit gestes chacun, arrêt au premier passage du niveau 1. L'agrégateur compare les deux premiers essais, états et gestes compris, et vérifie que le retrait des ajouts reproduit AN636 sur chaque jeu. La famille cible entière est retirée avant de former les règles. Aucun appel à SIC, aucune ancienne solution de la cible transmise au joueur, aucun essai diagnostique offert à la politique.

Les deux semences ne modifient l'ouverture que de six jeux et les menus de 108 jeux. SP80 a déjà été résolu dans le projet et figure parmi les 102 jeux de développement. Ses trajectoires, ainsi que celles d'ELAS et TRIA, ont été examinées pendant la conception. Il s'agit d'un gain exploratoire. Les 35 autres jeux, hors apprentissage, étaient connus des concepteurs.

## AN638–640 · Isoler une dépendance

[Recherche sur 102 jeux](an638.mjs) avec répétition, alternance et bascule de commande. Les 26 414 gestes de développement portent de 29 à 40 le nombre de parcours gagnants disponibles dans huit jeux. [Les interventions](an640.mjs) ajoutent 5 543 gestes. La bibliothèque retient les commandes et les observations publiques.

Pour un segment A, B, C, on fixe le préfixe et la suite à partir de C. On teste A ou X et B ou Y dans les quatre combinaisons, puis la suppression isolée de A ou B. Le [juge](../../../../../src/gsa/causal-links.mjs) rejette les parcours tronqués ou non appariés. Il calcule l'interaction sur l'issue binaire, soit succès(AB) − succès(XB) − succès(AY) + succès(XY). Il exige en outre l'échec des cinq variantes et un changement de réponse de B après substitution et retrait de A. Quand C est intermédiaire, son effet doit aussi changer après substitution et retrait de B. Quand C gagne, l'issue native remplace le contraste visuel pour ce dernier maillon.

| Mesure | Nombre |
|---|---:|
| Comparaisons lancées | 390 |
| Comparaisons complètes | 327 |
| Deux préparations nécessaires sous ces interventions | 117 |
| Critère de chaîne satisfait | 70 |
| Dont C observable avant la fin | 25 |
| Parcours gagnants distincts portant ces 70 comparaisons | 19 |

Plusieurs contrastes partagent un parcours. Une influence directe de A sur C ou une horloge commune reste possible. La médiation exclusive par B demeure ouverte.

## AN641–643 · Deux usages du transfert

[Le module](../../../../../src/gsa/functional-relay.mjs) conserve la priorité de la réparation et du cycle AN636. Il choisit ensuite entre deux hypothèses.

- **Retour A B A.** Après une observation locale de B seul et de B après A, comparer la différence à celle d'un exemple étranger. Si elle concorde, répéter le préfixe en vérifiant chaque état avant le retour inédit. Les dix retours proposés sont exécutés, sur DIM3, CD82 et huit SS, sans gain. Tous viennent du groupe d'AS66.
- **Préparer puis changer de commande.** L'orientation locale propose une direction encore inessayée vers un élément plus petit et une commande spéciale disponible. La durée vient des parcours étrangers dont les deux dernières préparations résistent aux contrôles de nécessité. On garde la plus courte par famille et on arrondit la moyenne. Le rôle de préparation peut passer d'une commande spéciale à une direction. Sur 19 propositions, 14 vont jusqu'à la bascule. Un geste silencieux ou une interruption peut arrêter la préparation. Les 19 durées prédites valent toutes trois.

Ces mécanismes changent 28 parcours par série. Sur les 138 gestes dirigés par ces deux ajouts, 101 diffèrent de la préférence locale au même instant. L'influence sur les décisions est plus large que l'influence sur les victoires.

## AN644–646 · Résultats natifs

| Politique | Série 1 | Série 2 | Hors développement par série |
|---|---:|---:|---:|
| AN624 local | 10 | 10 | 5 |
| Cycle sans source, avec ou sans filtre de types | 11 | 11 | 5 |
| AN636, retrait des nouveaux apports | 11 | 11 | 5 |
| Bascule immédiate après un geste ou estimation spatiale | 11 | 11 | 5 |
| Relation perturbée ou seules chaînes avec contraste visible | 11 | 11 | 5 |
| Analogie complète | **12** | **12** | **5** |
| Durée fixe 3 après priorités AN636, contrôle ultérieur | 12 | 12 | 5 |
| Cycle purement local puis durée fixe 3, recomposition sans source | 12 | 12 | 5 |

Les deux séries gagnent AS66, COMB, ELAS, FITE, GRAV, LS19, ONDE, POLA, REGN, SP80, SPOR et TRIA. La politique complète utilise 3 168 gestes par série contre 3 172 pour AN636.

[Le contrôle complémentaire](an646.mjs) exécute sept politiques séparées, une pour chaque durée entière de 1 à 7. Aucune n'accède à la nouvelle bibliothèque. Elles reprennent la priorité AN636, qui inclut encore le transfert de cycle. Seule la durée 3 atteint 12. Pour retirer aussi ce dernier transfert, [l'agrégateur](an648.mjs) choisit la trajectoire du cycle local dès qu'il existe une proposition locale, sinon celle de la durée 3. Il vérifie dans ce dernier cas que le transfert de cycle était inactif. Cette recomposition de branches natives utilise seulement les deux premiers essais pour choisir la suite. Elle retrouve les douze mêmes passages. Le choix de la constante est rétrospectif.

## AN647–648 · Ce que démontre SP80

Le [rejeu](an647.mjs) contrôle les douze parcours gagnants distincts de chaque série depuis leur origine, avec états intermédiaires et compteur natif. Sur SP80, les deux premiers essais explorent les deux premières commandes. Au troisième, AN636 essaie la direction d'indice 2. L'orientation géométrique propose la direction opposée d'indice 3. La mémoire détermine le moment de basculer vers l'indice 4. Ces indices locaux servent uniquement au compte rendu.

| Source ou témoin | Répétitions avant la bascule | Passage |
|---|---:|---|
| TRIA seule après retrait d'ELAS | 2 | Non |
| ELAS seule après retrait de TRIA | 3 | Oui |
| ELAS et TRIA, moyenne de 2 et 3 arrondie | 3 | Oui |
| Estimation spatiale | 4 | Non |
| Constante locale 3 | 3 | Oui |

La famille de SP80 est exclue. L'exemple ELAS satisfait la nécessité des gestes mais ne présente pas le contraste intermédiaire plus exigeant. L'exiger en source écarte le cas utile. Les décisions après retrait d'une source sont évaluées par la durée recalculée et les parcours de contrôle natifs correspondants.

Après notation, 644 gestes supplémentaires par série établissent que seule la combinaison de trois préparations et de la commande 4 gagne parmi les huit durées de 0 à 7 et les neuf commandes finales. La préparation seule et les quatre suppressions échouent. Les 64 couples de substitutions des deux dernières préparations satisfont le critère de chaîne. Le moment de la bascule est décisif sur ce parcours. Le bénéfice propre d'une mémoire adaptative reste à démontrer.

## Reproduction

Node 24 depuis ce dossier. Les scripts sans `--write` vérifient les reçus. [Tests spécifiques](an648.test.mjs). Les 460 tests d'intégration passent sans omission. Le joueur général, SIC et le site ne font pas partie de cette qualification.

```powershell
foreach ($i in 0..2) {
  node an638.mjs --part=$i
  node an640.mjs --part=$i
}
foreach ($i in 0..2) {
  node an644.mjs --part=$i
  node an644.mjs --part=$i --replicate
  node an646.mjs --part=$i
  node an646.mjs --part=$i --replicate
}
node an647.mjs
node an647.mjs --replicate
node an648.mjs
node --test --test-concurrency=2 "*.test.mjs"
```

## Reprise

AN649–660 proposés. Remplacer la moyenne globale par une prédiction de l'état qui autorise la bascule. Faire varier la distance initiale ou le préfixe payé, prédire la réponse du prochain geste, puis opposer des cas où deux durées différentes sont nécessaires. Comparer à chaque durée fixe et à la géométrie locale sur des ouvertures identiques. Pour A B A, mesurer le premier effet divergent après le retour avant de transférer une fin. Réserver des univers encore non inspectés pour une confirmation indépendante et maintenir les 137 jeux en non-régression.
