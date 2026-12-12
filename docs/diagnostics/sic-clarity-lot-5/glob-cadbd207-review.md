# GLOB — pourquoi changer de départ après l’essai

Branche `codex/sic-clarity-lot-5` · source `cadbd207dbd18a2dd05d752fcbc917ee69c8112e` · [run 48575696496](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48575696496)

La question décisive du premier niveau est **où se trouve la pièce à la dernière instruction**. Un passage par la cible en cours de route ne suffit pas. Les positions sont données en pixels, colonne puis ligne à partir de 1. A numérote les actions depuis L1. Les images et les instructions commencent à 1 à chaque exécution.

## Ce qu’un lecteur peut vérifier

### Niveau 1, gestes 1 à 4

**A1.** Les symboles doivent encore être associés à des mouvements. Parmi les rangées intermédiaires, SIC retient celle qui a le plus de nœuds. Elle en a dix. Le classement porte sur les rangs dans la rangée, après exclusion des nœuds marqués ou déjà essayés. Les rangs 5 et 6 sont à la même distance du centre. Le parcours de gauche à droite conserve (29,18) devant (35,18). L’algorithme ne chiffre aucun avantage d’information du premier sur le second.

**A2.** Space est disponible, le départ est occupé et les douze formes sont conservées. Suivre le cadre blanc et la pièce magenta. Celle-ci passe par la cible (32,23) aux instructions 1 et 8, images 4 et 32. À l’instruction 12, l’image 65 la montre en (41,30). Une fois le plateau stabilisé, sa position n’est plus identifiable de manière unique.

**A3.** Le premier et le dernier symbole ont la même forme. Leurs deux déplacements correspondent aux liaisons visibles vers la rangée suivante. Les dix occurrences de l’autre symbole font avancer d’un nœud à droite et ramènent à gauche au bord de la rangée. Les dix déplacements d’essai se déroulaient dans une rangée de sept nœuds. Le nouveau départ en (32,13) place ces mêmes déplacements dans une rangée de dix. C’est ce qui rend possible un tour complet.

| Depuis (32,13) | Position prévue après 1 | Après les dix déplacements | Après 12 |
|---|---|---|---|
| Première liaison possible | (29,18) | (29,18) | (32,23) |
| Seconde liaison possible | (35,18) | (35,18) | (32,23) |

SIC ne retient qu’un départ pour lequel toutes les possibilités finissent à la cible. Les [deux parcours projetés](glob-cadbd207-starts.json) sont vérifiés séparément. Une permutation des deux points préserverait leur ensemble tout en invalidant l’affirmation que chacun revient à son point initial. Une contre-épreuve couvre cette distinction.

L’héritage « The measured effects of the 12 instructions project a route from there to the marked destination at row 23, column 32. » n’explique pas le changement de départ. L’ancien composé se terminait par « 1 untested node satisfies all rules. » Le nouveau Why donne la mesure et la prédiction séparément.

> The piece reached the target on step 1 but moved away. SIC uses all 12 measurements from action 2 to identify the unique origin at pixel (32, 13). Step 1 has 2 possible landings at pixel (29, 18) and pixel (35, 18). 10 repeated moves should return the piece to its first landing. Both routes should reach the marked destination at pixel (32, 23) on step 12.

**A4.** Le clic d’A3 a confirmé le placement. Les deux références d’A2 et ses mesures restent nécessaires pour dire « all 12 measured instructions ». Le Check demande de repérer le premier point et la dernière arrivée. Les images 4 puis 44 montrent (29,18). L’image 48 montre la cible à la dernière instruction. Seul ce retour permet de dire laquelle des deux branches a effectivement été empruntée.

### Niveau 2, gestes 1 et 2, A5 et A6

**A5.** Les quatre premiers symboles sont familiers. Le cinquième reste inconnu. Parmi huit départs dont au moins une simulation atteint la cible, SIC minimise le nombre de nœuds distincts visités hors départ. Le minimum par origine vaut 1, 4, 5, 5, 5, 5, 5, 5. Le nombre de modèles favorables vient ensuite, puis l’indice du nœud. Les deux modèles favorables en (32,33) laissent la pièce au départ pendant quatre instructions, sous l’hypothèse qu’une liaison absente peut laisser la pièce sur place. Le seul compte des nœuds visités ne permettrait pas cette conclusion.

**A6.** Space permet de tester le cinquième symbole. Les images 4, 8, 12 et 16 montrent la pièce en (32,33), puis l’image 20 en (41,30). L’ancien « SIC completed level 2. » perd le résultat de l’essai. Le retour proposé identifie les quatre positions inchangées puis l’arrivée.

### Niveau 3, gestes 1 à 4, A7 à A10

**A7.** Les seules règles de déplacement retiennent deux départs théoriques, (14,11) et (20,12). Leurs parcours traversent des marques. Sans départ unique, SIC revient à un essai au centre. Cette fois, (29,18) est marqué. Parmi les six candidats admissibles, (35,18) est seul au meilleur rang. C’est un point de mesure distinct des deux départs théoriques.

**A8.** Au lancement, la cause du futur arrêt est inconnue. L’image 33 montre le quatrième point en (50,25). Le plateau se vide de la pièce. Il n’y a aucune cinquième position mesurée. Le retour ne prouve pas à lui seul une loi générale sur la couleur orange.

**A9.** SIC évite les six nœuds de la couleur de l’interruption. La simulation compare les trajets avec et sans répétition. Elle ne conserve que le départ (23,6) pour le test de la marque en (29,18). Le Why garde la condition « if the mark at pixel (29, 18) repeats the incoming move ».

**A10.** L’image 16 situe la pièce en (32,13). L’image 20 la montre sur la marque (29,18) et l’image 24 à la cible (32,23). La cinquième instruction est active sur ces deux dernières images. Le nouveau témoin `viaMark` préserve le passage intermédiaire que le dernier échantillon de l’instruction ne peut pas montrer. Il ne prouve pas une règle universelle.

## Verdicts et limites

La [revue par champ](glob-cadbd207-field-review.json) sépare l’anglais hérité, le composé actif et le retour proposé. A1–10 ont été relues dans l’ordre. Les dix Why et les dix Check sont admissibles pour l’intégration. Les dix Observed actifs gardent l’héritage. Les cinq placements mesurés distinguent la géométrie des symboles de leur changement de couleur. Les cinq exécutions ont une proposition mesurée plus précise. A11–79 reprennent leurs verdicts après comparaison du texte, des faits et des images avec [la revue précédente](glob-7f8293b2-review.md).

| Périmètre | Why | Check | Observed actif | Observed proposé |
|---|---:|---:|---:|---:|
| A1–10 | 10/10 | 10/10 | 0/10 | 10/10 |
| Ensemble du jeu | 63/79 | 68/79 | 53/79 | 12/12 |

Note éditoriale provisoire des composés actifs **3,4/5**, auparavant 3,2/5. Les cinq axes valent 3,5 en clarté, 3 en fidélité, 3 en enchaînement, 3 en preuves et 4,4 pour les [24 moments structurellement complets sur 27](decisive-coverage-cadbd207.json). Leur moyenne vaut 3,38. Les propositions de retour ne sont pas créditées au rendu actif. A3 reste dense. Les choix communs A74–75 sont absents. A14 et A32 n’ont pas de cadrage. Aucune activation du blanc.

## Reproduction sans relancer le jeu

Les [comparaisons](glob-cadbd207-comparison.json) couvrent les 79 commandes, les retours avant et après, les 759 images, les six préfixes et les 77 cadrages présents. Vingt vues de l’archive ont été examinées visuellement et reliées aux nouvelles par identité. Les autres images sont vérifiées par comparaison. Le typage et les 39 tests passent. Les données brutes restent dans les artefacts.

Depuis la racine du dépôt, utiliser les deux ZIP GitHub intacts pour les contrôles suivants. Le premier lit la référence F figée et vérifie l’identité des parcours. Le second recalcule les positions sur les images, les deux boucles sur le plateau d’avant, les choix et les propositions.

```bash
D=docs/diagnostics/sic-clarity-lot-5
S=cadbd207dbd18a2dd05d752fcbc917ee69c8112e
Z=artifact-16420481147.zip
python3 "$D/verify-glob-replay.py" "$Z" "$S" --archive artifact-16368867565.zip
node "$D/verify-glob-starts.mjs" "$Z" "$S" 27479d0e7958854fa0ef42a80a499c829791a84217e3c2d2711ffc66a259c7fc
```
