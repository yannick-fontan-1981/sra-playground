# U926b · Céder une partie avec son solde réel

[Préparation R138](U926-R138-2027-01-02.md) · [Règles](GSA-138-protocole.md) · [H U722](evidence/U722b-intact.json.gz) · [Ancienne cession](U815-resultats.md) · [K U924](U924-resultats.md) · [Registre](README.md)

Le dernier point publié à grande échelle reste **455/931 niveaux et 62/138 jeux**. Les deux résultats du nouveau moteur sur ce périmètre restent non mesurés. Seuls les 40 départs A+B de développement sont admis ici. Aucun droit nouveau. Les confirmations, D et les transformations restent fermés.

## Question et prévision

L'abstention peut arriver après épuisement d'une ressource nécessaire au successeur. Une cession antérieure peut préserver cette ressource et néanmoins échouer si H a besoin de ses propres observations passées. Trois versions expérimentales de F sont fixées avant la série complète. On s'attend à voir plus de crédits directement obtenus par K lors d'une cession tardive et plus de marge après une cession précoce. La compatibilité exige les deux maxima sur A+B. Les bras de comparaison ne servent jamais à choisir une issue en cours de partie. Les changements de ressource et de décision sont des données de développement.

| Bras | Fonction | Premier décideur et condition de cession |
|---|---|---|
| history | Reproduction de H sur un hôte de développement séparé | H depuis l'ouverture, modules historiques U722a |
| meter | Vérification du compteur sur les mêmes cas | H depuis l'ouverture, fabrique du lecteur à solde partagé, aucun débit initial |
| empty | K0 isolé | K sans formation supplémentaire, jusqu'à fin ou arrêt |
| active | K+ isolé | K avec les 71 clauses U924a, jusqu'à fin ou arrêt |
| decline | F tardif | K+ jusqu'à sa première abstention ou interruption |
| credit | F à la frontière | Même règle et cession après le premier crédit public |
| reserve | F préservant une réserve | Même règle que decline et cession avant le prochain calcul si au moins une ressource du niveau est descendue à la moitié ou plus bas, hors crédit |
| restart | Relance froide | Même lecteur et formation que active, dans un autre processus |

La moitié est une règle simple fournie par le développeur. Elle ne prédit pas le prix de la suite. La cession à un crédit est un contrôle de la prise de relais sur une nouvelle image. Aucun numéro de jeu, de niveau ou d'étape n'intervient dans le choix d'une méthode. L'expérience ne donne aucune préférence à H basée sur son taux de réussite passé. Aucun succès de F ne vaut preuve d'autonomie de K.

## Isolement

Les [autorisations](evidence/U926b-allowances.json) ont été extraites des 40 reçus de développement U722. Pour chacun, le contrôle préalable vérifie le condensat du reçu complet, celui de la suite et l'égalité du code, de la graine, du nombre de niveaux, de l'ouverture, du pilote et du paquet de formation avec la preuve U722b. Le groupe A ou B provient de U828. Les 270 plafonds sont repris sans modification. L'extracteur de données de l'examinateur ne transmet aucune ligne aux lecteurs. Le chargeur [closed](../../scripts/unified/readiness/closed.mjs) remplace, dans le seul hôte de développement, les dépendances aux manifestes généraux par [ce sous-ensemble fixe](../../scripts/unified/readiness/admissions.mjs). Un accès aux démonstrations, aux autres populations ou à une autre ressource d'expérience échoue. Les fonctions historiques de préparation de H lisent seulement leurs tables symboliques figées. Les 40 paquets obtenus ont retrouvé leur empreinte. La vérification de l'archive de H se fait après la partie, séparément du choix.

Le [lecteur de K](../../scripts/unified/transmission/student.mjs) garde l'empreinte `ee873e2611b2abed14a82ca444829e9c454059986d7c42d25e1f41145cc68253`. Le cours actif a l'empreinte `ed11d6096194cfc13771b22b508b6afc51f7456251e635890601653194e6f547`. Même exécutable pour K0. Un lecteur reçoit ses réglages, puis image, menu, gestes restants et réponse à la seule commande émise. Aucun accès au professeur ou à ses choix. Une initiative est engagée dès émission. Le relais ne peut intervenir qu'après réponse ou après une abstention sans commande. Une réservation prospective qui retiendrait un geste déjà calculé requiert un autre protocole.

Une fois K fermé, [H](../../scripts/unified/readiness/history.mjs) reçoit sa formation habituelle, l'observation publique courante, les commandes restantes, l'horloge courante et le solde. Il ne reçoit aucune histoire de K, aucun état simulé et aucun retour antérieur. Les annulations et reprises permises à H restent facturées. Les films publics sont disponibles à H seulement après ses propres gestes ordinaires. Le rang public n'est pas renuméroté. Aucun retour vers K. Une métadonnée d'auteur dans le relevé n'implique pas que celui-ci ait préparé seul la situation.

Les [sources](../../scripts/unified/readiness/pinned.mjs) de H sont vérifiées objet par objet sous `src/gsa` et `src/logos-engine` par rapport à U722a, `5ed49b8d5eed6533df53c833e6c0c0db76cdc551`. Le test technique d'un chargement direct des sources courantes s'est arrêté sur l'import postérieur de membership-models. Aucun élargissement de liste. Pour meter et F, seule la fabrique de compteur de learner.mjs est celle de U924a, `854b6231f5ac48e9c0add97d41b10975164b6caf`. Elle permet d'appliquer le solde avant la première décision. Les modules historiques, la politique par défaut et le jury sont inchangés.

## Prix et preuves

Conserver la même partie depuis le premier niveau, l'état visible et tous les retours effectivement acquis. Un crédit officiel seul ouvre une enveloppe de niveau neuve. Comptabiliser recherches, développements, transitions, contrôles, enquêtes et sondes, même lors d'une abstention. Plafonds respectifs 8, 60 000, 300 000, 12 288, 4 et 12. Au plus 32 branches par occasion. Les branches déjà utilisées à l'abstention restent débitées au premier choix de H. La limite interne du lecteur de H est alors réduite de ce nombre pour la suite, choix conservateur à signaler séparément. Si aucun droit ne subsiste à cette occasion, arrêt. Les opérations des autres organes historiques gardent leurs limites propres. Leur travail est compris dans le temps de processus. Une égalité de compteurs intellectuels ne prouve pas une égalité de temps.

Le [contrôleur](../../scripts/unified/readiness/relay.mjs) refait les comptes et le rejeu depuis l'ouverture, vérifie les engagements, la première décision après la cession, les crédits et le terme de la partie. Comparer les suites physiques et chaque crédit avec U722b et U924b. Mesurer séparément commandes, annulations, resets, temps CPU des lecteurs démarrages compris, temps du travailleur de développement, durée écoulée et pics de mémoire. Le coût CPU des processus enfants de rendu, Git et rejeu n'est pas fourni par le compteur Node du parent. Le temps écoulé les inclut. Lancer quatre travailleurs, avec ordre tournant. Ni vitesse universelle ni approbation du coût n'en découlent.

**Essais de mise au point exposés.** AMZE en 34 gestes reproduit H et sa variante instrumentée. DICO, SS06 et SS08 montrent déjà des pertes avec la cession tardive. SS06 cédé au geste 5 sur le seuil de moitié perd son premier niveau. SS10 cédé après le premier crédit atteint huit niveaux en 617 commandes. Une ouverture sans initiative, le changement de participant, le démenti, l'absence de mesure et le risque d'épuisement seront repérés sur les traces de développement appariées uniquement si les événements correspondants sont attestés. Une absence de cas restera explicite. Compléter par un contrôle séparé si nécessaire.

## Reproduction limitée à A+B

Dans une copie de travail propre au présent gel avec Node 24 et les objets Git historiques locaux, depuis la racine du dépôt. Le répertoire de travail des lecteurs est un emplacement frère de cette copie.

~~~sh
node --test --test-concurrency=1 tests/unified/readiness-relay.test.mjs tests/unified/readiness-development.test.mjs
node scripts/unified/readiness/relay.mjs ../u-lab/U926-relay history,meter,empty,active,decline,credit,reserve,restart 4
~~~

La sortie de recherche n'accorde aucun nouveau lancement. Le second essai de transfert doit porter sur un opérateur du binaire effectivement retenu. L'anticipation U925 reste une expérience C indépendante.
