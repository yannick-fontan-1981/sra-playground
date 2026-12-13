# RS-05D · Transfert entre stratégies et entre niveaux

13 décembre 2026 · [Hypothèses et témoins](PROTOCOLE.md) · [Résultats](resultats.json) · [Décisions et sources](tickets.json) · [Sonde des 109 jeux](sonde.json)

**RECR passe de 134 à 53 gestes en continu depuis L1 avec les six crédits conservés.** Le gain de 81 gestes (60,4 %) est établi face à la règle directe avec appui et comparaison locale figée après [LP85](../rs05d/README.md). Un témoin qui reçoit en plus la mémoire des groupes de commandes et sélectionne le premier membre admissible reproduit les 53 gestes. Sur une variante, ce témoin fait même mieux. La valeur du transfert est établie sur RECR. La supériorité générale du choix discriminant reste à établir.

RECR est un jeu existant hors Sinking Star, distinct de LP85, CATR, UPST et CONN. Nous l'avons sélectionné après examen des traces antérieures. Ce cas de développement permet de vérifier un mécanisme mais ne constitue pas une évaluation à l'aveugle.

## Trois parcours stricts du moteur natif

| Moteur | L1 | L2 | L3 | L4 | L5 | L6 | Total |
|---|---:|---:|---:|---:|---:|---:|---:|
| RS-05D après LP85, `bb6e96387` | 3 | 29 | 31 | 11 | 15 | 45 | 134 |
| Mémoire du dernier auteur par marque, `c03a02658` | 3 | 6 | 8 | 9 | 12 | 17 | 55 |
| Confirmation conservée par auteur et par marque, `52ab5c689` | 3 | 6 | 8 | 9 | 12 | 15 | **53** |

Chaque partie commence au L1 avec un seul processus de jeu, 80 gestes et 90 secondes actives maximum par niveau. Aucune remise à zéro ni annulation. Toutes les commandes ont été autorisées par SIC. Les plafonds et les retours du jeu sont contrôlés par le [vérificateur](preuves.mjs). Les durées locales sont conservées à titre de contrôle des plafonds.

### Première décision différente

1. Au geste 2 du L1, `sic_ordered_replenishment` clique en (35,54). Le plateau change de 409 pixels. Les marques des trois commandes restent lisibles et une partie du changement se produit en dehors de leur groupe. Inner Voice examine les hypothèses d'effet local et d'effet distant.
2. Au L2, les commandes sont retrouvées par leurs cadres, leurs marques, leur alignement et leur palette. Les quatre premières commandes et observations sont identiques au témoin. Au geste 5, `sic_public_input_exploration` dispose de plusieurs entrées ex æquo. La BCA (C13) oppose « seules les marques déjà éprouvées réagissent » à « les autres membres du groupe peuvent aussi réagir ».
3. L'explorateur choisit (12,54) et cite le retour de l'autre stratégie au L1. Cette autre marque produit un changement de 13 pixels. Le témoin n'essaie cette commande qu'au geste 24 après 19 essais sans changement final visible. Au geste 8 du candidat, l'explorateur essaie une troisième marque avec une preuve plus récente.
4. Le [journal](tickets.json) contient douze décisions de transfert sur le parcours final. Les douze citent une commande exécutée auparavant par une autre stratégie et sont suivies d'un changement visible. Les 81 gestes de différence se mesurent sur les parties entières. Ce décompte ne suppose pas que les deux trajectoires restent identiques après la première divergence.

### Pourquoi conserver plusieurs auteurs

Au L5, les gestes 34, 36 et 37 confirment les trois marques pour le lecteur. La version intermédiaire effaçait alors les preuves de l'autre stratégie. Le candidat conserve la dernière confirmation de chaque auteur pour chaque marque. Les 39 premiers gestes restent identiques. Au geste 40 du L6, le candidat cite le geste 29 du L5 et obtient une réaction de 13 pixels. La version intermédiaire fait deux essais sans changement avant de retrouver une commande utile.

La [mémoire](../../../../src/sic/control-memory.ts) ne dispose d'aucune autorité d'exécution. Elle départage uniquement des commandes déjà admissibles au même rang. Une correspondance ambiguë suspend le choix. Un démenti invalide la marque concernée pour tous ses auteurs. Les observations de silence de LP85 restent limitées au niveau courant. La nouvelle fonction de groupe est réidentifiée lors d'un passage normal au niveau suivant. Elle ne traverse ni annulation, ni rupture de chaîne, ni changement du répertoire des actions.

## Comparaisons instrumentées

| Sélection sur le même parcours RECR | Gestes | L6 |
|---|---:|---:|
| Appui direct et comparaison locale de LP85, moteur figé | 134 | 45 |
| Nouvelle voie privée du test C13 | 134 | 45 |
| Nouvelle voie privée de la confirmation Inner Voice | 134 | 45 |
| Même mémoire, reprise de la marque du témoin retenu | 124 | 86 |
| Même mémoire, premier membre admissible | **53** | **15** |
| BCA et Inner Voice avec mémoire commune | **53** | **15** |

Ces essais utilisent 100 gestes par niveau pour observer les trajectoires. Les 86 gestes de l'imitation au L6 dépassent le plafond strict de 80. Les deux retraits neutralisent uniquement la décision concernée et reproduisent la trajectoire de 134 gestes. Les deux témoins à mémoire commune conservent l'acquisition et la validation des faits par Inner Voice. Seule leur sélection devient directe. L'un réutilise la marque du premier témoin externe encore présent, l'autre prend la première commande admissible du groupe. La seconde règle égale le candidat sur les commandes et leurs effets, y compris quand la sélection explicite des hypothèses diffère.

## Contre-épreuves

| RECR L1 et L2 | BCA et Inner Voice | Premier membre du groupe |
|---|---:|---:|
| Original | 9 | 9 |
| Palette modifiée | 9 | Non mesuré |
| Ordre des boutons inversé au L2 | 13 | **9** |

Les transformations se font sur les observations publiques. Le [miroir du panneau](variation.mjs) applique aussi la transformation inverse aux clics. Les règles, transitions et crédits viennent toujours du jeu source. Le candidat préfère une marque inédite, tandis que le témoin choisit la première, déjà éprouvée. Les deux provoquent une réaction immédiate de 13 pixels. Le candidat termine le niveau en quatre gestes de plus. **Prédire une réaction ne suffit pas à prédire son utilité.** Ce contre-exemple est conservé. Les variations restent des essais du même jeu.

## Portée dans les archives

La [sonde](sonde.mjs) aligne les empreintes des niveaux de 109 jeux et parcourt 19 768 observations, dont 5 702 clics. Parmi 4 956 changements comparables au même niveau, 34 observations pourraient établir le rôle étudié, dont 29 dans RECR et 5 dans S5I5. Deux paires dont la différence entre images ne correspond pas au retour archivé sont écartées, SS08 geste 379 et SS09 geste 648. Aucun crédit supplémentaire ne se déduit de cette sonde. Elle emploie les observations consécutives de la référence et ne rejoue pas la décision du lecteur.

**S5I5, vérification stricte sur le candidat figé**. Les huit niveaux restent à 252 gestes avec huit empreintes de parcours identiques à la référence. Aucun geste ne vient de la stratégie d'exploration consommatrice de ces preuves. La présence des conditions d'apprentissage ne suffit donc pas à modifier une décision.

La [proposition de deux jeux et de leur protocole indépendant](JEUX.md) vise à distinguer la transférabilité d'une règle, la révision des connaissances et le coût d'un essai informatif.

## Reproduction

Depuis la racine de la branche candidate, avec Node 24, deux copies préparées aux versions témoins indiquées et un dossier de sortie neuf, exécuter les commandes suivantes en remplaçant les chemins d'exemple.

```powershell
$d = 'docs/diagnostics/sic-raisonnement-symbolique/rs05d-transfert'
node "$d/mesurer.mjs" ./sortie-neuve ../copie-bb6e96387 ../copie-c03a02658
node "$d/preuves.mjs" ./sortie-neuve
node --test "$d/transfert.test.mjs" "$d/../rs05d/memoire.test.mjs" "$d/../rs05c/role.test.mjs" "$d/../rs05b/role.test.mjs"
node node_modules/typescript/bin/tsc --noEmit
```

Le script de mesure rassemble les commandes exécutées séparément et contrôle leurs sorties. La deuxième commande permet de revérifier les journaux existants. Pour la sonde, fournir à `sonde.mjs` les lots stricts RS-05B, les parcours de référence CATR et UPST, puis les observations publiques extraites par [extraire.py](../mesure-rs05/extraire.py). La [référence](../rs05b/reference.json) permet de contrôler les empreintes.

TypeScript et 23 tests ciblés réussis. Le contrôle `npm run test:sic-continuity` a vérifié 182 niveaux de 27 fichiers archivés. Aucune campagne stricte des 109 jeux, aucune fusion sur main et aucune publication du site.
