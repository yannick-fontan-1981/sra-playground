# P12 · Résumé ordinaire de GRIL et SERI · v395

[PR #330 fusionnée](https://github.com/yannick-fontan-1981/sra-playground/pull/330) · [GRIL depuis L1](https://sra-playground.yannick-fontan.chatgpt.site/?game=GRIL&runThrough=6#playground) · [SERI depuis L1](https://sra-playground.yannick-fontan.chatgpt.site/?game=SERI&runThrough=6#playground)

| État vérifié | SHA |
|---|---|
| codex/sic-clarity-lot-4 avant fusion | 367b3205d3baaa64fd227c25272276c52d6f851f |
| main intégré | d36ce50e8978a898c4e5e0e3ce7e0e3ceec5e462 |
| Source du site v395 | 54e969a0722452aee7cc918ad81ec84a23ecf216 |
| Arbre identique aux trois étapes | 8f08dcb0b87b8068cb8b82263afb49071b1e960f |

Les accès privés restent à la révision 3. Déploiement appgdep_6b1dbf55bc6c819186bd0e7fe39c8aed. L'archive de publication contient le manifeste et les 512 fichiers contrôlés. [Contrôle HTTP](live.json) · l'accueil, après séparation du script ajouté au transport, et les huit ressources JavaScript et CSS concordent. Les requêtes automatisées vers les deux URL paramétrées ont reçu HTTP 403 (code 1010). Pas de lecture directe du DOM privé. Les mesures proviennent de Chromium 141.0.7390.37 sur le même build.

## Lecture effective

| Jeu | Why | Check | Observed | Blanc | Orange | Entièrement blancs | Note P11 des candidats | Note P12 du résumé |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| GRIL | 56 | 69 | 60 | 185 | 37 | 42/74 | 4,5 | 4,5 |
| SERI | 54 | 54 | 38 | 146 | 16 | 38/54 | 4,5 | 4,3 |

Sur les 384 champs initialement orange, 331 sont composés en anglais, soit 86,2 %. 293 coïncident avec un texte certifié en P11. Les 38 autres sont les 33 Why et les cinq Check relus de SERI. Un total de 327 positions certifiées P11 ne permettait pas de prédire ces admissions. Les 53 autres champs conservent le libellé orange. [Par action et par canal](ordinary.json) · [Méthode et exclusions](review.md).

- GRIL · [A48](GRIL-A48.png) et [A62](GRIL-A62.png) montrent un changement de couleur des cartes avant le futur déplacement. Le coût passe de deux à quatre commandes. Le Check A66 énumère encore les autres formes en 82 mots et 14 soumissions simples conservent leur retour hérité.
- SERI · Les 33 choix exploratoires situent la commande et le départage. Le Why A18 demande encore 129 mots. Les réponses à [A36](SERI-A36.png) et [A50](SERI-A50.png) sont temporaires. À [A37](SERI-A37.png) le texte hérité compte une région et en omet la destination. La répétition des départages et la difficulté de suivre les contours limitent la lecture.

Le [tableau P11](../delivery/table.md) reste la référence des 19 jeux non relus. Les 1 739 blancs de l'archive 16594667462 portent tous une variante exacte. Report des mesures précédentes sur ces 19 jeux et actualisation des deux jeux ci-dessus · 2 070 blancs, 9 576 orange et 10 jeux entièrement orange sur 11 646 champs. Aucun nouveau score sur les 19 autres jeux.

## Reproduction

- [Rejeu natif et Chromium 49027703802](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49027703802) · [preuves 16639813056](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49027703802/artifacts/16639813056) · [build 16639977178](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49027703802/artifacts/16639977178). 113 tests croisés et 92 doubles empreintes. Un seul worker depuis L1. Résultats WIN. GRIL 5/5/8/8/13/35. SERI 4/4/4/4/4/34. 15 liens suivis et 19 vues contrôlées, 77,305 s de rejeux Chromium et 160,219 s jusqu'à la dernière visite.
- [Continuité 49027709754](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49027709754) · 30 tâches réussies, y compris la réconciliation. [Budgets stricts 49027709807](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49027709807) · 11 tâches réussies, archive 16640350508.
- Le [workflow](../../../../.github/workflows/sic-lot4-p12.yml) est figé sur la reproduction de v394 et sur ces deux jeux. La génération effectuée par npm run build sur 03d5efe2 invalide les critères historiques périmés depuis #334. Les deux registres générés restent identiques entre cette base et P12. Avant toute reprise, identifier la référence servie et les nouvelles sources. Ne pas réutiliser le SHA attendu du panneau v394 pour une autre base.
- Cible proposée pour P13 · HANO seul, 60 actions, 180 champs orange, 180 positions certifiées en P11. Tester le premier refus et les changements d'état de la pile avant de généraliser une admission.
