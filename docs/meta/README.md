# GSA — Modélisation explicite et métacognition

[Métacognition du moteur unifié, M90 à M101](unified-audit.md) · [Observation active, M77 à M89](active-observation.md) · [Conception des méthodes d’observation, M63 à M76](observer-methods.md) · [Révision des observations, M49 à M62](observations.md) · [Critères de sélection et de composition, M41 à M48](criteria.md) · [Révision des principes, M33 à M40](principles.md) · [Fiabilité et attribution causale, M25 à M32](reliability.md) · [Mémoire et transfert entre univers, M17 à M24](transfer.md) · [Validation prospective au niveau 5](#résultats-m15-avant-correction) · [Révision des rôles](#m16--réexaminer-la-causalité-dun-déplacement-réversible) · [Reproduction](#portée-et-reproduction-de-m01-à-m16)

**M90 à M101.** GSA unifié prépare plusieurs mesures avant d'agir et révise l'expérience si le geste prévu ne peut pas être retenu. Le pilote expérimental atteint 443 niveaux sur 931 et 60 jeux terminés sur 138. La consultation de l'historique de disponibilité n'apporte aucun gain de niveau dans la comparaison contrôlée. Voir le [rapport](unified-audit.md), le [verdict du retrait M99](../unified/evidence/M99-verdict.json) et la [reproduction M100](../unified/evidence/M100-verdict.json).

**M77 à M89.** GSA construit des séquences de gestes pour tester une réponse sur place, puis cherche où observer cette réponse si elle se déplace. Avec mémoire persistante, il passe de 436 à 447 localisations sur 447 décisions avec 26 gestes supplémentaires. Six gains viennent de situations proches sur SS03. Voir le [rapport et les contrôles](active-observation.md) et le [journal M81](M81-checkpoint.json).

**M63 à M76.** GSA construit une méthode qui choisit quand effectuer une seconde lecture. Sur 68 départs ciblés avec mémoire persistante, elle obtient 67 localisations contre 62 pour M62, en quatre gestes supplémentaires. Le [rapport](observer-methods.md) détaille les contrôles et le rôle de la suspension. Le [journal M72](M72-checkpoint.json) est réutilisable dans le contrôleur.

**M49 à M62.** GSA identifie une ambiguïté qui subsiste après 96 mesures, demande de nouveaux points de mesure et révise l’usage d’un indice après une perte sur SS03. Sur les 45 derniers départs ciblés, il passe de 40 à 41 localisations pour un geste supplémentaire. Le gain disparaît quand le point choisi est masqué. Voir les [expériences et limites](observations.md) et le [journal M61](M61-checkpoint.json).

**M41 à M48.** GSA remet en cause un critère qu’il a adopté, compare douze politiques et révise sa façon de combiner les conditions. Sur 712 départs, il conserve les 709 localisations de M40. Onze économies de geste face au retour direct accompagnent une localisation vérifiée. Deux autres échecs restent sans cause établie. Voir le [rapport et les limites](criteria.md) et le [journal de reprise](M48-checkpoint.json).

**M33 à M40.** GSA a remplacé un critère de choix d'expérience après avoir provoqué une réfutation sur HDL2. La version révisée conserve 356 localisations correctes en 611 gestes contre 624 sur des départs ciblés. Deux contrôles sans intervention sont détaillés dans le [rapport](principles.md). Le [point de reprise](M40-checkpoint.json) permet de réutiliser le principe dans le mode expérimental.

**M25 à M32.** GSA suspend les trois erreurs d'attribution repérées dans les archives M17 et les révise après sept gestes de contrôle. Au niveau 8, la leçon corrigée gagne une localisation sur 56 dans les autres jeux et corrige quatre erreurs sur quatre dans son univers d'origine. Les [contre-épreuves](reliability.md) séparent l'observation d'un retour et l'attribution du contrôle.

**M22.** Sur le niveau 7, le transfert entre les groupes SS et HD avec adaptation porte les localisations correctes de 110 à 112 sur 112 à nombre de gestes égal. Le rappel exact seul provoque une erreur sur HDL2. Les [contrôles réduits dans le moteur](transfer.md#m21-à-m23--transférer-entre-groupes) isolent les gains dans les deux sens. Ces modes sont expérimentaux.

Le test prospectif M15 passe de 86 à 96 positions correctes sur 112 départs, avec trois erreurs supplémentaires. Après analyse et correction, 99 positions sont correctes sur ces mêmes données. Les résultats portent sur la localisation et la prédiction, avec 28 jeux et quatre directions de départ.

## M01 — Audit et protocole avant mesure

Base GSA 084465e, branche isolée feat/gsa-meta-principles. HID-13 intégré à cette base, branche HID indépendante b44d502 non fusionnée. Références publiées et non rejouées ici. HID-13 rapporte 30 jeux sur 137 et 259 niveaux, U198p 57 jeux et 424 niveaux avec cadre, 49 et 376 sans. U207 interdit d’additionner ces retraits conditionnels. U204e signale une solution de remplacement selon les axes dans LP85. Une réussite ne prouve donc pas l’usage du mécanisme attendu.

## Cartographie de la décision

Inventaire Git de src/gsa, 502 fichiers à la racine et 253 dans factors. Audit transversal des chemins ci-dessous, sans certification individuelle des 755 fichiers. Les chemins courts partent de src/gsa. Chaque ligne sépare la connaissance conçue, sa forme manipulée, son effet et ce qui reste hors de portée.

|Mécanisme et source|Choix du concepteur et représentation|Mobilisation et révision|Limite implicite|
|---|---|---|---|
|Concepts, world-schema, ontology, world-ontology.json|Types hérités et rôles liés à un contexte|WorldGraph instancie des relations, le rôle peut changer|La hiérarchie installée reste fixe|
|Perception, factors/scene, tiling, grounds|Composantes, période, origines, cellules, sol et centre|survey classe plusieurs découpages, surveys permet une nouvelle lecture|Seuils de forme, trois tailles et score de cadre écrits dans le code|
|Monde, world-model, unified|Une session lie perception, prévision et observation|withWorld associe le modèle au comité si world est actif|Un écouteur qui reçoit un retour peut n’avoir proposé aucun geste|
|Relations et rôles, semantic-world, role-inquiry, strategy|Enveloppe, proximité et affectations rivales|Attribution et essai de rôles selon le mode|Le passage de la proximité au rôle reste une hypothèse|
|Connaissance, knowledge, revisable-world|Conclusion située, contraire, preuves conjointes et alternatives|justify, contest, restore, fork permettent rétractation et rejeu|Le choix des prémisses dépend du producteur|
|Causalité, branch-contrast, delayed-model|Contraste entre interventions, événements décalés|fitDelayed et predictDelayed confrontent un retard donné, contrast exige un témoin lisible|Le retard considéré et les causes cachées restent externes|
|Prédiction, motion-tree, motion-inquiry|Pistes, repère fixe et déplacement relatif|readBranch suspend sur perte, revisedMotion restreint après réfutation|Identité continue, orientation et invariance du pilote supposées|
|Exploration, investigation-choice, investigation|Budget, retour, contrôle et séparation simulée|experimentChoice filtre, Inquiry.suggest ordonne et review vérifie|Les poids 8 et 2 de selectTrial et le seuil de six tours restent procéduraux|
|Résolution, expectations, controller|Candidats, P07, préparation, itinéraire et contraste|La proposition peut céder à un trajet, un rôle ou un modèle|Priorité écrite dans choose, seul issue établit le geste retenu|
|Analogie, action-contrast, transfer-arbiter|Distance invariante aux axes, exemples hors pli et arbre de garde|arbitrate peut revenir au local|Cinq voisins, attributs et critère de gain imposés|
|Coopération, unified, collaboration|Canal, comité, monde, session et alignement configurables|Les exemples de déplacement sont isolés de la recommandation|Topologie de coopération fixée par construction|
|Transmission, docs/hid/HID-13, taught-inquiry|Exemples et hypothèses de rôles issus de traces|Réexamen par l’expérience, contrôles de retrait HID|Le transfert à une autre famille demande un test séparé|

### Statut des principes

Le catalogue SIC coherence-patterns.json donne à C13 deux prévisions distinctes sur la même action disponible. expected-coherences.ts joint les témoins d’une même source. Expectations.activate distingue par P01 déclenchement et commande accessible. compile et Inquiry.review évaluent un indicateur. Dans le chemin ordinaire, les faits « prévoit » de choose portent surtout sur la commande courante que suggest exclut. Une commande ajoutée par un autre producteur peut modifier cette conclusion. alternative-probes.poseQuestions invoque C11 et C24. Le champ C13 de factors/field-study décrit une distinction calculée localement. Ni ce champ ni les listes coherences de charted-passage ne prouvent une exécution du patron C13. U204c contrôle des invariants après les parcours. Un retrait à observation identique est nécessaire pour attribuer une décision.

## Architecture et ordre des expériences

1. Composer sur une même scène les faits perceptifs de U205c, des lois concurrentes de déplacement et le vrai patron C13. Mesurer si le premier geste légal départage les modèles, puis si la révision améliore les autres prédictions de cette ouverture. Contrôles par retrait de la médiation et de C13, substitution de loi et premier geste fixe. Le pilote historique reste inchangé par défaut.
2. Exploiter les erreurs conjointes pour comparer centre, contour et identité avant d’attribuer au mouvement un échec de lecture. Réserver les univers hors U205c. Comparer un retour par ouverture puis les présentations appariées. Une transformation ne crée pas un univers.
3. Relier les preuves locales à Knowledge avec dépendances et rétraction. Étendre aux effets différés et à deux entités. Transmettre via HID une règle avec origine, portée, contre-exemple et coût, puis la retirer dans une famille exclue de la conception.
4. Avant promotion, rejouer à version fixe le panel U207, première divergence, actions, niveaux, jeux, temps et pertes par univers. Séparer les contributions conçues, transmises, induites et les compositions inédites.

Langage cible commun à la perception et aux connaissances enseignées ou acquises. Un fait porte sujet, relation, valeur, référentiel, temps et provenance. Un événement relie deux états. Une action lie rôle, contrainte de disponibilité et coût. Un objectif est un prédicat recherché, un sous-objectif une prémisse manquante. Les invariants sont des attentes testables sous transformation. Chaque principe relie variables, déclencheur, conditions, conclusion, alternatives, test et portée. Une contradiction logique impose de revoir les prémisses, une loi empirique exige répétition, une causalité des interventions contrôlées, une heuristique et une stratégie une utilité comparée. Le premier fragment se limite à une ouverture, une entité et une direction par liaison. Aucun échec isolé ne réécrit le catalogue global.

## Résultats M01 et M02

**Décision de recherche.** Maintenir le mode optionnel. Le bénéfice démontré concerne la recherche d’information sur une ouverture réinitialisable. Aucune conclusion sur les victoires ni sur une supériorité générale en prédiction.

### M01 — Départager deux lectures

Sur 138 entrées U205c, 91 disposent des quatre interventions. Le lecteur reproduit les centres natifs archivés, dont 31 ouvertures avec proposition de cadre. Pour chaque commande, la fermeture des règles relie texture et teinte à un support présumé, puis à une conséquence. Le modèle libre prédit un pas. Le modèle conditionnel prédit un arrêt si le sol semble incertain. Les deux sont des hypothèses conçues. La couleur ne prouve pas l’existence d’un obstacle.

Le moteur interroge directement expectedCoherences sur les conséquences. Les paires symétriques sont dédoublonnées. Il privilégie le nombre de paires séparées, à égalité la première direction. Une règle ne tire qu’une fois, au plus 32 règles par direction. Un cycle sans prémisse ne produit rien. Les conséquences incompatibles d’un même modèle suspendent son vote. Le journal conserve les faits, les identifiants des règles utilisées, les prémisses absentes, les témoins C13, le geste et le retour. Les règles sont liées par leurs prédicats, la sélection de ce vocabulaire reste humaine.

- [Contrôleur](controller.json) sur les 91 ouvertures. Même entrée frontier ACTION1, quatre directions disponibles, budget reconstruit de deux actions, comparaison investigate et investigate-grid par propose, arbitrate et feedback. 25 offres, 12 gestes effectivement différents, tous dans la série SS. 22 restrictions et 3 suspensions. Aucun parcours complet. Les autres choix demeurent identiques.
- [Contrôles M01](M01.json) au niveau Inquiry. Retirer C13, retirer les producteurs de la prémisse uncertain ou remplacer la prédiction d’arrêt par un pas supprime toutes les offres. Avec ACTION1 fixe, 10 restrictions contre 22. Les six cadres sans divergence reçoivent le geste fixe dans le banc. Sur les trois autres directions, 79 réponses justes sur 84 lisibles contre 68 en déplacement libre et 80 avec le sol seul. Temps observé pour le banc natif avec ses contrôles environ 4,2 s, pas une latence de décision.
- SS23 invalide le transfert d’un pas réussi à toutes les cases incertaines. Sur TR87, GMAP et HDDM, l’identité ne peut être relue. Aucune de ces observations ne réfute une loi générale.

### M02 — Réexaminer le rôle du centre

Ajout manuel de la seule règle grid-landmark.json. Le même centre peut être un repère fixe. Après un retour, reconsider retire les modèles contredits, recalcule les paires restantes et choisit un nouvel essai. Ce second choix suppose une remise à l’ouverture strictement identique. Il est limité au laboratoire et ne commande pas un second geste dans une partie en cours. Une absence de divergence entraîne un contrôle dans la première direction restante.

[Mesures M02](M02.json) sur les mêmes données de développement. Le premier choix à trois modèles est souvent à égalité. Sur 31 ouvertures, 22 seconds essais sont proposés pour résoudre un désaccord et 13 modifient la direction par rapport au premier contrôle restant. Les deux directions non consultées servent à la mesure. Les observations ininterprétables restent hors dénominateur.

|Politique native|Retours lisibles|Prévisions émises|Justes|Erreurs|Abstentions|
|---|---:|---:|---:|---:|---:|
|Deux essais adaptatifs|56|56|55|1|0|
|Mêmes essais sans repère fixe|56|52|51|1|4|
|Sol seul sur les mêmes cibles|56|56|54|2|0|
|Meilleure des six paires fixes en nombre juste|56|51|50|1|5|

La paire fixe évalue d’autres directions, ce qui limite la comparaison. Le retrait à gestes identiques isole quatre abstentions évitées sur HDL2 et HDLE. Dans HDL2, après ACTION1 immobile, restent le sol conditionnel et le repère fixe. ACTION3 les départage. Son immobilité rend le repère compatible et permet deux prédictions supplémentaires. La même immobilité pourrait provenir d’un acteur bloqué. Cette ambiguïté reste ouverte. SS23 coûte toujours une erreur.

Sur les dix projections HID, 525 réponses justes sur 538 lisibles avec six abstentions, contre 526 pour le sol seul et 493 après retrait du repère à essais identiques. Plusieurs orientations modifient même le nombre de cadres retenus. Il s’agit de mesures répétées. Le nouveau modèle a été conçu après examen des erreurs natives. Ni les projections ni les directions réservées ne sont des univers inédits.

### Reproduction et limites

Depuis la racine, Node 24, sans variable HID_VIEW. Les scripts utilisent exclusivement les branches U205c enregistrées. Les observations de contrôle restent hors de la fonction de choix.

~~~sh
node --test tests/meta/grid.test.mjs
node scripts/meta/grid.mjs
node scripts/meta/reconsider.mjs
node scripts/meta/controller.mjs
~~~

Le mode est accessible par le paramètre mode du contrôleur actif. La trace agenda.grid décrit l’offre et agenda.experiments.grid le retour. Les anciens compteurs P01 restent distincts. Le deuxième cycle utilise le même interpréteur dans le banc. La restriction est locale aux branches du même état. Ni mise à jour durable de Knowledge, ni induction autonome du repère, ni transmission HID nouvelle, ni découverte de concepts autonomes ne sont établies.

Priorité suivante après ces mesures, distinguer repère fixe, acteur bloqué et mauvaise identification par un changement contrôlé de contexte. Mesurer séparément l’abstention et l’erreur, puis figer la règle avant un panel inédit. Laisser le comportement de référence inchangé tant que l’écart sous transformation et le coût en partie restent inconnus.

## M03 — Le repère et l’acteur peuvent être deux entités

Le centre de la grille et le rôle commandé sont désormais deux variables. Un témoin de transport exige la disparition à la source et l’apparition à destination d’une marque centrale et d’au moins la moitié du masque coloré qui l’entoure. La largeur du composant donne le pas candidat. La lecture par grille demeure une autre source de mouvement. Un blocage est local à une direction et demande aussi un déplacement dans une autre intervention. La stabilité locale seule laisse le rôle ouvert. Une seconde direction qui transporte le même candidat autorise le changement de référentiel.

Sur les 31 ouvertures M01, quatre interventions publiques depuis la même origine donnent 20 liaisons retenues, 7 conflits et 18 directions de blocage proposées. Les marques initiales de HDDM, HDL2 et HDLE restent stables pendant qu’une autre région répond. Le rattachement du rôle est révisé dans les deux derniers cas. HDDM manque d’une seconde direction positive. Les 7 conflits incluent des objets entraînés avec le candidat. Ces diagnostics portent sur les quatre retours consultés, sans mesure prédictive.

Reproduction avec node scripts/meta/identity.mjs. Les règles sont dans src/gsa/identity-principles.json. Les traces sont dans [M03](M03.json). Les journaux Knowledge séparent observations et inférences dans un contexte local. Les identifiants de commande ne doivent pas être réutilisés entre ouvertures.

## M04 — Isoler les effets partagés

Une source candidate doit participer à toutes les réponses mobiles et se déplacer seule lors d’au moins une intervention si plusieurs entités bougent. Les cas sans témoin distinctif restent ouverts. Le [juge natif](../../scripts/meta/native-judge.mjs) traduit la position sélectionnée après la décision. Les états privés et les identifiants de jeu ne sont jamais passés au module de raisonnement. Ici « bloqué » signifie que la commande directionnelle n’a pas déplacé l’acteur contrôlé. Le matériau ou le mécanisme de l’obstacle reste inconnu.

Le [contrôle M04](M04.json) utilise les niveaux 1 de SS01 à SS25, HDLE, HDL2 et HDDM. Les 27 premiers reproduisent les images archivées. HDDM utilise la graine 317. Les 112 branches partent à nouveau de leur ouverture. Le retrait du principe de contrôle indépendant donne 20 positions exactes et 8 abstentions. Son activation donne 27 positions exactes et une abstention. Les 18 puis 22 immobilités détectées sont corroborées par le juge sur 22. Trois erreurs d’attribution du rôle au centre sont repérées. Un déplacement unique ne suffit pas à remplacer le repère de HDDM.

## M05 — Intervenir sans réinitialisation

Le mode investigate-identity du contrôleur est volontairement séparé des modes de référence. Le [banc M05](../../scripts/meta/live.mjs) propose toujours ACTION1 en exploration et ne fournit que les quatre flèches. Le contrôleur peut modifier ce choix. Les deux modes disposent du même nombre d’actions par cas. Il s’agit d’un banc de décision avec les moteurs natifs, sans partie complète. C13 varie la direction après une immobilité ou un changement purement local. C17 teste une commande opposée après une mobilité hors du repère initial. La restauration intégrale du raster et la vérification du masque autorisent ensemble une révision locale. Le sol découvert au départ sert ensuite à classer des directions inédites. Une interruption ou une discontinuité suspend ce chemin.

## Protocole M06 fixé avant lecture

Tester le niveau 2 de chacun des 28 jeux M04, sans adaptation par univers. Première commande ACTION1, au plus six actions consécutives et quatre directions. Comparer le module seul à trois retraits séparés, changement de liaison, variation de direction, test du retour. Comptabiliser actions, positions attribuées et fausses, erreurs initiales, alertes, immobilités et prédictions après révision. Les budgets consommés peuvent différer. Aucun crédit d’indépendance entre niveaux d’un même jeu. Les niveaux ultérieurs restent réservés.

[M05, traces du contrôleur](M05.json). Les trois allers-retours sur HDLE, HDL2 et HDDM rétablissent les pixels et les positions attendues. Deux déplacements ultérieurs sont prédits correctement. Le troisième, dans HDDM, échoue. Une prédiction de passage est retirée pour cette tentative, l’identité reste compatible. SS03 et SS06 fournissent une réponse en changeant de direction après un premier geste qui ne déplace pas l’acteur. Sur SS23 la première action réussit, le blocage de droite n’est pas recherché.

## M06 — Niveaux 2

[Résultats détaillés](M06.json). 38 gestes, 24 positions exactes, 4 abstentions, 2 immobilités identifiées, 2 retours vérifiés et 2 nouvelles prédictions justes. Une erreur initiale de rôle détectée, dans HDDM. HDL2 n’avait pas de repère initial. Sans variation, 22 positions et aucune immobilité qualifiée en 32 gestes. Sans révision ou sans essai inverse, 23 positions et aucune prédiction après retour. La métrique de position inclut les localisations candidates sans grille, même avant confirmation. Le juge initial comparait la position restaurée à celle précédant le retour. Correction au commit 94f46a0 après examen de la trace, sans changement des décisions. Le résultat concerne une identification locale et un transfert intra-famille sur peu d’exemples.

## M07 — Comparer deux nouvelles lectures

Les échecs du niveau 2 motivent la recherche d’un masque à l’arrivée si le départ est partiellement occulté, et la combinaison d’un corps incomplet avec une marque isolée. Comparer les deux ensemble, chaque lecture seule et le témoin M06. Les niveaux 2 sont du développement. Le niveau 3 de la même série constitue le test suivant, sans autre adaptation. Ne pas agréger ces populations pour conclure. Les niveaux 4 et suivants restent hors essai.

### Résultats de M07

[Registre par intervention](M07.json). Sur le niveau 2, le nombre de positions exactes passe de 24 à 27 sur 28 et le coût de 38 à 43 actions. Sur le niveau 3, le témoin obtient 21 positions exactes, le lecteur à l’arrivée 22, la lecture composite 23 et l’association 24 sur 28, en 37 actions pour cette dernière contre 33 pour le témoin. Les positions sans confirmation sont comprises dans ce nombre. Deux retours de niveau 3 restent en suspens après changement d’orientation et un après modification du décor. Le juge constate un retour à la position de départ dans les trois cas.

## M08 — Séparer identité, orientation et état du monde

Le mode expérimental investigate-recovery ajoute deux règles. La première accepte comme indice d’identité un déplacement inverse unique à position et pas concordants avec conservation des propriétés mesurées du corps et de la distribution locale des couleurs. La seconde conditionne la réutilisation du support à l’absence de modification du voisinage extérieur. Une similarité d’aspect ne garantit pas une identité physique, notamment avec des objets interchangeables.

Sur les mêmes situations, déjà examinées, on obtient les résultats suivants. La comparaison des lectures d’arrivée et de départ relève du développement. [Données des trois bras](M08.json).

|Mesure|Niveaux 2|Niveaux 3|
|---|---:|---:|
|Ouvertures|28|28|
|Actions consécutives cumulées|44|39|
|Positions correctes proposées|27|25|
|Positions erronées proposées|0|0|
|Absences d’attribution|1|3|
|Erreurs du centre initial détectées par GSA / constatées par le juge|1/1|2/3|
|Gestes sans déplacement qualifiés de blocage / constatés|3/8|2/5|
|Liaisons validées par aller-retour|5|4|
|Prédictions après retour correctes selon le juge|4/5|3/3|

Une position proposée peut reposer sur la première observation. Seuls neuf cas ont été confirmés par retour. Les quatre nouvelles confirmations concernent SS01 au niveau 2, SS06, SS16 et HDDM au niveau 3. Sur HDDM, GSA suspend le transfert du support car des pixels extérieurs ont changé. Le retrait de la règle de réutilisation garde les neuf liaisons confirmées et fait passer les prévisions suivantes de huit à cinq. Les trois supplémentaires sont correctes. Le juge natif confirme sept prévisions sur huit. Le lecteur de GSA en reconnaît lui-même six, avec deux suspensions. La prédiction incorrecte concerne SS17 au niveau 2. HDLE au niveau 3 donne une prédiction correcte que le lecteur ne valide pas.

[Rejeu par le contrôleur](M08-controller.json). Les quatre cas supplémentaires ont été reproduits dans le contrôleur, sur les moteurs natifs, avec la même proposition initiale et le même menu directionnel que M05. La comparaison avec investigate utilise autant de gestes. Sur les trois cas SS la séquence devient 1, 2, 2. Sur HDDM elle devient 1, 4, 3 puis le transfert est suspendu. Le témoin conserve trois fois la direction 1. Les autres lignes du panel M08 testent le module directement.

### Limites et suite

Sur les 56 ouvertures M08, GSA ne qualifie que cinq des treize gestes sans déplacement. SS18 au niveau 2 n’offre aucune preuve positive de mouvement parmi les quatre flèches. Le rôle y reste ouvert. HDL2 au niveau 3 conserve une attribution initiale inadéquate que le module ne détecte pas et suspend la localisation. Les autres abstentions concernent SS13 et SS18 au niveau 3. Les 56 ouvertures correspondent à 28 jeux, avec une forte représentation de la famille SS. Aucun nouveau niveau résolu ne découle de ces mesures.

L’ajout des représentations et des règles est manuel. Le choix des essais, la confrontation, le changement de liaison et la suspension sont exécutés par GSA. La portée est locale à l’épisode et les journaux de preuves sont rejouables. Il reste à acquérir automatiquement des modèles de réponse et à diagnostiquer les situations sans témoin de mobilité, notamment par des changements de commande et de rôle. Les niveaux 4 et suivants n’ont pas servi à cette étude. Le pilote général reste inchangé par défaut.

### Reproduction M03 à M08

Node 24 depuis la racine de la branche. Les commandes réécrivent les registres correspondants. Le juge est limité aux scripts et tests. Les modules de raisonnement ne chargent ni jeux ni données de référence.

~~~sh
node --test tests/meta/*.test.mjs
node scripts/meta/identity.mjs
node scripts/meta/contrast.mjs
node scripts/meta/live.mjs
node scripts/meta/transfer.mjs
node scripts/meta/transfer.mjs --recovery
node scripts/meta/transfer.mjs --local
node scripts/meta/live.mjs --recovery
~~~

## M09 — Détecter une insuffisance opérationnelle

Le raisonneur part du même parcours que M08. Quand la recherche ordinaire s’arrête sans source, que plusieurs sources restent en conflit ou que l’effet attendu est illisible, il compare les changements réels aux conditions des lecteurs de [repair-policy.json](../../src/gsa/repair-policy.json). Un échec du lecteur ne suffit pas pour réfuter la cause envisagée. Les positions privées et les identifiants des jeux ne sont pas des entrées de cette recherche. Le moteur reçoit seulement les images, les commandes publiques, le budget et le signal de frontière.

[Rejeu M09](M09.json) sur les niveaux 2 et 3. Les 83 décisions sont reproduites. Six lacunes sont identifiées, quatre absences de localisation et deux retours que GSA ne peut valider. Les 50 autres épisodes ne déclenchent aucune recherche supplémentaire. Une conviction erronée mais cohérente avec son propre témoin peut donc rester inaperçue.

## M10 — Rechercher une représentation et une expérience

- Une paire de pixels qui échangent leurs valeurs permet d’ajuster un centre, un rayon, deux axes et une marque sans connaître les couleurs ni l’orientation. C13 compare les changements de pixels prédits par chaque interprétation et par l’absence d’effet. Le moteur choisit la commande qui sépare le plus de paires, puis écarte chaque modèle contredit. Deux vérifications sont demandées avant de retenir un pivot.
- La seconde lecture rapproche les pixels disparus et apparus selon des pas candidats. Elle conserve les masques partiels de même couleur. C17 suggère l’inverse. La réponse de chaque masque est évaluée séparément. Seul un survivant unique avec retour majoritaire donne un centre candidat. Il reste à distinguer un acteur directement commandé d’un passager.

Le [registre M10](M10.json) consigne six déclenchements. Cinq centres concordent avec la position du juge avant la lacune et au retour. Sans lecture directionnelle, trois subsistent. Sans lecture de fragments, deux. Ces résultats demandent neuf gestes supplémentaires. Sur SS17 au niveau 2, une carte directionnelle réussit puis échoue. Ce contre-exemple motive M11.

## M11 — Réviser une hypothèse réfutée et utiliser le résultat

SS17 fournit une réfutation de la permanence du centre. GSA essaie de conserver les axes et les couleurs appris tout en autorisant une translation du référentiel. Il ajuste un pas de trois pixels, prévoit le retour du centre et de la marque, puis confronte cette prévision au geste suivant. Le retrait de cette extension laisse cette situation sans explication. Dans les autres cas, le moteur éprouve une direction supplémentaire pour le pivot ou une direction orthogonale pour le fragment.

[Comparaison M11](M11.json) sur les 56 ouvertures de développement. Les six centres proposés concordent avec le juge, dont quatre nouvelles localisations. Deux centres concernaient des prévisions déjà émises. Le total passe de 83 à 98 commandes. Les cinq essais d’application donnent une position correcte avec confirmation visuelle. Le sixième cas est le contrôle de la carte mobile de SS17. Un pivot peut aussi être un indicateur directionnel, et une absence de déplacement n’établit pas la nature physique du blocage. Les opérations possibles sont conçues. Le choix des lecteurs, les paramètres géométriques, les prévisions, les rejets et les essais sont calculés. Il n’y a pas d’invention autonome de nouveaux opérateurs généraux.

## M12 — Protocole avant évaluation

Geler M11 pour évaluer le niveau 4 de chaque jeu du panel, quatre premières commandes distinctes, sans changement de politique. Une série de quatre départs est une mesure répétée dans le même contexte. Comparer la référence M08, le système complet et les retraits de la composition, de l’application, des cartes directionnelles et des fragments. Lorsqu’aucune lacune ne se déclenche, la partie commune est partagée entre retraits. Vérifier les commandes, images sources et positions sur le préfixe de référence. Compter le coût, les erreurs initiales, les nouvelles localisations, les erreurs de localisation et les positions prédites après réparation. Une localisation est comptée correcte si le centre s’accorde avec la position sélectionnée avant l’incident et au retour. Une application est notée sur la position postérieure. Le juge privé est séparé du moteur. Les niveaux 5 et suivants restent hors expérience.

[Résultat M12](M12.json) sur les niveaux 4 encore réservés à cette étape, 112 départs pour 28 ouvertures. La référence obtient 90 positions en 194 gestes. Le mécanisme complet examine 24 lacunes, dont deux prévisions illisibles sur des acteurs déjà localisés. Il produit 17 centres corrects dont 15 localisations supplémentaires, soit 105 sur 112 en 238 gestes. Six hypothèses sont réfutées. Cinq nouvelles cartes mobiles sont éprouvées avec succès. Retirer cette composition laisse 11 localisations supplémentaires. Les prédictions d’application sont exactes dans 11 cas sur 12. L’échec concerne SS05 après une première commande vers la droite. Ce sont des localisations et des prévisions locales, sans mesure de victoire.

Le [rejeu M11 dans le contrôleur](M11-controller.json) reproduit les six décisions de recherche sur les niveaux 2 et 3 depuis une proposition frontier vers le haut. Le témoin investigate-recovery s’arrête là où investigate-reflection engage les expériences décrites ci-dessus. Le panel M12 utilise le module directement.

## M13 — Changer d’échelle temporelle

Les quatre directions dans HDDM au niveau 4 laissent la même image stabilisée. GSA peut comparer les images intermédiaires et rechercher une région active commune et des réponses périphériques variables. La taille du noyau commun fournit un pas candidat. Les axes et la position sont inférés, puis GSA demande deux nouvelles directions. L’absence de film n’établit aucun effet négatif.

[Expérience M13](M13.json). Sur ce seul niveau sélectionné, quatre commandes initiales et onze présentations donnent 88 contrôles de signal réussis. Les quatre séries natives passent par le contrôleur. Les dix présentations HID passent par le module. Le retrait du film enlève les 88 confirmations. La substitution de l’opposé à l’insu du raisonneur réfute la première prévision dans les 44 séries. Le centre de réponse correspond à la position native. Un indicateur visuel pourrait produire le même signal sans être lui-même l’acteur.

## M14 — Remettre en cause la segmentation et la portée

SS15 montre que la taille d’un objet et la distance qu’il franchit peuvent différer. Le moteur segmente les zones de changement, cherche deux régions alignées de même taille et mesure leur distance indépendamment. Il vérifie le retour puis utilise la surface découverte pour prévoir une autre destination. La recherche retrouve des pas de neuf et douze pixels pour une empreinte de trois pixels. Sur HDLE, la prévision d’un masque monochrome est réfutée. La nouvelle segmentation retient les pixels dont le changement a été inversé. La région ainsi proposée est éprouvée par un geste orthogonal.

[Réévaluation M14](M14.json) sur le niveau 4 désormais en développement. 112 départs localisés en 243 actions et 14 applications correctes sur 15. Sur les sept parcours modifiés, le retrait des films enlève quatre réponses, celui des portées indépendantes deux et celui de la nouvelle segmentation une. Les autres parcours partagent les mesures, les retraits ne sont pas exécutés sur les parcours sans divergence. Ni les 112 départs ni les variantes visuelles ne sont des univers indépendants.

## M15 — Validation prospective

Après gel de M14, ouvrir le niveau 5 auparavant réservé pour les mêmes 28 jeux et les quatre directions de départ. Garder les niveaux 6 à 8 hors expérience. Comparer sur chaque départ M08, M11 et M14 avec le film public, budget maximum de dix gestes consécutifs et quatre opérations de recherche supplémentaires. N’utiliser aucune position du juge pour guider les décisions. Une proposition de position doit correspondre à la position native sélectionnée à son origine, et les révisions au retour doivent aussi concorder avec la position obtenue. Vérifier chaque prévision d’application séparément. Compter les abstentions, les erreurs et le coût. Ne pas modifier les lecteurs après ouverture pour améliorer le chiffre du test.

### Résultats M15 avant correction

[Registre du niveau 5](M15.json), version gelée 1936758. Chaque configuration reçoit le même départ dans chacun des 28 jeux, quatre fois avec une direction initiale différente. Les trois configurations principales ont été exécutées séparément. Les retraits auxiliaires sont rejoués sur les parcours divergents. Une position annoncée est comptée erronée si au moins une des attributions du parcours est contredite par le juge.

|Version|Départs|Corrects|Erronés|Abstentions|Actions|Prédictions d’application correctes|
|---|---:|---:|---:|---:|---:|---:|
|M08|112|86|2|24|152|Non mesurées dans cette série|
|M11|112|94|5|13|187|4 sur 11|
|M14|112|96|5|11|191|6 sur 13|

M14 obtient dix positions correctes supplémentaires sur treize nouvelles propositions. Les trois erreurs supplémentaires concernent HDL2. Il faut 39 gestes de plus. Les deux prédictions supplémentaires de M14 sur SS15 sont exactes selon le juge sans confirmation suffisante du lecteur interne. Les sept prévisions manquées concernent SS21 et HDL2. Il s’agit de la commande appliquée après révision. Une erreur de prévision ne prouve pas que l’identification de départ était fausse.

## M16 — Réexaminer la causalité d’un déplacement réversible

Après examen de M15, le nouveau mode investigate-critical conserve les candidats suivis dans les deux sens même si le masque de couleur est revenu seul selon un autre lecteur. Avant un essai transversal, les deux lectures expriment leurs prédictions pour la même commande. Si le masque n’est pas confirmé et qu’un autre candidat prédit seul le déplacement observé, l’attribution est suspendue. La nouvelle attribution exige un retour vérifié sur ce deuxième axe. La révision peut être interrompue sans accepter le nouveau rôle. En cas d’échec d’une prévision de marque, l’épisode abandonne également la validité courante du centre fixe.

[Rejeu M16](M16.json), après adaptation aux échecs. Sur le niveau 5 les trois attributions supplémentaires erronées de HDL2 sont corrigées. Pour les départs 2, 3 et 4, la région initialement retenue est centrée en (19,23). L’entité concurrente passe de (19,18) à (19,13). Le retour attendu à (19,18) est ensuite observé. Les essais sur un seul axe ne suffisaient pas à différencier ces deux entités.

|Réévaluation|Corrects|Erronés|Abstentions|Actions|
|---|---:|---:|---:|---:|
|Niveau 4 après développement|112|0|0|243|
|Niveau 5 après développement|99|2|11|194|

Les erreurs initiales sur SS05 et HDLE, direction 4, persistent. Les onze abstentions concernent SS14, SS16, SS23 et SS24. Le retrait du contrôle d’identité remet les trois erreurs de HDL2. Les trois prévisions transversales manquées sont conservées dans M15. La correction ultérieure ne les transforme pas en prévisions correctes. L’écart de 99 contre 86 sur ces données ne constitue pas une nouvelle validation indépendante.

[Contrôleur M16](M16-controller.json). Les deux configurations ont été vérifiées dans le contrôleur sur les trois reprises de rôle de HDL2 et les trois expériences de surface de SS15 et HDLE, avec une proposition frontier constante par départ et les quatre flèches publiques. Les registres exhaustifs concernent les modules expérimentaux. Aucun parcours complet ni gain de niveau n’est revendiqué. Le mode de référence reste inchangé. La branche GSA parallèle a été vérifiée jusqu’à U208h, e72b99b. Les fichiers de raccordement utilisés ici n’y ont pas changé depuis la base 084465e. Aucune fusion de la branche HID ni de la branche GSA parallèle.

### Portée et reproduction de M01 à M16

Les moteurs de jeu et les positions privées sont confinés aux scripts de mesure. Le raisonneur exploite les images, les commandes disponibles et émises, les budgets, les références d’observations et les frontières. Les bibliothèques d’opérations sont conçues, les modèles ajustés et testés sont locaux à l’épisode. Les journaux contiennent les conditions examinées, les hypothèses et leurs conséquences. La production autonome de nouveaux opérateurs, la mémorisation à long terme et le transfert entre familles ne sont pas démontrés. Les cycles [M17 à M24](transfer.md) utilisent ensuite les niveaux 6 et 7 et préservent le niveau 8.

Depuis la racine, avec Node 24, dans l’ordre suivant. La suite initiale de 26 tests inclut les contrôles de retrait, de budget, d’interruption, de changement d’échelle, de film absent et de révision. L’ordre des registres M09 à M16 compte pour les comparaisons entre versions.

~~~sh
node --test tests/meta/*.test.mjs
node scripts/meta/deficits.mjs
node scripts/meta/reflection.mjs
node scripts/meta/generalization.mjs
node scripts/meta/live.mjs --reflection
node scripts/meta/generalization.mjs --held
node scripts/meta/temporal.mjs
node scripts/meta/revision.mjs
node scripts/meta/revision.mjs --held
node scripts/meta/critical.mjs
node scripts/meta/verify-critical.mjs
~~~
