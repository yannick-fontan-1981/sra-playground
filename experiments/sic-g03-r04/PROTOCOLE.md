# Prismes · R04 · Contraste public de développement v1

Gel du 11 décembre 2026 avant exécution. Cette version sert à éprouver la faisabilité de G03. Un univers, aucun moteur, aucune réserve. Ne rien déduire d’une victoire isolée.

## Versions et limites

Branche `experiment/sic-g03-r04-prismes-20261211` depuis `f8ce67dbf7e4df0eb8a3c65843015ea2c527006b` (G02 sur `1e48ce6c03513fe87ef14be3f751fe5031a7fd01`). Protocole public V6 de cette référence. Documentation lue à `d2244f106b4d5d1f040d352cb99c753901dfa6e4`. Node 24.24.0, modules ES sans dépendances. Figer aussi par commit la source jeu, lecteur, politique et évaluateur avant le premier essai. Si un contrôle échoue, conserver la tentative et distinguer la révision.

Un épisode commence à L1, sans connaissance des autres parties. Six clics, six ticks maximum, trois pour découvrir et éprouver le code visuel, deux pour mesurer et un pour répondre. Un clic hors cible ou une erreur d’étalonnage termine la partie. Toute soumission au-delà de l’étalonnage est irréversible. Aucune attente, restauration, reprise, limite de temps humain, horloge, somme d’effets ou évolution autonome. Chaque interrogation rend immédiatement son observation. Plafond de 12 000 groupes d’histoires non terminaux par vérification, arrêt sans verdict au dépassement. Ces bornes caractérisent le jeu de développement.

## Interface et étapes observables

Seule entrée du témoin à chaque tour, copie JSON de `{frame,frames,availableActionIds,state,level,levelsCompleted,stepIndex}`. Cadre 64 × 64, indices de palette 0 à 15, une seule image identique dans frames, [6] en jeu, aucun ajout. Sortie `{id:6,data:{x,y}}` entière dans le carré ou abstention externe. Pas de métadonnées de partie, cible, règle décodée, image suivante, branche, solution, état privé ou retour de l’évaluateur. Le lecteur spécialisé connaît la grammaire du dessin et du jeu, doit localiser formes, boutons, liaisons, écrans et tuiles par les pixels. Il ne reçoit pas les coordonnées des commandes. Décision distincte de la lecture. Les preuves et le calcul de garantie restent hors du sujet.

1. A1 et A2. Un seul poussoir central relié successivement à chacun des deux échantillons exposés. Reconnaître les deux reproductions dans le viseur. A3. Reconnaître parmi les quatre tuiles la paire exposée dans son ordre et éprouver le mode de réponse. Ce préfixe commun ne révèle ni les signes du défi ni son premier branchement.
2. A4. Deux signes cachés, deux fils vers le même signe. La fourche visible distingue le poussoir qui lit ce signe puis sépare immédiatement les connexions. L’autre lit sans les séparer. Disponible avant et après. Les quatre tuiles restent soumettables. Un seul signe ne permet pas de garantir la paire. Le viseur duplique une lecture simple dans un même cadre. Aucun rappel automatique de son origine après la séparation.
3. A5. Si la première mesure est nette et cohérente, viser le signe encore inconnu. **Répéter** quand la fourche y conduit, **changer** dans le cas inverse. Le rival inédit reste admissible. Inverser la source initiale à connexions actuelles et retour égaux doit inverser ce choix. Après une lecture rayée ou deux copies incompatibles de la même source, suspendre la conclusion. La fourche redonne le défaut, essayer l’autre lecteur. Il peut rendre une paire ordonnée dans deux cadres distincts. Dans le contrôle persistant il manque toujours un signe. Avant cet essai, impossible de distinguer ce contrôle du masque récupérable.
4. A6. Associer les signes à leurs emplacements et consommer les deux valeurs en choisissant la tuile correspondante. Si une valeur manque, constater l’abstention sans inventer de commande. Vérifier séparément la décision, le clic effectivement exécuté, son retour, la réponse et la clôture.

## Prédictions et réfutations

Croiser deux habillages (formes, couleurs et disposition des tuiles), côté de la fourche, premier signe relié et orientation finale, chacun binaire, avec les quatre paires de signes indépendantes. Même produit pour chacune des quatre conditions, soit 64 configurations par condition. Des permutations ne créent pas de nouveaux univers.

| Condition | Prévision par politique sur histoires publiques |
| --- | --- |
| Clair | 64 garanties, 32 répétitions et 32 changements. Pour chaque paquet après fourche, deux histoires aux choix sûrs disjoints. |
| Rayé et récupérable | 64 garanties par la mesure indépendante. Répéter ne sépare rien. |
| Contradiction | 64 garanties après rejet des copies discordantes et nouvelle mesure indépendante. Aucun arbitrage par majorité. |
| Masque persistant | Aucune garantie. 64 abstentions après l’autre mesure, à exclure du dénominateur des parties gagnables. |

Énumérer dès la racine sur l’union des trois conditions gagnables, puis séparément pour les contrôles. Jamais de sélection de stratégie par condition. Vérifier les 4 096 clics et réduire aux classes de transition du plateau (centre, deux poussoirs, quatre tuiles, fond). Explorer toutes les classes et tous les historiques, y compris les ouvertures rivales et les erreurs. Grouper seulement par préfixe d’actions et paquets observés complets. Vérifier indépendamment des transitions du jeu le résultat attendu des soumissions et lectures. Tout gain garanti en cinq gestes, autre ouverture garantie, possibilité d’ignorer un des deux signes ou absence de consommation invalide la construction.

Comparer à toujours répéter, toujours changer et choisir un côté fixe. Tester l’inversion des rôles et la permutation des formes. Contrôler les octets des paquets courants, commandes antérieures, coûts et images, puis retirer seulement les fils initiaux du défi en gardant tout le reste, y compris la valeur lue. Exiger la perte de garantie dans le clair. Même en rendant cette preuve à la soumission, l’intersection vide des gestes sûrs à A5 doit subsister. Une fuite par animation, compteur, position, commande initiale ou couleur seule, un geste de remplacement sûr commun ou un masque qui révèle la réponse impose l’arrêt et le diagnostic. Une bonne devinette reste possible.

Après faisabilité, proposer six tableaux humains progressifs du **même** mécanisme, avec découverte guidée, déplacements, croisements, mesure trouble puis contradiction. Ce parcours ne compte ni comme six univers, ni comme test à l’aveugle. Toute ambiguïté perceptive est à consigner au premier préfixe concerné. Aucune inférence sur SIC, aucun passage à G04.

### Précision avant le premier essai

À la relecture de la source intermédiaire 7de8e1c, deux fils de couleurs distinctes avant séparation permettraient de déduire le premier branchement par leur décompte. Ils porteront donc une teinte commune avant séparation. Vérifier les histogrammes identiques sur **tout** le préfixe des jumeaux. Ajouter comme contrôle de perception une réflexion horizontale intégrale avec clics inversés à la frontière du banc, sans signal au témoin. Cette transformation ne change ni le corpus ni le plafond. Le code final de contrôle, y compris ces deux précautions, est figé avant toute exécution de Prismes.
