# AN741–753 · Dix jeux de plus terminés par GSA

[Mise à jour avec HID-13 sur les 138 jeux](AN753-SYNC-HID13.md) · 40 jeux terminés et 300 niveaux franchis. Le bilan ci-dessous conserve la version initiale de l’expérience.

**Avec la révision HID-13 évaluée, GSA termine 36 jeux sur 138 et franchit 271 niveaux sur 931.** Sur le même code, retirer la composition ramène le score à 26 jeux et 230 niveaux. Le gain est de **10 jeux entiers et 41 niveaux**, sans perdre de niveau. LP85 L3 demande quatre gestes supplémentaires. En désactivant HID-13 des deux côtés, on mesure le même apport, de 20 à 30 jeux et de 195 à 236 niveaux. Les commandes et retours publics sont identiques sur les 128 autres jeux. Le critère [fixé au départ](AN741-PLAN.md) est atteint.

[Résultats des 138 jeux](AN753-panel.csv) · [Bilan vérifiable](AN753-check.json) · [Interventions](AN753-final.json) · [Comparaison avec HID](AN753-audit.json) · [Rejeu des 138 parcours combinés](AN753-both-replay.json)

## Ce que mesure une victoire

Chaque partie démarre au niveau 1 avec un processus neuf. GSA doit franchir tous les niveaux dans l’ordre et recevoir `WIN` du moteur natif. La même graine et les mêmes [budgets par niveau](AN741-panel.json) s’appliquent aux deux politiques. La fin de partie ou le premier budget épuisé arrête le parcours. Les 931 niveaux sont la taille du catalogue. Les niveaux bloqués derrière un échec restent inaccessibles. Le bilan détaille aussi les jeux ouverts, 102 dans la combinaison finale et 108 pour la composition seule.

Le témoin AN741 reprend le pilote autonome HID-12 avec HDDM. Il reproduit les 137 parcours historiques et ajoute le 138ᵉ jeu. Ce protocole étudie des jeux entiers. Le test court [AN740](AN740-RAPPORT.md) portait sur le premier niveau avec un plafond de 24 gestes. Ses six réussites n’entrent dans aucune soustraction ici.

Le pilote expérimental GSA décide à partir des observations publiques. Le processus parent est chargé de la sélection des jeux, de l’exécution et des contrôles. Il ne fournit aucune suite d’actions au décideur. Les lecteurs géométriques partagés avec SIC, Logos et les stratégies GSA déjà présentes restent disponibles. **Zéro commande autorisée par SIC** dans les parties comptées. Ce résultat concerne le mode autonome `GSA_COMPOSE=all`. Le joueur par défaut et le site conservent leur comportement. Ces gains sont relatifs au témoin GSA et ne constituent pas dix premières historiques du projet.

## Quelles compétences ont débloqué les dix jeux

Les nombres avant et après donnent les niveaux gagnés, identiques ici avec et sans la révision HID-13. La dernière colonne contient les gestes réellement payés après activation, dans l’ordre des niveaux.

| Jeu | Avant → après | Compétence contribuant à la victoire | Gestes |
|---|---:|---|---|
| CONN | 0 → 6 | Inférer la longueur commune, prévoir la chute et les répliques | 4, 4, 10, 10, 11, 11 |
| TICT | 2 → 6 | Distinguer placement et réponse, changer de champ utile après saturation | 3, 11, 7, 7, 12, 14 |
| DAME | 2 → 6 | Planifier les sélections, prises, traversées et conversions | 6, 8, 10, 10, 11, 14 |
| FITE | 2 → 6 | Comparer l’exposition future des chemins, réviser le périmètre | 24, 11, 6, 11, 10, 7 |
| SERI | 5 → 6 | Composer des couches périodiques et suivre une partie occultée | 4, 4, 4, 4, 4, 4 |
| ONDE | 2 → 6 | Remonter des sommes aux déphasages et tester des commandes partagées | 1, 1, 5, 5, 7, 4 |
| REWI | 2 → 6 | Rechercher un fragment unique sur un graphe de vues | 3, 5, 3, 8, 7, 5 |
| LP85 | 3 → 8 | Chercher les antécédents des cibles et tester une transformation inconnue | 5, 10, 22, 14, 19, 20, 9, 11 |
| ISOS | 0 → 6 | Mesurer un motif, vérifier sa translation, recomposer le volume | 3, 4, 5, 5, 7, 9 |
| PORT | 3 → 6 | Relier des passages, suivre leurs visites et réviser leurs connexions | 16, 18, 26, 17, 17, 16 |

Le [premier passage AN742–748](AN748.md) apportait sept jeux et 27 niveaux. Les trois obstacles restants ont orienté la suite vers les antécédents d’une cible, la composition des motifs observés et les graphes dont les liens changent. AN749–751 apportent les trois autres jeux et 14 niveaux. AN752 et AN753 contrôlent le résultat et ses limites.

## Ce que la simulation apporte

[Composition](../../../../../src/gsa/composition.mjs) conserve neuf familles de compétences. Chacune reconnaît ses préconditions, propose une action avec un effet attendu et donne un moyen de le contrôler. Le [planificateur](../../../../../src/gsa/skill-planning.mjs) explore des états prédits. Il additionne les gestes, y compris la sélection préalable d’un objet, et rouvre un état atteint à moindre coût. Un arrêt par budget ou par limite de calcul laisse la question ouverte. Le moteur natif ne sert à vérifier que la commande retenue.

- **DAME.** Une sélection peut coûter un geste avant le déplacement. Une prise change ensuite les départs et les destinations accessibles. La simulation tient compte d’un éventuel transport et d’une conversion. Chercher une seule prise à la fois plafonne à 2 niveaux sur 6.
- **PORT.** Au premier niveau, la stratégie GSA existante traverse deux passages et le nouveau modèle associe les sorties aux marques observées. Il peut ensuite suivre les extrémités visitées indépendamment des liaisons. Au niveau 4, la version active choisit une route vers un marqueur. Le témoin et la version active se séparent après 61 gestes communs. Deux révisions de liaisons sont confirmées pendant le parcours. Supprimer le détour bloque le passage du quatrième niveau.
- **LP85.** Pour un ensemble de cases cibles, chaque permutation candidate fournit des cases sources. Si les permutations compatibles donnent les mêmes antécédents sur les cases exigées, le raisonnement peut avancer malgré leurs désaccords ailleurs. GSA compare alors le coût du plan connu à celui d’un essai qui départage les transformations. Le détour coûte un geste supplémentaire au niveau 5 et en économise 52 au dernier, soit **51 gestes économisés**.
- **ISOS.** Le premier niveau sert à éprouver une empreinte puis son déplacement. Dès le premier geste du deuxième niveau, la version complète s’appuie sur cet effet pour composer une forme. Quand on interdit la réutilisation de l’effet appris, le premier niveau reste gagné et le deuxième échoue.

### Retraits contrôlés

Pour chacun des dix gains, retirer uniquement la famille qui y a pris des décisions fait retrouver **exactement la trajectoire du témoin**, soit 0 jeu terminé et 21 niveaux sur ces dix parcours. Un second contrôle conserve la famille, avec une restriction plus fine lorsque c’est possible.

| Jeu | Restriction | Niveaux gagnés avec restriction | Premier geste différent dans le jeu | Interprétation |
|---|---|---:|---:|---|
| DAME | Une prise à la fois | 2/6 | 1 | Planifier plusieurs prises permet de finir |
| FITE | Une seule transition | 2/6 | 37 | Le risque différé change le choix |
| TICT | Rechercher à profondeur 1 | 5/6 | 6 | Le dernier niveau requiert ici davantage d’anticipation |
| CONN | Rechercher à profondeur 1 | 6/6 | 6 | 51 gestes contre 50, victoire conservée |
| PORT | Aucune enquête sur les marqueurs hors trajet | 3/6 | 62 | La route connue ne suffit plus |
| LP85 | Renoncer au détour lorsqu’un plan existe | 8/8 | 60 | 161 gestes contre 110 |
| ISOS | Aucune empreinte réutilisée entre niveaux | 1/6 | 4 | Effet du transfert entre niveaux |
| ONDE | Aucune correction des effets mesurés | 6/6 | 9 | Parcours différent, même coût de 23 gestes |

Sur SERI et REWI, seul le retrait de la compétence entière est mesuré. Les contrôles comparent des politiques qui partagent le même historique jusqu’à la première divergence. Ils n’attribuent pas à une commande isolée tout le gain ultérieur. Les traces [avant les corrections de symétrie](AN753.json) et [après](AN753-final.json) sont séparées.

### Combien de décisions sont réellement prises

Sur ces dix jeux, 489 des 563 gestes proviennent des neuf compétences. Il y a 399 confirmations du prédicat annoncé, 53 franchissements de niveau, 27 changements exploratoires sans verdict et 10 réfutations, dont quatre sur FITE, quatre sur TICT et deux sur ONDE. Un niveau franchi valide la réussite locale sans certifier chaque détail du modèle. Les champs `nodes` mêlent des bornes, des fenêtres examinées et des états visités. Les sommer ne mesurerait pas un coût de calcul homogène.

Sur les seuls 41 niveaux supplémentaires, 368 des 373 gestes viennent des nouvelles compétences. Elles terminent 40 de ces niveaux. FITE L4 combine 7 gestes anticipés puis 4 de l’ancien pilote GSA. SERI L6 associe une décision périodique existante à trois décisions par composition. Les 21 niveaux déjà réussis dans ces jeux passent de 331 à 190 gestes, dont dix plus courts, dix inchangés et **LP85 L3 plus long de quatre gestes** (18 → 22). Sur les 138 jeux, échecs inclus, le nombre de gestes passe de 9 503 à 9 263 sans la révision HID-13 et de 10 889 à 10 649 avec cette révision.

Ces mécanismes sont programmés à partir des blocages rencontrés. Leurs paramètres, certains rôles et certains liens sont appris localement. L’arbitrage entre les familles suit encore un ordre fixe. Les traces établissent l’emploi de neuf familles de compétences, sans estimer la couverture des 443 capacités. Elles ne démontrent ni l’invention autonome de toutes ces familles, ni dix transferts exclusifs entre jeux.

## Contrôles de robustesse

La première série de [58 variantes](AN753.json.gz) donne 10/10 après décalage de palette et 7/10 en miroir horizontal. Trois causes de refus sont apparues.

- **CONN.** Le lecteur traitait un défaut partiel en haut à gauche. Il accepte maintenant les deux coins supérieurs. Une interruption intérieure ne peut pas devenir un coin par recadrage opportuniste.
- **DAME.** Deux passages creux devenaient deux pièces mobiles au niveau 5. On vérifie que le fond des cases libres est visible dans le masque et sur la bordure de la case, quelle que soit son orientation.
- **PORT.** Le repère du lecteur de passages pouvait empêcher la reconnaissance initiale. Quand la lecture directe échoue, le modèle essaie l’autre repère et retranscrit chaque direction dans les axes physiques. Les indices de sortie doivent toujours être vérifiés par deux traversées distinctes.

Le [contrôle des contacts](AN753-crossings.json) reconstitue le rôle des sorties à partir des retours publics, avec le lecteur géométrique partagé. Sur PORT les gestes 5 et 8 établissent deux sorties différentes. Au niveau 4, les gestes 61 à 64 approchent la marque sans changement des liens. Le geste 65 traverse un passage, atteint la marque et modifie le graphe. Les gestes 95 à 97 puis 98 reproduisent cette séquence au niveau 6. On observe deux indicateurs modifiés à chaque contact. Le premier geste différent du contrôle sans détour est le 62ᵉ. Les gestes d’approche restent comptés dans les budgets.

Lors de la [seconde série](AN753-final.json), les dix jeux sont terminés à chaque présentation.

| Présentation des dix jeux | Jeux terminés | Niveaux | Gestes | Parcours physiques identiques à l’original |
|---|---:|---:|---:|---:|
| Originale | 10 | 62 | 563 | 10 |
| Palette décalée | 10 | 62 | 563 | 10 |
| Miroir horizontal, commandes compensées | 10 | 62 | 562 | 1 |
| Autre graine | 10 | 62 | 563 | 10 |
| Miroir, seconde permutation de palette et autre graine | 10 | 62 | 562 | 1 |

Chaque présentation est une nouvelle exécution du pilote depuis le niveau 1. La permutation des couleurs utilise un décalage de cinq puis, dans le contrôle combiné, la bijection `(5v + 9) mod 16`. Les actions latérales et l’abscisse pointée sont inversées pour revenir au repère physique. Les ouvertures physiques restent identiques. Les 68 expériences, retraits inclus, couvrent **57 parcours physiques distincts en tenant compte des graines**. Leur [rejeu séparé](AN753-variants-replay.json) confirme les 3 544 retours. Les huit restrictions changent chacune le retour natif dès la première commande différente. Le retrait complet sur LP85 montre pourquoi séparer ces notions. La première commande diffère, le premier retour différent arrive seulement au sixième geste.

Le [banc synthétique](../../../../../tests/gsa-composition.test.mjs) vérifie aussi le calcul des antécédents indépendamment de ces parties. Pour quatre cases binaires, on compare chaque situation et chaque objectif partiel non vide à toutes les suites de deux opérateurs (rotation et échange) jusqu’à cinq gestes. Sur 1 280 cas, les 770 objectifs atteints ont le même coût minimal dans les deux sens. Les 510 autres ne donnent aucun plan dans la limite testée.

Le miroir et le changement de palette ont été utilisés en développement. Le protocole `unseen` remplace la graine, sans garantir une scène différente. La combinaison finale sert de contrôle supplémentaire sur les mêmes règles. Aucun de ces essais ne constitue une évaluation à l’aveugle sur dix nouveaux univers.

## Séparer les contributions de GSA et du chantier HID

Les deux facteurs sont testés indépendamment sur **chaque** version. La révision HID-13 ajoute ses propres modèles au pilote GSA. Désactiver cette révision conserve le socle HID-12 et les compétences antérieures. Les deux comparaisons de composition utilisent le même code, les mêmes ouvertures et les mêmes plafonds.

### Première vérification · [c7205414](https://github.com/yannick-fontan-1981/sra-playground/commit/c72054149e2f57a43fef91021c958ffccc120deb)

| Composition GSA | Révision HID-13 | Jeux terminés | Niveaux gagnés | Gestes |
|---|---|---:|---:|---:|
| coupée | coupée | 20 | 195 | 9 503 |
| active | coupée | 30 | 236 | 9 263 |
| coupée | active | 23 | 218 | 10 700 |
| active | active | 33 | 259 | 10 460 |

### Après contrôle des symétries et nouvelles contributions HID · [c105e4e0](https://github.com/yannick-fontan-1981/sra-playground/commit/c105e4e08f21ea0b18583a9daf291c0de76c437d)

| Composition GSA | Révision HID-13 | Jeux terminés | Niveaux gagnés | Gestes |
|---|---|---:|---:|---:|
| coupée | coupée | 20 | 195 | 9 503 |
| active | coupée | 30 | 236 | 9 263 |
| coupée | active | 26 | 230 | 10 889 |
| active | active | 36 | 271 | 10 649 |

**Avec la révision HID-13 de la version finale, GSA passe de 26 à 36 jeux et de 230 à 271 niveaux.** Les dix jeux supplémentaires et leurs parcours sont identiques avec et sans cette révision. On retrouve ainsi les 41 niveaux en plus sous les deux conditions. Aucun niveau perdu dans la comparaison. Les autres gains de jeux complets proviennent du chantier HID-13 (G50T, KEYD, MIND, SS02, SS03, SS04).

Les [comparaisons initiales](AN752-audit.json) et [finales](AN753-audit.json) incluent les différences de parcours et les niveaux plus longs. Les 138 parties avec la composition seule et les 138 témoins sans les deux options ont été reproduits à l’identique entre les deux versions. Le [rejeu indépendant de la combinaison finale](AN753-both-replay.json) vérifie 10 649 retours physiques sur les 138 jeux. Les gestes de chaque campagne incluent aussi les échecs. Comparer seulement les gestes totaux de politiques qui atteignent des niveaux différents ne donne pas une mesure de vitesse de calcul.

### Compatibilité après la campagne

Le chantier HID a ensuite ajouté une autre hypothèse sur les forces conjointes dans [8f3d164f](https://github.com/yannick-fontan-1981/sra-playground/commit/8f3d164f056b914ba962a0f92adce9c454dc3ba2). Ce changement est conservé dans la branche. Sur les dix jeux gagnés par composition, on a rejoué à partir du premier niveau la composition seule, la révision HID seule et les deux ensemble. Le [contrôle ciblé des 30 parties](AN753-compat.json) retrouve les empreintes physiques de chacune des trois conditions. Les nombres portant sur 138 jeux restent ceux des deux versions figées ci-dessus.

## Ce qui reste à apprendre

Dans le tableau, le nombre de gauche correspond à la composition coupée et celui de droite à la composition active.

| Groupe | Jeux testés | Jeux terminés sans HID-13 | Niveaux sans HID-13 | Jeux terminés avec HID-13 | Niveaux avec HID-13 |
|---|---:|---:|---:|---:|---:|
| official | 25 | 2 → 3 | 32 → 37 | 3 → 4 | 34 → 39 |
| custom | 25 | 8 → 11 | 58 → 71 | 10 → 13 | 68 → 81 |
| custom_2 | 25 | 3 → 7 | 31 → 46 | 3 → 7 | 31 → 46 |
| custom_3 | 25 | 5 → 7 | 38 → 46 | 5 → 7 | 38 → 46 |
| custom_4 | 25 | 0 → 0 | 13 → 13 | 3 → 3 | 36 → 36 |
| experimental | 13 | 2 → 2 | 23 → 23 | 2 → 2 | 23 → 23 |

Avec la composition seule, 77 jeux restent à zéro et 108 sont ouverts. Les derniers niveaux tentés ont tous produit au moins un changement d’image. Sur 5 622 gestes, 2 874 changent l’image. Dans 27 jeux, au moins 90 % des gestes la changent sans atteindre le but. Dans neuf jeux, le pilote obtient au plus quatre retours distincts.

Avec les deux options, **73 jeux restent à zéro et 102 sont ouverts**. On compte 99 arrêts au budget d’actions, deux fins de partie et un épuisement des propositions. Sur les derniers niveaux tentés, 2 622 des 5 317 gestes changent l’image. Vingt-six jeux dépassent ou égalent le seuil de 90 % et huit ont au plus quatre retours distincts. Un changement peut venir du monde lui-même. Il ne suffit pas à établir que le pilote maîtrise un effet utile.

Le seuil des dix jeux supplémentaires clôt la boucle demandée. Les lots suivants restent proposés.

1. **AN754, localiser le premier refus.** Dans les 73 jeux qui bloquent au départ, tracer la première interaction accessible, le rôle prédit, les préconditions manquantes, le chemin écarté et la première contradiction. Distinguer une absence de reconnaissance d’une décision de priorité.
2. **AN755, mesurer un progrès utile.** Sur les 26 jeux très réactifs, comparer les suites qui rendent un sous-objectif accessible à celles qui changent seulement l’image. Tester une sélection des compétences par progrès prévu, incertitude et coût à la place de l’ordre fixe. Sur les huit jeux avec au plus quatre retours distincts, tester la sortie des boucles séparément.
3. **AN756, éprouver le transfert.** Figer la bibliothèque avant de découvrir de nouveaux univers et inclure deux témoins, sans souvenir et avec hypothèses permutées. Garder le panel courant pour les régressions et publier à part les résultats de ce test à l’aveugle.

## Reproduction et reprise

Node 24.22.3, PowerShell. Les 594 tests du moteur GSA et des diagnostics passent après synchronisation avec le chantier HID. Ce total inclut les deux tests du bilan qui vérifient les archives et la compatibilité. Les parties de référence sont figées par les SHA du tableau. Les résultats de la dernière passe sont [le témoin](AN753-control.json.gz), [la composition](AN753-repeat.json.gz), [la révision HID](AN753-HID13.json.gz) et [la combinaison](AN753-both.json.gz). Les reçus contiennent les commandes et les empreintes des retours. Les vérifications hors ligne contrôlent l’ordre, les plafonds, la graine des interventions, les états terminaux et les différences. Les relectures natives réexécutent les commandes dans les environnements du dépôt.

```powershell
$lab = 'docs/diagnostics/gsr-algebra/cooperation/integration'
node "$lab/an753-check.mjs"
node "$lab/an753-compat.mjs"
node --test "$lab/an753.test.mjs" tests/gsa-composition.test.mjs
node --test --test-concurrency=2 "$lab/*.test.mjs" "tests/gsa-*.test.mjs"
```

Pour rejouer sans pilote, les commandes suivantes régénèrent les attestations. Les variantes gardent la graine de leur exécution. Des suites de commandes identiques avec la même graine et le même jeu ne sont rejouées qu’une fois dans ce dernier contrôle.

```powershell
node "$lab/an752-replay.mjs" AN752 AN752-base all
node "$lab/an752-replay.mjs" AN752-both AN752 additional
node "$lab/an752-replay.mjs" AN753-both AN753-repeat all
node "$lab/an753-crossings.mjs"
node "$lab/an753-recheck.mjs"
```

Pour régénérer les décisions, utiliser une copie de la [version testée](https://github.com/yannick-fontan-1981/sra-playground/tree/c105e4e08f21ea0b18583a9daf291c0de76c437d), les dépendances et les ressources natives. Choisir un répertoire de résultats différent par révision et par configuration. Les commandes ci-dessous reproduisent le protocole en série. Les campagnes réalisées ont réparti les jeux entre processus, sans partage d’historique de jeu.

```powershell
$lab = 'docs/diagnostics/gsr-algebra/cooperation/integration'
$root = Join-Path $env:TEMP 'gsa-c105e4e0'
foreach ($job in @(
  @('control', 'off', 'off'),
  @('repeat', 'off', 'all'),
  @('HID13', 'full', 'off'),
  @('both', 'full', 'all')
)) {
  $tag, $revision, $env:GSA_COMPOSE = $job
  if ($revision -eq 'off') { $env:REVISION_CONTROL = 'off' } else { $env:REVISION_CONTROL = $null }
  node "$lab/an741.mjs" "$root/$tag" all 0/1
  if ($LASTEXITCODE) { throw $tag }
  node "$lab/an741-report.mjs" "$root/$tag" "AN753-$tag"
  if ($LASTEXITCODE) { throw $tag }
}
node "$lab/an753.mjs" "$root/interventions" all 0/1 --joint
if ($LASTEXITCODE) { throw 'interventions' }
node "$lab/an753.mjs" "$root/interventions" report 0/1 --joint
$env:GSA_COMPOSE = $null
$env:REVISION_CONTROL = $null
```

Relancer dans le même répertoire reprend les reçus terminés de cette version. Copier les nouveaux reçus dans une copie de contrôle contenant les outils du présent rapport, sans écraser les archives originales. La synthèse finale utilise ces outils. Les deux audits recalculent les comparaisons sans modifier le moteur.

```powershell
node "$lab/an752-audit.mjs"
node "$lab/an752-audit.mjs" --repeat
node "$lab/an753-check.mjs" --write
```

Pour répéter la compatibilité sur 8f3d164f, sélectionner les dix codes de la colonne `gain_final` positive. Relancer `an741.mjs` en remplaçant `all` dans le sélecteur par les codes séparés par des virgules, dans trois répertoires `smoke753-isolated`, `smoke753-reference` et `smoke753-both` avec respectivement les configurations `repeat`, `HID13` et `both`. L’argument facultatif de `an753-compat.mjs` est leur dossier parent.

Le contrôle de continuité du joueur SIC est distinct de ce banc expérimental. Son dernier contrôle connu, décrit dans [AN740](AN740-RAPPORT.md), s’était arrêté au plafond de temps sur DIMS L6. Aucune intégration sur `main` et aucune publication du site dans cette série.
