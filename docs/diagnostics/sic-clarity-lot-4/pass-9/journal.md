# Campagne 9 · premières vérifications

La tête d74f659a contient main, avec 139 commits d’avance. La branche commune reste à 68e774ac. La comparaison porte sur les admissions installées sur main. Les quatre fichiers sont identiques sur la branche du lot. Les dix empreintes SHA-256 des archives du run 48712242669 correspondent au [manifeste](../pass-8/artifacts.json). Le [contrôle](preflight.py) relie les décisions à leur certificat, à la couleur Chromium et au [diagnostic signé de P8](../pass-8/orange-audit.json).

| Première perte | Why | Check | Observed | Total | Même texte entre P7 et P8 |
|---|---:|---:|---:|---:|---:|
| Jusqu’à P7 | 847 | 958 | 12 | 1 817 | 1 811 |
| P8 | 59 | 59 | 0 | 118 | 71 |

Sur WA30, 54 changements du contrôle attendu invalident 54 Why inchangés et 54 Check, dont 12 phrases inchangées. Les quatre changements du choix de SC25 et celui de MIND invalident aussi les cinq Check associés, sans changement de leur texte. Les positions historiques restent certifiées, y compris les six textes qui ont encore changé en P8. Aucune signature installée. Le recalcul distingue les deux périodes sans compter deux fois un même champ.

## Gel commun

Les séries du [suivi](../progress.md) ont abouti à [a6be06c8](https://github.com/yannick-fontan-1981/sra-playground/commit/a6be06c85be40ba108a79012b4ace676c2a197ef). La préparation a conservé les dix groupes historiques, les 143 plafonds et les 554 décisions déjà relues. Vingt-deux décisions supplémentaires portent le contrôle à 576, plus les renvois. La continuité utilise la même source. Les séries locales partagent des tests et ne s’additionnent pas.

Le checkout sélectif a demandé la restauration de quelques corpus de tests et des modules Sinking Star. Après l’arrêt du premier contrôle TypeScript par manque de mémoire, la commande avec un plafond de tas de 3 000 Mio réussit. Les 473 tests locaux réussissent aussi. Les assertions de vocabulaire des transferts, du détour et de l’observation antérieure ont été revues en gardant leurs conditions et leurs positions.

À LS19, un premier regroupement des recharges touchait aussi LS20 A20–32. Le regroupement retenu exige trois prévisions, un plafond commun, un ordre strict et au moins une hausse répétée. Les 393 Why du témoin sont inchangés dans la comparaison locale.

Le contrôle local d’A381 sur les images de WA30 A338 puis A371–381 retrouve les douze commandes et les références vers A338 et A327. Ce contrôle ne remplace pas le parcours depuis L1. À MIND, les douze premières décisions suivant une soumission rejetée ont été confrontées aux marques. A13 et A37 illustrent les limites du calcul initial sur une seule règle.
