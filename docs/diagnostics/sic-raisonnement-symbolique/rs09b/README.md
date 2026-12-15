# RS-09B · La condition commune aux hypothèses

[Point scientifique sur les cinq axes](POINT-SCIENTIFIQUE.md) · [Protocole](PROTOCOLE.md) · [Résultats](resultat.json) · [Tickets](passage.json) · [Retraits](contrastes.json)

## SS15 en continu

Le banc natif SIC actif atteint la fin du L8 en 129 gestes, soit 661 depuis L1. La version [RS-09A](../rs09a/README.md) atteignait le plafond de 240 actions et subissait une défaite au 108. Les sept premiers niveaux conservent exactement les événements, les commandes et les empreintes. Le L8 compte 70 décisions et 59 gestes poursuivant une séquence déjà choisie. Parmi les 129 gestes figurent 20 sélections. Aucune répétition mesurée, aucun retour arrière et aucune réinitialisation. Le rejeu physique indépendant des commandes retrouve les huit crédits.

| Gestes L8 | Prévision et contrôle |
| --- | --- |
| 1 à 19 | Le lecteur retrouve la charge sous une marque et réutilise le corps mobile du L4 et la surface du L6. Un groupe d’appuis est compatible avec une commande inverse. Les observations donnent quatre conditions positives encore possibles pour l’autre porte. |
| 20 à 29 | Les quatre possibilités exigent le même appui sur la rive opposée. Placer des objets sur les deux commandes proches conserve toutes les options sans immobiliser les acteurs. |
| 30 à 94 | Les deux acteurs changent de rive. Les objets gardent leurs appuis. Une charge reste disponible sur l’autre rive. |
| 95 à 113 | La charge occupe l’appui manquant et la porte s’ouvre. |
| 114 à 129 | Le planificateur commun amène les deux acteurs à destination. Le retour officiel est WIN. |

La conclusion logique dépend du catalogue considéré. Chaque modèle restant contient le même prérequis. Aucune observation n’a encore démontré la nécessité individuelle des deux autres appuis. Les occuper est une stratégie compatible avec les quatre modèles.

## Ce qui a changé

Le [transfert de rôles](../../../../src/sic/motion-transfer.ts) ne refuse plus les effets d’un objet au seul motif que la scène contient de l’eau. Les [conditions de pression](../../../../src/sic/pressure-hypotheses.ts) peuvent être inversées lorsque la sortie est ouverte et toutes les entrées libres. Une entrée partiellement couverte dès le départ reste une limite de cette inférence.

Le [calcul de traversée](../../../../src/sic/motion-bank.ts) représente les marquages sur le sol et le canal. Il réemploie la recherche et les transitions du planificateur de relais pour les quatre sous-objectifs. C28 rattache l’accès au prérequis manquant et C19 propose un remplaçant compatible. Les prévisions sont confrontées à chaque retour. Une règle écrite choisit encore la décomposition en étapes. Il reste à éprouver ce choix hors de cette famille. Aucun moteur entier supprimé, aucun nouveau principe comptabilisé.

## Protocole et limites

La partie autonome a été lancée sur 78c0c85a02f995bfcddb734c6d7969cefac20ef6. Dans les [deux dispositions transformées](../../../../tests/sic-motion-bank.test.ts), la première préparation a coincé un acteur à portée des poids. La révision a896358e836f74a5018b9537aa110f3504ab36fb ajoute une seconde recherche en cas d’échec du franchissement. Ces tests vérifient la planification, la garde et un retour invalide. Ils ne sont pas deux nouvelles parties créditées. La version corrigée est contrôlée sur les observations natives enregistrées, sans seconde campagne autonome.

Le calcul corrigé retrouve les 70 décisions et les 129 gestes du L8 sur les observations enregistrées. En retirant la mémoire des rôles, le premier geste passe de ACTION1 à ACTION3. Retirer séparément chacune des trois preuves de rôle empêche leur transfert. Au geste 20, retirer C19 ou C28 suffit à faire disparaître la proposition de traversée. L’effet sur la victoire après réarbitrage complet reste à mesurer, de même que la comparaison avec la règle directe à connaissances égales.

237 tests ciblés et typage TypeScript validés. Les reçus de continuité couvrent 182 niveaux archivés sur 28 jeux, sans exécution complète des 111 jeux. Avec Node 24, lancer `node docs/diagnostics/sic-raisonnement-symbolique/rs09b/receipt.mjs` depuis la racine pour vérifier les [commandes](actions.json) et les empreintes physiques. Avec les journaux locaux de [observe.mjs](observe.mjs), lancer contrast.mjs et verify.mjs avec .sic-iv08 en argument. verify.mjs charge passage.mjs.

## Suite

**Priorité · RS-09C** · P18, contraintes conjointes. Figer le mécanisme de RS-09B. Sur une famille indépendante de Sinking Star, choisir les scènes à partir des relations visibles avant de consulter les résultats. Comparer au témoin direct informé, au retrait de la prémisse commune et au mécanisme inchangé. Séparer transfert sans adaptation et intégration ultérieure. Rechercher deux usages et retirer un calcul privé à parité vérifiée.
