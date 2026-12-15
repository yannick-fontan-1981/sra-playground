# RS-05J — Apprendre avant le premier crédit

Source initiale main 55c112618. Sur le parcours public de COMB, L1, le premier geste ACTION1 change un seul réglage. La carte active reprend la nouvelle valeur, les autres réglages restent stables. Le deuxième geste ACTION3 est sans effet. ACTION2 change ensuite le second réglage. Au geste 4 le moteur essaie encore une direction sans effet. Le lecteur de catalogue sait déjà observer ces changements, mais attend une victoire pour proposer une action.

## Hypothèse à mettre à l'épreuve

Un changement observé sur un seul axe permet d'envisager une dépendance sélective (C08). Un second réglage pourrait être modifié en conservant le premier (C25), ou le premier pourrait être perdu. Chercher une intervention aux retours distincts (C13). Une seule observation ouvre un essai surveillé, sans prouver que les commandes commutent. Vérifier le retour avant toute autre commande et suspendre le transfert en cas d'écart.

Comparer également les ordres physiquement admissibles de plusieurs opérations qui partagent des réglages. Si une intervention conserve un réglage, comparer le coût des réglages successifs, conserver l'ordre antérieur à égalité et refuser tout ordre dont les préconditions physiques ne sont pas vérifiables. Aucune connaissance du jeu, du niveau, d'une couleur fixe ou d'un point fixe ne peut décider du geste.

## Critères fixés avant essai

- COMB depuis L1, six crédits, moins de 90 gestes. Isoler la première divergence et vérifier la décision par retrait du mécanisme.
- Figer le moteur avant de lancer les témoins TEQU (106 gestes) et RSWP (110). Aucun réglage après leur ouverture. Un gain sur au moins un témoin à crédits constants est nécessaire pour conclure à un transfert positif réel.
- Contrôler les cas ambigus et contradictoires, deux variantes de transfert, les anciens parcours, les preuves des décisions, et la continuité. Une absence de gain ou une absence d'activation doit être consignée.
- Les trois jeux, les familles existantes et leurs compteurs RS-05I étaient connus. Les témoins évaluent le transfert sur une version figée et ne constituent pas des jeux inconnus.