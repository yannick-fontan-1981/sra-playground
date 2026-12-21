# AN217–288 · Première passe sur la modélisation du monde

**Le premier obstacle est de relier une perception à une conséquence vérifiable.** Un même élément peut être une pièce solidaire, une charge transportée ou un simple voisin. Ces hypothèses prédisent parfois le même mouvement. Il faut alors changer les circonstances, par exemple sortir le contenu de son récipient, puis comparer à nouveau.

[Plan détaillé](CHANTIER-ONTOLOGIE.md) · [14 familles](../../../../../src/gsa/world-families.mjs) · [Prévisions et révision](../../../../../src/gsa/world-contrast.mjs) · [Plans conditionnels](../../../../../src/gsa/world-branches.mjs) · [Tests](an288.test.mjs) · [Relecture des 137 jeux](AN288-transfer.json) · [443 contrats](AN288-contracts.json)

## Ce que le modèle permet de raconter et de vérifier

Dans un exemple hors grille, un livre se trouve dans une caisse sur un chariot. GSA reçoit ces liens comme hypothèses. Les positions sont mesurées le long d’un axe. Chaque liaison est supposée transmettre le mouvement en un pas de temps.

```text
Le chariot passe de 10 à 14 cm
├─ La caisse est solidaire du chariot → à t+1 elle passe de 13 à 17
│  ├─ La caisse transporte le livre → à t+2 il passe de 15 à 19
│  └─ Le cadre ne fait que délimiter une zone → le livre reste à 15
└─ La caisse est seulement voisine → elle reste à 13
   └─ Ce mouvement du chariot ne teste plus le transport du livre
```

Le programme propage la variation et l’heure à travers les liens. Il garde les branches concurrentes. Une correction du premier constat invalide les conclusions qui en dépendaient. Une mesure indépendante du livre peut être conservée sous sa propre source. Un cycle, une unité incompatible ou deux causes non isolées interrompent la propagation. Le graphe porte des hypothèses. L’arbre est le déroulement de leurs conséquences pour une intervention.

Dans un autre test, l’état caché d’une vanne change le moyen d’alimenter un réservoir. Un contrôle coûte deux pas. Selon la lecture, il faut ouvrir ou dériver, puis remplir et livrer. Avec cinq pas disponibles, chaque branche arrive au but. Avec quatre, le programme suspend le contrôle. Une réserve immédiatement disponible rend le contrôle inutile. Retirer chaque transition à tour de rôle vérifie la dépendance du plan. Le calcul suppose des transitions déterministes fournies, une lecture discriminante et un budget en pas. La recherche reprend `path` de GSA avec sa borne de 4 096 états. Une absence de plan trouvé reste indéterminée.

## État de la première passe

Les 72 numéros sont examinés par groupe de travail. La passe ajoute des expériences hors ligne et des modèles exécutables sur des données structurées. La dernière version qualifiée en décision reste [AN228c](AN228c-RAPPORT.md), 147/923 en autonomie contre 146 avant consolidation. Aucun gain supplémentaire n’est attribué à cette passe. Les nouvelles fonctions n’ont aucune autorité sur le joueur.

| Lots | Résultat vérifiable | Limite de portée |
|---|---|---|
| AN217–220 | Registre reconstruit, 57 modules, 443 contrats, 28 cohérences et sept schémas initiaux. Chargeur typé réutilisé. | Les 14 modèles additionnels utilisent un format de contraste distinct. |
| AN221–226 | [Noyau et suivi](AN228-RAPPORT.md), expérience de visite et [contrôle du détour](AN228c-RAPPORT.md). | Identité, découverte des délais et attribution causale partielles. |
| AN227–228 | Campagne native terminée et relectures vérifiées. | Un seul nouveau niveau autonome, TICT L2 plus long. |
| AN229–231 | Signature, partie, contenu et décalage temporel. Chaîne chariot → caisse → livre testée. | L’appariement et les instants sont fournis. Les fusions et occultations restent ouvertes. |
| AN232–234 | Adaptation d’un trajet, extinction d’une recherche, passage et commande. | La disponibilité de l’alternative et les conditions comparables sont supposées. |
| AN235–237 | Stock, transfert et compensation avec un témoin de même unité. | Débits unitaires et bilans exacts. Les pertes et les flux cachés restent à apprendre. |
| AN238–240 | Intervention isolée, complément et test dans les deux sens d’une implication. 14 exemples avec rival, absence de mesure, confusion et renommage. | Une compatibilité finie ne démontre aucune loi générale. Un renommage ne constitue pas un transfert de domaine. |
| AN241–243 | 28 déclencheurs reliés à une ou plusieurs questions, témoins et sondes d’origine conservés. | Correspondances proposées manuellement. Une question candidate peut manquer de mesures. |
| AN244–246 | 144 occurrences C12 en observation, 48 C25 sans relâchement accessible. C18 a deux occasions testées et trois liaisons indéterminées. | Aucune commande créée. Ces trois cohérences restent sans verdict. |
| AN247–249 | Prévisions divergentes et propagation temporelle bornée. | Les effets synchrones de plusieurs causes restent suspendus. |
| AN250–252 | Comparaison trajet direct, enquête et suspension sur le circuit d’eau. | Une seule bifurcation de décision et coût au pire cas. |
| AN253–255 | Journal sérialisable, restauration, conflits, rétraction de source et invalidation des dépendances via `Beliefs`. | Identifiants de preuves fournis. Persistance automatique entre parties à qualifier. |
| AN256–258 | Validation hors famille avec `KnowledgeTree`, contexte partagé ou permuté. | Les regroupements testés détériorent la prévision. |
| AN259–261 | Sélection entre trois enrichissements de contexte et une référence simple sur validation interne. | Aucun enrichissement retenu. Invention de concepts et généalogie ouvertes. |
| AN262–264 | Même filtre pour proposition humaine, LLM ou induite. Rejet des commandes et relations inconnues. | Seulement une sélection de principes connus, en attente. Extraction libre et distillation comparative à construire. |
| AN265–267 | Rapprochement des 443 contrats avec les appels natifs et le premier manque observable. | Typage complet des résultats et juges indépendants encore à documenter. |
| AN268–270 | Trois actions chaînées après mesure, préconditions numériques, inconnues et ablations. | Composition automatique des contrats hétérogènes ouverte. |
| AN271–273 | Le plan doit rester réalisable pour les deux résultats et améliorer le coût au pire cas. | Le banc ne mesure ni le risque réel ni le bénéfice à long terme. |
| AN274–276 | Diagnostics de mesure manquante, ambiguïté, unité, délai, accès et retour. Corrections isolées dans les tests. | Pas de diagnostic causal général du joueur. |
| AN277–279 | Jeux réservés par famille, renommage des entités, inventaire et circuit hors grille. | Pas de généralisation démontrée à des interfaces entièrement nouvelles. |
| AN280–282 | Doublon de preuve, sources opposées, rechargement et retrait d’une seule source testés. | Oubli adaptatif et consolidation durable ouverts. |
| AN283–285 | 8 722 décisions natives relues. [Mesure active antérieure](AN228c-games.csv) conservée. | Cette passe mesure des prévisions hors ligne. Une ablation active sera requise avant adoption. |
| AN286–288 | Résultats reconstruits, tests et priorités ci-dessous. | La qualification intégrale des 72 lots reste ouverte. |

## Résultat sur les traces natives

[Script de mesure](an288.mjs) · [Détail par jeu et cohérence](AN288-transfer.json) · [Niveaux et témoins](AN228c-levels.csv)

Sur 137 jeux, 37 430 occurrences de cohérence apparaissent avant décision, à raison d’une ligne par geste et par cohérence déclenchée. 20 630 sont différées, 3 484 sans liaison exploitable, 144 en observation, 48 sans commande de relâchement et 13 124 effectivement sondées. Plusieurs sondes peuvent partager un geste. On retient 9 204 sondes avec appui ou contradiction sans verdict opposé dans le même groupe. 5 353 sont positives. Les sept jeux sans sonde interprétable sont AMZE, MEMO, RLAI, RSRV, S5I5, SB26 et TN36.

L’essai prédit si le juge de cohérence donnera un appui sur un geste déjà choisi. Il exploite les 80 groupes de jeux de la campagne. Chaque groupe cible est exclu de l’apprentissage, y compris pour la sélection interne. Chaque famille d’origine émet un vote majoritaire par contexte. La probabilité est (1 + votes positifs) / (2 + votes positifs + votes négatifs). Faute de contexte précis, l’arbre remonte à la cohérence. Le score de Brier mesure l’erreur quadratique moyenne. Plus bas est meilleur.

| Modèle | Score |
|---|---:|
| Sans information, probabilité 0,5 | 0,25000 |
| Fréquence des autres groupes | 0,24375 |
| Cohérence seule | **0,08534** |
| Avec type de commande | 0,08592 |
| Avec type de commande et cohérences partageant le premier argument | 0,08792 |
| Avec type de commande et familles de sens de ces voisines | 0,08821 |
| Même variante avec rotation des voisinages à cohérence et commande comparables | 0,08727 |
| Sélection interne | 0,08534 |

La sélection réserve un groupe d’apprentissage sur quatre et exige une diminution supérieure à un point de somme des erreurs quadratiques par cohérence. Les 1 152 sélections conservent le modèle simple. La variante par familles de sens améliore le score dans 35 jeux et le dégrade dans 95. À poids identique par jeu, elle obtient 0,09182 contre 0,08790. Les plus gros surcoûts cumulés touchent C24, C15 et C20.

Les codes de cohérence sont souvent fortement associés à un verdict. C11, C15 et C24 concentrent 7 085 des 9 204 essais. Cette fréquence donne un témoin exigeant. Le partage d’un argument ne décrit ni le sens causal du lien ni la condition qui doit rester vraie. La comparaison ne permet pas de rejeter l’analogie structurelle en général. Elle justifie de laisser ce classement hors du pilote. Le score des sondes ne se compare pas directement au score des changements visuels d’AN228c.

### Couverture réellement observable

Les familles ci-dessous sont suggérées par une cohérence. Les colonnes mesurent les occasions d’investigation et les verdicts du juge historique. Aucune ne compte comme validation native du modèle correspondant. Une cohérence peut suggérer plusieurs familles.

| Famille | Jeux concernés | Sondes | Sondes interprétables |
|---|---:|---:|---:|
| Objet et propriété | 86 | 942 | 578 |
| Partie et ensemble | 3 | 324 | 79 |
| Contenant et contenu | 54 | 409 | 289 |
| Espace et temps | 46 | 4 | 1 |
| Acteur et intention | 11 | 16 | 16 |
| Besoin et finalité | 3 | 158 | 110 |
| Obstacle et passage | 132 | 2167 | 98 |
| Outil et mécanisme | 136 | 2090 | 2060 |
| Ressource et usage | 107 | 2567 | 2455 |
| Transformation et conservation | 86 | 544 | 297 |
| Équilibre et compensation | 8 | 2 | 0 |
| Cause et conséquence | 136 | 4825 | 4726 |
| Correspondance et complément | 137 | 1623 | 1012 |
| Condition et résultat | 3 | 560 | 190 |

Sur les [443 contrats](AN288-contracts.json), 333 sans entrée compatible dans ces traces, 54 compatibles sans routage, 11 mobilisés seulement après décision ou en évaluation et 45 avant décision. Les 56 effectivement appelés sont inchangés. Les associations avec une divergence ne mesurent pas l’effet propre d’une capacité. Le rôle des 57 modules reste à mesurer séparément.

## Reproduire et poursuivre

Avec Node 24 depuis ce répertoire, `node an217.mjs` compare le registre aux sources. `node --test an288.test.mjs` vérifie 19 tests. `node an288.mjs` reconstruit les deux fichiers de résultats depuis le reçu natif et le bilan AN228c et exige l’égalité avec les fichiers versionnés. L’option `--write` les régénère. Dans la suite d’intégration, 267 tests passent. Le contrôle TypeScript du dépôt passe également.

1. **Perception et liaison.** Produire les entrées du graphe depuis des trajectoires observées, avec unités, identités concurrentes et référence comparable. Distinguer un ensemble solidaire, un contenu transporté et un voisin par une séparation suivie d’un nouveau mouvement.
2. **Épreuve de transfert.** Retirer les noms, changer le repère et l’interface. Réserver des familles entières. Mesurer l’erreur et l’abstention sur la conséquence physique, avec permutation des relations et comparaison à la cohérence seule.
3. **Révision et action.** Rétracter les branches infirmées, préserver les mesures indépendantes et vérifier si la réponse change réellement la suite. Qualifier ensuite le choix actif sur les 137 jeux face à AN228c. Le nombre de niveaux sert de garde-fou.
