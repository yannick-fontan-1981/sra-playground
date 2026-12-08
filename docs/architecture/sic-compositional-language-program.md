# Grammaire de résolution SIC sur 109 jeux

## Périmètre

Migrer **toutes les explications du raisonnement** dans *Current decision* et *Resolution Summary*, depuis le choix d'un objectif jusqu'au bilan du niveau. Le périmètre inclut les préparations, les prévisions, les alternatives écartées, les retours, les révisions, les réemplois, les reprises et les arrêts. Chaque affirmation du moteur doit être réalisable à partir de ses données sémantiques et de sa provenance. Les titres de navigation, les libellés de commande et les termes du lexique relèvent de l'interface ou de la langue.

La cohorte de revue existante couvre **109 jeux et 708 niveaux**. Son manifeste part des 125 jeux du catalogue et exclut SS10 à SS25. **SS10 est un témoin de développement supplémentaire**, rejoué depuis le niveau 1 jusqu'au niveau 5. Le jalon de départ du chantier est `d3afd84098357f4d76b58d98efc999f944d5d45b`. Le premier lot régénère le manifeste avec ses budgets et associe une empreinte à chaque entrée. [Manifeste de la revue](https://github.com/yannick-fontan-1981/sra-playground/blob/0e63a7c2c3de5a82d279b29784fc4158f58256e0/scripts/sic-resolution-audit-manifest.mjs) · [Pilote SS10](https://github.com/yannick-fontan-1981/sra-playground/pull/313)

L'inventaire historique fournit **2 243 assemblages candidats dans 140 fichiers**. Il couvre les interpolations, les concaténations, les assemblages de fragments et les relations qui transportent déjà de la prose dans leurs arguments. Il faut aussi examiner les formulations fixes, la configuration et le texte injecté à l'exécution. Un candidat devient une unité de migration après identification de son producteur, de son sens, de sa destination et de ses preuves. [Inventaire et méthode de relevé](https://github.com/yannick-fontan-1981/sra-playground/blob/b125d10998b3ddafec8b7d431976d4aaf417b3b2/docs/architecture/sic-reasoning-language-migration.md)

## Une représentation commune au moteur et au résumé

| Élément | Contenu et responsabilité |
| --- | --- |
| Entité observée | Identité, apparences datées, positions et rôles déjà attestés. Un objet peut occuper plusieurs rôles selon l'expérience. |
| Proposition | Prédicat et arguments typés, avec lieu, temps et conditions. Le DRM fixe le sens, les conditions d'emploi et la portée des règles. |
| Preuve | Référence au retour exact, aux mesures pertinentes et à la révision où elles sont devenues disponibles. Pour un appui indirect, garder le chemin jusqu'aux retours d'origine. |
| Hypothèse | Proposition, domaine d'application, statut et observations capables de la départager. Une proposition peut être compatible avec des preuves qui soutiennent aussi une autre hypothèse. |
| Expérience | Question, préparation, commande test, résultats attendus et conditions de poursuite, de clôture ou de révision. |
| Décision | Choix exécuté ou envisagé, alternatives admissibles, raisons effectivement utilisées et mesure qui permet de vérifier le résultat. |

Un reçu assemble ces éléments sous forme de graphe. Ses relations distinguent notamment une succession, une cause proposée, une condition, une comparaison, une réfutation et une réutilisation. La chronologie borne ce que le résumé peut dire à une action donnée. Une nouvelle preuve peut enrichir le bilan de fin de niveau avec sa date d'acquisition.

Le lexique anglais associe des mots et des constructions grammaticales aux prédicats et aux rôles. La grammaire réalise le temps, la modalité, la négation, l'accord, les compléments et les reprises pronominales. Elle combine des propositions entières pour exprimer des conditions, des causes et des contrastes. Le résumé décide quels faits regrouper en fonction de l'objectif, du retour et de la provenance. Les liens et les sprites restent attachés à la proposition ou au groupe qu'ils étayent. Ce contrat permet à un même prédicat d'apparaître dans une hypothèse, une prévision, une comparaison ou un constat, avec des constructions partagées.

Le vocabulaire suit les observations. Avant qu'un rôle soit établi, la référence peut s'appuyer sur une couleur, une forme, une position ou une variation. Une relation jusque-là inconnue peut d'abord être décrite avec des entités, un changement et un délai. Le nom fonctionnel devient utilisable quand la règle et les preuves qui le justifient sont disponibles. La palette visible fournit les couleurs. Les noms de jeu, textes de niveau et solutions d'auteur restent hors des entrées du raisonnement.

### Exemple de composition et de décision

À SS10, le retour 295 indique que l'acteur vert a tiré le miroir sur le repère et que le passage est resté ouvert. Cet appui soutient un nouvel essai de transfert. Au retour 301, l'arrivée correspond à l'aperçu, ce qui autorise la poursuite. Au retour 307, la progression officielle clôt l'essai. Le résumé peut assembler ces trois propositions et fournir trois liens distincts.

Une variation où l'aperçu du second transfert disparaît change la proposition de retour et la décision. Le système clôt l'essai en l'état, garde l'ouverture déjà observée et examine une autre préparation. La langue peut exprimer cette combinaison de persistance, d'incertitude et de révision avec les mêmes constructions. Cette variation constitue un cas à tester, au même titre qu'un retour qui réfute réellement l'effet.

## Lots de livraison

| Lot | Travail | Critère de passage |
| --- | --- | --- |
| 0. Référence et couverture | Régénérer l'inventaire statique des producteurs. Tracer au rendu le producteur, le reçu, le niveau, l'action et les preuves. Figer le catalogue, les budgets, les trajectoires et les arrêts disponibles. | Chaque jeu de la cohorte a un dossier repérable. Le tableau de bord distingue les niveaux exécutés, gagnés, arrêtés et encore sans témoin. Chaque producteur de prose est suivi. |
| 1. Migration verticale | Éliminer les phrases métier restantes sur SS10 L5, y compris les raisons du premier choix, les préparations et les contreparties en cas d'arrêt. Utiliser aussi des cas de contact et de continuité distincts de SS10. | Deux familles au moins réutilisent les mêmes constructions à partir de relations structurées. Une combinaison d'arguments et de propositions réservée au test se réalise sans ajouter de règle de phrase. Les liens restent exacts. |
| 2. Migration par familles de raisonnement | Traiter successivement perception et contrôle, mouvements et contacts, commandes composées, accès et ressources, objectifs et alternatives, échecs et reprises. Remplacer les règles qui sélectionnent des événements en lisant une justification anglaise par des événements typés. | Chaque lot supprime ses anciens producteurs après qualification. Le chemin de rendu des nouveaux retours exige une provenance structurée. Les cas historiques sont lisibles avec leur provenance d'origine, avec une migration suivie pour chaque trace retenue dans le corpus de qualification. |
| 3. Qualification des 109 | Rejouer du niveau 1 en SIC avec les budgets d'origine, par lots GitHub équilibrés et sur une révision unique. Auditer le sens, la fidélité aux retours et la lisibilité. | Le contrôle de couverture ci-dessous passe pour la cohorte complète. Les limites de résolution sont relevées au niveau où elles surviennent. |
| 4. Raisonnement actif | Faire consommer aux décisions les prémisses, les dépendances et les résultats possibles déjà employés par la grammaire. Comparer le moteur actif aux deux témoins décrits ci-dessous. | Les gains se mesurent sur des combinaisons de mécanismes réservées à l'évaluation. Chaque gain cite la décision qui diverge, la preuve apportée et son coût. |

Le premier lot de code partagé définit les termes, les propositions, la portée et les preuves, puis raccorde le reçu natif et le rendu. Les lots de migration peuvent ensuite travailler en parallèle par producteur. Les changements au vocabulaire logique, aux règles de preuve et à l'arbitrage passent par une revue commune. Un prédicat ajouté pour une famille doit avoir un sens qui puisse être testé avec d'autres arguments et observations.

## Définition du 100 %

| Mesure | Condition de clôture |
| --- | --- |
| Producteurs | **Zéro** producteur de phrases métier préécrites sur le chemin de rendu qualifié. Le contrôle de source inspecte aussi les phrases fixes, les fragments préécrits dissimulés dans les arguments et les textes issus de configuration. |
| Explications rendues | **100 %** des affirmations du corpus rejoignent des propositions typées et leur provenance. Les commandes tentées, les effets attendus ou observés, les hypothèses réfutées et les effets encore inconnus sont distingués. Une raison manquante apparaît comme telle et bloque la qualification du producteur concerné. |
| Raisons du moteur | Toute raison déterminante effectivement consommée pour une décision expliquée est représentée. Pour chaque essai, le reçu permet de retrouver le choix, la mesure, le verdict et la raison de transition. Les alternatives sont celles que le moteur a réellement comparées. |
| Preuves et chronologie | **Zéro** lien manquant, périmé, mal associé ou provenant du futur de l'action. Le retour et le niveau pointés sont contrôlés automatiquement et inspectés dans les revues. Une preuve de progression officielle précise sa portée. |
| Jeux et niveaux | Les **109 jeux** et les **708 niveaux** ont chacun un statut documenté. Une victoire, un blocage et une absence de témoin sont comptés séparément. Tout niveau sans témoin de la trajectoire concernée reste ouvert dans le bilan de validation dynamique. Les rejets et les arrêts observés font partie de la campagne. |
| Lisibilité | Un lecteur peut expliquer ce que SIC cherche, pourquoi, quelle preuve l'a fait changer d'avis et comment le niveau s'est terminé. La revue donne une note de 0 à 5 pour la clarté, la fidélité, la continuité, le vocabulaire et l'utilité des preuves. Les résultats par jeu et les défauts graves sont publiés avec les ancrages d'action. |

La CI contrôle à la fois les producteurs qui introduisent de la prose et le chemin emprunté par les explications rendues. Une moyenne de lisibilité élevée laisse chaque déclaration factuelle soumise à la couverture de preuve. La couverture des formulations, la couverture des rejeux et le taux de résolution ont des dénominateurs distincts.

## Expériences qui peuvent améliorer le solveur

1. **Composer des usages déjà mesurés.** Quand le manque d'accès est associé à un repère à maintenir, rechercher les entités susceptibles de le tenir avec leurs capacités déjà établies. Le miroir peut alors être proposé parce qu'il est déplaçable et pourrait occuper durablement le repère. Le transfert reste un autre usage éprouvé du même objet.
2. **Préparer un essai discriminant.** Pour départager deux hypothèses, rechercher une configuration atteignable dans laquelle leurs résultats divergent. Comparer le coût de préparation, le risque de perdre une ressource et l'information attendue. Définir avant l'action ce qui fera poursuivre, conclure ou réviser.
3. **Évaluer une suite peu informative.** Comparer l'état pertinent, les hypothèses ouvertes et les effets discriminants aux essais déjà exécutés. Un même geste peut redevenir utile si un acteur, un support ou une autre prémisse a changé. Quand seules quelques actions informatives restent accessibles, les comparer explicitement avec leurs coûts et leurs effets attendus.
4. **Décider quand essayer de résoudre.** Passer à une tentative quand les prémisses critiques d'un chemin sont étayées et que les hypothèses restantes ont un risque acceptable et une conséquence observable. Si le chemin dépend d'une ressource devenue inaccessible, comparer la révision locale et la reprise depuis l'entrée avec les preuves acquises.
5. **Examiner un raccourci.** Quand une trajectoire gagne en contournant une dépendance supposée, consigner le succès officiel et la dépendance dont le rôle reste incertain. Une comparaison contrôlée peut éprouver l'hypothèse de raccourci. Une conclusion sur l'intention du concepteur exige une source distincte.

Comparer **A**, la révision de départ, **B**, la même politique de décision avec le rendu compositif, et **C**, les décisions qui consomment les nouvelles relations. A et B sont comparés sur leurs tickets et retours exécutés. B et C sont comparés sur les victoires, les essais discriminants, les préparations inutiles, les blocages, les resets, les coûts et la première divergence utile. Séparer un jeu entier ou une combinaison de mécanismes de l'ajustement, puis permuter les palettes et modifier les positions sur des variantes de test pour éprouver la portée des relations.

**Premier gain attendu à démontrer**. Sur un cas réservé, C propose un essai qu'aucun témoin ne propose sous le même budget. Le retour départage des hypothèses, rend un plan admissible ou mène à une victoire supplémentaire. Le résumé expose la combinaison de faits qui a créé ce choix, puis le retour qui l'a confirmé ou révisé.
