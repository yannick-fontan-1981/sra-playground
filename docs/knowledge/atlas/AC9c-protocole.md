# AC9c · Recomposer les fonctions, réviser un trajet

[Plan général](AC9-plan.md) · [Constat précédent](AC9b.md) · [Examinateur](../../../scripts/knowledge/atlas/evolution.mjs)

Les dix départs ont déjà servi au développement. Le gel concerne ici la répétition et les comparaisons par retrait. Aucun de ces essais ne fournit de confirmation indépendante.

## Deux questions ouvertes dans la représentation

**Quelles fonctions peuvent coexister ?** Quand deux acteurs ont chacun cinq explications possibles, les essayer rang par rang couvre les cinq explications de chaque acteur. Il reste jusqu’à vingt couples jamais envisagés. Le modèle compare sa table d’essais à ses projections. Si une combinaison manque, il cherche une attribution de fonctions distinctes compatible avec les alternatives encore vivantes. Il ajoute un essai après le premier échec. La différence des fonctions est une conjecture révisable. Des acteurs peuvent obéir à la même loi.

Le projet complet et une investigation peuvent l’un et l’autre employer cette attribution. Sur le geste décidé, la prédiction inclut toujours les lois concurrentes. Le modèle réserve des moyens pour provoquer un changement de condition et exploiter la réponse. Une mesure dédiée est écartée si l’on ne peut plus former de projet avec le résultat.

**Que reste-t-il du projet quand le modèle change ?** Après un lien découvert ou une révision physique, une prévision locale réussie ne justifie pas la fin du plan. Le modèle garde l’ancienne projection du trajet complet. Il projette le suffixe dans le nouveau monde, à condition que le geste soit le sien, son effet attendu, le référentiel stable et le coût encore disponible. Il vérifie les lois requises, les risques, l’absence d’arrivée prématurée et la satisfaction finale. En cas d’échec ou de doute il abandonne cette justification. La vérification consomme une recherche, un développement et une transition par pas vérifié.

Le besoin exprimé est de savoir quelle conclusion doit être reconstruite. La [requête](../../../src/gsa/knowledge/atlas/commitments.mjs) ne demande pas la liste de ses prémisses modifiées. Le moteur retrouve par l’index une méthode intermédiaire qui compare les appuis, puis une autre qui teste les voies de preuve restantes. L’alternative expérimentale plus souple accepte aussi une trajectoire différente si les quatre engagements restent satisfaits.

## Répétition et témoins

Le contrat public, les plafonds, les exclusions et les deux groupes de départs sont ceux de [la première comparaison](AC9b-protocole.md). Le lecteur n’apprend ni le groupe ni l’identité du jeu. Les 32 branches sont communes à la décision et à son retour. Le temps de consultation intervenu pendant la recherche physique est réaffecté à la consultation. Le coût des simulations reste publié.

La [politique](../../../scripts/knowledge/atlas/evolution.mjs) est explicite. L’appel sans options conserve le comportement AC9b. L’examinateur vérifie les empreintes antérieures des témoins et toutes les décisions de cette édition précédente, y compris les révisions. Les trois contrôles portant sur une même politique ont chacun leur nouveau rejeu natif.

- Le calcul local dispose des mêmes hypothèses et procédés. Il implémente chaque calcul lui-même. Contrôler les valeurs, engagements, révisions et gestes.
- Une nouvelle instance par crédit doit reproduire toutes les décisions. Quand le proposant habituel joue, l’observateur doit laisser les gestes et les vérifications de ce tiers inchangés.
- Refaire la mesure pour chaque hypothèse de mouvement, puis répéter tous les tests d’accès même sur un déplacement réversible entre deux sites de même composante. Ces deux retraits d’optimisation doivent conserver les conséquences et tous les gestes.

Les autres comparaisons isolent les lois figées, l’abandon systématique ou la poursuite sans revérification sur découverte, la preuve alternative, le retrait individuel des deux méthodes de révision, l’essai des combinaisons alignées seules, le retrait individuel des deux calculs d’affectation, la réutilisation de l’affectation pour l’enquête, la réserve et l’utilité d’une mesure lorsque la recherche est épuisée. La liste des interventions est exécutable. Une modification simultanée de plusieurs effets n’autorise aucune addition des gains.

```powershell
node --test --test-concurrency=1 tests/knowledge/atlas/*.test.mjs
node scripts/knowledge/atlas/evolution.mjs diagnostics AC9c-diagnostics.json.gz
node scripts/knowledge/atlas/evolution.mjs transfer AC9c-transfer.json.gz
node --expose-gc scripts/knowledge/atlas/overhead.mjs AC9c-alternance.json AC9c
node scripts/knowledge/atlas/verify-evolution.mjs
```

Les fichiers doivent être neufs. La mesure alterne deux exécutions par méthode pour chacun des dix diagnostics et équilibre la position de départ entre les deux méthodes. Le [premier relevé](AC9c-temps.json) à la révision 91f400a25 inversait une seule fois l’ordre de départ. Il est conservé avec sa correction. Le vérificateur relit les rapports publiés dans ce répertoire, y compris le premier chronométrage. Les temps à froid, coûts de recherche, dépassements et tailles de processus sont conservés, même si la cible de 2 ms est dépassée.
