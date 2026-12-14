# K.5 · Quelle expérience mérite d’être payée ?

[Chantier commun](../CHANTIER-COMMUN.md) · [Lecture des commandes de SS10](pressure.mjs) · [Comparatif apparié](switch.mjs) · [Départage par Inner Voice](../../../../src/sic/inner-voice-convention.ts)

## SS10 L2 · Une expérience qui coûte 24 gestes

Le [recalcul](pressure.json) lit les [reçus de RS-05G](../rs05g/replays.json). Tous les parcours ont les 46 mêmes commandes au début du niveau. Les trois expériences ont aussi le même préfixe jusqu’au geste 61, quand l’une des deux plaques est libérée. Chaque ligne inclut les commandes nécessaires jusqu’au crédit, après les 73 gestes du L1.

| Politique | Après ouverture | Total L2 | Depuis L1 | Surcoût | Effet de la seconde plaque seule observé |
|---|---:|---:|---:|---:|---|
| Passage immédiat | 15 | 61 | 134 | 0 | Non |
| Test puis undo | 39 | 85 | 158 | 24 | Oui |
| Test puis réparation physique | 68 | 114 | 187 | 53 | Oui |
| Test puis réinitialisation | 77 | 123 | 196 | 62 | Oui |

Une fois le test lancé, l’annulation économise 29 gestes face à la réparation physique. Avant le test, aucun gain de cette connaissance n’est établi sur la sortie en cours. Le [contrôle H](../rs05h/spatial.json) et le banc K.4 conservent le passage direct. Le retour à l’image précédente permet de récupérer la position. Le résultat du test reste attaché à l’expérience passée et à son circuit.

## Changement de convention après succès

Chaque essai entraîne une convention dans une première salle. Après un succès assorti d’une mesure discriminante, une deuxième salle est présentée sous deux conventions. Les images initiales sont identiques. Les candidats ont les mêmes moyens et la même limite de 12 gestes. Un souvenir compatible peut départager deux choix uniquement à nombre de succès et coût cumulé prévus égaux, sans augmenter le nombre d’annulations prévues. Les deux modèles restent ouverts au départ. Les décisions identiques réutilisent une seule trajectoire. Les autres sont menées séparément à leur terme.

| Série de laboratoire | Paires retenues | Premiers choix modifiés | Convention stable, témoin → mémoire | Convention changée, témoin → mémoire | Total |
|---|---:|---:|---:|---:|---:|
| [RLAI](RLAI.json) | 80/80 | 3 | 230 → 224 | 231 → 237 | 461 → 461 |
| [RSRV](RSRV.json) | 78/80 | 4 | 256 → 249 | 253 → 260 | 509 → 509 |

La règle a été enregistrée à `1b248d32e` avant le comparatif RSRV. Deux entraînements RSRV ne remplissent pas les deux conditions d’entrée. Les 316 essais retenus aboutissent au crédit dans les deux bras. Le réemploi transfère le coût vers les conventions inversées sans gain global. Sous inversion, 80 retours sur 80 et 77 sur 78 fournissent un contre-exemple lisible. La mémoire est révisée dès que le retour le permet.

Ces variantes utilisent la même famille de compartiments. La vérification sur une autre famille demande un nouveau contrat d’action. [K.6](../rs05k6/PROTOCOLE.md) examine le transfert d’un mouvement sur une autre interface. Son résultat ne peut pas établir le bénéfice d’un undo dans cette famille. Les chiffres ci-dessus ne justifient pas d’activer le départage par souvenir par défaut.