# Série 12 — passages inverses, demi-tours et cibles concurrentes

Source `0cbd3acde3adbd5c27c9aea7407f348d7f6c3b32`. [Run 48555376899](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48555376899/job/149183062863), [ZIP 16410667475](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48555376899/artifacts/16410667475), empreinte vérifiée `sha256:15616ed76bc466c2f13c812c8627a6e37f1ab16758c0e0fa6d62252e10f7d36d`. Les journaux restent dans le ZIP. [Reçu](receipt.json) avec les comparaisons, les bornes de niveau et les préfixes.

Compilation et 26 tests réussis. Rejeux indépendants depuis le niveau 1 avec un seul processus. Commandes, effets, préfixes et budgets identiques à F sur chaque jeu.

| Jeu | Niveaux | Actions | Présence aux moments repérés |
|---|---:|---:|---:|
| PORT | 6 | 116 | 20/20 |
| S5I5 | 8 | 252 | 50/50 |
| SC25 | 6 | 153 | 37/39 |

La présence mesure le contenu disponible. Les verdicts de lecture portent séparément sur Why, Check et Observed. Aucun registre commun activé.

## Trois comparaisons sur les mêmes gestes

- **PORT L6 A101–104, locales 3–6.** Sur b525 le composé annonçait une recherche infructueuse. Le planificateur la saute si des ouvertures restent sans paire. Le nouveau Why A101 indique « The openings at pixel (32, 36), pixel (44, 36), pixel (32, 40), and pixel (44, 40) have no matching opening. » Le terme vient de `scene.unpaired`. Comparer A63–67 où la recherche a réellement échoué. Ouvrir aussi A26–27 et A110–111 pour distinguer la direction observée de la traversée inverse projetée.
- **S5I5 L7 A194–195, locales 23–24.** L'hérité disait « Turning at row 41, column 14 puts the linked bars into the orientation needed for the route around the obstacle. » A195 identifie le bouton bleu (40,52) et le demi-tour autour de (14,41). Le Why ajoute « A quarter turn would point the blue bar at pixel (13, 41) toward the green bar at pixel (16, 40). » `move.quarterTurns`, pivots et sens déjà mesuré sont les preuves. Aucun chevauchement n'est déduit. En revanche, à A214 le Check donne (13,−5), hors écran. Garder l'orange.
- **SC25 L5 A71–77, locales 10–16.** L'hérité situait les deux encoches. « 7 moves are less than 9 competing moves » perdait la seconde. Le Why donne désormais « The other inset at pixel (5, 45) requires 9 moves for the alignment. SIC selects the shorter approach. » La position est celle de `scene.routes[step.alternative.target].target`. A96 et A130 gardent le sens de la variation mesurée même si la phrase héritée annonçait une réduction.

## Prochaine action

Finir les trois matrices avec ces reçus. Consigner à part la revue F commune. Corriger le repère hors plateau S5I5 A214 et comparer en L8 A246 et A249–252 l'étendue visible et celle du modèle. Pour WA30, rattacher A174 et A570 à la case exacte du contrôle précédent, A327–328 aux deux positions des pièces et A452 aux deux positions du transporteur. Vérifier ces retouches par un nouveau rejeu depuis L1.
