# Cycle 10 · Composer et vérifier des preuves séparées

SS10 à SS25 restent sous scellés. Le moteur de référence est celui du cycle 9 (`58f230c6`). Sa continuité standard a terminé en 28/28. [Campagne de continuité](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/46309623450)

## Exploration structurelle à grande échelle

Le banc assemble huit faits nommés, dont le contact, le rôle optique, la mise en attente, le maintien, la zone dégagée, la ressource, le destinataire et la récupération. Les sept jointures peuvent demander une conjonction, une alternative, une exclusivité, une inhibition, un ordre, une source sous condition, une preuve portable sous contrôle ou un maintien jusqu’au retour. Une chaîne et un assemblage parallèle aux mêmes entrées font deux topologies différentes. L’énumération change le lien entre des faits identifiés et garde leur nom et leur emplacement.

Chaque graphe est exécuté sur 32 historiques de faits observés. Le banc retire une condition, puis recalcule chaque preuve intermédiaire et l’autorisation finale. Une évaluation scalaire par tables vérifie un historique par graphe, et les 32 historiques tous les 4 096 graphes. Le banc compare les deux évaluations sur chacune des sept preuves intermédiaires, au départ et après retrait.

| Topologie | Graphes exécutés | Retrait qui change une autorisation finale sur au moins un historique | Changement local sans changement à la racine | Prévisions distinctes à la racine sur 32 historiques |
| --- | ---: | ---: | ---: | ---: |
| Chaîne | 2 097 152 | 501 864 | 486 228 | 31 054 |
| Parallèle | 2 097 152 | 752 817 | 269 711 | 292 486 |

Au total, 4 194 304 graphes programmés et 268 435 456 évaluations d’historiques sont calculés, dont 8 452 096 historiques vérifiés indépendamment par les tables. Le nombre de graphes mesure des structures étiquetées. Les prévisions distinctes mesurent les différences observables sur les 32 historiques. Plusieurs graphes coïncident sur ces mesures, en particulier dans la chaîne. Ces autorisations sont construites à partir de faits fournis et ne comptent pas comme des victoires sur le service natif.

Le retrait d’une condition peut invalider une preuve finale ou au contraire démasquer une autorisation quand une inhibition disparaît. Il peut aussi atteindre une preuve locale sans changer la décision au sommet. Le moteur natif devra exploiter cette différence quand une preuve n’est plus disponible au retour.

```powershell
node scripts/sic-proof-composition-stress.mjs
```


## Premier gain natif · Reprise d'un relais à porte non observée

Au N5 de SS09, la reprise refusée du cycle 9 présentait deux acteurs, une charge et deux réflecteurs. Toutes leurs positions concordaient avec le plan. La porte était connue, mais son état n'était pas lisible dans l'image du retour. Elle ne portait aucune mesure actuelle qui aurait pu confirmer sa position. Le déplacement demandé se trouvait ailleurs.

Le candidat assemble deux preuves de contrôle déjà acquises, un déplacement conjoint et une poussée par un autre acteur. Il atteste encore la pose et les portes dont le geste dépend. Pour une porte non observée, la reprise n'est possible que pour une translation unitaire attestée. Le pas doit laisser la relation de contrôle stable et garder libres les positions de la porte, sans projection optique. Une observation de porte qui contredit le modèle garde la priorité sur cette règle.

Depuis le N1 et avec les mêmes plafonds de 160 gestes et 180 secondes actives par niveau, le prototype natif gagne le N5 en **22 gestes** après quatre empreintes identiques à la référence. La référence s'arrête au N5 après 160 gestes. Le premier écart de geste et de retour est N5/T5. La référence approche un alignement visible avec ACTION3. Le candidat utilise ACTION2 avec le plan de relais. Le prototype termine à 5/8 et 513 gestes après l'épuisement du budget du N6.

Le moteur compilable reproduit la victoire en 22 gestes, depuis N1, au même budget. Il termine lui aussi à 5/8 et 513 gestes, avec la même empreinte que le prototype. Les contrôles SK48, AS66, WA30, G50T et CWSE restent à 10/10 et 224 gestes au total, avec les dix empreintes par niveau identiques. Ils protègent des trajectoires acquises. Le gain nouveau mesuré est celui de SS09 N5. TypeScript et les 45 tests locaux de relais et de contrôle passent. [Continuité du candidat 0e4fd5ed](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/46314622302)

```powershell
$env:SIC_COMPARISON_ACTION_CAP = '160'
$env:SIC_COMPARISON_TIME_CAP_MS = '180000'
$recu = Join-Path $env:TEMP 'sic-cycle10-ss09.jsonl'
node scripts/check-sic-chronological.mjs SS09 8 $recu 1 sic
```

## Deux autres relations à éprouver

Au N6 de ce rejeu, le simulateur natif confirme 114 déplacements d'appui sur 160 gestes joués. Le premier survient au geste 42. Le moteur attribue 137 gestes à des essais d'interaction avec des objets. Un rejeu instrumenté à empreinte identique retrouve les 114 déplacements à partir des observations publiques seules. Chaque fois, le motif d'appui déjà connu disparaît d'une case et apparaît dans la case attendue, sous la même sélection et selon le déplacement unitaire attesté. Le N6 a une plate-forme hydraulique et aucun miroir. Le blocage est maintenant la consommation de la translation attestée et de la phase hydraulique comme conditions distinctes d'une traversée. Le diagnostic sur la physique du jeu lit les phases d'exécution en dehors de la boucle du moteur.

Au N7, la recherche indépendante hors moteur trouve un parcours en 37 gestes. Retirer la poussée du piston ou immobiliser les réflecteurs épuise le sous-problème exploré sans solution. Le N7 n'a pas encore été atteint dans le parcours natif. Le lien à éprouver est l'effet d'une pression sur une autre partie du terrain, puis la réutilisation de l'alignement produit. Les essais bornés aux N6 et N8 qui atteignent leur plafond de recherche restent sans verdict de nécessité.
