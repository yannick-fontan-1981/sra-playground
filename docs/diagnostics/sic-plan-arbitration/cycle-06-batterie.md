# Cycle 6 · Préparer des expériences et composer à partir des retours

## Score officiel depuis N1

SS08 est terminé sur le moteur `85f51694`. Le service SIC natif reçoit les observations et commandes publiques. Il dispose de 160 gestes et 180 secondes actives par niveau dans chaque bras. SS09–SS25 restent sous scellés.

| Moteur | N1–N6 en gestes | N7 | N8 | Score | Gestes |
| --- | --- | --- | --- | ---: | ---: |
| Référence active `80d7c8a2` | 32, 51, 59, 66, 33, 46 | Gagné en 69 | Arrêt temporel après 134 | 7/8 | 490 |
| Fusion initiale `04e150a1` | 34, 51, 59, 66, 33, 46 | Plafond à 160 | — | 6/8 | 449 |
| Cycle 6 `85f51694` | 34, 51, 59, 66, 33, 46 | Gagné en 66 | Gagné en 38 | **8/8** | **393** |

La fusion reprend la batterie `6cf4e876`. Elle reproduit ses six victoires, ses 449 gestes, ses deux resets et ses trois undos. Dans le premier raccord expérimental, un contraste entre deux poses a bien été joué en N7. Il n’a pas suffi à réviser la suite utile et N7 est resté non résolu. La version retenue conserve la priorité des vérifications qui servent le sous-but courant et les effets déjà acquis quand une prémisse locale est contredite. Elle gagne N1 à N7 en 355 gestes, contre 356 sur le moteur actif. N1 coûte deux gestes de plus. N2 à N6 ont chacun le même nombre de gestes. N7 en économise trois. La qualification complète du cycle 6 autorise les 393 commandes, avec un reset en N7 et aucun undo. N7 prend 67,759 secondes actives et N8 18,211. Les huit empreintes de trajectoire concordent avec trois rejeux précédents du lot, et les séries observées sur la version finale comprennent 288 gestes répartis en 55 séries de deux à seize commandes. [Reçus compacts](cycle-06-recu.json) · [Référence du cycle 5](cycle-05-revision.md) · [Batterie antérieure](https://github.com/yannick-fontan-1981/sra-playground/blob/b74961d5f9d16187b802637ae942c86ed7347cbe/docs/diagnostics/sic-plan-arbitration/batterie-de-tests-et-retours.md)

## Une expérience qui change le plan avant le premier blocage de N8

- Avant T3, SIC planifie deux `ACTION3` successives, à deux distances d’un appui. La question inscrite sur la proposition oppose un effet limité à l’acteur à un changement d’éléments à distance. Le contraste ne sera attribué à la position de l’acteur que si les autres éléments visibles restent stables entre les deux vues de départ.
- T3 déplace l’acteur seul et fournit la référence. T4 joue la même commande et mesure sept changements d’éléments, dont six hors de l’acteur directement déplacé. La comparaison mentionne la pose comme seule variation d’entrée et cite le vrai retour de T3. Parmi les effets mesurés figurent le déplacement d’une charge et la disparition d’un miroir sur un support inadapté.
- À T5, SIC choisit `ACTION1` pour relâcher l’appui et vérifier la réaction de la porte. La porte rouvre. La configuration complète diffère encore de la référence et le miroir n’est pas récupéré par ce geste. La batterie consigne ce retour partiel et conserve le contraste. Le moteur lie alors la fermeture de la porte à l’appui et à l’axe observé.
- À T6, SIC exploite la relation mesurée. Il choisit de préparer les charges et de maintenir les appuis de la traversée, puis réévalue ses projections sur les vrais retours. Le gain officiel arrive à T38.

## Ossature de la batterie dans le moteur

1. **Décrire et émettre des hypothèses.** SIC indexe la vue et les commandes disponibles, décompose les éléments identifiables et relève aussi les modifications de surface hors des objets déjà classés. Les commandes candidates portent une prédiction, une provenance et des inconnues. Un retour peut contredire une arête sans effacer les autres mesures.
2. **Choisir un contraste et son ordre.** La batterie cherche une commande déjà mesurée à rejouer en changeant la sélection ou la position. Elle privilégie un retour attesté, puis un inverse à vérifier, et réserve les gestes nécessaires jusqu’à l’essai suivant. La disparition possible d’une charge ou d’un réflecteur est un coût pour les options futures. Les observations qui changent sur plusieurs dimensions laissent l’attribution ouverte.
3. **Comparer le retour à la référence.** Un inverse proposé, un chemin de retour vérifié, un undo et un reset ont des preuves distinctes. Après une récupération, SIC vérifie la vue retrouvée. La réouverture d’un mécanisme peut conserver l’acquis causal alors que la disposition complète est perdue.
4. **Réviser le sous-but et recomposer.** P04 choisit une expérience, P12 conserve les retours, P14 conditionne l’effet au contexte mesuré, et P13/P15 révisent puis recomposent la suite. Une projection confirmée qui n’ouvre toujours aucun accès peut faire perdre sa priorité au sous-but. Les modèles d’interaction à éprouver, dont le déplacement axial sous appui, sont fournis par le chantier. Le moteur choisit le test et valide l’effet à partir du jeu. La recherche physique de diagnostic en développement n’est pas reliée au service autonome.

## Généralité mesurée à budget égal

La réserve scellée avant notation compte 1 024 situations générées à partir d’une nouvelle graine. Les deux planificateurs reçoivent les mêmes faits et disposent, par paire, du même quota de 2 à 6 gestes. Un cas est réussi lorsque SIC propose et exécute le contraste attendu, puis revoit sa configuration de référence. Le planificateur extrait de `6cf4e876` sert de témoin isolé.

| Condition variée | Témoin | Cycle 6 | Gains | Pertes |
| --- | ---: | ---: | ---: | ---: |
| Sélection de l’acteur | 107/512 | 257/512 | 150 | 0 |
| Position de l’acteur | 89/512 | 235/512 | 146 | 0 |
| Total | **196/1 024** | **492/1 024** | **296** | **0** |

Les deux bras s’abstiennent de commander l’essai irréversible dans les scénarios de contrôle de cette réserve. Ce transfert porte sur le planificateur en simulateur. La qualification native du cycle porte sur SS08, ainsi que sur les tests de service avec rôles, commandes et géométries variés. Les 1 024 résultats ne mesurent pas des victoires sur de nouveaux jeux. [Protocole](cycle-06-protocole.md)

## Articulation encore à entraîner

La composition P12–P14 doit pouvoir engendrer un contraste temporel quand deux mécanismes partagent la même image finale. Ici le relâchement prouve la réponse de la porte et l’absence de restauration complète. Il ne suffit pas à distinguer dans une autre mécanique un objet détruit, un objet occulté et un objet qui réapparaîtra après un délai. Un banc frais peut produire ces trois explications avec la même image finale et varier une seule attente, observation intermédiaire ou commande de dégagement. Examiner le prochain sous-but proposé, les nouveaux succès et les pertes sur chaque famille. Étendre ensuite l’usage du contrat de batterie au-delà de la composition d’acteurs.

## Reproduction

Depuis un checkout du moteur `85f51694`, avec Node 24 et les dépendances installées.

```powershell
$env:SIC_COMPARISON_ACTION_CAP = '160'
$env:SIC_COMPARISON_TIME_CAP_MS = '180000'
$SicCycle06Output = Join-Path $env:TEMP ('sic-cycle-06-' + [guid]::NewGuid())
New-Item -ItemType Directory -Path $SicCycle06Output | Out-Null
node scripts/check-sic-chronological.mjs SS08 8 (Join-Path $SicCycle06Output 'ss08.jsonl') 1 sic
node --test tests/sic-element-test-battery.test.ts tests/sic-subgoal-revision.test.ts tests/sic-revision-relay.test.ts tests/sic-observed-actor-composition.test.ts
$SicCycle06Reference = Join-Path $SicCycle06Output 'reference.ts'
git show '6cf4e876:src/sic/element-test-battery.ts' | Set-Content -Encoding utf8 $SicCycle06Reference
node scripts/sic-battery-cycle06-reserve.mjs $SicCycle06Reference (Join-Path $SicCycle06Output 'reserve.json')
```

TypeScript et les 51 tests ciblés passent. La branche d’expérience est publiée sur GitHub. La continuité standard et la campagne historique ont été lancées sur le SHA moteur exact. La campagne des 107 contient SS01 à SS07, puis le catalogue historique. [Continuité du cycle 6](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/46283049559) · [Campagne historique du cycle 6](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/46283050254)
