# RS-04D · Quand faut-il combiner deux cohérences attendues ?

12 décembre 2026 · [Protocole gelé avant transferts](PROTOCOLE.md) · [Parcours et contrôles](parcours.json) · [Essais par carte](transferts.json) · [Chantier commun](../../RS-04.md)

**SS11 donne son sixième crédit au geste 214 depuis L1.** La séquence coûte 63, 29, 17, 31, 40 puis 34 gestes, sans reprise. Au dernier geste du L6, le jeu passe au L7 sur la vue `2cb8e31b59ec8e4d`. Il reste deux niveaux. Le résultat porte sur le banc natif de la branche expérimentale.

## Attribution

| Politique | Premier geste L6 | Gestes L6 | En série au L6 | Crédit | États extraits au premier essai |
|---|---|---:|---:|---|---:|
| RS-04C | gauche | 240 | 127 | non | sans cette recherche |
| Nouvelle physique avec distance aux buts | gauche après épuisement | 240 | 127 | non | 45 599 |
| Effets évalués séparément | droite | 69 | 42 | oui | 12 576 |
| Arbitrage conjoint | reflet | 34 | 21 | oui | 5 856 |

Chaque parcours part de L1 dans une nouvelle partie. Les 180 premiers tickets ont la même empreinte, y compris les commandes, reprises, indices de série et retours. Les deux échecs suivent la même trajectoire avec deux reprises au L6. Le témoin neutre essaie encore sa recherche après ces reprises. Les deux succès ont été rejoués dans une seconde instance du jeu. Toutes les vues sont identiques aux reçus. Le lecteur autonome restitue les deux parties côte à côte.

**L'arbitrage économise 35 gestes sur le L6.** La représentation des accès et le classement par effets isolés suffisent déjà au crédit. Une part du gain vient de la conservation de l'appui sur la commande. Le parcours de 69 gestes l'active au geste 9, la perd puis la réactive au geste 54. Le parcours de 34 gestes réunit les deux obligations dès le début. Le reflet ramène une charge au geste 1, une charge maintient la commande à partir du geste 14, l'autre devient du sol au geste 25. Les deux agents peuvent alors rejoindre leurs destinations. Au L6, les 34 retours sont conformes, dont cinq sélections. Les 21 gestes en série sont les gestes d'indice supérieur à zéro dans leur décision SIC.

La recherche utilise un faisceau de 192 états par coût en gestes. Le nombre d'extractions ne mesure ni le temps total ni l'effort de construction des hypothèses. Aux largeurs 64, 128, 192 et 384, les projections conjointes coûtent 35, 34, 34 et 34 gestes contre 93, 70, 69 et 64 pour le classement isolé. Seuls les parcours à largeur 192 sont crédités dans cette comparaison.

## Comment la décision se forme

Le premier échec de RS-04C se situe avant la recherche. La scène ne remplit pas les conditions de l'accès à plateforme ni celles du reflet sans commande. Le moteur engage une préparation pour déplacer un miroir. Sur la même vue `e28dd7d860494a1a`, le nouveau lecteur lie les deux acteurs et les deux charges à leurs motifs et aux commandes publiques. Le premier ticket cite les retours de réaction de porte et d'échange au L1, de déclenchement au L4 et d'apparition d'appui au L5. [Le lecteur](adaptateur.mjs) suppose que le déplacement peut se propager dans une file et que le rayon d'échange peut tourner. Il ne faut pas compter ces deux hypothèses comme des lois apprises par le moteur.

1. [La BCA](arbitrer.mjs) relie commande et porte par leur marque avec C08 et propose le passage avec C26. C04 borne le stock utilisable. C28 établit qu'une case manquante doit être rendue praticable. C07 autorise une combinaison. C06 propose que la même charge ne puisse occuper deux sites au même instant.
2. Pour chaque passage envisagé, le moteur retire un effet à la fois et mesure la connexion des régions. **Inner Voice** applique `review` à cette projection. La porte seule et chacun des trois appuis seuls échouent. Une solution géométrique exige trois charges pour deux disponibles. Une seule combinaison relie les régions dans la limite du stock. Le verdict « confirmé » concerne la connectivité simulée.
3. [La recherche](chercher.mjs) recalcule à chaque état les affectations distinctes entre les charges et les effets restants. Le coût compare la distance directe et la préparation d'un reflet. Les passages acceptés peuvent être concurrents. Les transitions du modèle commun vérifient la disponibilité réelle du rayon et les effets simultanés. SIC applique ensuite ses contrôles de pose et de retour avant de poursuivre.
4. Le retrait individuel des six familles de règles ou des cinq témoins de rôles testés suspend l'offre sur cette vue. Une objection C08 présente la suspend aussi, une objection future est ignorée. Il s'agit de tests de dépendance du code. Les comparaisons de comportement ci-dessous permettent de mieux juger l'utilité de la décision.

## Transfert à règle fixe

Le L6 est un cas de développement. Le [gel ede9dea91](https://github.com/yannick-fontan-1981/sra-playground/commit/ede9dea91) précède les neuf transformations, obtenues en croisant trois positions de commande et trois dispositions d'acteurs. Le banc inverse les axes, remappe les commandes et modifie les couleurs des acteurs. Il adapte les rôles acquis aux nouvelles interfaces. Les entrées sont directes avec la mémoire du parcours témoin. Un crédit exige une exécution sur le simulateur jusqu'au changement de niveau. Une abstention indique l'absence de plan du module, sans exécuter le repli libre de SIC.

| Classement | Crédits sur 9 | Gestes sur les huit cas communs |
|---|---:|---:|
| Distance aux buts | 0 | — |
| Meilleur effet isolé | 8 | 666 |
| Combinaisons et effets insuffisants gardés ensemble | 8 | 666 |
| Effets filtrés, même charge autorisée deux fois dans l'estimation | 9 | 350 |
| Arbitrage conjoint et affectation distincte | 9 | 270 |

Les deux contrôles intermédiaires ont été ajoutés après les premiers résultats. L'un ignore le refus de la projection quand le stock suffit. L'autre permet à l'estimation de compter deux fois une charge disponible, tout en conservant les contraintes physiques au moment de l'action. La combinaison des effets sans filtrage retrouve les coûts des effets isolés. Sur `colonne-5-2`, ces deux bras épuisent la recherche. Le filtre avec double compte réussit en 40 gestes, l'affectation distincte en 34. Sur les neuf essais, la dépense passe de 390 à 304 gestes avec l'affectation distincte. **La sélection des effets suffisants apporte ici un crédit, l'affectation distincte réduit le coût.**

Sur deux cartes de forme différente, la commande seule ou le contournement par une charge suffisent. Le pilote prend 17 et 11 gestes, contre 16 et 11 pour la distance seule. Trois essais supplémentaires déplacent une commande sur une autre carte créée pour confronter plusieurs accès. Le pilote prend 23, 25 et 27 gestes contre 34, 45 et 39 pour les effets isolés. Chaque fois le simulateur accorde le crédit. L'ambiguïté de deux commandes de même marque suspend l'association. Un retour artificiellement immobile clôt la série au premier geste, invalide le plan et préserve le témoin d'appui.

**Retour à SS10.** Le banc séparé [transfert.mjs](transfert.mjs) reprend la variante de RS-04C à destination déplacée. Sur 264 ensembles, 25 ordres restent compatibles. Retirer les surensembles laisse trois options. L'estimation de RS-04D appliquée à ces options donne 104,25 contre deux fois 118,75. Le crédit arrive en 152 gestes dont 111 continus sous plafond de 160. Le premier ordre et le plus court donnent le même résultat. La reprise d'une hypothèse précise débloque cette variante. Elle ne démontre pas ici une supériorité de la note de RS-04D. Ce raccordement expérimental au banc SS10 n'est pas activé dans le solveur publié.

## Limites et suite

Le lecteur cible deux acteurs complémentaires, une commande visible, une porte initialement fermée, un à quatre objets et au moins un miroir. Il privilégie les solutions où une charge assure durablement le maintien. Une relève temporaire, un mécanisme masqué ou plusieurs commandes concurrentes peuvent rendre cette approximation trop restrictive. Les projections portent sur la marche et le stock, les positions futures des miroirs peuvent changer. Les règles d'arbitrage ont été conçues pour le pilote. Le moteur réemploie des effets observés, il n'a pas induit lui-même ces règles. Ces tests ne couvrent pas les 109 jeux.

**RS-04E proposé.** Opposer maintien durable, relève et réemploi successif sur des situations où aucune stratégie fixe ne gagne partout. Identifier l'observation qui permet de libérer la charge, puis geler la stratégie avant SS11 L7 depuis L1. Conserver le témoin à six crédits et les contre-exemples ci-dessus.

## Reproduction

Node 24 depuis la racine, dans un dossier neuf. Le banc [banc.mjs](banc.mjs) prolonge RS-04C. Les fichiers de preuve ne fournissent aucun trajet au moteur.

```powershell
$p = 'docs/diagnostics/sic-raisonnement-symbolique/rs04/ss11'
$d = New-Item -ItemType Directory (Join-Path ([IO.Path]::GetTempPath()) ([guid]::NewGuid().ToString()))
node "$p/banc.mjs" témoin "$d/d-base.jsonl"
foreach ($m in 'neutre','isolé','complet') { node "$p/banc.mjs" $m "$d/d-$m.jsonl" }
node "$p/mesurer.mjs" $d "$d/prefixeD.jsonl"
node "$p/rejeu.mjs" $d "$d/SS11-RS04D.html"
node "$p/retraits.mjs" "$d/d-complet.jsonl.6.json"
node "$p/variantes.mjs" "$d/d-base.jsonl.6.json"
foreach ($m in 'tous','double-compte') { node "$p/controles.mjs" "$d/d-base.jsonl.6.json" $m }
# Le dernier essai réutilise la mémoire du témoin RS-04C à l'entrée de SS10 L8.
node "$p/../ss10/banc.mjs" pilote "$d/c-pilote160.jsonl" 160
foreach ($m in 'témoin','premier','court','coût') { node "$p/transfert.mjs" "$d/c-pilote160.jsonl.8.json" $m }
```

Le contrôle `npm run test:sic-continuity` a passé le préfixe SS11 extrait du parcours complet, le reçu SS10 de RS-04C et les 25 autres fichiers archivés. Le contrat de production porte sur cinq niveaux SS11. [Le contrôle dédié](mesurer.mjs) vérifie les deux parcours à six crédits et les effets physiques. Aucun seuil de production n'a changé. Le site reste en version 398.
