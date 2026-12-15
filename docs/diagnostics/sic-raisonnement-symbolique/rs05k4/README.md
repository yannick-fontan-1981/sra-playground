# K.4 · Rechercher une suite réalisable

[Chantier](../CHANTIER-COMMUN.md) · [Mesures par niveau](niveaux.csv) · [Empreintes, tickets et retraits](native.json) · [Recherche commune](../../../../src/sic/inner-voice-viability.ts)

## Deux crédits supplémentaires au banc natif

Le [pilote expérimental](native.mjs) rattache les lecteurs publics des [appuis](../rs04/ss10/construction.mjs) et des [échanges par réflexion](../rs04/ss11/adaptateur.mjs) au moteur natif. Les deux lecteurs sont disponibles sur chaque jeu. Le choix dépend des objets visibles et des effets retenus. La recherche K.4 construit la suite. SIC conserve l’autorité, le contrôle des gestes et des retours. Aucun plan enregistré n’est donné au pilote. Le raccordement est chargé par le banc Node. Le moteur du site reste inchangé.

Les sept parties commencent au L1, avec un worker et mémoire continue. Les plafonds portent sur les actions. Les gestes comprennent les contrôles. SS10 et SS11 ont chacun un témoin avec le même raccordement et la recherche retirée. Les autres jeux réutilisent les [témoins de K.3a](../rs05k3/levels.json). Le total passe de **19 à 21 crédits**. Les pilotes historiques avaient déjà établi la faisabilité des deux niveaux. Le gain concerne leur récupération dans le même banc, avec la stratégie de passage direct du L2.

| Jeu | Plafond | Crédits témoin → K.4 | Gestes par niveau crédité | Premier arrêt |
|---|---:|---:|---|---|
| SS10 | 160 | 7 → 8 | 73, 61, 62, 41, 18, 73, 82, 153 | Terminé en 563, dont une reprise au L4 |
| SS11 | 240 | 5 → 6 | 63, 29, 17, 31, 40, 34 | L7 après 240 actions et une reprise |
| SS12 | 240 | 0 → 0 | — | L1 après 240 actions et une annulation |
| SS13 | 240 | 0 → 0 | — | L1 après 240 actions et une reprise |
| SS14 | 240 | 1 → 1 | 188 | L2 après 240 actions |
| SS15 | 240 | 0 → 0 | — | L1 après 240 actions |
| PRSM | 150 | 6 → 6 | 4, 4, 4, 4, 7, 5 | Terminé en 28 |

SS10 conserve les sept premières empreintes de partie et de plans. Le pilote exige un plafond supérieur aux 150 actions historiques. À 160, le retrait de la recherche fait échouer L8. SS11 conserve les cinq premières empreintes. Son sixième crédit arrive au geste 214. Sans recherche, arrêt au L6. Les cinq autres jeux conservent leur trajectoire et ne déclenchent aucune des deux recherches. Ce retrait établit l’apport du planificateur dans ce montage. Il ne mesure pas séparément les parts de chaque cohérence, de l’arbitrage et de la reconnaissance héritée de RS-04.

## Contrôles de mécanisme

Le [banc de projection](relay.mjs) utilise les [vues SS10](SS10.json) et [SS11](SS11.json) dont le départ est contrôlé par l’empreinte d’une observation de l’ancien pilote. Il reprend les rôles vérifiés et les classements de RS-04. Les commandes projetées sont reconstruites et vérifiées à partir des transitions publiques du modèle. [Résultats](relay.json).

- SS10 engage des ressources sur cinq appuis successifs. Le guidage développe 18 986 états après 347 610 projections de préparation, soit 366 596 états comptés. Le plafond de 150 ne livre aucun témoin. La recherche libre échoue aussi à 160 avec une largeur de 128 puis avec une largeur de 2 048 et un plafond de 397 610 états. Les limites de largeur et de coût empêchent de conclure à une impossibilité.
- SS11 doit utiliser un appui et maintenir une autre charge sur un contact. La réflexion fournit une autre façon d’atteindre ce contact. Le guidage développe 5 856 états, contre 45 599 sans témoin pour la distance aux seuls buts. Le geste projeté en premier est la réflexion.
- Les deux recherches guidées perdent le témoin si le budget s’arrête une extraction avant la découverte. La mesure des états ignore les différences de temps par projection. La réussite sur le banc natif est contrôlée séparément.

Sur [80 paires simulées de RSRV](stock.json), la [même recherche](../../../../src/sic/inner-voice-stock.ts) doit produire une commande initiale commune. Chaque suite est sélectionnée sur le résultat visible. Le premier clic est payé et ses effets physiques sont conservés. Le [banc](stock.mjs) vérifie les deux trajectoires dans le jeu de laboratoire. Avec 96 états, largeur 4 et plafond 8, les deux méthodes trouvent 72 paires gagnantes, aucune régression ni nouvelle paire, 477 gestes par méthode. Le contrôle des réserves réduit les états développés de 6 657 à 5 488. Le lecteur laisse de côté les ouvertures non discriminantes qui ne terminent pas la partie. Les huit autres paires restent sans témoin. [K.5](../rs05k5/README.md) mesure séparément la valeur du souvenir.

## Reproduction

Code des parcours `e2e84b24d`. Les têtes successives des reçus sont consignées par partie. Les ajouts K.5 et K.6 n’entrent pas dans le chemin exécuté. Le branchement complémentaire pour le comparatif des 111 jeux ne s’applique qu’au script chronologique. Les empreintes du fichier de départ de K.3 sont communes, les options du préchargement font partie du protocole et sont à contrôler séparément.

```powershell
$root = 'docs/diagnostics/sic-raisonnement-symbolique'
$k = "$root/rs05k4"
node "$k/relay.mjs"
node "$k/stock.mjs" RSRV
$env:EXTRA_TEN = '1'
$env:NO_VIABILITY = '0'
node --import "./$k/native.mjs" "$root/rs05k3/levels.mjs" .sic-iv08/k4 observe SS10
$env:NO_VIABILITY = '1'
node --import "./$k/native.mjs" "$root/rs05k3/levels.mjs" .sic-iv08/k4-cut observe SS10
node "$k/compare-native.mjs" .sic-iv08
node "$k/table.mjs"
```

Exemple SS10 pour les seuls reçus manquants. Le comparateur attend sept candidats et les deux retraits. La variable de plafond ne change que SS10. Le tableau se régénère depuis le reçu compact du dépôt.