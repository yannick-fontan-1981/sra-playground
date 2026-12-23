# AN661–672 · Compression en partie et deuxième attribution inter-jeux

**La campagne initiale conserve 16 réussites sur 137 et économise cinq gestes. La variante exploratoire gagne aussi VC33 et LP85, soit 18 sur 137.** Les deux gains appartiennent au même groupe de développement. La réserve reste à 8 sur 35. Sur VC33, retirer les observations de TEQU au premier choix fait échouer la procédure. Le transfert est distinct de PIPE vers AMZE. Une seconde confirmation sur un univers inédit reste ouverte.

[Protocole](AN661-PLAN.md) · [Politique initiale](AN667-PLAN.md) · [Résultats initiaux](AN670.json) · [Extension exploratoire](AN671-PLAN.md) · [Mesures et attribution](AN672.json)

## AN661–663 · Combien de gestes peut-on retirer ?

Banc natif GSA, sans SIC. Les deux semences reprennent le menu Logos, les 137 premiers niveaux et le plafond de trois essais de huit gestes d'[AN660](AN660-RAPPORT.md). Le contrôleur intervient sur les 78 jeux de pointage au troisième essai. Le banc réexécute les deux premiers essais jusqu'au premier passage et vérifie leurs états et décisions. Les parcours sans nouvelle décision sont rejoués depuis leur origine. La comparaison porte sur les mêmes niveaux. Les deux séries utilisent le même panel et donnent des résultats corrélés.

[Recherche après victoire](an663.mjs). Sur 16 parcours gagnants, 11 ont une sous-séquence gagnante plus courte. La somme des longueurs des essais gagnants passe de 80 à 51 au prix de 2 784 gestes de diagnostic par série. Ce minimum concerne les sous-séquences de ces parcours. Les deux premiers essais et les changements de route possibles échappent en partie au contrôleur de compression. Les [solutions réduites](AN663.json) restent hors de la politique.

## AN664–667 · Apprendre à distinguer une commande utile

[AN664](an664.mjs) mesure 2 813 clics sur les points proposés à l'ouverture de 84 jeux de développement. Sur 67 jeux une même réponse publique apparaît sur plus de la moitié des points et au moins une autre réponse existe. Une réponse active est un passage ou une variation visible distincte de cette majorité. L'[estimateur](../../../../../src/gsa/action-contrast.mjs) compare les formes et les groupes, limite à un vote par famille et retient les cinq familles les plus proches. La famille cible entière est exclue avant le calcul. En contrôle croisé sur ces 67 jeux, le premier choix est actif dans 18 cas contre 15 selon l'ordre local. Un effet distinct peut éloigner du but.

[Compression](../../../../../src/gsa/procedure-compression.mjs). Le moteur peut conserver la position proposée dans son raisonnement tout en laissant le simulateur immobile. Deux situations déclenchent cette hypothèse.

- Deux commandes distinctes donnent les deux mêmes transitions visibles au début des essais payés. Un point qui ressemble à la majorité de ses pairs et se trouve loin de cette variation peut produire le même effet de fond.
- Deux points de même aspect viennent de ne rien changer. Un troisième point comparable peut rester silencieux. Les hypothèses déjà simulées ne comptent jamais comme observations.

Les décisions virtuelles sont plafonnées à huit en plus des huit gestes physiques. Elles modifient la décision suivante sans avancer le temps du jeu. Après un échec d'interaction, le classement appris peut orienter la recherche. Une commande qui modifie la scène à distance peut être répétée si elle reste disponible et visuellement stable.

## AN668–670 · Résultat obtenu avant ajustement

| Jeu | Essai gagnant AN660 | Essai gagnant comprimé | Coût total avant → après |
|---|---:|---:|---:|
| AMZE | 6 | 3 | 22 → 19 |
| TICT | 8 | 6 | 24 → 22 |
| 16 victoires communes | 80 | 75 | 250 → 245 |

Sur AMZE, les clics physiques correspondent exactement aux positions 2, 3 et 6 de l'ancien parcours. Le joueur ne lit pas cette séquence. Il la produit en conservant trois décisions virtuelles intermédiaires. Sur TICT, il attend deux silences réels avant d'en anticiper deux autres. La compression seule retrouve ces gains. Sans compression, le coût reste à 250. Sur les 137 jeux, le coût descend de 3 144 à 3 139 gestes. La réorientation initiale n'apporte aucune victoire.

[Contrôles par réinsertion](AN671-audit.json). Sur 42 silences prédits, 40 laissent effectivement l'état public identique. Sur sept effets de fond prédits, trois modifient autant de cellules que prévu et un seul produit exactement le même état que la commande témoin rejouée au même préfixe. Les cinq réinsertions isolées sur AMZE et TICT préservent le passage avec la suite fixée. Retirer des gestes peut conserver une victoire même si la réponse détaillée est mal prédite. La réinsertion est diagnostique et peut dépasser le budget d'une partie.

## AN671 · Deux hypothèses supplémentaires

Après examen de LP85 et VC33, deux changements sont figés avant la deuxième campagne. Les boutons de mêmes dimensions en miroir partagent la moyenne des scores pour limiter les écarts dus aux arrondis de centre. Le moteur peut aussi réorienter son premier choix lorsque les essais précédents ont déjà montré un changement commun. Cet ajustement postérieur à l'examen des cas limite la portée des gains.

| Politique | Série initiale | Autre semence | Réserve sur 35 |
|---|---:|---:|---:|
| AN660 et première campagne AN668–669 | 16 | 16 | 8 |
| Classement local ou préférence pour les bords | 16 | 16 | 8 |
| Classement inversé ou retrait de la persistance | 16 | 16 | 8 |
| Moyenne en miroir sans réorientation précoce | 17 | 17 | 8 |
| Réorientation précoce sans moyenne | 17 | 17 | 8 |
| Variante exploratoire combinée | **18** | **18** | **8** |

Les 16 niveaux précédents sont conservés. La variante combinée change 51 parcours par rapport à AN660 et utilise 3 132 gestes par série. Sur 46 décisions virtuelles, 37 des 39 silences sont exacts. Les sept hypothèses d'effet commun restent fragiles. [Audit de la variante](AN672-audit.json).

## AN672 · La source intervient-elle vraiment ?

[Rejeux et suppressions](AN672-replay.json) · [Interventions sur les sources](AN672-stress.json) · [Rejeux répliqués](AN672-replay-alt.json) · [Interventions répliquées](AN672-stress-alt.json)

Les deux jeux relèvent du groupe 66. Ce groupe est exclu dans les deux bibliothèques. Les parties utilisent les mêmes menus que les témoins. Les retraits portent sur 35 familles disponibles. Retirer toutes les démonstrations AN653 et toutes les familles dont elles proviennent, PIPE comprise, conserve les deux passages. Retirer les mesures d'intervention AN664 fait perdre les deux.

**VC33.** Le classement appris privilégie le point (61, 33) que le joueur actionne trois fois. Les deux premières réponses distantes changent 265 puis 266 cellules. La troisième fait progresser le compteur natif. Les 25 substitutions isolées du parcours échouent, tout comme les sous-séquences strictes.

- Parmi les familles retirées séparément, seule TEQU fait perdre VC33. Sans elle, le score du point choisi passe d'environ 0,421 à 0,183 et un autre point passe devant.
- Le retrait au seul premier choix suffit. Le retrait au deuxième ou au troisième laisse la victoire intacte. La persistance exécute la suite. TEQU seule ne suffit pas.
- Inverser les étiquettes de réponse de TEQU fait perdre le niveau. Mélanger les associations entre formes et effets dans chaque famille conserve 6 réussites sur 32 essais de sensibilité. Les mêmes permutations sont utilisées dans les deux séries.

**LP85.** Après un clic silencieux, cinq activations du point (4, 32) gagnent. Le premier clic peut être supprimé après coup. Les autres sont indispensables à la suite observée. Un seul des 32 mélanges réussit. Le transfert collectif apporte un gain, mais retirer une famille isolée ne fait jamais perdre la partie. Ce cas ne reçoit pas l'attribution stricte.

Le [verdict](an672.mjs) distingue donc la dépendance à une famille précise sur VC33 et l'apport de la bibliothèque sur LP85. Il ne prouve pas l'impossibilité d'une autre stratégie locale. Ces niveaux avaient déjà été résolus ailleurs dans le projet. La dernière campagne est exploratoire et ne mesure pas un progrès sur les 35 jeux hors apprentissage.

## Reproduction

Node 24 depuis ce dossier. Sans `--write`, les scripts confrontent leurs résultats aux reçus. [Tests des lots](an672.test.mjs). Les 470 tests d'intégration passent sans omission. Le joueur général et les 923 niveaux ne sont pas requalifiés.

```powershell
foreach ($i in 0..2) { node an664.mjs --part=$i }
node an665.mjs
foreach ($i in 0..2) {
  foreach ($name in 'an668','an671') {
    node "$name.mjs" --part=$i
    node "$name.mjs" --part=$i --replicate
  }
}
node an670.mjs
foreach ($name in 'an663','an671-audit','an672-replay','an672-stress') {
  node "$name.mjs"
  node "$name.mjs" --replicate
}
node an671-audit.mjs --paired
node an671-audit.mjs --paired --replicate
node an672.mjs
node --test --test-concurrency=2 "*.test.mjs"
```

## Reprise

AN673–684 proposés. Apprendre à distinguer l'avancement d'une horloge d'une conséquence utile au moyen de plusieurs commandes témoins, puis restaurer une hypothèse rejetée si la suite diverge. Transférer la condition d'arrêt d'une commande persistante. Figer le contrôleur avant tout examen de nouvelles ouvertures et exiger un gain sur une famille hors développement. Conserver les comparaisons au même budget et les retraits de source.
