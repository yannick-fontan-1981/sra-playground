# RS-09Z · Décider à nouveau quand le retour apporte une information

[Hypothèse annoncée](PROTOCOLE.md) · [Mesures et retraits](parcours.json) · [196 tickets de placement](VOIS.jsonl) · [Contrôle reproductible](verify.mjs) · [Inventaire des 28 cohérences et des 32 principes](../rs09j/INVENTAIRE.md)

Le [calcul commun P31](../../../../src/sic/inner-voice-progress.ts) reçoit une prédiction, le retour, les obligations avant et après, ainsi que les observations antérieures disponibles **au moment de décider**. Il distingue trois questions. L’effet prévu a-t-il eu lieu ? L’un des objectifs mesurables a-t-il avancé ou reculé ? La réponse était-elle déjà connue pour cette relation ? Une conséquence confirmée peut ne rien apporter de neuf. Elle peut aussi être contradictoire avec un autre aspect du modèle.

## Ce qui change dans Inner Voice

En [placement](../../../../src/sic/population-progress.ts), chaque voisinage affecté est prévu avant le départ. L’apparence est prédite uniquement si la disposition autour du membre a déjà été observée. C24 relie la mesure au réemploi. C10 exige un acquis et une obligation restante du même objectif. Le mouvement prévu et le maintien de l’acquis sont vérifiés sur le retour physique avant de continuer. Il suffit d’une réponse inattendue, incomplète ou nouvelle pour demander une nouvelle décision.

Au [transfert de commande](../../../../src/sic/effect-usefulness.ts), le premier effet appris ne compte plus contre une destination revisitée sans bénéfice. Deux confirmations distinctes dans le même contexte et sur la même destination, sans arrivée utile, permettent de considérer une autre proposition justifiée. Le veto sur la progression, la preuve de reconnaissance et la comparaison des contextes restent indépendants. Une répétition relevant de P31 ne suffit donc pas à modifier le chemin.

## Coût et portée

| VOIS L6 en 71 gestes | Sélections | Décisions | Gestes dans la suite de la même décision | Déplacements dans la suite d’une sélection |
| --- | ---: | ---: | ---: | ---: |
| [09X](../rs09x/README.md) | 14 | 16 | 55 | 54 |
| [09Y](../rs09y/README.md) | 10 | 24 | 47 | 46 |
| 09Z | 10 | 13 | 58 | 53 |

Les six niveaux de VOIS conservent les gestes, les positions cliquées, les effets, les durées d’animation en images et les empreintes des parcours de 09Y. Le nombre de décisions passe de 74 à 61, dont une économisée en L3, une en L5 et onze en L6. Sur les 16 réponses mesurées ici, les gestes cumulés 59, 65 et 191 apportent une connaissance. Les treize autres dispensent de rouvrir le choix. À 191 le premier voisinage à quatre côtés est inconnu. Il interrompt la suite. À 192 une nouvelle décision reprend la même pièce et cite le retour de 191. Ce geste reste exclu des 58 continuations. La nouvelle disposition n’est pas testée une deuxième fois à 192.

Le [contrôle physique](../../../../scripts/sic-population-continuity.mjs) recalcule la présence des voisins pour chaque geste, confronte les prédictions aux positions et apparences mesurées, puis recherche les preuves **avant le début de la décision**. Les essais d’altération enlèvent la prédiction, ses sources, les obligations, le changement du voisin ou faussent son apparence sur les treize continuations. Trois retraits complémentaires portent sur l’acquisition et la reprise. Les 68 variantes sont rejetées.

**Évolution du critère de continuité.** La référence historique demande treize sélections suivies d’un déplacement sur quatorze clics. Un trajet à dix clics ne peut satisfaire ce critère. Le [contrôle](../../../../scripts/verify-sic-continuity.mjs) accepte aussi une économie de clics en L6 si, pour un coût au plus égal, la proportion de continuations augmente strictement, chaque clic après la calibration est suivi d’un mouvement vérifié et au plus un mouvement manquant est justifié par une reprise mesurée après découverte. Le seuil de 54 mouvements après sélection est atteint ici par 53 dans la même décision et une reprise documentée. L’ancien et le nouveau relevés passent séparément le contrôle des 202 niveaux.

## Deux parcours de transport depuis le premier niveau

| Terrain | Niveaux | Gestes | Décisions | Remises à zéro | Observations qualifiées par P31 |
| --- | ---: | ---: | ---: | ---: | --- |
| SS08 | 8 | 463 | 178 | 1 en L7 | une acquisition, cinq confirmations sans progrès immédiat |
| SS09 | 8 | 739 | 389 | 2 en L6 et L8 | une acquisition, seize confirmations sans progrès immédiat, une arrivée utile |

Sur SS08, le geste 12 établit la commande. Le geste 33, puis quatre autres gestes jusqu’au L7, réutilisent le même retour de L1. Le parcours est identique à 06M. Sur SS09, la première mesure vient du geste 11. Au 13, la relation est connue. Au 20, la première mesure ne compte plus parmi les répétitions sans bénéfice. Trois commandes changent, du geste 20 au 22. Le L1 reste à 133 gestes et 101 décisions avec deux clics de moins, 21 contre 23. L’intervention change 58 images avant commande et 15 signatures d’effet, toutes avant le geste 79. Le [contrôle natif limité à L1](sans-information.mjs) réintroduit seulement le comptage de la découverte initiale et retrouve l’intégralité des commandes, des effets et de l’empreinte de 06M. Au geste 739, dernier retour de L8, la preuve du geste 11 est toujours utilisée. L’arrivée atteint cette fois une cible. Malgré une commande connue, ce gain ne compte pas parmi les répétitions inutiles.

Les retraits locaux de C24 font perdre la reconnaissance des 34 confirmations sans gain. Retirer C10 fait perdre la justification des treize continuations de placement. Ces retraits locaux ne prédisent pas le résultat de parties entières. Le contrôle physique isolé de SS09 distingue le rôle de la nouveauté. Il ne prouve aucun crédit supplémentaire. Les relations visibles et les prévisions restent lues par deux modules différents. P31 partage leur évaluation. La composition de phrases à partir des faits n’est pas évaluée ici.

## Reproduction

Moteur `6f67556e7f61cb108f5bd519f39e3b0d9fd6407b`, mode SIC actif, un travailleur et plafonds historiques. [L’observateur](observer.mjs) accompagne les trois parcours et le contrôle L1. [L’archive](archive.mjs) compare les gestes et les retours à 09Y et 06M. [L’extracteur](tickets.mjs) rattache les mesures de VOIS aux tickets et aux empreintes successives. Les tests de typage, les 905 tests ciblés et les 14 tests du contrat physique passent. Relancer les retraits sans rejouer les niveaux avec `node docs/diagnostics/sic-raisonnement-symbolique/rs09z/verify.mjs`.
