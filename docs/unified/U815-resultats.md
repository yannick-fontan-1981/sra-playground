# U815b · Ce que change une expérience immédiatement mesurable

[Protocole](U815-protocole.md) · [Source gelée](https://github.com/yannick-fontan-1981/sra-playground/tree/b58fe8855f430764abdf0fe0ef30930e803dd9bb) · [Matrice et verdict](evidence/U815b-relay.json.gz) · [Attribution](../../scripts/unified/term-relay-verdict.mjs) · [F11](U810-resultats.md) · [K10 isolé](U814-resultats.md)

## Résultat

Sur les 40 départs de développement déjà ouverts, **40 jeux et 270 niveaux en 7 190 gestes**. Le nouveau relais F12 confie au modèle K10 104 niveaux, contre 92 pour le couple F11 et son modèle antérieur. Les douze existent déjà dans les solutions du pilote historique H. La voie commune en reconstruit désormais la décision. Aucun niveau supplémentaire par rapport à H, aucun perdu. Les 40 départs d'U722 demandent à H 7 078 gestes. F12 en consomme 112 de plus, cinq de moins que F11.

| Ensemble | Jeux | Niveaux de K | Niveaux de H | Gestes |
|---|---:|---:|---:|---:|
| A | 10/10 | 40 | 40 | 4 221 |
| B | 30/30 | 64 | 126 | 2 969 |
| A+B | 40/40 | 104 | 166 | 7 190 |

Une expérience dont le retour est lisible dès le premier geste suffit à ouvrir certains projets contingents sans imposer un nombre d'acteurs. Cette condition et celle d'un seul acteur sont évaluées **avant** la commande. Une absence de proposition ou une cession donne la main à H de façon irréversible. H ne reçoit aucune mémoire privée du premier lecteur. Sur 20 initiatives possibles, quatre sont différées (SS06, SS08, SS09 et SS18). K décide seul sur quinze départs, H sur vingt-quatre. Sur SS10, K choisit cinq gestes puis H obtient les huit crédits. L'attribution suit le décideur effectif, sans conclure à la nécessité causale de tout son préfixe.

## Contrôles

| Admission des projets contingents avec le même K10 | Jeux | Niveaux | Par K | Par H | Gestes de K | Gestes de H | Total | Undo |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Aucune (`guarded`) | 40 | 270 | 66 | 204 | 1 448 | 5 652 | 7 100 | 3 |
| Un acteur (`single`) | 40 | 270 | 98 | 172 | 3 243 | 3 952 | 7 195 | 3 |
| Mesure immédiate (`immediate`) | 40 | 270 | 96 | 174 | 2 980 | 4 200 | 7 180 | 3 |
| Un critère au moins (`either`, F12) | 40 | 270 | 104 | 166 | 3 392 | 3 798 | 7 190 | 3 |
| Toutes jusqu'à abstention (`late`) | 38 | 258 | 109 | 149 | 3 670 | 3 203 | 6 873 | 6 |

- Retirer la mesure immédiate rend TR87 à H, qui joue 154 gestes contre 149. Retirer le critère d'acteur unique rend SS04 à H, qui joue 402 gestes contre 412. Le coût de reconstruire une décision peut avoir les deux signes.
- Interaction des critères, calculée par `either − single − immediate + guarded` sur chaque départ puis sommée. Zéro niveau gagné ou perdu, −24 crédits de K et −85 gestes. SS02, SS03 et SS05 admettent chacun les deux justifications pour les mêmes huit crédits. Les écarts de commandes sont respectivement −58, −19 et −8. La redondance des critères ne détruit aucune réussite.
- Sans protection initiale, SS06 tombe de huit à un niveau et SS08 de huit à trois. Les cinq crédits supplémentaires pris par K s'accompagnent de dix-sept crédits de moins pour H. Le total plus court porte sur des parcours inachevés. Le verdict archivé compare aussi `late` à son propre témoin F11, distinct de la comparaison à F12.

## Le même geste peut provenir d'une autre décision

26 trajectoires de F12 sont identiques à H, dont AMZE et SERI sous la seule responsabilité de K. Face à F11 protégé, deux premiers changements d'auteur et une seule trajectoire différente.

- [SERI](distillation/SERI.md#u815) passe à K dès le geste 1. Même suite de 24 gestes. Les six crédits sont déjà repris par `single` au changement de version.
- [TR87](distillation/TR87.md#u815) passe à K dès le geste 1. Après 25 gestes identiques, le choix 26 passe de 4 à 3. Les six crédits dépendent du nouveau droit d'admission pour leur attribution à K. Le spécialiste reste capable de résoudre le jeu.

[Registre des deux sens](distillation/registre.md) · [Prévisions et révisions de K10](distillation/K10.md). Les épreuves de [délai variable en C](U819-resultats.md) restent séparées. Aucune modification de K10 ni acquisition entre les départs.

## Calcul et reproduction

| Condition | Développements | Arêtes | Admission p95 en ms | K actif en s | Parcours cumulé en s | CPU travailleurs en s | CPU enfants en s |
|---|---:|---:|---:|---:|---:|---:|---:|
| guarded | 1 556 467 | 20 814 712 | 0,0494 | 78,28 | 756,80 | 312,5 | 91,7 |
| single | 1 193 357 | 18 653 135 | 0,0422 | 73,81 | 546,98 | 292,0 | 76,8 |
| immediate | 1 268 991 | 19 057 255 | 0,0388 | 75,70 | 607,79 | 299,6 | 94,0 |
| either | 1 193 216 | 18 630 670 | 0,0382 | 74,70 | 559,92 | 280,0 | 73,8 |
| late | 856 220 | 15 536 034 | 0,0950 | 61,65 | 463,31 | 248,6 | 273,3 |

F12 impute aussi à K 376 recherches de chemin, 236 enquêtes, 181 sondes et 113 046 tests, 29 branches au maximum. Aucun reset. Le p95 d'admission mesure le filtre sur les 40 départs. Il exclut la perception, la formation du projet et la recherche. Les temps cumulés sur trois travailleurs ne sont ni le temps mural ni une preuve de vitesse.

200 parcours, 35 538 commandes. Le vérificateur contrôle l'empreinte et les décisions du bras retenu contre la réalisation intégrale correspondante, ainsi que les préfixes, budgets, critères et attributions. Les deux premières commandes vérifient l'archive et régénèrent le registre. La troisième lance les douze tests. Pour régénérer les parcours, utiliser la dernière sur le gel propre U815a avec un dossier vierge.

```sh
node --max-old-space-size=8192 scripts/unified/term-relay-verdict.mjs
node scripts/unified/distillation-register.mjs
node --test --test-concurrency=1 tests/unified/common-term-relay.test.mjs tests/unified/common-steering.test.mjs tests/unified/common-secondary-relay.test.mjs tests/unified/common-steering-verdict.test.mjs tests/unified/batch-index.test.mjs tests/unified/common-term-relay-verdict.test.mjs
node scripts/unified/term-relay.mjs ../u-lab/U815-matrix single,guarded,immediate,either,late 3
```

Aucun changement du défaut ni d'U447z, aucun accès au jury et aucune promotion.