# TU93 — Qui occupe quelle case après la même commande ?

[205 commandes](../native-7deb0a6a/TU93-receipt.json) · [preuves](../native-7deb0a6a/TU93-source-proof.json.gz) · [615 comparaisons](TU93-editorial-7deb0a6a.json) · [run 48574670714](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48574670714) sur `7deb0a6a133a1f3c46a687d790820b761a2ea9c2`. 23 Check blancs, 592 champs orange. Aucun Why ni Observed admis. 177 attentes composées absentes.

- **L1 A1–30.** Une petite différence à A1 ne prouve pas un mouvement. A4 déplace la pièce et A5 teste le même effet ailleurs. A13 engage un trajet de 18 commandes. Le Why perd la position de la cible.
- **L2 A31–45.** À A31 l’arrivée sur la marque ne dispense pas de vérifier que les autres formes sont restées en place. Les commandes suivantes distinguent les deux formes avant de reprendre la route.
- **L3 A46–64.** A55 établit le contact. A56 découvre le sol sous la case quittée. A61–62 reproduisent la distinction. Le retour composé perd ce qui est devenu visible.
- **L4 A65–84, L5 A85–113, L6 A114–141.** À A69–71 il faut observer quand la patrouille avance. A72 emploie la projection. A85 et A114 reprennent les mesures. Un seul motif déplacé ne suffit plus quand deux patrouilles doivent être situées ensemble.
- **L7 A142–155, L8 A156–176.** A143 conserve la position du mobile mais sa marque change. A156–160 ménagent une voie de retour avant A161. Le mouvement suivant rend la diversion intelligible. L’existence du chemin justifie le choix de l’acteur, elle ne cause pas la réaction du poursuivant.

## L9 A177–205

A177 mesure l’ordre des mouvements. Dès A178, le Check associe chaque position de départ à une arrivée. À **A190 et A196**, la prévision place deux mobiles sur la même case. Seule la patrouille est visible. Les Checks correspondants et ceux d’A191 et A197 restent orange. Ils supposent le poursuivant individuellement repérable. **A193** couvre la case d’une patrouille. C’est le départ à **A194** qui expose le sol. A204 place l’acteur juste à gauche de la cible. Son retour composé suit seulement une patrouille.

À **A205** le fait `choice.facts.guardState` ordonne ses points en ligne puis colonne, en base zéro. Le tableau affiche colonne puis ligne en base un. Les [masques de neuf pixels](../cross-check-07-08/observations.mjs) des quatre pièces sont lus dans la même image.

| Pièce | Avant Right | Prévision | Images 12 et 13 sur 13 |
| --- | --- | --- | --- |
| Acteur | (28,41) | (34,41) | (34,41) |
| Première patrouille | (16,17) | (22,17) | (22,17) |
| Deuxième patrouille | (46,23) | (46,17) | (46,17) |
| Poursuivant | (34,47) | (28,47) | (28,47) |

Le contact avec la cible est possible parce qu’aucun de ces trois mobiles n’est attendu sur (34,41) au terme du geste. Le Why répète la case et juxtapose deux adresses du poursuivant sans séparer clairement les instants. Le Check permet de suivre chacun avant de vérifier la fin. Le seul résultat « SIC completed level 9 » perd l’arrivée et la case libérée. Même l’hérité laisse les trois autres positions à reconstituer.

[Note dynamique](../../sic-choice-rationale-109/explainability-rubric.md) **1,7/5**. Clarté 2 pour les projections difficiles à lire. Fidélité 2,5 pour les positions traçables mais le recouvrement mal qualifié. Enchaînement 1 pour les départs et les retours incomplets. Preuves 2 pour les marqueurs et les lacunes de restitution. Couverture 1,2 sur [4/30 puis 10/41 moments](../cross-check-07-08/verified.json). Pour la suite, fournir les attentes manquantes et regrouper les mesures simultanées en signalant tout mobile caché.
