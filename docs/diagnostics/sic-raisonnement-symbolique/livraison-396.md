# SS11 · Deux nouveaux niveaux gagnés dans la version 396

[Rejouer depuis L1 en mode SIC](https://sra-playground.yannick-fontan.chatgpt.site/?game=SS11&runThrough=3&v=396#playground) · [Chantier commun](README.md) · [Tableau SS10 et SS11](niveaux.csv) · [Retraits de mémoire](experience-03.md)

## Vérification du 12 décembre 2026

Le navigateur a chargé le site hébergé avec ses accès habituels. Une seule partie en mode SIC a produit 52 séries closes et 109 commandes, sans erreur. L’écran affichait trois crédits et la pause au début du niveau 4. Les 109 commandes et les empreintes des 109 transitions correspondent une à une à la partie native. Même résultat sur [le serveur local](http://127.0.0.1:4173/?game=SS11&runThrough=3#playground). Le lien hébergé désigne le site actif, susceptible d’évoluer lors des prochaines publications.

| Niveau SS11 | Gestes du niveau | Crédit cumulé au geste | Test de mémoire indépendant |
| --- | ---: | ---: | --- |
| L1 | 63 | 63 | L'échange est observé au geste 36. Le banc IV‑07 conserve son premier crédit au geste 82. |
| L2 | 29 | 92 | Retirer le rappel à son entrée laisse le niveau sans crédit en 240 gestes. |
| L3 | 17 | 109 | Retirer le rappel à son entrée conserve les deux premiers crédits et laisse L3 sans crédit en 240 gestes. |

Le [banc IV‑07](experience-01.md) et le [moteur SIC](experience-02.md) ont des conditions de départ différentes. L’ancienne règle BCA ne se déclenchait pas au L2. L’apport vérifié est la réutilisation d’une permutation observée, avec une projection dont plusieurs hypothèses sont encore fournies. La suite porte sur les miroirs de SS11 L4 et la composition des appuis de SS10 L6. SS10 conserve cinq crédits en 307 gestes.

## Contrôle du moteur sur le corpus historique

Les jeux SS10 et SS11 sont suivis séparément. Pour les 109 jeux historiques, les deux versions obtiennent les mêmes 708 crédits en 19 768 gestes. [Empreintes par jeu](campaign-109.json)

1. [Comparaison initiale](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49030700402) entre d36ce50e8 et d169ff4df. Le code moteur et les scripts de jeu correspondent à la PR. Les 107 trajectoires comparables restent identiques sur 692 niveaux et 18 762 gestes. Les arrêts au plafond de temps sur LS20 côté candidat et WA30 des deux côtés rendent ces deux comparaisons incomplètes.
2. [Rejeux complets](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49034909953) de ces deux jeux depuis L1 sur d36ce50e8 et 571247dd3, plafonds conservés. Le vérificateur initial lisait le champ absent solver. Le [contrôle corrigé](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49035495443) vérifie le champ mode, l’autorité SIC, les plafonds et les empreintes finales et par niveau sur ces quatre fichiers. Résultats identiques pour LS20 (7 en 393 gestes) et WA30 (9 en 613).
3. Les [contrôles de continuité](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49031137820) et [rejeux stricts](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49031137842) ont réussi. WA30 a nécessité une reprise du contrôle strict après un dépassement de 1 ms. Le contrôle des 109 jeux porte sur le comportement. L’audit éditorial initial reste ouvert. Aucun taux de composition dynamique des phrases ne peut en être déduit.

## Traçabilité

- Branche experiment/sic-iv08-coherence, SHA local et poussé 571247dd3cd81acb7444bf2621126db01b419fcf.
- [PR 335](https://github.com/yannick-fontan-1981/sra-playground/pull/335) intégrée sur [main](https://github.com/yannick-fontan-1981/sra-playground/commit/d5c5554bdae97bfed4d7eb5e41915c10c81ee9e5) au SHA d5c5554bdae97bfed4d7eb5e41915c10c81ee9e5.
- Site v396, source efd1f8208c64a93017a06fb6eddff7b2f06c40ad. Arbre Git commun 00b2562a7d7c6768b4d085e7855f082b81d6fa71. Les 512 fichiers testés en local ont la même empreinte que ceux de l’archive de déploiement.
