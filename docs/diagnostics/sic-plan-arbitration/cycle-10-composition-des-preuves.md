# Cycle 10 · Composer et vérifier des preuves séparées

SS10 à SS25 restent sous scellés. Le moteur de référence est celui du cycle 9 (\`58f230c6\`). Sa continuité standard a terminé en 28/28. [Campagne de continuité](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/46309623450)

## Exploration structurelle à grande échelle

Le banc assemble huit faits nommés, dont le contact, le rôle optique, la mise en attente, le maintien, la zone dégagée, la ressource, le destinataire et la récupération. Les sept jointures peuvent demander une conjonction, une alternative, une exclusivité, une inhibition, un ordre, une source sous condition, une preuve portable sous contrôle ou un maintien jusqu’au retour. Une chaîne et un assemblage parallèle aux mêmes entrées font deux topologies différentes. L’énumération change le lien entre des faits identifiés et garde leur nom et leur emplacement.

Chaque graphe est exécuté sur 32 historiques de faits observés. Le banc retire une condition, puis recalcule chaque preuve intermédiaire et l’autorisation finale. Une évaluation scalaire par tables vérifie un historique par graphe, et les 32 historiques tous les 4 096 graphes. Le banc compare les deux évaluations sur chacune des sept preuves intermédiaires, au départ et après retrait.

| Topologie | Graphes exécutés | Retrait qui change une autorisation finale sur au moins un historique | Changement local sans changement à la racine | Prévisions distinctes à la racine sur 32 historiques |
| --- | ---: | ---: | ---: | ---: |
| Chaîne | 2 097 152 | 501 864 | 486 228 | 31 054 |
| Parallèle | 2 097 152 | 752 817 | 269 711 | 292 486 |

Au total, 4 194 304 graphes programmés et 268 435 456 évaluations d’historiques sont calculés, dont 8 452 096 historiques vérifiés indépendamment par les tables. Le nombre de graphes mesure des structures étiquetées. Les prévisions distinctes mesurent les différences observables sur les 32 historiques. Plusieurs graphes coïncident sur ces mesures, en particulier dans la chaîne. Ces autorisations sont construites à partir de faits fournis et ne comptent pas comme des victoires sur le service natif.

Le retrait d’une condition peut invalider une preuve finale ou au contraire démasquer une autorisation quand une inhibition disparaît. Il peut aussi atteindre une preuve locale sans changer la décision au sommet. Le moteur natif devra exploiter cette différence quand une preuve n’est plus disponible au retour.

\`\`\`powershell
node scripts/sic-proof-composition-stress.mjs
\`\`\`
