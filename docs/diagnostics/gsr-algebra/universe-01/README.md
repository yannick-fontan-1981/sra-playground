# GSA · La loi des cristaux

**General Symbolic Algebra** est le nom proposé pour l’algèbre symbolique commune. Dans ce laboratoire, GSA choisit ses expériences, apprend la loi de déplacement et s’en sert pour sortir d’un labyrinthe inédit. [Télécharger la page autonome](demo.html) puis l’ouvrir dans un navigateur. Les calculs se font localement. Les boutons A, B et C reprennent trois mondes vérifiés. « Nouveau tirage » régénère la loi, les commandes et le labyrinthe.

## L’expérience décisive

Dans les mondes A et B, les quatre premières activations donnent les mêmes positions. GSA conserve quatre explications minimales. Parmi douze cristaux encore disponibles, il choisit C05, pour lequel chacune annonce un résultat différent. Les quatre prévisions sont enregistrées avant l’activation.

| Propriétés retenues | Prévision pour C05 |
|---|---|
| Forme et signe | ↑ |
| Forme et teinte | ↓ |
| Halo et signe | → |
| Halo et teinte | ← |

Dans **A**, le mobile part à droite. Dans **B**, il part à gauche. GSA fige une loi différente dans chaque monde, annonce les effets de C14 et C08, puis vérifie ses deux prévisions. La carte, l’arrivée et les neuf cristaux encore disponibles sont ensuite identiques.

Pour quitter la case (3, 1), il faut aller à droite. GSA choisit **C10 dans A** et **C12 dans B**. L’échange des deux plans provoque une collision en (2, 1) dès le premier geste dans les deux sens. Les deux plans originaux atteignent (1, 9) en 38 gestes. Retirer le retour de C05 au moment du choix rétablit les quatre explications.

Dans **C**, deux hypothèses simples sont contredites à la fois. GSA relance l’induction sur les observations enrichies, choisit une mesure supplémentaire puis vérifie la nouvelle loi. Cette capacité de révision a été sollicitée dans 48 des 144 mondes.

## Mesures

Le [protocole](protocol.json), le [générateur](universe.mjs), le [lecteur](../../../../src/sic/algebra/discovery.ts) et le [vérificateur](verify.mjs) ont été figés à `60fffc38b`. Le tirage principal `861bdad02e8001563d440c8c` a été généré ensuite. Il fixe l’ordre des cristaux et un labyrinthe commun aux 144 lois. La paire illustrée est sélectionnée après mesure parmi les 216 paires ordonnées satisfaisant le contrôle contrefactuel. Les totaux comprennent tous les mondes.

| Contrôle | Résultat |
|---|---:|
| Lois testées, 6 paires de propriétés × 24 permutations | 144 |
| Mondes nécessitant 7 activations de laboratoire, vérifications incluses | 96 |
| Mondes nécessitant 8 activations | 48 |
| Prévisions de vérification sur deux cristaux intacts | 288 / 288 |
| Effets contrôlés après le défi sur les 16 cristaux | 2 304 / 2 304 |
| Plans valides de longueur minimale | 144 / 144 |
| Positions réelles conformes au plan déposé avant le départ | 5 472 / 5 472 |

[Trace des mondes A et B](official-replay.json) · [Résultats des 144 mondes](official-scores.json) · [Tests de retrait de preuve, de collision et de réfutation](../../../../tests/gsr-algebra-discovery.test.ts)

Trois contrôles supplémentaires avec les graines `check-1`, `check-2` et `check-3` ont résolu les 144 variantes chacun, sur des trajets de 38, 30 et 44 gestes. Le tirage principal reproduit la même empreinte. La page a été testée jusqu’à la sortie dans Chrome, y compris en vue mobile sur tirage libre.

## Ce qui est appris et ce qui est fourni

Le générateur choisit deux attributs binaires sur quatre et associe les quatre combinaisons à quatre déplacements unitaires par bijection. Le lecteur ne reçoit ni la paire, ni la table, ni la graine. Dans la campagne Node, il tourne dans un [processus séparé](observer.mjs). Dans le navigateur, le même module TypeScript tourne dans un [Web Worker](browser-worker.mjs). La séparation porte sur les données fournies au programme.

- Les 16 descriptions symboliques, les positions et la représentation des coordonnées sont fournies. Le lecteur calcule les différences de positions. Les cristaux dessinés servent à visualiser les attributs.
- Le premier protocole de quatre essais maximise la diversité des mesures. Le lot 02 rappelle les observations et le lot 03 cherche les plus petits ensembles d’attributs déterminant le déplacement. GSA apprend la table des effets. Le choix de privilégier les lois déterministes les plus simples est programmé.
- Le lot 04 cherche une activation dont les lectures prévues séparent toutes les hypothèses courantes. La valeur calculée suppose que l’une des hypothèses proposées est correcte. Le monde C montre que cette supposition peut échouer. Les nouvelles observations déclenchent alors un nouveau calcul.
- Deux contrôles sont choisis et leurs réponses enregistrées ensemble avant vérification. Le modèle reste figé pour le défi. Les commandes déjà essayées sont retirées. L’addition des déplacements, la contrainte des murs et la recherche en largeur de SIC sont fournies. Le lot 05 compose les étapes et vérifie les retours. Le générateur construit un arbre de couloirs dont la profondeur certifie la distance minimale indépendamment du planificateur.

La démonstration établit une découverte active de lois dans une famille finie, avec transfert à de nouvelles combinaisons et à un problème de planification. Elle ne démontre ni l’acquisition autonome du vocabulaire perceptif, ni l’invention d’un algorithme de planification, ni la généralisation à une autre famille physique. Le joueur du site ne change pas.

## Reproduire avec Node 24

```powershell
$u = 'docs/diagnostics/gsr-algebra/universe-01'
node "$u/verify.mjs" 861bdad02e8001563d440c8c
node --test tests/gsr-algebra-discovery.test.ts
node "$u/verify.mjs"
```

La dernière commande effectue un nouveau tirage. La page fournie fonctionne directement hors ligne. Pour la reconstruire avec les dépendances du dépôt, lancer `node "$u/build.mjs"`. Pour la servir sur la boucle locale, lancer `node "$u/serve.mjs"` puis ouvrir [le laboratoire](http://127.0.0.1:4179/).

TypeScript et 224 tests ciblés réussis. Le contrôle global de continuité en réutilisation seule s’arrête sur WA30 faute de preuve compatible. Cette démonstration indépendante ne modifie aucun arbitrage de production.
