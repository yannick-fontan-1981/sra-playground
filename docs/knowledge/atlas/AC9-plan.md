# AC9 · De l’observation à la décision par un modèle qui évolue

**Plan de travail demandé par Yannick le 30 décembre 2026** · Accord de développement avec HID sur [U614c](https://github.com/yannick-fontan-1981/sra-playground/tree/685ec2d1f32ea725c48c67af6a888b33f7982d02).

## Décision d’architecture

À chaque image, le modèle cherche à rendre compte de ce qui est visible et de ce qui vient de changer. Il conserve plusieurs interprétations, y compris des buts possibles. **C’est la différence entre leurs conséquences qui fait naître un besoin.** Une action commune peut rester justifiée malgré le doute. Une expérience ne devient prioritaire que si elle peut lever une ambiguïté qui gêne la décision ou l’apprentissage utile dans le temps disponible.

Le pilote commun reste responsable des autorisations, de l’arbitrage entre sources et de l’envoi au moteur. Le module autonome construit son interprétation, ses demandes, ses prévisions, sa préférence et ses raisons de s’abstenir. Dans l’essai isolé, cette préférence est celle qui sera exécutée. Une politique de réception apprend aussi quand un tiers joue.

### Ce qu’on conserve et ce qu’on reprend

| Élément | État à l’ouverture d’AC9 | Travail décidé |
|---|---|---|
| Formes générales | [900 calculs typés](README.md), avec exemples, révisions et distinctions | Conserver les lois générales. Chaque occasion ne doit en mobiliser que quelques-unes. |
| Interrogation | Les essais AC7 et AC8 fournissent encore la question ou les mondes à comparer | Faire produire les termes et leurs liaisons par les relations observées dans le modèle courant. |
| Enquête | [Une question peut rendre la prochaine décisive](conditional.md) | Déduire l’hypothèse concurrente, le geste qui la teste et ses conséquences à partir des objets présents. |
| Révision | [Une prémisse retirée peut laisser une preuve concurrente valide](interactions.md) | Relier le retour réel aux prévisions de chaque méthode, mettre à jour la portée, continuer ce qui reste soutenu. |
| Décision | Sur les 6 215 commandes AC/v1 déjà analysées, le geste était fixé | Repartir d’une ouverture native et jouer la décision de ce modèle, puis comparer par retrait depuis la même ouverture. |

Le point faible des premiers essais est réel. Un bon calculateur appelé avec la bonne question fournie par l’expérimentateur ne démontre pas la capacité de poser cette question. Les calculs, leurs contrats et les contrôles de preuve restent réutilisables.

## 0 · Les mondes parents et ce qu’ils transmettent

À l’ouverture de ce lot, GSA possède déjà une [hiérarchie de concepts](../../../src/gsa/world-schema.mjs) et une [ontologie de 56 types](../../../src/gsa/world-ontology.json). Par exemple, une station est une entité et une translation est une correspondance. Les 45 thèmes des 900 formes de l’atlas sont un classement. Ils ne transmettent pas encore les hypothèses d’un type de monde à ses spécialisations.

**Premier travail de 9.1** — introduire des parents abstraits cumulables, avec conditions de liaison et de retrait. Chaque branche répond à une question différente. Le modèle courant peut en activer plusieurs à la fois.

| Parent général | Spécialisations à distinguer | Ce qui se transmet | Ce qui reste à vérifier |
|---|---|---|---|
| Espace | Réseau de lieux, grille, géométrie libre | Identité des positions, référentiel, relations spatiales admissibles | Existence de cases du monde, caractère axial d’un pas, effet d’un contact |
| Dynamique | Transition, machine à états, évolution conditionnelle | État antérieur, événement, successeur possible, conditions de validité | Caractère déterministe, mémoire cachée, seuils, retard, réversibilité |
| Couplage | Commande locale, effet partagé, effet à distance | Source, destinataire, prédiction avant le geste | Qui répond effectivement, dans quel sens et jusqu’où |
| Information | Observation partielle, superposition, indice indirect | Distinction entre état du monde, lecture et origine de la preuve | Ce qui peut être contrôlé au prochain retour |
| Finalités | Occupation, relation entre objets, ordre à respecter | Condition de satisfaction et possibilité de la démentir | Quel but compte ici et quelles alternatives restent plausibles |

Une grille peut contenir un verrou qui fonctionne comme une machine à états. Le modèle peut alors prévoir le prochain voisin uniquement après avoir projeté l’état du verrou. Une translation libre partage les coordonnées avec une grille sans hériter d’un pas par case. Une image en pixels ne suffit jamais à prouver la grille du monde.

Le graphe doit distinguer **hériter d’un contrat**, **combiner deux hypothèses dans une scène** et **appeler une méthode**. Aucune de ces relations n’entraîne les deux autres. On contrôlera le retrait du parent spatial, celui de la dynamique conditionnelle, une contradiction locale, une preuve alternative et le changement de commande réellement provoqué. Le raisonnement et la mobilisation auront eux aussi des parents fonctionnels. La hiérarchie ne crée aucune entrée supplémentaire dans le décompte de 900.

## 1 · Ce qui évolue

Le système possède cinq mémoires liées. Les identifiants d’objets et de preuves sont locaux à l’épisode.

| Mémoire | Contenu maintenu | Événement qui la fait évoluer |
|---|---|---|
| Perception | Régions, objets, couleurs relatives, repères, correspondances, incertitudes de segmentation | Apparition, déplacement, occultation, incompatibilité de repère |
| Monde | Participants, contrôle, porteurs, accès, changements possibles, conditions, hypothèses concurrentes | Effet confirmé, contradiction, rôle découvert, changement de portée |
| Finalités | Configurations candidates, raisons de les envisager, conditions de satisfaction, alternatives | Une configuration est atteinte sans crédit, une réussite est constatée, une interprétation devient impossible |
| Activité | Écarts, dépendances, projets complets ou partiels, occasions de mesure, coût, possibilité de reprise | Un nouveau moyen apparaît, une condition cesse d’être requise, deux futurs exigent des gestes différents |
| Justifications | Source, antécédents, date, hypothèses, prévision antérieure au geste, retour, contestation, autre appui | Observation de son propre geste ou de celui d’un tiers, expiration, retrait, restauration, frontière d’épisode |

Un apprentissage doit changer une possibilité calculable. Exemple minimal, la première commande déplace le mobile et un objet voisin. La corrélation seule autorise plusieurs explications. Un autre contact les départage. Une contrainte jusque-là inaccessible devient réalisable dans le modèle révisé. Le changement doit être visible dans les futurs simulés et dans la réponse suivante. La fréquence d’appel d’un archétype n’est pas une preuve de ce changement.

## 2 · Chronologie exacte d’un tour

| Instant | Calcul déclenché par le modèle | Trace exigée |
|---|---|---|
| Observation initiale | Former les participants, les sites, les relations possibles, les fins présumées et les inconnues. Inclure l’hypothèse d’un rôle non compris. | Indices tirés des pixels, hypothèses et réserves avant le premier geste |
| À chaque nouvelle observation | Reprendre les éléments encore fondés, identifier les changements pertinents et comparer les explications possibles. | Faits nouveaux, maintenus et retirés avec leurs références |
| Projection | Simuler les effets des commandes admissibles sur les relations qui peuvent évoluer. Estimer les conséquences pour les buts encore plausibles. | Futurs distincts, coût, effet attendu, effets secondaires |
| Apparition d’un manque | Distinguer une condition physique manquante, une loi inconnue, un désaccord sur le but, une ambiguïté perceptive ou une limite de recherche. | Écart précis et justification du fait qu’il change ou non une décision |
| Délibération | Comparer poursuivre, préparer un accès, changer de méthode, observer au passage, explorer, attendre ou s’abstenir. Chercher un préfixe commun avant une enquête payante. | Choix produit, alternative écartée, prémisse décisive et coût à réserver |
| Engagement | Recevoir la commande effectivement retenue. Recalculer ses conséquences si elle diffère. Figer la prévision avant tout retour. | Geste et prévision horodatée, liées par un identifiant local |
| Retour | Confronter l’engagement central et les autres prédictions aux faits mesurables. Ne pas attribuer une absence de signal à une cause unique. | Confirmation, réfutation ou mesure impossible, puis cause éventuelle à tester |
| Réorganisation | Rectifier les liaisons concernées, remonter les dépendances, reconsidérer les moyens devenus possibles et les buts démentis. | Ce qui change au choix suivant et ce qui reste valable |

La seule orientation extérieure permanente est de rechercher le progrès constaté par l’environnement dans les limites des droits et du budget. Les régularités perceptives et les lois physiques possibles sont des a priori déclarés. Le destinataire, le but concret, l’obstacle, la bonne commande, le sous-but et la question ne peuvent pas être fournis par l’hôte.

## 3 · Lots et critères de passage

| Lot dans l’ordre de réalisation | Livraison vérifiable | Contrôle qui autorise la suite |
|---|---|---|
| **9.0 · Fixer le départ** | Révision commune, ouvertures et plafonds, témoin natif rejoué | Identité des condensats d’ouverture, de toutes les observations et des gestes rejoués |
| **9.1 · Former le monde spontanément** | Constructeur alimenté par image, menu et budget. Justification des objets et des buts supposés. | Zéro champ de demande ou d’identité. Changer les indices visuels change les liaisons. Une image indéterminée motive l’abstention. |
| **9.2 · Enrichir la dynamique** | Prévisions concurrentes avant le geste. Révision locale des lois après le geste, y compris celui d’autrui. | Au moins un retour qui sépare les lois et modifie une projection ultérieure. Une perte de visibilité ne vaut pas réfutation. |
| **9.3 · Faire naître le manque** | Déduction interne d’une condition ou d’une connaissance qui manque à un futur utile. | Même situation physique, avec et sans la condition. Une différence sans incidence ne commande pas d’enquête. L’épuisement du budget reste distinct de l’impossibilité. |
| **9.4 · Choisir et reprendre** | Le modèle produit la commande, l’explication et une prévision. Le plan complet, l’étape préparatoire et l’expérience ont des statuts distincts. | Première commande exécutée attribuable à une déduction de l’atlas. Montrer pourquoi une autre commande aurait été retenue au retrait. |
| **9.5 · Vérifier la causalité** | Même ouverture, ablations séparées, puis comparaison depuis le premier écart dans le moteur. | Rejouer chaque branche jusqu’à sa vraie issue. Mesurer les gains, régressions, abstentions, gestes, temps et plafonds atteints. |
| **9.6 · Tester le transfert** | Geler le code et les critères après les deux diagnostics. Exécuter les huit autres admissions de développement autorisées. | Rendre visibles les échecs et les différences de mécanisme. Les dix admissions demeurent des cas de développement. |
| **9.7 · Remettre à HID** | Module autonome, traces, retrait, interface et coût. HID compare l’observation, le retrait et l’arbitrage. | Si le pilote commun ne suit jamais la décision, préciser pourquoi. Seule une campagne indépendante conduite par HID peut établir un gain externe. |

Le compte rendu de chaque lot distingue construit, exécuté, réfuté, encore inconnu. Un échec de choix n’efface pas une preuve d’apprentissage et une amélioration de prédiction n’équivaut pas à une décision réussie.

## 4 · Première épreuve et témoins

Le contrat commun est `createLearner()` pour un épisode. Aucun pilote n’est appelé pour dire quoi penser.

```js
const model = createLearner()
const candidate = model.consider({frame, menu, remaining})
model.commit({command})
model.receive({frame: nextFrame, menu: nextMenu, credit})
if (credit || undo || reset) model.boundary()
```

`consider` est appelée avant chaque arbitrage. Elle retourne une commande et une preuve, ou une abstention. `commit` reçoit la commande réellement choisie. En cas de crédit, le retour peut se limiter au crédit. `boundary` est réservée aux frontières de crédit, d’annulation et de remise à zéro. Le modèle local est alors vidé. Le pilote U614c conserve certaines connaissances entre niveaux. Rendre ce décalage explicite et ajouter un témoin soumis au même oubli.

### Référence native vérifiée avant le développement du consommateur

| Diagnostic | Niveaux terminés par HID | Gestes | Arrivées cumulées dans le rejeu |
|---|---:|---:|---|
| SS04 | 8/8 | 397 | 34, 88, 101, 138, 217, 256, 324, 397 |
| SS05 | 8/8 | 379 | 24, 83, 134, 221, 253, 279, 342, 379 |

Ces deux départs sont déjà résolus par le [témoin U614c](../../../scripts/unified/isolated-roles.mjs), variante `studies.staging.ordinary`. Une amélioration peut ici concerner le coût, la robustesse ou la capacité d’une méthode retirée. Une nouvelle admission indépendante est impossible sur ces deux exemples.

| Comparaison | Question jugée |
|---|---|
| Témoin U614c et témoin sans héritage | Quelle part du résultat vient de la mémoire de niveaux antérieurs ? |
| Modèle autonome complet | Le modèle peut-il aller de l’image au geste sans demande initiale ? |
| Même commande d’un tiers | L’apprentissage se produit-il sans propriété du geste ? |
| Retrait des mises à jour | Quelle projection et quelle décision changent grâce au retour réel ? |
| Retrait de la condition ou de la composition | Quel moyen disparaît quand on enlève la déduction intermédiaire ? |
| Retrait de la mobilisation | La connaissance reste-t-elle disponible mais sans effet sur le choix ? |
| Calcul direct à hypothèses et budget égaux | La même règle écrite localement suffit-elle, et à quel coût ? |

Les huit ouvertures supplémentaires autorisées sont DIM6, SS03, SS06, SS07, SS08, SS09, SS10 et SS18. SS04 et SS05 servent à la mise au point. Les identités, numéros de niveaux, solutions, données internes du moteur et résultats futurs ne sortent jamais de l’examinateur. U447z, les exclusions, le banc masqué et le registre restent inchangés.

## 5 · Mesure et règle de décision

- Plafond de 32 branches de consultation par occasion. Cible de 2 ms au 95e percentile hors capteurs. Publier séparément acquisition, construction, consultation, recherche physique et traitement du retour, avec coûts à froid et dépassements.
- Recherche physique soumise aux plafonds de U614c. Au plus 60 000 développements, 12 000 par passe, huit recherches et 300 000 transitions dans le compte alloué par niveau. Pour une approche de condition, au plus quatre occasions, 1 800 développements et 24 000 transitions par approche, débités du même compte. Le budget public de commandes ne change pas.
- Distinguer les états d’une forme. Décrite, calculée, liée spontanément, utilisée dans une prévision préalable, révisée par un retour, responsable d’un changement de geste, responsable d’un changement de trajectoire, puis d’une réussite reproduite.
- Au premier écart, conserver les observations communes, l’état de connaissance des deux méthodes, leurs alternatives et la prémisse retirée. Après l’écart, chaque politique reçoit uniquement les retours de ses propres gestes.
- Un gain de couverture seul ne justifie aucune activation du pilote. Si le calcul direct retrouve le même choix à coût inférieur, documenter l’égalité. En cas de régression, conserver le premier cas, isoler la cause et confier la décision d’intégration à HID.

## 6 · Ce qui restera à généraliser

Faire évoluer une instance ne suffit pas à faire évoluer le patrimoine durable. Les nouveaux rôles, lois supposées, échecs et liaisons restent locaux tant que leur portée est inconnue. Une promotion ultérieure exige une propriété formulée sans identité, un exemple qui la sépare d’une règle plus simple, un test de déplacement de contexte, une mesure indépendante et une voie de retrait. Une séquence gagnante n’est jamais enregistrée comme archétype.
