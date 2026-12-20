# GSA dans SIC · I3B et suites I4 à I8

## Voir une décision

Garder SIC actif. Il fournit les gestes autorisés, les tickets et leurs retours. Le [journal hors ligne](i8-view.mjs) relie chaque geste au niveau, à l’image avant décision, à la famille SIC, aux vérifications GSA et au résultat. Les boutons d’arbitrage et de conflit parcourent aussi les autres jeux. Les numéros de geste sont cumulatifs depuis L1. Le journal lit des traces, il ne rejoue aucune commande.

Le [témoin historique I2](I2-SUIVI.md) coupe la boucle GSA avec SIC actif. Ici, le témoin conserve les propositions GSA de I3B. Dans le mode actif, une recommandation étayée filtre aussi la seconde admission par SIC. Une commande isolée réintroduite peut être différée. Une série engagée, une observation périmée ou un repli empêchent cette intervention. Le moteur ne fabrique aucune commande. La comparaison isole cette politique d’arbitrage. Elle ne chiffre pas la valeur de tout GSA.

## I3B · Ce que choisit réellement la bibliothèque

[Matrice](I3C-443.csv) · [Profils avec intentions](I3C-tasks.json) · [Réponses par juge](I3C-library.json) · [Sélection sans intitulé](I3C-blind.json).

| Preuve sur au moins une entrée du banc | Avant | Avec les données déclarées | Avec en plus le rappel appris |
|---|---:|---:|---:|
| Une seule fiche identifiée | 221 | 224 | 232 |
| Méthode commune identifiée, intention ouverte | 105 | 112 | 131 |
| Méthode autonome encore à établir | 117 | 107 | 80 |

Sur les 117, 11 atteignent une fiche unique et 26 une méthode commune. Les 105 ambiguïtés historiques restent sémantiques. Par exemple, le même tableau d’associations peut servir à étudier l’identité, l’ambiguïté ou l’affectation. Un retour doit indiquer ce qui importe à la tâche. L’identité du premier alias exécuté ne vaut jamais découverte du but.

Les 443 contrats répondent sur leurs bancs avec 293 méthodes, 47 formules et 57 modules testés. Les entrées portent les rôles déclarés des arguments simples. Les objets sont fournis par position sans nom de méthode. Le test de 222 profils demande au juge le plus petit sous-ensemble de termes qui isole sa cible parmi 137 termes partagés. Trois profils n’en demandent aucun, 199 en demandent un et 20 deux. Le juge connaît la cible. Ce test mesure le routage assisté. `routing.orient` propose des questions en cas d’ambiguïté et `routing.orientMethod` peut exécuter une méthode commune en préservant les alternatives.

Le [premier essai](I3C-shapes.json) sépare apprentissage et test par le premier bit du SHA-256 des arguments sérialisés par V8. Il plafonne la collecte à 32 exemples par méthode et par processus, exclut les entrées vides, non sérialisables ou trop grandes. Sur 3 381 couples distincts entrée–méthode réservés, 2 798 recommandations correctes, 6 fausses et 577 abstentions. La forme seule confond par exemple des demandes ayant les champs `groups` et `variables`.

Le [second essai](i3c-blind.mjs) exige deux exemples distincts, une seule méthode pour cette forme et un nom de champ exclusif à cette méthode parmi les formes apprises et les ports déclarés. Le sélecteur reçoit seulement les arguments. Les 122 juges reprennent les appels sur la moitié réservée, cette fois sans plafond de 32. En cas d’abstention, le banc appelle la méthode attendue et ne crédite pas cet appel. Toute erreur de méthode exécutée fait échouer le juge. 9 588 couples distincts ont produit une réponse par cette voie pour 111 méthodes. Ce garde a été conçu après examen des erreurs du premier essai. Une évaluation sur de nouveaux problèmes reste nécessaire. Le rapprochement automatique est optionnel, réservé aux entrées de confiance et indépendant de la campagne native.

## I4 et I5 · Souvenirs et mise à l’épreuve

[Instantané](I4-memory.json) · [Prédictions par geste](I5-transfer.json). La mémoire persiste 158 épisodes de 25 jeux du [banc antérieur](I3B-native.json). Chaque épisode renvoie à sa version, sa trace et au numéro du geste. Avant chaque cible, le juge exclut le jeu, les sources partagées et les familles apparentées par fermeture transitive. Les variantes Sinking Star sont regroupées. Le sélecteur reçoit les désaccords entre prédictions de la commande, du contexte et de la séquence. Les codes de jeu servent à exclure les fuites et à contrôler les preuves.

La prévision précède le retour. Il faut au moins deux familles sources et le recours local reste possible. L’expérience inverse aussi les réponses mémorisées pour vérifier la sensibilité au contenu. Les cas d’un même jeu peuvent être corrélés. La question porte sur un changement d’image au geste suivant. Le rappel a été calculé en lecture chronologique après la campagne, sans influencer la partie. La mémoire couvre cette tâche et n’assure pas encore un apprentissage continu des 443 capacités.

Sur 137 parties, 25 comportent 155 conflits évaluables. Le rappel émet 149 préférences et se replie six fois. Il modifie 58 prévisions, avec 49 corrections et 9 dégradations. Cela représente 40 bonnes réponses supplémentaires par rapport à l’agrégation locale. Sur DIM2 par exemple, trois corrections et deux dégradations. Sur SS09, une dégradation et aucune correction.

| Prévision du changement d’image | Réponses justes sur les 155 conflits |
|---|---:|
| Commande seule | 75 |
| Agrégation locale | 88 |
| Règle de contexte | 100 |
| Rappel hors famille | 128 |
| Souvenirs aux résultats inversés | 25 |

## I6 · Deux règles contrôlées

[Principes](../../../../../src/sic/gsa-principles.ts) · [Suivi des retours](I6-principles.json). Un principe humain tiré de la consigne de continuité protège les séries engagées. Une proposition du modèle privilégie une commande moins essayée face à des réponses récurrentes documentées. La grammaire impose des prédicats prédéfinis, trois valeurs de vérité et deux conclusions possibles. Les règles n’ont aucun accès au code du jeu ou au niveau. Le choix final passe par SIC. Il reste à construire et éprouver la traduction de texte libre.

- Les 9 420 gestes de continuation sont restés protégés. Cinq admissions concurrentes ont été différées. Les cinq votes exécutés ont produit un changement visible.
- En rejeu, l’hypothèse plus faible selon laquelle un changement antérieur suffit a été contredite puis révoquée dans 31 jeux sur 13 498 essais cumulés. La révocation expérimentale ne réécrit pas le joueur.
- Les tests de la boucle varient formes, couleurs, positions et commandes. Ils vérifient les sources des trois retours, une égalité, une destination contradictoire et le repli. Le joueur mémorise une réponse locale dans le niveau. Ces tests ne démontrent pas le transfert d’un rôle physique entre niveaux.

## I7 · Redondance

[17 paires sur 14 jeux](I8-alternatives.csv). Pour les 137 jeux, retirer une première famille selon le plan figé. Sur les 103 parcours qui gagnent au moins un niveau, refaire une partie en retirant une famille utilisée pour réussir. Vérifier à chaque fois que la famille interdite n’a effectué aucun geste. Les deux essais correspondants utilisent la même révision de diagnostic.

Parmi 413 niveaux réussis des deux côtés, 17 satisfont aussi tous les contrôles. Il faut le même départ observable, un geste différent à observation commune, des offres effectivement bloquées des deux côtés **dans ce niveau**, et l’emploi de chaque famille quand seule l’autre est interdite. Les autres familles peuvent rester communes. Sur HOLE L5 les chemins divergent dès le premier geste et gagnent en 19 et 22 gestes. Sur PIPE L3 ils gagnent en 11 et 15 gestes. Ces résultats établissent une redondance de SIC. Ils n’établissent pas que GSA a créé ces victoires.

## I8 · Contrôle des 137 jeux

[Par jeu](I8.csv) · [Par niveau](I8-levels.csv) · [Votes et retraits](I8.json) · [Durées et travaux GitHub](I8-actions.json). Départ L1, progression chronologique, mêmes plafonds par jeu et un travailleur par partie. Les trois séries retenues donnent 514 parcours. Les 137 jeux ne constituent pas 137 succès.

| Essai | Gestes | Niveaux atteints | Validés | Durée cumulée des niveaux |
|---|---:|---:|---:|---:|
| Admission active | 23 460 | 792 | 768 | 8 069,279 s |
| Référence avec conseil | 23 473 | 792 | 768 | 8 184,896 s |
| Retraits, deux sens cumulés | 29 725 | 1 126 | 1 028 | 11 401,489 s |

113 jeux terminés, 24 ouverts. Sur les 923 niveaux, 24 atteints restent ouverts et 131 n’ont pas été atteints dans ces essais. Les 13 gestes d’écart proviennent intégralement de DIM3 et DIM4 interrompus au temps dans les deux variantes. Aucune économie de gestes établie. La boucle trace neuf identifiants de capacité et les compteurs relèvent 13 modules d’algèbre en actif. Les autres capacités testées sur banc n’ont pas de preuve d’emploi automatique dans ces parties.

Sur 23 occasions de comparaison, cinq votes suivent D05, G02 et S03. Deux parties changent de commande, aucune ne gagne de niveau supplémentaire.

- **DIM2 L3**. Au geste 151, sur une image commune, la réponse d’ACTION3 s’est répétée deux fois. ACTION1 n’a été essayée qu’une fois dans ce contexte. SIC joue ACTION1 au lieu d’ACTION3. Les votes suivants aux gestes 157 et 161 se produisent après divergence. Les deux parties terminent à 2/8.
- **DIM6 L4**. Au geste 152, la même commande ACTION3 passe de `sic_cavity_access` à `sic_test_observed_compositions`. Au geste 153, la référence joue ACTION7 et l’actif ACTION4. Second vote au geste 165. Les deux parties terminent à 3/8.
- DIMS 1/9, DIM3 3/8, DIM4 0/6 et DIM5 2/6. Aucun changement de commande sur les préfixes comparables de ces quatre jeux.

### Traçabilité et continuité

La [première campagne](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/50630209782) apparaît en échec. Ses 48 lots actif et témoin ont réussi. Les 24 lots de retrait ont échoué au contrôle d’instrumentation, car la mesure allégée omettait le retrait. Ils sont exclus. La [campagne corrigée](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/50631038980) a réussi les 24 lots de retrait. Les versions sont [57e17f004](https://github.com/yannick-fontan-1981/sra-playground/commit/57e17f004fe58b56903195cbe2eb2a2c1d1459d0) pour les parties principales et [59089cc02](https://github.com/yannick-fontan-1981/sra-playground/commit/59089cc02a3b76fd2305f3682c984a4418ca97e4) pour les retraits. Le [rappel de bibliothèque](https://github.com/yannick-fontan-1981/sra-playground/commit/64768079e2caa4042e40918c248278b1c5dbe82b) est évalué séparément.

Les [contrôles de continuité](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/50630210989) restent rouges. Les 35 lots sur 36 jeux ont réussi, y compris la vérification locale par `npm run test:sic-continuity` avec les reçus, et SS08 passe. Le parcours acteur SS09 valide 3/8 niveaux après 358 gestes, puis épuise le budget du niveau 4. La trace est identique au témoin I1. L’échec acteur bloque la vérification globale. Aucun assouplissement du budget.

Du premier lancement au dernier contrôle GitHub, 45 min 43 s avec un pic de 20 lots simultanés. Les 514 parcours retenus cumulent 7 h 40 min 55,664 s de temps dans les niveaux. Les 133 lots de travail totalisent 13 h 16 min 59 s de temps de tâches, en incluant contrôles, installation et retraits invalidés. Les files d’attente et le temps de calcul cumulé ont des unités de comparaison différentes.

## Reproduire sans relancer de partie

Depuis la racine, Node 24 et dépendances du dépôt. Utiliser des répertoires neufs. Les journaux compactés conservent les flux publics. Le contrôle reconstruit les quatre tableaux I8, le fichier des 443 fiches, la mémoire depuis I3B, les prévisions sans cache, les principes et la continuité. Les métriques de temps sont celles des reçus, pas du décompactage.

```powershell
$lab = 'docs/diagnostics/gsr-algebra/cooperation/integration'
node --test "$lab/i3c.test.mjs" "$lab/i2-loop.test.mjs"
node "$lab/i8-check.mjs"
node "$lab/i1-evidence.mjs" unpack journal-primary "$lab/I8-primary.br"
node "$lab/i8-view.mjs" journal-primary journal.html
```

La bibliothèque complète ne se charge que sur demande. Pour la produire et répéter les deux qualifications dans une session PowerShell neuve, avec les mêmes versions des outils que le dépôt, exécuter les commandes suivantes. La comparaison binaire suppose les mêmes fins de ligne et le même empaqueteur. Le SHA du fichier autonome est dans [I3C-library.json](I3C-library.json).

```powershell
$env:I3_LIMIT='240000'
$env:I3B='1'
$env:I3C='1'
node "$lab/i3-qualify.mjs" qualif
node "$lab/i3c-demo.mjs" qualif/library.mjs
Remove-Item Env:I3B, Env:I3C
New-Item -ItemType Directory -Path aveugle
Copy-Item qualif/library.mjs aveugle
$env:I3_BLIND=(Resolve-Path qualif/I3C-patterns.json).Path
node "$lab/i3-samples.mjs" aveugle
node "$lab/i3c-blind.mjs" aveugle aveugle/resultat.json
```

## Réévaluation

1. Expliquer les 80 absences de méthode et les 131 ambiguïtés par les informations manquantes. Quand des buts différents ont exactement les mêmes données, demander une observation discriminante ou conserver plusieurs hypothèses. Éprouver la sélection apprise sur des entrées inédites et contradictoires avant d’augmenter son autorité.
2. Relier la prévision à la progression vers un sous-but. Sur les premières divergences, conserver le même préfixe, prédire une conséquence vérifiable du geste et révoquer la préférence lorsque cette conséquence manque. Mesurer de nouveau la contribution par retrait, en isolant cette fois la mémoire.
3. Lever le blocage SS09 et vérifier la continuité complète avant intégration. Maintenir le suivi des jeux ouverts et les retraits croisés sur les parcours déjà réussis. Une modification de trajectoire ou un score de prévision plus élevé ne valide pas le lot.
