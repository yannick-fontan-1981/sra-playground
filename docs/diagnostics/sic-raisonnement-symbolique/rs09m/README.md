# RS-09M · Arbitrer entre attendre et faire un détour

[Protocole](PROTOCOLE.md) · [Mesure antérieure](avant.json) · [Parcours](parcours.json) · [Tickets natifs](tickets.jsonl) · [Transferts](transferts.json) · [Vérificateur](verifier.mjs)

## Décision d’Inner Voice

Le [calcul partagé de P21](../../../../src/sic/inner-voice-scheduled-route.ts) remplace la recherche de trajectoire propre à [EVAS](../../../../src/sic/lit-route-timing.ts). Comme sur [SIGN](../rs09l/README.md), la file compare les commandes admissibles à chaque phase et tient compte de la première date de retour au même état utile. Une commande peut maintenant traverser plusieurs cases. Le lecteur vérifie toute l’empreinte à chaque instant. Les positions intermédiaires ne deviennent jamais des points de décision.

L’arbitrage effectif vient de la recherche par coût en commandes. L’analyse de la suite retenue précise avant l’émission si un passage au point de départ peut être remplacé par des attentes entières puis un seul trajet direct. Il faut retrouver le même état utile et le même suffixe, avec un budget suffisant. Ce constat explicatif ne classe pas une seconde fois les gestes.

| Départ depuis L1 | Retour au point de départ | Essai limité aux attentes puis au trajet direct | Décision complète |
|---|---|---|---|
| Geste 35, L4 | Instant 248 → 328, pendant le deuxième clic | Départ immédiat incompatible à 252. Attente de 80 interrompue à 290. Aucun départ direct admissible après une suite d’attentes. | Deux clics. Arrivée prévue à 336. |
| Geste 61, L5 | Instant 204 → 284, pendant le troisième clic | Départ immédiat incompatible à 228. Quatre attentes de 20 puis un clic conviennent. | Trois clics. Même arrivée prévue à 332. |

En L5, le détour économise deux commandes par rapport à l’attente testée. L’ancien planificateur prenait déjà ces trois clics. La progression porte sur le partage du calcul, la justification des deux alternatives et le maintien de la série.

## Vérification dans le moteur

Révision `cb8d717544a91990dc9594c1865f1d893526460d`, SIC actif en continu depuis L1 avec un seul travailleur, sans réinitialisation ni annulation. Les six niveaux gardent leurs 3, 4, 13, 16, 27 et 23 gestes. Les 86 commandes, leurs effets et les six empreintes concordent avec le parcours 06M.

- Les 14 clics chronométrés se décident en six séries au lieu de quatorze décisions unitaires. En L3, trois clics consécutifs. En L4, deux puis un. En L5, un puis trois. En L6, quatre. Les gestes 36 et 61 changent de décision à cause du changement de couleur du point visé. À chaque fois seule la partie exécutée est réconciliée, puis le point est lié à la nouvelle observation.
- Les conditions des 14 départs et les deux substitutions sont portées par les faits de la décision. Les [tests](../../../../tests/sic-timed-route.test.ts) comparent leur lecture temporelle à celle des faits enregistrés. Au geste 36 la sortie masquée ne justifie pas d’attente verbalisée sur l’arrivée. Aucun progrès du taux de phrases composées n’est revendiqué.
- Le calcul utilise le cycle projeté. Comme dans [07S](../rs07s/README.md), aucun des quatorze départs ne dispose de deux témoins pour la succession immédiate. Zéro intervention attribuée à C12. Une prévision antérieure ne complète pas un témoin manquant.
- [42 contrôles locaux](transferts.mjs) couvrent les 14 départs dans la présentation observée et deux rotations avec changement des marges, dimensions, palette et coordonnées de clic. Les cartes d’exposition et l’ordre des trajets admissibles sont transformés ensemble. Les 14 cibles changent dans chaque transformation. Les dates, coûts et conclusions sur les alternatives restent identiques. Il s’agit d’un transfert de la planification à géométrie fournie. La reconnaissance intégrale d’une scène tournée n’est pas établie.
- Typage et 730 tests ciblés réussis. Le [contrat de continuité](../../../../scripts/verify-sic-continuity.mjs) protège les réponses confirmées avant les clics suivants en L3 à L6, avec au moins 2, 1, 2 et 3 enchaînements respectifs sous une même décision. Le [contrôle automatisé](../../../../.github/workflows/sic-continuity.yml) inclut ce jeu. Localement, les tickets de cet essai et les 28 jeux archivés donnent 188 niveaux contrôlés. Les doublons, réponses absentes et clôtures prématurées sont couverts par les contrôles. Aucune nouvelle campagne complète.

## Relecture

Depuis la racine, exécuter `node docs/diagnostics/sic-raisonnement-symbolique/rs09m/verifier.mjs`. Les scripts [avant](avant.mjs) et [transferts](transferts.mjs) lisent la preuve conservée de la campagne publique et vérifient les résultats figés. [L’observateur](observer.mjs) réutilise le collecteur de continuité au cours du seul parcours actif. Le script [archive](archive.mjs) prend le catalogue 06M et le journal actif accompagné de ses observations et de sa révision.
