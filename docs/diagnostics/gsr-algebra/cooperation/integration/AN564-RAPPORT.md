# AN553–564 · Contrôle des effets et composition de deux gestes

**Huit jeux franchis et 14 essais réussis, comme AN540.** La version avec garde-fou conserve les 14 essais du témoin. Sur GRAV, le troisième essai franchit le premier niveau avec les commandes 1 et 4 au lieu de cinq gestes. Cette différence de parcours ne permet pas d’attribuer le passage à un enchaînement causal exécuté. La dernière décision de GRAV a justement écarté le bonus du plan proposé.

[Protocole préalable](AN553-PLAN.md) · [Comparaison par jeu](AN564.json) · [Rejeux natifs](AN564-replay.json) · [Contrôles par substitution](AN564-audit.json)

## AN553–558 · Quelle différence fait la commande ?

Les [préfixes](AN553.json) sont issus du rappel AN541. Les quatre gains et quatre pertes de contrastes non vides d’AN549, puis SIGN et SP80, motivent une comparaison sur d’autres situations. Sur 137 jeux, 119 états publics diffèrent de la calibration. Parmi eux, 109 ne figurent pas dans les précédents sondages appariés AN535, AN549 et AN551. Ces jeux restent connus des campagnes antérieures.

Pour chacune des [137 paires](AN555.json), rejouer le même historique, changer la commande puis répéter le témoin. La seconde commande est choisie par son rang dans l’ordre public des commandes échantillonnées. Les empreintes des prévisions sont calculées avant l’intervention. Une différence correcte exige la position et les deux couleurs dans le bon ordre. Les sorties de niveau sont comptées à part. Une intervention mesure un contraste local entre les commandes testées. Les évolutions communes peuvent provenir d’une cause partagée.

Sur les 109 scènes retenues, 108 sont mesurables. Les commandes donnent deux images différentes dans 86 cas. Dans 41 cas, au moins un changement est commun aux deux interventions. Le [nouveau module](../../../../../src/gsa/intervention-effects.mjs) enlève les écritures invariantes de la calibration puis cherche un repère à partir de la fraction de son empreinte impliquée dans l’effet. Une égalité entre repères incompatibles entraîne un repli sur les positions fixes.

| Méthode | Contrastes non vides exacts sur 86 | Tous contrastes exacts sur 108 | F1 moyen sur 86 |
|---|---:|---:|---:|
| Positions fixes | 5 | 20 | 0,156 |
| Déplacement du contraste entier | 9 | 22 | 0,252 |
| Déplacement séparé des effets | 13 | 26 | 0,298 |
| Deux images prédites avec AN540 | 12 | 28 | 0,359 |

Le meilleur nombre de différences non vides exactes dépasse AN540 d’une unité. AN540 conserve la meilleure couverture partielle. Le F1 est calculé sur les triplets (site, couleur A, couleur B) puis moyenné entre cas. Sur 21 différences de la réserve, cinq exactes en déplaçant les effets séparément contre quatre avec AN540. L’avantage reste faible.

## AN559–561 · Deux gestes nécessaires à des sous-buts annoncés

Le [planificateur](../../../../../src/gsa/causal-pair.mjs) simule les actions disponibles. Il préfère deux modifications distinctes dont la première devrait survivre à la seconde. Les sous-buts sont des ensembles d’affectations visuelles prévus avant les essais. Ils ne constituent pas une récompense du jeu. Le témoin réemploie jointGoal et des positions fixes.

- **AB** doit réaliser les deux sous-buts.
- **BB** change uniquement le premier geste. Le premier sous-but doit manquer.
- **AA** change uniquement le second geste. Le deuxième sous-but doit manquer.
- Pour un **contrôle sélectif**, BB doit en plus conserver le deuxième sous-but et AA le premier.
- **BA** teste si l’ordre inverse conserve les deux. Une transition terminale n’est jamais interprétée comme une absence d’effet.

Les [trois](AN560-0.json) [partitions](AN560-1.json) [natives](AN560-2.json) totalisent 2 807 gestes avec rejeu d’AB. Le planificateur propose un couple dans 70 jeux et le témoin dans 68. Sur les 64 cas où les deux proposent un plan, la première modification apparaît 12 fois contre 7. Le double sous-but résiste aux contrôles de nécessité dans trois cas contre un. Les deux méthodes obtiennent un seul cas de sélectivité.

| Jeu | Les deux gestes sont nécessaires face aux remplacements testés | Sélectivité | BA perd un sous-but |
|---|---|---|---|
| GORI | Oui | Oui | Non |
| SS08 | Oui | Non | Non |
| SERI | Oui | Non | Oui |

Le témoin fixe atteint le compteur de LS19 pendant une branche de diagnostic. Ce passage ne compte pas dans le budget de qualification.

## AN562–564 · Mesure en partie autonome

La [politique](../../../../../src/gsa/pair-revision.mjs) s’appuie sur la révision AN540 et réutilise le rappel initial. Elle accorde un bonus au plan après échec du premier essai, conserve le classement habituel comme témoin et vérifie le retour de chaque geste. Les expériences appariées hors ligne ne fournissent aucune solution à la politique. Calibration AN505 commune, 137 jeux, niveau 1, trois départs appariés et huit gestes au maximum. Les cinq variantes consomment 16 153 gestes au total.

| Variante | Gestes | Décisions modifiées à état égal | Paires exécutées | Doubles sous-buts atteints | Essais gagnés / perdus |
|---|---:|---:|---:|---:|---:|
| AN540 adaptatif | 3 231 | 0 | — | — | 0 / 0 |
| Première proposition seule | 3 231 | 230 | — | — | 0 / 0 |
| Deuxième geste sans vérification | 3 233 | 430 | 285 | 14 | 1 / 1 |
| Vérification intermédiaire | 3 230 | 304 | 108 | 15 | 1 / 1 |
| Avec garde-fou | 3 228 | 291 | 104 | 15 | 0 / 0 |

Toutes les variantes atteignent AS66, COMB, ELAS, FITE, GRAV, ONDE, REGN et TRIA. Sur la réserve, COMB, FITE, GRAV et REGN. La vérification intermédiaire évite de poursuivre de nombreux plans dont la première prévision a échoué. Les taux de réussite conditionnels ne portent donc pas sur les mêmes gestes.

COMB révèle une régression à l’essai 2, compensée par une réussite à l’essai 3. Le garde-fou, ajouté après ce constat, retire le bonus lorsque la même commande dans la même scène a déjà contredit le sous-but. Il s’abstient si les observations sont contradictoires. Cette règle intervient 58 fois et permet de retrouver le deuxième essai de COMB. Elle reste à valider sur une autre population. Sur 104 enchaînements, 103 sont évaluables visuellement et un franchit le niveau de COMB.

Les 15 doubles sous-buts atteints avec le garde-fou se répartissent sur neuf jeux. Sept nécessitent l’ordre retenu et trois satisfont la sélectivité. Toutes variantes confondues, les 17 enchaînements réussis distincts sur dix jeux sont réexaminés depuis leur historique exact. Dans les 17 cas, remplacer le geste fait manquer le sous-but correspondant. Trois seulement conservent aussi l’autre sous-but. Ces 17 enchaînements et les 17 parcours de niveau gagnants sont deux populations différentes.

## AN563 · Transfert des effets sur une autre scène

La [décomposition](../../../../../src/gsa/factorial-effects.mjs) classe chaque site à partir des quatre couleurs observées sous AA, AB, BA et BB. Le [banc de transfert](AN563.json) reconstruit les 70 matrices et teste 64 scènes différentes avec 4 320 gestes. Il prédit le rôle de tous les sites du groupe, puis exige les quatre valeurs exactes. Les sites nouveaux hors du groupe prédit ne sont pas évalués. Un groupe tronqué ne valide aucun transfert.

| Dépendance | Groupes testés | Valeurs exactes fixes | Valeurs exactes déplacées |
|---|---:|---:|---:|
| Premier choix seul | 9 | 2 | 2 |
| Second choix seul | 12 | 3 | 2 |
| Valeur propre à AB | 39 | 5 | 7 |
| Autre interaction | 62 | 5 | 7 |

Le transfert d’un effet propre à une séquence reste fragile. Les groupes incluent plusieurs sites et plusieurs catégories peuvent être présentes dans un jeu. Aucune affirmation d’indépendance physique ne découle de ces quatre observations.

## Reproduction

Depuis ce dossier avec Node 24 et le corpus natif. Les exécutions sans `--write` vérifient les reçus.

```powershell
node an553.mjs
node an555.mjs
foreach ($i in 0..2) {
  node an560.mjs --part=$i
  node an538.mjs --part=$i --pairs
  node an538.mjs --part=$i --guard
}
node an563.mjs
node an564-audit.mjs
node an540-replay.mjs --pairs
node an564.mjs
node --test --test-concurrency=2 "*.test.mjs"
```

410 tests d’intégration réussis. Les trois partitions du garde-fou ont été reproduites. Les 70 passages des cinq variantes ont été vérifiés par rejeu des 17 séquences distinctes. Banc GSA autonome sans SIC. Aucun changement du joueur livré ou du site.

## Reprise

AN565–576 proposés. Commencer par prédire quel effet contribue à la progression, avec témoins qui conservent la même amplitude de changement visuel. Tester lesquels des effets persistent après une troisième commande et dans quelles circonstances ils cessent de fonctionner. Réutiliser les matrices d’AN563 pour comparer la stabilité des sous-buts et l’effet réel sur le compteur. Garder les 14 essais du témoin, les alternatives de GRAV et COMB et une réserve de préfixes distincts.
