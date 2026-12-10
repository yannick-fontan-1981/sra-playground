# PORT / S5I5 / SC25 — remise pour le rapprochement commun

Source **b525faabad37ac45a63c6fc51a8fb4ca7983f799**, run **48479717980**, artefact **16370232344**. ZIP SHA256 `d0d6c31518310c6c00a5bb83743de938a3f5e7fa7f66a61d9510082eb0c82aa8`.

## Résultat vérifié

TypeScript et 17 tests ciblés passent. Le rejeu propre depuis L1 couvre PORT 116 actions/6 niveaux, S5I5 252/8 et SC25 153/6 : 521 actions, 20 niveaux, mêmes traces, effets, préfixes et budgets que F, zéro recovery. Les notes ci-dessous portent seulement sur 39/61/62 actions relues.

| Jeu | Portée | Why éligibles/orange | Check éligibles/orange | Observed éligibles/orange | Note |
|---|---:|---:|---:|---:|---:|
| PORT | 39 | 33/6 | 39/0 | 0/39 | 3.8/5 |
| S5I5 | 61 | 61/0 | 61/0 | 1/60 | 4.0/5 |
| SC25 | 62 | 60/2 | 60/2 | 0/62 | 3.7/5 |

315 champs éligibles après intégration ; 171 restent orange. Les fichiers de revue conservent 486 comparaisons indépendantes, les textes exacts, les faits, les références et les offsets. Aucune qualification automatique ni activation du blanc.

Les 140 champs modifiés ont été relus. 345 jugements sont reconduits après identité complète du natif ; Check SC25 A111 reçoit un erratum explicite, sans changement de texte ni réécriture du jugement historique e331.

## Correctifs privés clos

Les Why/Check propres relus sont corrigés sans changement de grammaire, rendu, décisions, commandes ou qualification. Les retours sont séparément évalués et restent orange tant que le raccordement et ses captures dépendantes perdent un détail utile.

- PORT : zéro visite restante, liaison hypothétique des marques, couverture et sortie dans une proposition, prochaine cellule distincte du passage visé, animation terminale séparée de l’avancement.
- S5I5 : identité de jauge/barre/commande, premier test et retour mesuré, alternatives comparées, cible nommée, un seul Check à deux issues ; si le marqueur est fixe, comparer la même barre.
- SC25 : exemple utilisé pour sélectionner la case, empreinte étroite au service de l’alignement, nombre de gestes disponible, tir prudent, déplacement mesuré et recharge vérifiée seulement après contact.

## Travaux propres dépendants encore ouverts

Une absence d’effet visible dans Observed ne transforme pas automatiquement un producteur propre en composant commun. Le lecteur de retour est partagé ; les captures et le formatage ci-dessous restent propres aux jeux. Ils doivent être achevés avec son raccordement :

- PORT : compléter le formateur propre non raccordé pour nommer newPair et le maintien des indicateurs confirmés.

- S5I5 : capturer au retour la rotation et les géométries réellement mesurées avant de les exposer au lecteur commun.

- SC25 : capturer au retour les cases de démonstration, le vol et l’ouverture mesurés ; ne pas parser la phrase héritée.

## Cas et tests proposés

### PORT.return.pair-and-crossing

**Actions :** PORT L6 A104, PORT L6 A105, PORT L6 A111.

Observed perd la nouvelle paire à A104, puis l’ouverture partenaire, l’atterrissage et la distinction entre des indicateurs modifiés et déjà confirmés. Il manque donc le fait qui autorise la traversée suivante.

**Prérequis partagé :** resolution-reasoning.ts doit lire le schéma sic.paired-passage-return.v1 avec garde de session, beforeRef/afterRef, stabilité et résultat réellement mesuré. Il utilise encore sa branche générique de passage.

**Travail propre dépendant :** Les faits sont déjà capturés. pairedPassageReturnClause est un formateur propre, actuellement non raccordé ; lors du raccordement, il doit aussi nommer newPair et rendre explicitement indicatorsConfirmed=true avec indicatorsChanged=false, au lieu de dire seulement que les connexions ont changé. Ce reliquat propre dépendant est déclaré ouvert.

**Tests proposés :**

- A104 : pairingChanged=true et newPair=19,15/31,19 doivent désigner ces deux ouvertures, pas seulement une modification générique.
- A105 : crossing.from=[31,15], crossing.to=[19,19], landing=[15,19] doivent conserver entrée, partenaire et atterrissage distincts.
- A111 : paire déjà confirmée et indicateurs inchangés ne doivent pas produire une nouvelle reconfiguration.
- Référence afterRef étrangère ou future : aucun constat qualifié ; ne pas promouvoir une prévision en observation.

Les témoins du JSON associé conservent le fait choisi, le retour natif, les trois textes exacts, les références et la référence location de chaque action.
### PORT.return.animation-and-stability

**Actions :** PORT L6 A116.

Le Check privé corrigé sépare maintenant occupation pendant l’animation et avancement. Observed dit seulement que le niveau 6 est terminé et perd la limite du constat physique.

**Prérequis partagé :** Le lecteur commun de retour doit garder séparément le témoin d’animation et le progrès officiel ; un changement de niveau ne prouve pas une position finale stable.

**Travail propre dépendant :** Le schéma propre contient déjà animationArrivalFrame=1, completedLevel=6, stableBoard=false et landed=null. Le formateur propre garde cette distinction mais attend le raccordement partagé.

**Tests proposés :**

- A116 : témoin d’animation présent → occupation de la sortie dans la frame correspondante ; ne jamais affirmer un atterrissage final stable.
- Même progrès officiel sans témoin d’animation → mention du niveau terminé seulement, avec incertitude physique conservée.

Les témoins du JSON associé conservent le fait choisi, le retour natif, les trois textes exacts, les références et la référence location de chaque action.
### PORT.coordinates.same-location

**Actions :** PORT L6 A114.

Le même point est rendu pixel(44,48) dans Why/Check et pixel(43,47) dans Observed. Les faits utilisent la position brute[43,47] ; le lecteur ne peut pas relier les deux conventions.

**Prérequis partagé :** Contrat commun des coordonnées du rendu et des retours dans resolution-reasoning.ts/grammaire. La branche privée utilise déjà la même convention dans Why et Check.

**Travail propre dépendant :** Aucun contournement par une seconde convention propre. Le raccordement devra conserver les coordonnées brutes dans les faits et la conversion commune dans les trois champs.

**Tests proposés :**

- Même position brute[43,47] → même position affichée dans Why, Check et Observed.
- Position proche du bord[0,0] → une seule conversion ; garder x/colonne et y/ligne sans inversion.

Les témoins du JSON associé conservent le fait choisi, le retour natif, les trois textes exacts, les références et la référence location de chaque action.
### PORT.prepared.visual-role

**Actions :** PORT L4 A61, PORT L4 A62, PORT L5 A80, PORT L5 A81, PORT L6 A99, PORT L6 A100.

Le Why préparé demande de retrouver un indicateur prédit qui n’est pas un élément distinct du plateau. Le suivi de la vraie pièce, la prévision transférée et le retour sans déplacement doivent être distingués.

**Prérequis partagé :** preparedChoiceRationale dans choice-prepared-rationale.ts et lecteur commun sic.preview-return.v1 ; la fonction sert plusieurs jeux. Les pairs absents ne peuvent pas être inventés.

**Travail propre dépendant :** Aucun producteur PORT privé ne peut réparer cette attribution sans changer le producteur préparé commun. Les six Why restent orange ; leurs Check déjà localisés sont évalués séparément.

**Tests proposés :**

- peers=[] / peers=0 : ne mentionner aucun pair fixe.
- PORT A61 et A62 : conserver la pièce réelle au même endroit et la prévision contredite ; ne pas appeler le marqueur prédit une pièce visiblement déplacée.
- Comparer au cas GRIL A40 : le changement concerne un contour de sélection du bandeau, pas le déplacement d’une pièce du plateau.

Les témoins du JSON associé conservent le fait choisi, le retour natif, les trois textes exacts, les références et la référence location de chaque action.
### S5I5.return.measured-geometry

**Actions :** S5I5 L5 A146, S5I5 L6 A147, S5I5 L8 A218, S5I5 L8 A252.

Observed réduit une rotation et les barres emportées à des pixels modifiés, ou un alignement final au seul niveau terminé. La mesure qui justifie la prochaine pression disparaît.

**Prérequis partagé :** Le chemin commun de retour doit accepter des faits géométriques typés et référencés. Le retour natif de rotation porte matched=null et aucune observationFacts ; les expected du choix ne sont pas des observations.

**Travail propre dépendant :** Une capture propre au retour S5I5 devra mesurer le sens réel, les barres et marqueurs transportés, ainsi que les alignements montrés pendant l’animation. Il ne faut ni parser l’anglais hérité ni recopier expected sans garde. Cette capture propre demeure un travail dépendant explicite.

**Tests proposés :**

- A147 : deux sens prévus avant commande ; après commande, seule la rotation réellement mesurée et ses barres transportées peuvent être constatées.
- A218 : marqueur fixe ; identifier la même barre bleue avant/après et ne pas inventer son déplacement à partir du marqueur.
- A146/A252 : distinguer marqueurs montrés alignés dans l’animation, autres assemblages projetés et progression officielle ; aucun état final stable inventé.

Les témoins du JSON associé conservent le fait choisi, le retour natif, les trois textes exacts, les références et la référence location de chaque action.
### SC25.return.transient-demonstration

**Actions :** SC25 L1 A1.

Observed dit que 9 pixels ont changé dans la frame 2. Il perd le caractère temporaire de la démonstration, les quatre cases du panneau et leur retour à l’apparence initiale.

**Prérequis partagé :** Le lecteur commun doit distinguer patch de différence sélectionné, ensemble des cases démontrées et frame stabilisée ; aucun nombre de pixels ne doit être converti en nombre de cases.

**Travail propre dépendant :** Une capture propre de la démonstration doit conserver les quatre cases réellement surlignées et leurs frames before/transient/settled. Le patch de 9 pixels de publicResponse.transient est une preuve partielle, pas les quatre cases à lui seul.

**Tests proposés :**

- A1 : le patch[29,49,31,51] de 9 pixels n’est pas quatre cases. Lire les frames et vérifier les cases séparément.
- Surlignage vu dans une frame puis disparu à settled → observation transitoire ; jamais état durable affirmé.

Les témoins du JSON associé conservent le fait choisi, le retour natif, les trois textes exacts, les références et la référence location de chaque action.
### SC25.return.projectile-and-opening

**Actions :** SC25 L6 A122, SC25 L6 A139.

Le retour composé perd l’inset atteint et la barrière ouverte. Le texte hérité et le retour natif les nomment, mais experimentVerdict=supported ne constitue pas à lui seul un détail géométrique.

**Prérequis partagé :** Le lecteur commun doit recevoir des faits de vol et d’ouverture réellement mesurés, indépendants des choix et des seules chaînes anglaises du retour.

**Travail propre dépendant :** La capture propre SC25 doit conserver inset, barrière, frames de vol et état final de l’ouverture avec leurs références. nativeCheck.observed contient encore la phrase héritée ; elle sert de piste de revue, pas de preuve typée suffisante pour une admission automatique.

**Tests proposés :**

- A122 : conserver inset row35/column19 puis barrière row39/column44 dans deux constats dont les temps diffèrent.
- Trajectoire vue sans disparition de la barrière → ne pas dire que le passage est ouvert.
- A139 : conserver l’identité de la seconde ouverture ; A147 doit se relier aux deux ouvertures déjà mesurées.

Les témoins du JSON associé conservent le fait choisi, le retour natif, les trois textes exacts, les références et la référence location de chaque action.
### SC25.prepared.terminal-uncertainty

**Actions :** SC25 L6 A152, SC25 L6 A153.

A152 qualifie trop tôt l’objet de movable ; A153 convertit un succès officiel antérieur en contact physique confirmé. Les deux Check sont absents, et Observed A153 perd explicitement le contact non vérifié.

**Prérequis partagé :** preparedChoiceRationale et lecture commune des fins de niveau. La fonction est réellement partagée ; le progrès officiel et la preuve du contact sont deux faits distincts.

**Travail propre dépendant :** Les deux Why/Check préparés restent orange. Aucun correctif du producteur propre cuePreparationChoice ne peut remplacer ces branches sans modifier le routage préparé partagé.

**Tests proposés :**

- A152 : un objet candidat reste un objet à tester jusqu’à mesure de son mouvement.
- A153 : official_boundary matched=true autorise la fin du niveau, pas le contact. Conserver la réserve héritée sur le contact et la condition exacte de victoire encore ouverte.
- Un Check distinct doit demander position/occupation et avancement ; un succès officiel isolé ne satisfait pas le premier.

Les témoins du JSON associé conservent le fait choisi, le retour natif, les trois textes exacts, les références et la référence location de chaque action.

## Tests ciblés déjà passés

- PORT: zero remaining visits selects the exit, independent of coverage search mode
- PORT: the next crossing and the complete coverage route keep separate distances and identities
- PORT: terminal Check separates animated occupancy from official advancement
- PORT: a winning animation is not a settled physical arrival
- S5I5: the positive increment is bounded by the target on the last press
- S5I5: clearing a different marker route does not confuse it with the marker being retracted
- S5I5: release and restoration keep different causal purposes
- S5I5: a shared control lengthens all actual receivers and an unmeasured turn has two predictions
- S5I5: an unknown turn with a fixed marker compares one bar under both hypotheses
- S5I5: compared alternatives and a reached target keep their distinct roles
- SC25: copying points from the small sample to the matching large panel square
- SC25: the last copied square launches a test whose animated flight and settled opening are checked separately
- SC25: resizing serves this route, without inventing a universal size restriction on transfer
- SC25: the alignment target, immediate landing and final exit are distinct landmarks
- SC25: an approach reserves the gauge increase for future contact
- SC25: a new movement is measured, and resizing checks the predicted heading
- all three certificates retain their pre-action facts despite later source mutation

## Actions exactes à ouvrir dans Playground

Charger la session du run 48479717980 / artefact 16370232344. A désigne la séquence globale. Les instructions suivantes ne supposent pas une campagne relancée sur une tête ultérieure.

### PORT

- Niveau 1 : A1, A2, A3, A4, A15, A16. Apprentissage des ouvertures, approche, puis sortie sans visite restante.
- Niveau 4 : A61, A62, A63, A64. Limite du producteur préparé commun puis reprise du plan propre.
- Niveau 6 : A99, A100, A101, A102, A103, A104, A105, A106, A107, A108, A109, A110, A111, A112, A113, A114, A115, A116. Chaîne entière : reconfiguration A104, traversées A105/A107/A110/A111/A113, puis sortie A114–116. A116 sépare animation et avancement.

### S5I5

- Niveau 1 : A1, A7, A8, A9, A12, A13. Jauges identifiées, commandes inconnues et écrêtage de longueur.
- Niveau 2 : A14, A15, A16, A17, A25, A26, A27, A51. Commande sans effet, effet mesuré, test du retour puis route vers la cible.
- Niveau 5 : A123, A124, A125, A126, A127, A144, A145, A146. Déplacer un marqueur déjà aligné pour dégager l’autre assemblage, puis le restaurer.
- Niveau 6 : A147, A148, A149, A171. Pivot encore inconnu : un Check, deux destinations alternatives.
- Niveau 8 : A217, A218, A219, A220, A221, A222, A247, A248, A249, A250, A251, A252. Même barre bleue pour départager les sens quand le marqueur ne bouge pas ; alignement final.

### SC25

- Niveau 1 : A1, A2, A3, A4, A5, A6, A7, A8, A16, A17. Démonstration temporaire, correspondance exemple/panneau, réduction, déplacement puis limite du contact final.
- Niveau 3 : A23, A24, A25, A26, A34. Préparer l’alignement, appliquer le motif et tester le tir lié à une barrière.
- Niveau 4 : A35, A36, A37, A38, A39, A40, A46, A47, A48, A49, A50, A60, A61. Empreinte étroite, maintien de direction, tir puis recharge future A50.
- Niveau 6 : A107, A108, A109, A110, A111, A112, A113, A114, A115, A116, A119, A120, A121, A122, A123. A111 conserve une comparaison sans inventer la direction ; A116 borne la route ; A122→A123 sépare ouverture et recharge.
- Niveau 6 : A136, A137, A138, A139, A140, A143, A144, A145, A146, A147, A150, A151, A152, A153. Seconde ouverture, recharge A140, transfert sans imposer une petite taille, trajet par les ouvertures et contact final non vérifié.

## Reprise exacte

Sauvegarder cette revue liée à b525faab sur la branche du lot 4. Au rapprochement commun, traiter les cas de retours, de coordonnées et de préparation listés, puis relire ces ancres sur le SHA réellement intégré. Aucun autre rejeu privé requis pour cette remise.
