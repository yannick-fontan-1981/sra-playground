# AN517–528 · Réviser le modèle après chaque geste

Sur les 137 premiers niveaux, **six passages au niveau suivant** avec révision, trois avec le plan figé et trois avec le seul recalcul des positions. Le gain sur le plan figé se répartit entre trois mécanismes différents. ELAS est le seul ajout à l’union des résultats AN491 et AN514. Ces résultats concernent le banc natif autonome, sans SIC. Le joueur livré reste inchangé.

## Comparaison

[Protocole initial](AN517-PLAN.md) · [Résultats par jeu](AN528.json) · [Retraits et isolations des mécanismes](AN527.json) · [Substitutions](AN528-swaps.json).

Le banc AN505 apporte une calibration commune de 3 045 gestes avec 2 030 chargements et 274 vérifications. Un passage a déjà eu lieu en calibration sur REGN. La qualification compte séparément trois essais par jeu, chacun limité à huit gestes, avec retour à l’origine vérifiée. Les plans causaux scellés d’AN513 donnent la même première commande par essai aux variantes appariées. Les préfixes identiques doivent donner la même observation publique. Le cycle simple est un repère supplémentaire.

| Variante | Gestes | Niveaux 1 franchis | Jeux |
|---|---:|---:|---|
| Cycle simple AN514 | 3 265 | 3 | GRAV, ONDE, REGN |
| Plan causal figé AN514 | 3 261 | 3 | AS66, ONDE, REGN |
| Recalcul sur positions | 3 261 | 3 | AS66, ONDE, REGN |
| Avec fréquences de répétition seules | 3 254 | 4 | + GRAV sur le recalcul |
| Avec transitions observées seules | 3 235 | 4 | + ELAS |
| Avec révision spatiale seule | 3 260 | 4 | + COMB |
| Fréquences et transitions | 3 232 | 5 | + GRAV, ELAS |
| Révision complète oubliée entre essais | 3 247 | 3 | AS66, ONDE, REGN |
| Révision avec rappel exact, sans généralisation | 3 231 | 6 | AS66, COMB, ELAS, GRAV, ONDE, REGN |
| Révision complète | 3 231 | 6 | AS66, COMB, ELAS, GRAV, ONDE, REGN |

Sur les 35 jeux de réserve, la révision franchit COMB, GRAV et REGN, contre REGN pour le plan figé. Cette réserve, connue des campagnes antérieures, est exclue de l’induction inter-jeux. Les données d’un même jeu restent utilisables pendant ses trois essais. Aucun passage perdu face au plan figé, au recalcul ou au cycle. L’union du plan figé et de l’essai supplémentaire d’AN491 atteignait cinq jeux. On ne peut en déduire un record historique sur l’ensemble des niveaux.

## AN517–522 · Quand mettre en doute une prévision

[Diagnostic](AN517.json). Rejeu des 79 plans spatiaux en défaut sur 253 gestes. Les premières divergences comprennent 38 arrêts relatifs, 26 pertes de suivi, 8 erreurs d’amplitude et 7 de direction. Dans 20 des 26 pertes, le sujet reste reconnaissable. Un chevauchement de rectangles prédit accompagne 20 pertes, mais aussi 20 arrêts. Cela ne suffit pas à identifier la cause physique.

[Induction](AN522.json). Après dédoublonnage et retrait des gestes initiaux déjà mesurés, 118 observations, dont 101 lisibles. La règle apprise hors famille obtient 57 prévisions exactes contre 66 pour la translation et 25 pour l’arrêt systématique. Trois alertes de perte sur six sont justes. La confiance de ce filtre sert seulement à ordonner des possibilités. Elle ne suffit pas à éliminer une commande.

## AN523–525 · Boucle opérationnelle

1. [WorldRevision](../../../../../src/gsa/world-feedback.mjs) relit l’image courante, les actions autorisées et le budget. Pour une rencontre spatiale, MotionTree retrouve le sujet et la cible. Le déplacement relatif attendu est la différence de leurs deux vecteurs. Une signature ambiguë suspend cette prévision. Le retour de deux signatures uniques autorise une reprise sans certifier leur identité physique.
2. [LocalMotion](../../../../../src/gsa/motion-journal.mjs) conserve les observations par couple, commande et scène. Le graphe de justification Beliefs permet de retirer la justification remplacée. Si une mesure contredit la loi initiale, le moteur cherche un ou deux prédicats qui distinguent ce contexte des exemples incompatibles. Une contradiction retire l’exception. Une observation exacte de la scène prime sur les exceptions, qui doivent s’accorder entre elles.
3. Pour chaque nouvelle décision, le moteur recalcule une rencontre avec `meet` à partir des positions mesurées et du budget restant lorsque les objets sont liés. Pour tous les plans, il classe les commandes légales en tenant compte des répétitions, des boucles observées et des transitions productives. Deux suites différentes après une même commande et un même état visible suspendent la conclusion de boucle certaine.
4. La réponse native au geste devient l’entrée de la décision suivante. Le moteur enregistre 64 suspensions, 29 reprises de liaison et 7 contradictions de transition. Aucun identifiant de jeu ne sélectionne une règle. Le modèle local est isolé entre jeux.

## AN526–528 · Contribution mesurée

Sur 501 prévisions spatiales du parcours adaptatif, 459 déplacements relatifs sont mesurables. La comparaison applique les deux prévisions aux **mêmes gestes effectivement joués**. Les 42 cas illisibles restent à part.

| Source sur ce parcours | Mesurables | Translation initiale exacte | Révision exacte |
|---|---:|---:|---:|
| Scène déjà mesurée, calibration incluse | 166 | 145 | 166 |
| Condition appliquée à une autre scène | 41 | 1 | 33 |
| Loi inchangée | 252 | 152 | 152 |
| Ensemble | 459 | 298 | 351 |

Le témoin « toujours immobile » obtient 137 réponses exactes. Sur la réserve, 111 sur 141 contre 94. Parmi les 33 succès par condition, 28 sont des arrêts relatifs et cinq des mouvements. Sur la réserve, les 15 succès sur 20 applications de conditions sont tous des arrêts. La généralisation des mouvements reste faible.

À état courant égal, désactiver la révision changerait 653 choix sur 115 jeux. En jouant réellement les deux variantes, 268 des 411 parcours diffèrent. Ces changements ne valent pas tous progrès.

Les six passages sont reproduits au compteur natif. Sur 136 substitutions légales d’un seul geste à suffixe conservé, 55 préservent le passage. Les trois gains ont chacun un geste pour lequel revenir à la commande proposée sans révision fait échouer cette séquence.

| Jeu | Essai | Commandes natives | Geste remplacé | Mécanisme suffisant sur ce banc |
|---|---:|---|---|---|
| COMB | 2 | 3 1 1 2 1 | 3e, 1 remplacé par 2 | Révision spatiale |
| ELAS | 2 | 1 5 5 5 1 | 5e, 1 remplacé par 5 | Transitions |
| GRAV | 3 | 1 1 1 4 1 | 4e, 4 remplacé par 1 | Répétitions |

Sur COMB, le premier essai perd le suivi après la commande 2. Quand cette scène revient, le moteur retire ce mouvement du plan et préfère 1. Le déplacement relatif mesuré est pourtant opposé à la prévision. D’autres substitutions peuvent aussi réussir. Le test établit une dépendance du parcours joué à ce choix, sans prouver une solution unique.

**Limite décisive.** Un dernier témoin conserve les mesures exactes, y compris les pertes de suivi, et efface les conditions induites avant chaque décision. Il retrouve les six passages. La généralisation modifie au moins un parcours sur DIM2, G50T, GRAV, HDL3 et ZIPP. Son gain net est nul en niveaux sur ce banc. Le bénéfice prédictif ne suffit donc pas à lui attribuer les passages.

## Reproduction

La suite d’intégration compte 388 tests réussis, sans échec ni omission. Depuis ce dossier sous Node 24, avec le corpus natif du banc AN505 et les dépendances du dépôt, les commandes sans `--write` vérifient les résultats conservés.

```powershell
node an517.mjs
node an522.mjs
foreach ($i in 0..2) {
  node an526.mjs --part=$i
  node an526.mjs --part=$i --ablate
  node an526.mjs --part=$i --recall
}
node an528-swaps.mjs
node an527.mjs
node an528.mjs
node --test --test-concurrency=2 "*.test.mjs"
```

## Reprise

AN529–540 proposés. Conserver le rappel exact comme témoin fort. Distinguer les rencontres où la commande cesse de fonctionner des changements de rôle et des pertes de suivi. Quand deux modèles prédisent des mouvements différents, choisir une action qui les départage puis réévaluer le but. Mesurer séparément les prédictions de mouvements non nuls en scène nouvelle, les passages supplémentaires et les régressions. Garder les mêmes budgets avant de tester un horizon plus long sur les 131 premiers niveaux restants.
