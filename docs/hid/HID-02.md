# HID-02 · Une décision à la fois dans le chat

Pour commencer, dire « Ouvre HID sur CAVA » ou « Reprends HID ». Codex exécute le protocole et insère le plateau dans le fil. Yannick répond en langage courant, sans formulaire. Premier essai sur CAVA, niveau 2, geste 4. Utiliser le même journal en reprenant une séance.

## Conduite de l’échange

1. **Montrer.** Ouvrir une seule décision vérifiée. Afficher le PNG natif agrandi et ses coordonnées, origine en haut à gauche. En mode libre, laisser Yannick parler avant d’afficher le geste. En mode guidé, partir d'une des 50 situations du pilote. On peut aussi suivre chacun des 927 gestes, depuis le premier si demandé.
2. **Proposer avant de demander.** Séparer le visible, la trace GSA, la meilleure proposition de Codex et l’apport de la fiche oracle V5/V6. Une stratégie ou une piste en attente ne suffisent pas à expliquer un choix. Si nécessaire, dire « raison non consignée ». Suivre la procédure ci-dessous. En mode libre, attendre la première lecture de Yannick puis donner celle de Codex.
3. **Écouter et s’arrêter.** « Est-ce tout ce que tu vois ? Que ferais-tu autrement, et à quoi t’attendrais-tu ? » Une réponse naturelle suffit. Accepter « rien à ajouter », « je ne sais pas », « passe », « montre le geste précédent » et « entoure cette zone ». Une mention ambiguë appelle une clarification courte. Une image intermédiaire ne crée pas une nouvelle décision.
4. **Conserver les mots.** Écrire le message initial à l’identique dans le journal local. Relier, si utile, une région, une décision déjà consultée ou une correction. Une reformulation de Codex reste séparée. Demander confirmation seulement si elle change le sens, l’attente ou le test. Ne jamais attribuer à Yannick une déduction de Codex.
5. **Préparer une épreuve.** Si une attente est exprimée, identifier ce qui devrait être observable et quand. Si un principe est proposé, préciser dans quelles conditions l’appliquer. Proposer un deuxième contexte et un contre-exemple, puis inviter Yannick à en proposer un autre. Conserver séparément les hypothèses rivales et ce qui les départagerait. Les candidats restent pour HID-03. Aucun texte n’agit sur le pilote.
6. **Avancer après chaque validation.** « Je valide » vaut également demande de progression. Effectuer le geste proposé une fois, montrer la nouvelle image dans le chat, comparer la prévision aux observations et présenter la décision suivante avec la proposition de Codex et l’apport de l’oracle. Attendre ensuite le prochain avis. Respecter toute demande explicite de pause, de bilan ou de changement de geste. Une simple remarque ne déclenche pas la progression.

Si le résultat a déjà été discuté ailleurs, consigner cette exposition et exclure la contribution des prévisions aveugles. Le journal mesure seulement l’exposition dans cette séance. CAVA est un contrôle pédagogique connu. Une réponse de l’enseignant n’établit ni une preuve physique ni une généralisation.

## Une proposition à chaque décision

1. Sur le plateau courant et le préfixe déjà public, enregistrer une `proposal` de Codex. Nommer le geste recommandé, son intérêt, l’effet attendu, l’hypothèse concurrente et l’observation qui ferait changer d’avis. Si deux gestes se valent, expliciter le critère de départage. Ne pas inventer de préférence du moteur.
2. Chercher la fiche locale du jeu dans le fonds d’oracles V5/V6. Consulter avec `oracle` les passages de raisonnement utiles à la situation visible. Éviter les solutions niveau par niveau, les fichiers de commandes et les résultats futurs. Le lecteur limite la longueur de l’extrait, il ne garantit pas l’absence de révélations dans le texte. Une fiche commune ne vaut pas deux votes indépendants.
3. Quand une fiche est consultée, consigner une nouvelle `proposal` liée à la première. Préciser ce que la fiche confirme, contredit ou laisse ouvert. Indiquer l’absence de fiche lorsqu’elle manque. Conserver la meilleure proposition de Codex même en l’absence d’oracle. Distinguer une possibilité d’action de la preuve de son effet. Ne jamais fournir le contenu de l’oracle au pilote.
4. Dans le chat, donner la recommandation finale, l’apport de l’oracle et le critère de réfutation **avant** de solliciter l’avis humain. Si l’oracle et Codex divergent, rendre ce désaccord visible. Ne pas révéler le retour. L’avis de Yannick, une hypothèse de Codex, un texte d’oracle et une observation mesurée restent quatre sources distinctes.

**Principe proposé par Yannick, à éprouver.** Quand plusieurs hypothèses restent compatibles, les conserver et choisir une intervention dont les résultats attendus diffèrent. Par exemple, si deux objets peuvent être le curseur, cliquer sur une destination commune et suivre chaque objet depuis son emplacement initial. Si le résultat est ambigu, différer l’attribution. Codex propose de privilégier à risque comparable une intervention qui fait aussi progresser la partie.

## Quand Yannick dit « je valide »

Sauf restriction explicite, cette formule demande d’intégrer **la proposition de Codex et l’apport de l’oracle présentés ensemble** dans la modélisation et les principes de raisonnement HID. Conserver le texte original. Utiliser `agree` avec la dernière proposition de la décision courante, préciser `parent` si une autre proposition est désignée. `scope` permet une validation limitée à `["codex"]` ou `["oracle"]`. Consigner chaque restriction précise dans le texte et la respecter.

Dans le même échange, traduire les apports en relations, prévisions, contre-exemples et procédures de vérification. Ajouter les règles au modèle de travail, les tester et rendre compte de leur portée. Une ligne de journal seule ne termine pas l’intégration. L’accord porte sur la séance pédagogique. Il ne prouve pas une loi physique et ne modifie pas le pilote autonome.

Pour une proposition de clic, consigner `click:[x,y]` dans chaque version de `proposal`. Par défaut, `agree` valide puis avance sans confirmation supplémentaire. Sur la trace du pilote, il renvoie le geste, son résultat et la décision suivante dans `next` si elle existe. Éviter tout second appel à `next`. Utiliser `advance:false` si Yannick demande de rester sur l’image, ou pour traiter séparément une autre progression explicitement demandée.

Si le clic diffère de celui du pilote, le lecteur rejoue le préfixe vérifié puis le clic proposé dans une bifurcation native. Le journal conserve les clics et les empreintes des images obtenues. Pour les propositions suivantes, garder l’identifiant initial de la bifurcation et fournir le nouveau clic. `resume` reconstitue le dernier résultat sans avancer. Séparer cette lecture de celle du pilote, dont le retour archivé reste masqué. Une ancienne validation peut être reprise par `advance` avec son numéro dans `agreement`. Ne jamais substituer le retour du pilote à une bifurcation en échec.

### Auto-validation jusqu’au niveau suivant

Quand Yannick délègue explicitement la suite du niveau, conserver son message exact avec `agree` et `autoUntilNextLevel:true` sur la bifurcation active. L’accord humain couvre la proposition en cours. Pour chaque geste suivant, enregistrer une nouvelle proposition, la lecture de l’oracle, puis la proposition révisée. Passer `autoAgree` avec le numéro de l’accord humain dans `request` et celui de la proposition dans `parent`. Ce vote est attribué à Codex. Le conserver séparément des observations et des validations humaines.

Après chaque clic, vérifier le résultat avant de choisir la suite. Comparer les prévisions aux sites observés, conserver les écarts et les corrections, puis recalculer le trajet depuis l’état obtenu. Une divergence demande une nouvelle lecture. Ne pas recopier aveuglément le reste du trajet. Au crédit, conserver la dernière image distincte de la transition, le compteur et la première image du niveau suivant. L’autorisation expire au changement de niveau. Reprendre avec une nouvelle validation humaine.

### Auto-validation jusqu’au verdict du jeu

Sur délégation explicite pour tout le jeu, utiliser `autoUntilWin:true` à la place de `autoUntilNextLevel:true`. Le mandat est attaché à la bifurcation courante. Un nouvel accord humain remplace le précédent. Si le premier geste validé a été testé sur une copie, conserver son résultat séparément et utiliser `advance:false` sur l’accord du parcours principal. Enregistrer alors une proposition nouvelle avant toute auto-validation. Conserver le clic exécuté et le motif du changement. Arrêter la progression dès que le moteur quitte `NOT_FINISHED`, y compris en cas de défaite. Un échec ne vaut jamais résolution.

## Modélisation validée pour la revue

La [modélisation des destinations](../../src/gsa/landing-hypotheses.mjs) étend localement l’ontologie GSA et utilise `WorldGraph`. Elle ne change pas la politique du pilote. La validation humaine concerne la pertinence de l’hypothèse et du principe. Son domaine de transfert reste à mesurer.

- **Dépendance géométrique possible.** Si des sites de même apparence partagent un écart avec un objet, à permutation des axes et réflexion près, ouvrir une hypothèse de destination pour chaque site. Conserver les objets concurrents. La sélection locale et le décor restent des explications rivales.
- **Admission et progression.** Une mise en évidence suggère une possibilité locale. Elle ne démontre ni une arrivée ni la viabilité du trajet. En mode guidé, `hidHypotheses` expose les candidats séparément de la trace historique. Le détecteur actuel compare des composantes de même emprise et peut manquer d’autres signatures visuelles.
- **Portée d’une observation.** À la révélation, `hidEvidence` mesure seulement le déplacement d’une signature unique entre départ et arrivée avec un repère fixe. Sa réapparition est compatible avec un déplacement ou une substitution. Un exemple ne valide pas les autres directions.
- **Action instructive.** À risque et coût comparables, `usefulProbes` privilégie les tests qui distinguent des hypothèses et servent aussi l’objectif. Les prédictions et l’intérêt pour le but doivent être fournis indépendamment. Conserver les ex æquo. Le filtre sert à la revue et ne déclenche aucun clic.
- **Dépendance dynamique.** Après déplacement, comparer les sites attendus depuis le nouveau point aux sites réellement mis en évidence. Une concordance renforce la relation. Une absence ou un ajout inattendu impose de revoir la projection. En cas de lecture insuffisante, suspendre le verdict.
- **Conséquences indirectes.** Comparer tout le plateau après stabilisation et conserver les régions modifiées hors des objets suivis. Une barre qui raccourcit évoque une réserve. Garder sa longueur en pixels, sans la convertir en gestes ni supposer que sa variation est constante. L’oracle peut proposer une interprétation distincte.
- **Simulation avant le clic.** Dès qu’une loi candidate lie les destinations futures à l’action, [simuler les états successifs](../../src/gsa/landing-simulation.mjs) jusqu’au but. Utiliser les choix visibles au premier pas et les choix simulés ensuite. Dans une grille fixe, l’adaptateur suppose un terrain constant, une cible fixe et une famille de déplacements stable. Recalculer après chaque geste. Pour une porte, une collecte ou un budget déterminant, inclure cette mémoire dans la clé d’état avant toute conclusion. Le simulateur générique accepte ces états, l’adaptateur visuel actuel ne les infère pas.

- **Renforcement par la prévision.** Compter une comparaison par transition révélée, quel que soit le nombre de destinations. Mesurer les sites de même apparence indépendamment de la loi testée pour détecter aussi les sites inattendus. Deux concordances sans contradiction renforcent l’hypothèse dans le contexte courant. Ce seuil de travail ne prouve ni la loi complète ni le transfert. Une contradiction impose une révision, même après des concordances ultérieures.
- **Réserve et coût projeté.** Comparer la longueur du trajet avec les baisses successives du même indicateur lors de déplacements observés. Après au moins deux mesures consécutives, calculer la marge en pixels sous l’hypothèse que les baisses restent dans la plage observée. Suspendre l’estimation si le témoin devient ambigu. Ne déduire aucun nombre exact de commandes du nombre de pixels.

La commande guidée fournit `hidSimulation` avec le chemin hypothétique et les choix prédits après chaque premier clic. Chaque choix comprend désormais sa propre recherche de continuation. Utiliser `{"op":"resume","simulate":true}` avec un nouveau nom de fichier pour tracer ce chemin. Le retour livré séparément contient `hidRedistribution` et `hidIndirect`. La synthèse `hidReview` utilise uniquement la suite contiguë de transitions déjà révélées avant la décision courante dans ce niveau. Les analyses recalculées sur ces traces historiques restent distinctes des décisions archivées de GSA.

Origine de la proposition et de la validation humaine dans la revue du premier geste de CAVA, avec la fiche de raisonnement, sections 3 et 3.2. Les tests contrôlent la palette inversée, l’ambiguïté, les témoins manquants et les deux premiers plateaux. Ils ne constituent pas une épreuve de transfert sur un jeu indépendant.

### Distance, contraintes et bilan de fin de niveau

- **Distance fonctionnelle.** Garder la distance géométrique au carré séparée du nombre de gestes du meilleur trajet simulé pour chaque premier choix. À coûts unitaires, privilégier le trajet complet le plus court sous les hypothèses courantes. Pour des coûts variables, la longueur seule ne suffit plus.
- **Portée des obstacles.** L’admission d’une étape distingue départ, franchissement et arrivée. Le modèle de saut n’infère pas une interdiction de survol à partir d’une impossibilité d’atterrir. Le paramètre `allows(operation, départ, arrivée)` permet de tester ces restrictions séparément. Ce sont des hypothèses à confronter aux observations.
- **Cible éclairée.** Un cadre complet de même couleur et de même emprise que les autres invitations peut entourer un symbole centré. Conserver alors les deux rôles candidats, destination possible du clic et but du trajet. Le cas de CAVA L1 a motivé cette correction rétrospective. Il ne mesure donc pas un transfert indépendant.

Sur demande explicite de bilan du niveau, consigner la demande humaine puis utiliser `retrospect` avec l’identifiant courant, le numéro de la demande dans `request` et `exposeLevelEnd:true`. Le lecteur vérifie les empreintes et le gain d’un crédit. Il conserve la commande finale, le but projeté, la dernière image différente du retour stable en cas de transition, le compteur avant et après et le niveau atteint. Une image distincte peut être une animation de transition. Vérifier visuellement son contenu avant de lui attribuer une arrivée. Si cette image manque, signaler la limite. Le crédit vaut pour la réussite du niveau, pas pour chaque hypothèse intermédiaire.

Le bilan marque la fin du niveau comme vue et les étapes sautées comme exposées. Il ne fabrique pas de réponses et n’affiche pas le plateau du niveau suivant. Ne pas confondre la réussite de la trace historique avec une victoire du modèle HID.

### Consolidation et transfert après réussite

Pour chaque niveau crédité examiné avec `retrospect`, [la consolidation](../../scripts/hid/consolidation.mjs) reconstitue les décisions à partir des observations antérieures et du crédit terminal. Elle sépare la stratégie archivée, les arrivées observées et la concordance avec le simulateur HID. Une différence de coût avec le trajet projeté désigne un détour à examiner. Un détour peut tester une hypothèse ou remplir une condition inconnue. Sa suppression exige une autre expérience. L’utilité causale d’une connaissance et la signification d’un indicateur restent ouvertes.

À la première décision guidée suivante, comparer la règle candidate à la disposition visible et à la mémoire mobilisée par le pilote. `pilotVisit` reprend les hypothèses et coûts du pilote avant action. `transfer` rapproche les écarts géométriques et le nombre d’arrivées distinctes, sans créditer la nouvelle tâche. Une destination reconnue peut avoir acquis une condition d’accès. La vue libre exclut ces indications. Avec une ancienne capture sans `visitPriors`, régénérer la capture pour vérifier la réutilisation. Aucune modification du manifeste de référence n’est nécessaire.

### Transfert à une destination dont l’accès semble conditionnel

Lorsque le but est reconnaissable mais que son apparence change, conserver son rôle supposé et rouvrir la question de ses conditions d’accès. Le [modèle de collecte](../../src/gsa/collection-condition.mjs) distingue trois observations possibles. Le passage sur un objet peut modifier un compteur, le dernier objet peut lever une condition d’accès et il peut rester à atteindre la destination. L’afficheur peut renseigner sur une condition sans agir lui-même sur la porte.

À la première image guidée, `hidCollection` recherche des formes répétées sur les cases et autant de cadres vides en marge du plateau, de même teinte que le centre de la destination. Il écarte les barres pleines. Cette première heuristique couvre un unique appariement de deux à huit objets. Une autre disposition, un compteur numérique ou un appariement ambigu peuvent rester sans lecture. Le changement d’apparence est inconnu si la destination précédente n’a pas été revue.

Comparer le coût géométrique direct au coût simulé avec collecte préalable. Dans cette seconde hypothèse, conserver la position et les objets restant à visiter. Repasser sur une case ne crédite pas le même objet deux fois. Le premier remplissage doit persister après le départ. Le dernier remplissage permet de prédire un changement du récepteur. L’arrivée finale doit être jugée séparément par le moteur. Surveiller aussi les cas de réversibilité, d’ouverture anticipée et d’objectif accessible sans collecte. Le chemin simulé ne confirme aucune de ces relations et ne commande pas le pilote.

### La légende comme représentation du monde

Chercher si un affichage périphérique renseigne sur un événement, un stock, une progression ou une condition d’accès. Mesurer séparément le phénomène, l’affichage et l’effet sur le but. Des couleurs communes et une variation simultanée ne prouvent aucun lien causal.

La première application suit les emplacements de collecte. La lecture guidée `hidLegend` compare les images déjà consultées avant contact, pendant l’occultation et au premier départ. L’indicateur peut changer dès le contact. Attendre la relecture de la case pour distinguer une disparition d’un simple masquage. Une restauration, un signal transitoire ou un témoin illisible laisse l’association ouverte. Le maintien est établi seulement pour la durée observée. Pour distinguer un compteur ordonné d’un emplacement propre à chaque objet, essayer un ordre de collecte différent dans une branche séparée.

### Recouper les témoins et inverser les interventions

Lorsqu’un contact masque un objet, lire le signal distant, puis attendre la libération du site pour vérifier la persistance. Si la dernière case vide se remplit au moment où le centre de la cible change et que ces deux changements persistent, enregistrer la concordance. Le signal visuel seul ne prouve pas l’accès.

Pour distinguer un compteur séquentiel d’un témoin lié à chaque élément, inverser l’ordre des acquisitions en conservant le même état de départ. Comparer les associations par objet et par rang. Une répétition du même ordre ou une observation ambiguë laisse la question ouverte.

Le contrôle local `node scripts/hid/cava-order.mjs` rejoue trois parcours depuis le niveau 1. Dans le deuxième, les visites sont inversées. Dans le troisième, une case ordinaire remplace la deuxième visite et le curseur rejoint le même point au même instant. Une approche finale commune mesure le crédit avec et sans la deuxième visite. Ces sondes natives permettent de tester l’accès sans avancer le journal principal. Elles ne démontrent pas que la légende commande la porte. Les coordonnées de l’expérience restent hors du pilote.

### Complétude d’un ensemble et accès à une destination

La couleur commune suggère une association. Identifier les participants par leur forme, leur emplacement et les effets observés. Un témoin, une réserve et une cible peuvent partager cette couleur sans faire partie de l’ensemble à traiter. Garder comme hypothèses concurrentes un seuil partiel et un verrou indépendant.

Le [modèle de complétude](../../src/gsa/collection-condition.mjs) distingue trois conditions sur des identités distinctes.

- **Collecte** — conserver les acquisitions confirmées au cours de l’épisode. Revisiter un objet ne remplace pas un objet manquant.
- **Appui simultané** — vérifier tous les appuis au même instant. Relâcher un seul appui peut annuler la condition.
- **Transformation** — vérifier l’état attendu de chaque participant sur la disposition actuelle. Une transformation annulée ne compte plus.

Un groupe vide ou une observation insuffisante ne justifient aucune conclusion positive. Pour départager les mécanismes, essayer successivement de quitter un site, de relâcher un appui et d’annuler une transformation. Distinguer la condition, son affichage, la capacité de franchir et l’arrivée créditée. Comparer la même tentative avec et sans le dernier participant. La correspondance individuelle des témoins se teste séparément en inversant l’ordre des interventions.

Au bilan, comparer le parcours avec la simulation qui inclut les obligations supposées. Suspendre le jugement sur les détours si seule la distance sans condition est disponible. Pour CAVA 2, la simulation avec collecte reproduit les douze commandes, y compris les deux visites et le retour. Le contrôle sans deuxième collecte reste au niveau 2. Les deux autres mécanismes sont couverts par des cas synthétiques et restent à éprouver dans d’autres jeux.

À l’ouverture suivante, la revue peut rapprocher les positions candidates des écarts observés et reconnaître une paire objet-témoin isolée si les deux formes correspondent à celles d’un épisode crédité. Cela reste une hypothèse HID. Seule la trace de décision du pilote renseigne sur ce qu’il a mobilisé. La première image de CAVA 3 a servi à élaborer ce test de régression.

### Transférer une règle à la fois et interpréter le sol visible

Conserver les règles antérieures encore compatibles avec la scène. Face à de nouveaux passages, tester séparément le déplacement, les conditions d’admission et les effets à l’arrivée. Dans [le modèle expérimental](../../src/gsa/mode-gates.mjs), une collecte acquise persiste tandis qu’un mode peut s’inverser à chaque arrivée sur un commutateur. À position égale, ces états conduisent à des suites différentes.

L’indice humain est la présence du sol entre les montants. Une surface continue avec les cases ordinaires suggère une ouverture. Des obstacles qui la recouvrent suggèrent une fermeture. Deux familles de motifs associées sur un même site font de ce site un commutateur candidat. Conserver comme explications concurrentes une décoration et deux contraintes indépendantes. Tester depuis une position où les deux motifs sont accessibles selon la même loi géométrique. Observer séparément le marquage, l’occupation effective puis les changements à distance.

Dans CAVA 3, la sonde native `node scripts/hid/cava-gates.mjs` utilise la capture et le journal HID positionné sur la première décision guidée après validation. Elle rejoue les niveaux précédents, contrôle l’image initiale et exécute uniquement le clic comparatif. Son argument facultatif désigne un PNG. Le résultat appartient à une bifurcation pédagogique. Le retour du geste archivé du pilote reste masqué. Le modèle suppose une grille carrée, des rails contrastés et deux familles complémentaires. L’inversion de palette contrôle la dépendance aux teintes. Le fonctionnement des commutateurs demeure à tester.

### Distinguer le motif, le fond et l’occupation

Sur une même case, comparer les pixels du sol et ceux du motif avant et après une mise en évidence. Si tout le sol change comme les cases ordinaires et que le motif reste intact, conserver l’hypothèse d’une destination proposée. Une modification partielle ou une altération simultanée du motif laisse la lecture ouverte. Cette règle peut aussi servir à reconnaître une dalle marquée qui s’éclaire.

Vérifier l’occupation sur une image stabilisée. Rechercher la silhouette mobile sur la destination et sa disparition au départ, même si elle masque une partie du dispositif. Pour éprouver la commutation suggérée par l’oracle, relire séparément les deux familles sur les autres sites. Une silhouette qui traverse une case pendant l’animation ne suffit pas. Une réponse contradictoire entre portes ou une famille devenue illisible suspend la conclusion.

### Portée, admission et effet d’une arrivée

Sur une bifurcation où les déplacements et les portes sont reconnus, `hidAccess` distingue trois questions.

1. La règle géométrique place-t-elle le site à portée du mobile ?
2. La disposition actuelle le signale-t-elle comme destination possible ? Relever aussi les sites à portée sans signal et les sites signalés hors de la portée attendue. Une absence de signal ne prouve pas à elle seule une interdiction.
3. Après le geste, le mobile occupe-t-il le site et quels effets observe-t-on ailleurs ? Si l’arrivée est illisible, suspendre les déductions fondées sur cette position. Distinguer l’occupation d’une case, le changement d’un mode et le crédit du niveau.

Pour CAVA, garder comme témoin la cible à un saut en L depuis la porte orange. Comparer si possible la même approche avant et après collecte. Une cible ouverte doit encore être atteinte. Pour le commutateur candidat, comparer les destinations attendues avec et sans inversion depuis la même position. La prévision suppose que la collecte persiste indépendamment du mode. Le lecteur ne valide aucune commutation à la seule apparition du signal de destination.

### Départager des prévisions concurrentes

Avant un geste, conserver les prédictions de chaque hypothèse pour les mêmes sites. Séparer les attentes communes des observations qui départagent les hypothèses. Après le geste, vérifier les coordonnées de chaque destination, les absences attendues et les apparitions imprévues. Deux listes de même taille peuvent se contredire. Une observation manquante ou ambiguë suspend le verdict. Si une attente commune échoue, réexaminer les deux modèles. Si leurs prévisions sont identiques, chercher une autre intervention.

Sur la bifurcation native, `branchStep.forecasts` conserve les prévisions de commutation attachées à l’image vérifiée. Pour un ancien journal, signaler dans `hidAccess.comparison.source` toute reconstruction à partir de l’image antérieure. Recouper la comparaison des destinations avec l’état visible des portes distantes. En cas de désaccord, garder la contradiction. L’apparence ouverte d’un passage n’établit pas à elle seule qu’on peut y atterrir.

### Comparer deux visites et des indicateurs distants

Après un changement de mode, préférer à coût égal un point de vue déjà observé. Vérifier la présence du mobile au même endroit avant de comparer les destinations conservées, perdues ou gagnées. Un site illisible reste indéterminé. Conserver séparément le mode des passages et la progression de la collecte. Si plusieurs conditions ont changé, le seul retour à la même position ne permet pas de leur attribuer individuellement les différences.

Une petite marque contrastée sur plusieurs dispositifs peut indiquer une variable commune. Lire les repères non masqués, comparer la famille adjacente et demander deux lectures concordantes avant de retenir leur accord. Contrôler cette hypothèse par l’état des passages et les retours au mode précédent. Un témoin ne prouve ni le mécanisme causal ni la possibilité d’atterrir.

Sur CAVA 3, la comparaison des gestes 3 et 5 isole la perte d’une destination orange. Le second contact sur le commutateur au geste 16 rétablit le mode orange tout en préservant le crédit jaune. L’arrivée au geste 17 fait passer le compteur de deux à trois. Au geste 9, un losange touchant le bord a nécessité de relire le fond par comparaison avec le motif initial. Cette correction est rétrospective.

### Éprouver la nécessité d’un passage

Simuler un trajet de référence puis interdire tour à tour chaque famille de passages, en conservant les autres conditions. Un trajet alternatif fournit un contre-exemple à la nécessité dans le modèle. Une recherche exhaustive sans alternative n’appuie une dépendance que si le trajet de référence existe. Suspendre le jugement si le budget est épuisé ou si la position initiale occupe déjà la famille retirée. Une dépendance simulée reste à éprouver dans le jeu.

### Planifier une collecte qui teste un passage incertain

Yannick propose d’intégrer le test d’un passage au trajet vers l’objet qui en dépend. Quand deux sites éloignés ont le même motif, envisager un lien fonctionnel. Le [modèle de passage](../../src/gsa/paired-passage.mjs) compare trois hypothèses sur la même carte. Les sites sont indisponibles, utilisables comme cases ordinaires ou reliés par un transport. Comparer aussi l’accessibilité de chaque objet sans ces sites. Un échec de recherche bornée ne vaut pas preuve de nécessité.

À coût égal dans le modèle retenu, privilégier le trajet qui départage les hypothèses le plus tôt. Simuler chaque geste en conservant la case cliquée, la position attendue après stabilisation et les crédits. En cas de transport, calculer les destinations suivantes depuis la sortie. Confronter la position effectivement occupée et les destinations observées aux deux prévisions. Tester le sens inverse indépendamment, une liaison peut être à sens unique.

Sur CAVA 4, sans les anneaux le jaune de gauche est inaccessible dans la carte reconstruite. La simulation avec cases ordinaires propose dix gestes et celle avec transport en propose douze. Au geste 3, l’entrée du haut mène en bas. Après la première collecte, le geste 5 confirme le retour en sens inverse et la persistance du crédit. Les douze clics projetés sont retrouvés au rejeu. Cette lecture repose sur une grille régulière et une seule paire de motifs isolés. Elle ne démontre pas le transfert sur un autre jeu.

### Tester une surface avant de lui attribuer une fonction

Yannick valide la fissure comme hypothèse. Un symbole peut aussi signaler un danger, un déplacement imposé ou une autre transformation. Distinguer le clic, l’arrivée stabilisée, le départ, puis la possibilité de revenir. Si le mobile masque le sol, attendre qu’il le libère. Un changement visible après le départ ne date pas à lui seul le changement. Une fin de partie concomitante ne prouve pas sa cause.

Le [modèle de surfaces](../../src/gsa/limited-sites.mjs) compare une famille de sites interdits, ordinaires ou utilisables une fois. Dans ce dernier scénario, mémoriser chaque site quitté avec la position et les objets restants. Retirer ensuite chaque site séparément. Réserver un passage pour la fin si l’utiliser plus tôt condamne le retour. Une recherche interrompue reste indécise. Deux motifs identiques permettent d’examiner aussi l’hypothèse d’un transport. La détection automatique suppose encore un seul type de motif distinct sur une grille régulière.

Pour tester un retour, comparer deux allers-retours depuis le même état, l’un sur sol ordinaire et l’autre sur le motif. Contrôler position, réserve, invitations et changements à distance. Une invitation manquante motive un essai de retour sur une copie. Réessayer après d’autres actions pour distinguer indisponibilité immédiate et persistance. Un retour réussi ou une réapparition doivent conduire à réviser l’hypothèse.

Sur CAVA 5, le [contrôle natif](../../scripts/hid/cava-surface-check.mjs) retrouve 32 pixels différents, tous sur la dalle testée. Le retour ordinaire réussit. Sur la dalle, les essais immédiat et différé de deux sauts échouent. La durée au-delà de ce test reste inconnue. La simulation ordinaire visite deux fois le même passage. À coût égal, la simulation à usage unique le réserve au geste 13, après les collectes des gestes 7 et 10. Le geste 14 révèle le même changement local. Le geste 15 donne le cinquième crédit de niveau. Ces résultats viennent de la bifurcation guidée, avec consultation de la fiche CAVA. Pour rejouer les contrôles sans avancer le journal, utiliser `node scripts/hid/cava-surface-check.mjs` avec la capture et le journal local contenant l’arrivée au niveau 5.

### Composer les effets et anticiper la victoire

Le [simulateur de trajectoires](../../src/gsa/composed-landings.mjs) reçoit la carte interprétée, les rôles proposés et la famille de déplacements. Son état associe position stabilisée, objets restants, phase des portes et supports déjà quittés. Réserver les exclusions volontaires à la décision. Une case évitée peut rester visuellement proposée. Pour chaque saut, vérifier l’admission, distinguer le site visé de l’arrivée, conserver la mémoire du support quitté, puis appliquer les effets de l’arrivée. Le modèle teste ici deux phases, des paires réciproques et des rôles distincts. Réviser ces hypothèses si le jeu les contredit.

Avant de jouer, chercher un trajet complet depuis chaque premier choix et enregistrer l’ordre des interventions, les crédits attendus et la condition finale. Comparer ensuite les hypothèses en changeant une seule règle. Une limite de recherche laisse la question ouverte. Après chaque clic, contrôler la position, la liste entière des invitations, la légende, les portes et les sols visibles. Recalculer le suffixe depuis l’état confirmé. Garder séparées la longueur en gestes et la largeur de la barre en pixels.

Les six niveaux de CAVA ont donné respectivement 7, 12, 17, 12, 15 et 20 clics. Les deux premiers reprennent le préfixe vérifié. Les autres suivent la bifurcation pédagogique. Les [contrôles natifs du niveau 6](../../scripts/hid/cava-composition-check.mjs) se rejouent avec `node scripts/hid/cava-composition-check.mjs` et le journal local complet. Les rôles de cette expérience sont annotés à partir de la grille initiale. Les coordonnées des gestes sont calculées par le simulateur. Le rejeu compare après coup les empreintes du trajet principal à celles du journal.

| Situation | Prévision et mise à l’épreuve |
| --- | --- |
| Combinaison complète | Avant le départ du parcours principal, collectes prévues aux gestes 3, 10 et 19, bascule au 15, victoire au 20. Les vingt positions se confirment ainsi que les invitations des dix-neuf retours jouables. |
| Départ proposé à gauche | Victoire en 22 gestes sur une copie. L’autre départ économise deux gestes. |
| Dalles évitées | Victoire en 30 gestes. La dalle raccourcit le parcours sans être indispensable. |
| Dalles supposées réutilisables | Trajet de 18 gestes invalidé par le sol au geste 9, puis par le refus de retour au geste 12. |
| Anneaux supposés ordinaires | Même longueur prévue de 20 gestes. Dès le geste 13 du trajet concurrent, la position obtenue diffère. Une longueur juste ne valide pas le mécanisme. |
| Portes sans bascule | Aucun trajet dans la carte simulée. Cette conclusion reste conditionnelle au modèle. |

La première lecture terminale a signalé deux écarts. Le cavalier recouvre le centre et deux cases restent éclairées alors que le clic est désactivé. La correction distingue visibilité, action disponible et résultat du moteur. La complétude des objets ouvre le cadre. L’occupation et le verdict `WIN` avec six niveaux crédités confirment la victoire. La lecture corrigée a été vérifiée par rejeu. Ces observations assistées ne mesurent pas le pilote autonome.

## Aide pour Codex

Depuis la racine de la branche, utiliser Node 24. Exécuter la [capture HID-01](README.md) si le dossier temporaire n’existe plus ou s’il manque `verified.json`. Définir `HID_CAPTURE` sur le dossier vérifié et `HID_JOURNAL` sur un fichier JSONL privé hors du dépôt, dans un dossier existant. Un seul processus écrit à la fois. Le journal est déjà au format d’export, sans import des annotations d’AN216b. Garder les fichiers personnels hors de Git.

Le lecteur prend une instruction JSON sur l’entrée standard UTF-8. Pour un PNG, rendre le module `sharp` accessible à Node (disponible dans le runtime Codex via `NODE_PATH`). La sortie SVG fonctionne sans dépendance. Utiliser un nom de fichier distinct pour chaque instant, afin de préserver les images du fil.

```powershell
$env:HID_ORACLES = 'D:\dev\ARC-AGI\ARC-AGI-3-Yannick-Fontan\docs\oracles'
'{"op":"show","id":"CAVA/2/4"}' | node scripts/hid/chat.mjs ../CAVA-L2-04.png
'{"op":"resume"}' | node scripts/hid/chat.mjs ../reprise.svg
node --test tests/hid/*.test.mjs
```

| Opération | Usage |
| --- | --- |
| `show`, `next`, `previous` | Ouvrir un identifiant ou avancer d’un geste dans le même jeu. Ajouter `"free":true` pour le plateau seul. `read` donne la trace courante. |
| `resume`, `history` | Revoir la décision en cours ou consulter les contributions liées. Sur une bifurcation, la reprise affiche le dernier geste déjà validé. Le résultat de la prochaine décision reste masqué. |
| `note`, `nothing`, `unsure`, `skip` | Fournir `id` et `text` exact. Ne pas inventer de réponse. Une abstention ne compte pas comme validation. |
| `codex`, `correct`, `agree` | Ajouter une version avec son texte et l’identifiant `parent` de la contribution concernée. Une suggestion autonome de Codex peut rester sans parent. |
| `proposal` | Envoyer `id`, `text`, `prediction`, `rival` et `test`. Après consultation, ajouter `contribution` et le numéro `parent` de la proposition initiale si disponible. |
| `oracle` | Après la proposition initiale, envoyer `id`, `first` et `last` (lignes incluses, 20 maximum). Le chemin est dérivé du jeu courant. Le journal conserve fichier, empreinte et lignes, sans recopier le document. Réserver `alreadyConsulted:true` à la déclaration d’une consultation antérieure hors lecteur. |
| `reveal`, `frame` | Fournir `id`. Pour une image intermédiaire, ajouter `frame` à partir de 1 après révélation. |

Pour souligner une région sur le rendu, passer par exemple `"boxes":[[35,8,40,13]]`. Pour enregistrer une référence, utiliser `"zones":[{"id":"CAVA/2/4","side":"before","box":[35,8,40,13]}]` dans la note. Les coins sont inclus. Un point répète les mêmes coordonnées. Pour deux instants, ajouter `link` avec l’autre identifiant déjà consulté et une zone par instant. Conserver la description originale même si une région reste à préciser.

Le lecteur contrôle l’intégrité des projections locales et la chronologie des réponses. Il n’isole pas les archives d’un opérateur disposant d’un accès au disque. Le retour est inaccessible par la commande de dialogue avant une intervention humaine. Toute consultation d’une décision ultérieure classe les précédentes du même parcours comme déjà exposées. Une liste `oracleContext` non vide signale une consultation préalable sur ce jeu, y compris après reprise. Exclure ces contributions des mesures sans aide même si le retour du geste est encore masqué.
