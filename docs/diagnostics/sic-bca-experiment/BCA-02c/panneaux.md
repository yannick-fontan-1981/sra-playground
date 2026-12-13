# Prismes · Une couleur partagée justifie-t-elle un clic ?

Aux deux premiers écarts, le point (15,14) partage une couleur avec le signe central en (32,36). Il arrive en tête de quatre possibilités à égalité. Dans ce panneau, trois pixels viennent de changer après un clic extérieur, à gauche au retour A5 et à droite au retour A19. C’est compatible avec un affichage. Une commande peut elle aussi indiquer un état.

[Indice calculé avant le clic](indice-panneau.mjs) · [Interventions](panneaux.mjs) · [Reçu](panneaux.json) · [Contrôle du spécialiste](../BCA-02b/prismes.md)

## Ce que coûte la révision

Le banc reprend les deux préfixes connus depuis L1. Il remet l’observateur à zéro à chaque changement de niveau. Il compare des copies où il impose zéro, un, deux ou tous les centres de la liste initiale, puis le geste historique. L’ordre complet est fixé avant le premier essai. À chaque étape il vérifie que le choix brut de BCA-02b suit cet ordre.

| Clics ajoutés par préfixe | Dernier centre testé | Prochain conseil brut | Coût total pour retrouver le retour historique |
| ---: | --- | --- | ---: |
| 0 | Aucun | (15,14) | 1 |
| 1 | (15,14) | (48,14) | 2 |
| 2 | (48,14) | (22,54) | 3 |
| 4 | (41,54) | Abstention | 5 |

Chaque essai ajouté laisse l’image intacte, y compris dans les trames intermédiaires. Aucun crédit, aucune valeur. À l’échéance immédiate, la prédiction d’une lecture visible échoue. L’identité du destinataire reste indéterminée. Le point est suspendu pour cette vue. **La révision locale évite la répétition, mais laisse trois autres essais stériles.** Les deux offres initiales et les six suivantes concernent deux branches expérimentales, sans coûts à additionner entre les copies. Le clic historique (12,36) est fourni. Toute la sortie du jeu après ce clic est identique à celle de la branche directe, hormis le compteur de gestes.

## Ce que coûte le refus

Une règle prudente suspend le conseil courant si le panneau vient de changer après un clic ailleurs. Sur ces deux préfixes, elle écarte deux essais inutiles. Elle ne retrouve pas pour autant le lecteur compétent. Le nombre de pixels modifiés est consigné sans seuil ajusté.

Dans un jumeau construit pour chaque préfixe, le même panneau sert aussi à lire. Les vues et les commandes passées sont les mêmes, de même que la proposition brute, la raison, le contrôle et la prédiction sérialisés. Le clic révèle une copie du signe central et un motif. Faire varier la diagonale cachée donne deux empreintes distinctes après ce geste dans chaque montage. L’abstention perd cette information accessible en un clic. Ces quatre retours stipulés soutiennent la liaison et fournissent des échantillons provisoires. Aucun test de réponse ni crédit dans ces jumeaux.

Le passé public seul ne peut départager les deux fonctions sur ces paires. Un premier essai peut renseigner le rôle du point si le coût est acceptable. Rien ici ne garantit son innocuité ailleurs. Une absence d’effet immédiat ne tranche ni un délai éventuel, ni les autres centres, ni le rôle permanent du panneau.

## Verdicts indépendants

Le [journal antérieur](../BCA-02b/prismes.json) réconcilié avec les 29 tickets fournit les verdicts du spécialiste. Sur les copies, on vérifie les sorties du jeu. Aucun ticket supplémentaire de SIC.

- A6 historique confirme un anneau. Les lecteurs étaient déjà séparés. Les deux mesures A5 et A6 subsistent. Aucun crédit à ce geste.
- A20 historique contredit la prédiction large de séparation issue d’A17 dans le banc. Le moteur ne cite aucun rappel à ce geste. La mesure échoue, le losange d’A19 demeure, sans nouveau crédit.
- À A24, le contrôle antérieur du rappel retrouve une séparation en un geste au lieu de deux et une mesure démentie. Ce gain local est indépendant des essais de panneaux.

Après les contrôles de reprise, depuis BCA-02c avec Node 24, exécuter `node panneaux.mjs | cmp - panneaux.json`.
