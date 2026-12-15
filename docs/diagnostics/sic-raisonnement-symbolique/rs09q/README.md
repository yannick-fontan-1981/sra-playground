# RS-09Q · Ce qu’il faut conserver pour terminer une suite

Le [protocole](PROTOCOLE.md) distingue C04, la conservation d’une propriété, C18, la compensation entre deux quantités, et P13, la réserve qu’exige une suite. L’opération [commune](../../../../src/sic/inner-voice-reserves.ts) est utilisée pendant la décision. Elle remplace le classement direct des routes de recrutement et détermine jusqu’où engager une suite de transferts.

## Résultats natifs

Même mode SIC actif depuis L1, une session et un seul travailleur par jeu. Moteur `4e9ac3fd75d4cb5d2bbe729eb534fc6b7cbc497d`, référence `06eee9b9aede30df9666006a39d6e04581a64dba`. Les [parcours](parcours.json) conservent les commandes, les effets physiques et les empreintes par niveau. Aucun retour arrière ni redémarrage.

| Jeu | Gestes par niveau | Total avant et après | Décisions avant → après |
|---|---|---|---|
| SB26 | 9, 15, 15, 15, 17, 19, 17, 17 | 124 | 124 → 44 |
| RECR | 3, 6, 8, 9, 12, 15 | 53 | 53 → 53 |

**SB26.** L’[estimation précédente](avant.json) prévoyait 44 décisions sur les images publiques. L1 commence par une sélection puis une pose. Dès le troisième geste, la disponibilité par marque, la compensation et les deux effets déjà observés justifient six clics. Le contrôle physique reste obligatoire à chaque geste. Une liaison avec une séquence secondaire demande ses propres preuves. Les témoins de commande restent locaux au niveau. Il n’y a donc pas de démonstration d’apprentissage persistant de cette interface entre niveaux.

Dix séries de 2 à 14 clics libèrent 80 gestes après le premier. Les [tickets](tickets.jsonl) attestent le point contrôlé, le résultat de chaque geste et la clôture. Les 45 sélections suivies d’une pose dans la même décision restent distinctes des 58 poses vérifiées. Huit poses traitent un besoin multiple du même symbole. Les huit validations finales sont séparées.

**Retraits à décision constante.** Sur chacune des dix ouvertures, retirer C04, retirer C18, retirer les preuves des opérations ou enlever la dernière unité du budget réduit la suite à son premier clic. Le manque de budget porte précisément sur la validation finale. Dans chaque retrait il reste zéro des 80 gestes engagés au-delà du premier. Ces nombres décrivent les mêmes gestes. Le retrait est local, sans simulation de campagne alternative. Aucune préférence entre premiers clics ni aucun crédit nouveau ne peut être attribué à C18 seule.

**RECR.** Sur 39 des 53 décisions, 1 240 routes complètes sont classées à partir des ressources restantes. Le [lecteur](observer.mjs) compare au moment du choix les routes classées et les ex æquo à l’ancien ordre par coût puis survivants. Concordance intégrale. Les 14 autres commandes relèvent d’autres décisions. Sur les 17 affectations, 15 ont trois premières commandes au même coût et une seule après comparaison des survivants. Ne retenir que le coût et prendre la première dans l’ordre du générateur changerait neuf choix locaux. Cette comparaison ne représente pas neuf erreurs de l’ancien moteur, qui disposait déjà des survivants. La compensation immédiate est identique entre ces commandes. La file garde son ordre et son type. Le quota reste vérifiable dans la même phase six fois. Les onze passages en salle suivante laissent le débit réel indéterminé, comme dans [08A](../rs08a/README.md).

## Ce que l’explication permet de transférer

Pour chaque ressource, remonter la suite depuis la fin. Avant une étape, il faut pouvoir payer sa consommation et couvrir ce qui manquera après la restitution, y compris le minimum à conserver. Les réserves appartiennent à une seule suite. Le calcul dans le sens de l’exécution indique la première obligation compromise, avant ou après le mouvement. Une ressource inconnue interdit une affirmation de suffisance.

La [lecture des jetons](../../../../src/sic/slot-reserves.ts) demande une prévision C04 ancrée sur chaque jeton nécessaire et une compensation C18. La [lecture de la file](../../../../src/sic/queue-reserves.ts) garde les positions, attend le passage qui rétablit le quota et préserve au moins un survivant. L’anticipation des rencontres et la reconnaissance visuelle restent propres aux adaptateurs. Les nombres de marques nécessaires et disponibles alimentent l’explication du choix. Ce travail ne valide pas la composition linguistique complète du Resolution Summary.

## Reproduction

Depuis la racine, `node docs/diagnostics/sic-raisonnement-symbolique/rs09q/avant.mjs` puis `node docs/diagnostics/sic-raisonnement-symbolique/rs09q/verifier.mjs` vérifient le témoin, les [mesures](mesures.json), les coupures et les retours sur les images publiques. Les 116 clics confrontés à un écran inchangé interrompent la suite. Les 80 continuations refusent l’image précédente et un changement de niveau. Deux transferts construits changent marques, géométrie, positions et commande de validation. Une source ambiguë suspend la sélection et un type manquant interdit la série.

Le premier essai sur chaque jeu a exposé un champ absent encodé par une valeur indéfinie. Le test du graphe natif reproduit le défaut avant correction. Les deux essais complets ont été effectués après correction. Typage et 706 tests ciblés réussis. Le contrat de continuité protège désormais les huit niveaux de SB26 avec leurs proportions constatées et leurs plafonds d’origine. Contrôle sur 30 fichiers, 31 jeux et 202 niveaux, avec réemploi des témoins et sans campagne générale sur ce SHA.

La suite examine P26 quand une prédiction de déplacement est démentie alors qu’une autre explique le retour.
