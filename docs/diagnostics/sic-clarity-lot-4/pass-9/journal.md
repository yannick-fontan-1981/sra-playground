# Campagne 9 · premières vérifications

La tête d74f659a contient main, avec 139 commits d’avance. La branche commune reste à 68e774ac. La comparaison porte sur les admissions installées sur main. Les quatre fichiers sont identiques sur la branche du lot. Les dix empreintes SHA-256 des archives du run 48712242669 correspondent au [manifeste](../pass-8/artifacts.json). Le [contrôle](preflight.py) relie les décisions à leur certificat, à la couleur Chromium et au [diagnostic signé de P8](../pass-8/orange-audit.json).

| Première perte | Why | Check | Observed | Total | Même texte entre P7 et P8 |
|---|---:|---:|---:|---:|---:|
| Jusqu’à P7 | 847 | 958 | 12 | 1 817 | 1 811 |
| P8 | 59 | 59 | 0 | 118 | 71 |

Sur WA30, 54 changements du contrôle attendu invalident 54 Why inchangés et 54 Check, dont 12 phrases inchangées. Les quatre changements du choix de SC25 et celui de MIND invalident aussi les cinq Check associés, sans changement de leur texte. Les positions historiques restent certifiées, y compris les six textes qui ont encore changé en P8. Aucune signature installée. Le recalcul distingue les deux périodes sans compter deux fois un même champ.
