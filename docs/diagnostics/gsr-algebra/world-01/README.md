# World 01 — Comparer des suites d'actions à l'échelle de l'objectif

**SS18, La Galerie Résonante, passe de 0 à 1 niveau résolu sur 8.** Le premier niveau est crédité en 41 gestes. Le deuxième reste bloqué après 240 gestes. [Capture du lecteur](SS18-L2.png) · [Résultats et empreintes](results.json) · [Comparaison précédente](../sic-01/README.md)

## Ce qui a changé

Dans la tentative précédente, un bloc arrivait sur un repère. Le dessin combiné conservait le centre du bloc et des éléments de son contour. Le lecteur simplifié perdait son identité. En outre, la pièce suivante déplaçait des voisins à distance et pouvait annuler son propre progrès.

Le [lecteur de mouvement](../../../../src/sic/motion-study.ts) de SIC suit déjà les positions des acteurs et des charges, y compris sous un dessin superposé. Les [modèles de mouvement](../../../../src/sic/visible-motion-experiments.ts) et le [simulateur de transitions](../../../../src/sic/observed-relay-plan.ts) existaient aussi. L'accès à cette famille supposait auparavant certaines surfaces, portes ou réflexions. Sur un plateau simple à pièces sélectionnables, le moteur teste désormais si une composante contenant des cibles manque de pièces tant que les charges restent fixes. Ce déficit justifie de simuler un changement de répartition. Si la marche libre suffit au regard de ce test, le routage habituel reste prioritaire.

Le [nouveau calcul](../../../../src/sic/algebra/goal-continuations.ts) conserve pour chaque hypothèse les positions de toutes les pièces et charges. Il simule des suites avec le même rôle pour une pièce donnée. Les résultats prédits servent à classer les suites. Seuls les retours des commandes exécutées révisent les rôles.

## Comment une suite est jugée pertinente

Pour un préfixe P et sa scène simulée, le moteur minimise dans l'ordre les deux valeurs suivantes.

1. Le nombre de cibles encore libres simultanément. Une étape peut s'éloigner d'une cible, déplacer plusieurs objets ou perdre une position avant de rétablir une meilleure couverture.
2. À couverture égale, le nombre de commandes, sélections comprises, augmenté d'une estimation du trajet restant et d'une pénalité d'incertitude.

L'estimation utilise un couplage de coût minimal entre pièces et cibles sur le sol observé. Chaque cible est attribuée à une pièce distincte. Cette estimation ignore des interactions et peut surestimer un trajet avec échanges. La pénalité d'un segment est log₂(N/K), où N rôles restent possibles pour la pièce et K prédisent toute la séquence de poses. Diviser par deux le nombre de modèles compatibles coûte donc l'équivalent d'un geste. Cette pondération est heuristique. Elle ne donne aucune probabilité calibrée de victoire.

La recherche garde jusqu'à huit suites par étape, avec au plus 700 états examinés par rôle et pièce dans une recherche locale et 90 000 développements au total par planification. Elle privilégie un premier trajet par destination et par rôle. Elle peut rater des solutions qui exigent des configurations intermédiaires différentes ou un détour durable sans gain de couverture. Le moteur natif limite le préfixe exposé à 16 commandes, vérifie les retours et interrompt une prévision contredite.

## Vérification

| Essai depuis le niveau 1 | Résultat |
|---|---|
| SIC de référence, puis ancienne politique GSA | 0/8 après 240 gestes dans chaque essai |
| Lecteur de mouvement seul avec sa contrainte d'entrée relâchée | 0/8 après 240 gestes |
| Nouvelle recherche dans le moteur natif | 1/8 en 41 gestes, puis blocage au niveau 2 |
| Lecteur local, mode SIC, Run to next level | Level completed, 41 gestes, niveau 2 affiché |
| Lecteur local, mode SIC, Solve All | Passage au niveau 2 constaté, arrêt manuel du contrôle après ce passage |

Dans le parcours gagnant, les retours distinguent l'entraînement collectif au geste 8, l'échange au geste 11 et la poussée au geste 30. Les deux premiers repères sont occupés aux gestes 17 et 26. Le dernier geste est validé par le crédit officiel. La trace contient cinq séries de plusieurs gestes, de longueurs 6, 2, 6, 2 et 11. Aucun identifiant de jeu, numéro de niveau, pigment, trajet témoin ou position particulière n'intervient dans la nouvelle décision.

Le parcours complet a été mesuré au commit `f939b2c36`. Après restriction de l'activation et ajout de la révision locale, le niveau 1 a été rejoué sur `206afb0a8`. Les empreintes des actions et des retours de ce niveau sont identiques. Les deux contrôles du lecteur ont été refaits sur cette dernière version. Le niveau 2 introduit plusieurs portes et commandes liées. Le test de couverture du plateau simple ne suffit pas à organiser leur ouverture.

Les [tests de transfert](../../../../tests/gsr-algebra-goal-continuations.test.ts) font varier le pas de grille, l'orientation, les commandes, les couleurs et les positions. Dans les deux scènes, une pièce peut prendre une cible proche en un geste mais elle est seule capable de libérer le chemin de l'autre. Le calcul réserve cette pièce pour la poussée et termine la projection en cinq gestes, sélection comprise. Les contrôles couvrent aussi une identité ambiguë, une lecture manquante et un échange inattendu qui révise un seul rôle.

Les premiers niveaux de HDL3 (29 gestes), SS13 (49) et SS15 (45) conservent leurs empreintes antérieures. PRSM passe le premier niveau en 4 gestes. Ces essais contrôlent les autres mécanismes. Sur les 31 ouvertures natives examinées hors passerelle historique, seule SS18 déclenche la nouvelle recherche. Le gain en jeu réel est établi sur un seul niveau. Les 260 tests ciblés passent. Le contrôle global en réutilisation seule s'arrête faute de preuve compatible WA30.

## Rejouer

Avec Node 24, en partant de la racine du dépôt et avec un chemin de sortie neuf, les plafonds du banc initial sont obtenus à partir d'une référence de 210 commandes pour chacun des huit niveaux.

```powershell
$dir = New-Item -ItemType Directory -Path (Join-Path ([IO.Path]::GetTempPath()) ([guid]::NewGuid().ToString()))
$env:SIC_REPLAY_REFERENCES = Join-Path $dir.FullName 'references.json'
@{ SS18 = @(1..8 | ForEach-Object { @{ actions = 210; source = 'RS-04 SS12-25 cap' } }) } | ConvertTo-Json -Depth 4 | Set-Content -Encoding utf8NoBOM $env:SIC_REPLAY_REFERENCES
node scripts/check-sic-chronological.mjs SS18 8 (Join-Path $dir.FullName 'SS18') 1 sic
node --test tests/gsr-algebra-goal-continuations.test.ts
```

Pour contrôler le premier niveau dans l'interface, ouvrir SS18 au niveau 1, sélectionner SRA Agent puis Run to next level. Le banc de diagnostic précédent reste hors de ce parcours.
