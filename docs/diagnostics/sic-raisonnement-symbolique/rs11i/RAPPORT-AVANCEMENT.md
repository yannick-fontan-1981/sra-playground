# Où en est le raisonnement symbolique de GSR ?

**Rapport de pause du 15 décembre 2026** · [Détail des 28 cohérences et des 32 principes](MATRICE-28-32.md) · [État de livraison et reprise](README.md) · [Passage à l’algèbre symbolique](ALGEBRE-SYMBOLIQUE.md)

## 1. Verdict

**Le progrès le mieux établi est la réutilisation d’une relation apprise pour modifier une décision ultérieure.** Sur HDL3, une empreinte découverte au premier niveau intervient dans le choix de la station au quatrième. Sur SS10, l’agent renonce à une expérience capable de lui apprendre quelque chose quand cette connaissance ne changerait plus son trajet. Sur PRSM, une lecture échoue et l’agent conserve l’autre fonction du même objet. Ces trois cas montrent ce que nous cherchons à rendre commun.

La principale limite est **la dépendance aux lecteurs de scènes**. Un calcul peut être partagé et ne jamais recevoir le bon fait. Si une poignée masque un bouton, ou si deux rôles distincts sont confondus, la question attendue ne s’ouvre pas. Le second point faible est la mesure du passage de l’hypothèse à la décision finale, puis au crédit. Le troisième est la fidélité de l’explication donnée au lecteur.

| Axe | Avancement démontré | Ce qu’il reste à établir |
|---|---|---|
| BCA | 28 conditions formulées. Sur 111 jeux, 27 ouvertes avant l’action, 21 reliées à une commande, 5 avec effet mesuré sur le choix intégré. | Détection autonome dans d’autres scènes et effet causal des règles peu mesurées. |
| 32 principes | 32 calculs partagés. 31 observés sur les 111 jeux de RS-10T. Le 32e, P07, est documenté ensuite sur des essais ciblés. | Généralité de chaque calcul et effet propre sur la décision finale. |
| Inner Voice | Comparaison d’hypothèses, recherche d’un essai discriminant, révision de preuves et arbitrage du coût. | Faire rivaliser des explications issues de lecteurs différents dans les mêmes conditions. |
| Généralisation par explication, EBG | Transfert de relations avec contrôle des prémisses. Plusieurs réemplois entre niveaux et quelques calculs communs à plusieurs familles. | Transfert d’une explication complète vers une famille réservée avant le développement. |
| Moteur commun | GSR actif par défaut. Des calculs directs ont été remplacés à parité. | Inventaire des chemins spécialisés encore nécessaires et de leurs doublons. |
| Perception et mécanique | Prises, passages, superpositions, contacts, rotations et collisions expliquent des actions dans trois jeux expérimentaux. | Réviser la scène quand un élément reste masqué ou qu’une prévision échoue. |
| Resolution Summary | Faits structurés, grammaire et contrôles éditoriaux partiels. | Mesurer sur la version livrée les phrases effectivement composées et leur fidélité. |
| Dialogue | Les preuves permettent déjà de poser des questions précises sur une décision. | Un dialogue général, avec mémoire contextualisée, rectification et expression de l’incertitude, reste à construire. |
| Livraison | Les traces qualifiées peuvent alimenter plusieurs contrôles. RS-11H a réutilisé 31 parties sans en redémarrer. | Vérifier le délai complet jusqu’au site. Le seuil de cinq minutes n’est pas établi de façon générale. |

**Pourquoi aucun pourcentage global ?** On sait dénombrer les 28 questions et les 32 opérations. On ignore combien de relations générales restent à découvrir, combien de scènes devraient déclencher chacune et quelle fraction des phrases publiées satisfait le critère de composition. Une moyenne confondrait existence du code, fréquence, causalité et généralité.

## 2. Du visible à une décision révisable

Le pendant d’un indice morphologique est une **attente sur une relation**. Une saillie face à un creux suggère un contact. Une ouverture qui change en même temps qu’un appui suggère une dépendance. Un second appui encore libre rend possible une autre explication. Une case invisible ne constitue pas une case vide.

| Moment | Question | Traces et code |
|---|---|---|
| Perception | Quels objets, marques, contacts et changements sont observables ? Qu’est-ce qui est masqué ? | [Déclaration DRM d’une prise](../../../../src/logos-engine/v6/handle.drm.json) · [Couches visuelles](../../../../src/sic/handle-layers.ts) |
| Présupposition | Les conditions minimales permettent-elles d’envisager une relation et son alternative ? | [Catalogue](../rs04/catalogue.json) · [Appariement des relations visibles](../../../../src/sic/expected-coherences.ts) |
| Délibération | Quel geste sépare les modèles ? Existe-t-il un même plan viable sous plusieurs hypothèses ? | [Tests discriminants](../../../../src/sic/inner-voice-exposure.ts) · [Affectations conjointes](../../../../src/sic/inner-voice-joint-assignments.ts) |
| Action | Quelles commandes sont déjà justifiées ? Quelle observation impose de rendre la main au raisonnement ? | [Contrôle des prises](../../../../src/sic/handle-study.ts) · [Continuité](../rs10t/LIVRAISON.md) |
| Retour | Quelle prédiction est contredite ? Quelles prémisses restent établies ? | [Réfutation locale](../../../../src/sic/inner-voice-refutations.ts) · [Dépendances des preuves](../../../../src/sic/inner-voice-lineage.ts) |
| Transfert | L’effet peut-il être déduit avec de nouveaux objets et les mêmes relations pertinentes ? | [Généralisation et application du schéma](../../../../src/sic/inner-voice-proof-transfer.ts) |
| Restitution | Quels faits ont réellement servi au choix et quelle observation a justifié une révision ? | [Resolution Summary](../../../../src/sic/resolution-summary.ts) · [Rendu des propositions](../../../../src/sic/reasoning-english.ts) |

Cette boucle décrit la cible commune. Son raccordement varie encore selon les stratégies. Les termes « Inner Voice » et « raisonnement conscient » désignent ici une délibération symbolique dont on peut inspecter et contester les prémisses. Les expériences ne mesurent pas une conscience subjective.

## 3. Où les 28 cohérences et les 32 principes agissent-ils ?

### De l’extraction humaine au déclenchement autonome

La question initiale était de savoir si l’on pouvait extraire toutes les cohérences attendues des 109 jeux. **L’inventaire historique reste partiel.** Dans le [lot de 138 critères](../../sic-bca-experiment/extraction-109/README.md), les 113 lectures précédentes, les dix compléments et les 138 nouvelles annotations totalisent 261 situations sur 181 niveaux. Elles couvrent **250 critères distincts sur 609, soit 41,1 %**. Il restait alors [359 critères à retrouver](../../sic-bca-experiment/extraction-109/a-retrouver.csv), 636 gestes sans identifiant à examiner séparément et 44 extraits supplémentaires à comparer. Dans ce lot, seules cinq des 138 occurrences retenues comportaient une attente distincte renseignée. Une attente reconstruite après coup reste une piste de recherche.

Les [119 familles de code](../../sic-bca-experiment/inventaire/AUTOMATISMES.md), les critères de choix et les 28 types de relations sont trois inventaires différents. Plusieurs critères peuvent évoquer la même relation. Les expériences ultérieures sur les 28 types ne soldent donc pas automatiquement la liste des 359. Aucun nouveau recensement exhaustif de ces critères n’est établi ici.

### Ce qui est mesuré dans GSR

Le [tableau détaillé](MATRICE-28-32.md) donne les conditions et les résultats individuels. La [campagne RS-10T](../rs10t/README.md) fournit la photographie commune, avec 111 jeux depuis L1.

| Indicateur | Mesure | Interprétation |
|---|---:|---|
| Conditions de présupposition formulées | 28/28 · 100 % | Le [protocole historique](../rs09j/INVENTAIRE.md) retranche 75 prémisses sur 28 témoins. Leur minimalité universelle reste ouverte. |
| Cohérences ouvertes avant une action | 27/28 · 96,4 % | 3 056 débuts de décision sur 11 824, soit 25,8 %, dans 75 jeux. C12 apparaissait seulement au retour dans cette campagne. |
| Cohérences liées à une commande | 21/28 · 75 % | 438 commandes distinctes dans 21 jeux. Plusieurs questions peuvent intervenir ensemble. |
| Première commande modifiée chez le lecteur isolé | 10/28 · 35,7 % | 30 retraits changent la première commande. En incluant les suites et les suspensions, 20 cohérences ont un effet local. |
| Choix modifié dans le registre intégré | 5/28 · 17,9 % | C02, C11, C13, C20 et C24. 42 commandes distinctes changent sur 43 comparées, sur CONN, ONDE, RECR, UPST, DICO et CATR. Les cas sont sélectionnés. |
| Principes avec calcul partagé | 32/32 · 100 % | Étape atteinte en [RS-10F](../rs10f/README.md) avec la provenance des effets tardifs. |
| Principes observés dans le catalogue | 31/32 · 96,9 % | 26 avant une action, 24 au retour. Le recouvrement est important. |

Le retrait local reproduit 508 des 557 situations choisies. Les 49 autres sont exclues de l’attribution. Sur 532 comparaisons, 30 changent la commande, 38 la suite, 188 suspendent la proposition, 7 modifient seulement le critère et 269 ne montrent aucun écart. **Suspendre la proposition d’une stratégie laisse une autre stratégie libre de produire le même geste.**

Les travaux ultérieurs comblent des lacunes documentées. Dans [RS-10U](../rs10u/README.md), C12 réexamine une cadence avant le choix et P07 contrôle ses preuves. Sur SIGN, leur retrait change la commande au geste 132. Sur SMLP, il suspend sept propositions. Les deux calculs sont en série. Leurs effets ne s’ajoutent pas. Sur [HDL3 L4](impact.json), 11 cohérences et trois des cinq principes examinés changent au moins une phase. Ces contrôles ciblés ne mettent pas à jour les dénominateurs des 111 jeux.

## 4. Ce que l’agent sait faire de ses propres hypothèses

### Identifier une preuve et limiter une réfutation

[RS-05K.2](../rs05k2/README.md) retrouve trois dépendances qui modifient une commande sur LP85. Sur FITE, le même protocole n’en attribue aucune. [RS-05K.3](../rs05k3/RESULTATS.md) confronte deux lectures sur sept parcours. Chacune aboutit à 19 crédits et 2 160 gestes. La distinction entre une lacune visible et un manque fonctionnel est utile pour poser la bonne question. Son introduction n’a pas amélioré ces parcours.

Le [premier résultat positif de la BCA sur PRSM](../../sic-bca-experiment/BILAN.md) fait passer le parcours d’un crédit à six en 29 clics. Modifier uniquement une lecture antérieure inverse la réponse proposée devant le même écran. C’est un exemple fort de dépendance à une mémoire précise. À l’inverse, au [premier raccordement IV-07 et BCA sur SS11](../../ss11-iv07-bca/README.md), les deux bras conservent le L1 en 82 gestes. La règle ajoutée examine 112 décisions après ce crédit, sans essai admis. L’existence du raccordement ne suffisait donc pas à expliquer un progrès.

Sur [PRSM](../rs10k/README.md), les calculs communs remplacent le classement direct et conservent six niveaux en 28 gestes. [La révision suivante](../rs10l/README.md) distingue l’accès à une source de la valeur lue. Une mesure invalide peut laisser l’accès utile. Le niveau 5 passe de sept à cinq gestes. La préparation visuelle des lecteurs reste spécialisée.

### Explorer, exploiter ou revenir en arrière

| Expérience | Résultat | Portée |
|---|---|---|
| [RS-05E](../rs05e/README.md) · Les Relais et La Réserve | Sur 320 essais par configuration, l’arbitrage réussit 320 fois contre 298 pour le plan fixe recalculé sur RLAI. Sur RSRV corrigé, 320 contre 296. Sur son rendu initial, 256 contre 232. | Comparaison à information initiale égale. La présentation visuelle influe encore sur le résultat. |
| [RS-05F](../rs05f/README.md) · Undo | 19 échecs récupérés sur 960 essais de laboratoire. | 480 plateaux sous deux câblages. Aucun crédit officiel supplémentaire à additionner. |
| [RS-05G](../rs05g/README.md) et [H](../rs05h/README.md) · SS10 L2 | 114 gestes avec expérience et réparation, 85 avec expérience et Undo, 61 en allant directement à la sortie. | Le gain le plus utile vient du renoncement au test. Les deux modèles encore possibles recommandent déjà la même sortie. |
| [RS-10J](../rs10j/README.md) · SS05 | Deux rôles simultanés exigent de distinguer la ressource consommée de la connaissance acquise. | Vérifier l’état restauré et chaque preuve conservée. [Six vues](../rs11h/outside.json) reproduisent la contrainte de disponibilité. |
| [RS-11H](../rs11h/recovery.json) · HDL3 L2 | Après un Espace ajouté par le diagnostic, 9 gestes projetés via Undo, 11 par rotation, 12 en continuant. Undo est exécuté et le déplacement reproposé. | Le test est provoqué. Sans C17 ou P27, le tour est préféré. Sans C24, aucun choix justifié. Sans P07, la relation n’est pas réutilisée. |

Sur l’ensemble des [111 parcours RS-10T](../rs10t/jeux.csv), on relève cinq remises à zéro et aucune annulation. Le code sait donc choisir Undo dans certaines expériences, mais la fréquence de son usage spontané et la qualité du choix entre Undo et Reset restent peu éprouvées. Il faut comparer les options vers le même état utile, prix de reconstruction inclus.

### Répartir des rôles et raisonner dans le temps

- [P18 sur SS15 et LOGI](../rs09c/README.md) recherche une affectation commune. Une condition peut être nécessaire à toute réussite sans assurer seule la réussite. Une recherche interrompue laisse la réponse ouverte.
- [P21 sur SIGN et EVAS](../rs09m/README.md) compare attente et détour jusqu’à la même situation. Sur EVAS L5, trois clics remplacent quatre attentes et un clic. L’ancien planificateur prenait déjà les trois clics. Le bénéfice est le partage du calcul.
- [P25](../rs10f/README.md) attribue des effets tardifs. [P14](../rs09e/README.md) vérifie le maintien d’une condition pendant une relève. [P32](../rs10h/README.md) compare le prix d’une expérience à son dernier usage utile. Les perturbations de durée, l’expiration d’une preuve et les effets qui se recouvrent restent des tests prioritaires.

## 5. EBG et généralité du moteur

Une explication réutilisable énonce les conditions de l’effet. Dans HDL3, un alignement suggère une jonction, la jonction visible et la contrainte dans une direction permettent de prévoir le transport. La relation est acquise au geste 3 de L1. Une empreinte est mesurée au geste 10. Au L4, [les contrôles sur les tickets](verify.mjs) retrouvent la preuve de l’empreinte aux gestes 9 et 15 et celle du transport lors des déplacements liés. Au geste 43, une rotation de deux objets est reconnue. Refaire la lecture sans les pixels nécessaires donne une réponse inconnue.

[Sans P18](impact.json), le premier plan de L4 commence par une autre commande. Au geste 15, la proposition d’Espace laisse place à un déplacement. Le retrait EBG change sept phases, mais il désactive plusieurs transferts à la fois. **On ne sait pas encore si la seule mémoire de l’empreinte est nécessaire au crédit.** Le nouveau calcul reste borné et exige une compatibilité du motif, de la commande et du profil. Le transfert à une forme fonctionnellement équivalente mais inédite reste à établir.

Deux comparaisons historiques précisent le critère de remplacement.

- Sur [CONN](../rs05c/README.md), six niveaux passent de 66 à 45 gestes, tous les gains au premier niveau. Sur [LP85](../rs05d/README.md), la mémoire entre stratégies fait passer huit niveaux de 189 à 154 gestes dans cette comparaison. À mémoire identique, la règle directe atteint aussi 154. Ces nombres sont ceux des versions comparées, pas les coûts actuels de tous les jeux.
- [GSR en mode actif](../rs10t/LIVRAISON.md) est le choix public par défaut. L’identifiant interne `sic` reste utilisé pour les traces. Le calcul partagé de PRSM, la recherche temporelle et l’affectation commune sont des remplacements effectifs. Les lecteurs de formes, la génération de certaines opérations et une partie des planificateurs restent adaptés aux familles.

**Règle de décision.** À information, départ et budget égaux, conserver le calcul le plus général dès qu’il atteint la parité vérifiée. Un léger surcoût peut être justifié par une information réutilisée. Distinguer le coût de cette acquisition, le coût de correction et les répétitions sans effet. Avant de supprimer une voie spécifique, contrôler les usages où elle était encore seule à proposer un geste.

## 6. Jeux et niveaux, en séparant les périmètres

Les lignes suivantes sont des jalons sur des versions différentes. Les crédits ne s’additionnent pas. Les plafonds et les jeux complémentaires diffèrent selon les expériences.

| Périmètre | Résultat documenté | Lecture |
|---|---|---|
| [109 jeux, RS-05B](../rs05b/README.md) | 708 crédits, 19 768 → 19 765 gestes | Deux jeux travaillés progressent. Aucun gain spontané sur les 107 autres. |
| [111 jeux, RS-05K](../rs05k/RESULTATS.md) | 720 crédits, 19 632 gestes | Premier repère du nouveau moteur, mêmes traces que sa référence composite. |
| [111 jeux, RS-10T](../rs10t/README.md) | 720 crédits, 19 532 gestes en 15 min 22 s | 26 gestes de moins que RS-10G, sur GARE et SMLP déjà étudiés. Les 109 autres traces sont identiques. |
| [35 jeux de livraison RS-11H](../rs11h/compare.json) | 244 crédits, 11 162 gestes | 35 traces identiques à RS-11G. Ce lot couvre notamment SS10, SS11 et PRSM. |
| [35 jeux de développement RS-11I](comparaison-35.json) | 244 crédits, 11 162 gestes | 35 empreintes identiques à RS-11H. HDL3 est mesuré séparément. |
| [HDL3 RS-11I](HDL3.json) | 4 crédits, 181 gestes, 70 plans, aucun retour | Essai natif de développement. Contrôle du moteur figé sur archive. La v428 reste à trois crédits vérifiés dans le lecteur. |

| Jeu | Dernier jalon retenu ici | Preuve et limite |
|---|---|---|
| SS10 | 8 niveaux, 562 gestes | [73, 61, 62, 40, 18, 73, 82, 153](../rs10t/README.md). Une reprise au L4. |
| SS11 | 8 niveaux, 325 gestes | [63, 29, 17, 31, 40, 34, 44, 67](../rs10t/README.md). Le L1 demande 63 gestes contre 82 dans IV-07. |
| SS12 et SS14 | 0 et 1 crédit respectivement | [Panel RS-09G](../rs09g/README.md). SS12 L1 et SS14 L2 restent les premières limites de cette mesure. |
| SS13 | 5 niveaux, 318 gestes | [RS-09I](../rs09i/README.md). Le pilote utilisait 313 gestes. L6 reste hors crédit dans cet essai. |
| SS15 | 8 niveaux, 661 gestes | [RS-09B](../rs09b/README.md) et [panel commun](../rs09g/README.md). Les cinq derniers dépassent le pilote historique. |
| SS12 à SS25 | Pilote RS-05, 1 → 5 crédits | [Gel sur 14 jeux](../mesure-rs05/README.md). Trois gains de développement, puis SS13 L2 devenu accessible. Aucun nouveau jeu débloqué parmi les neuf tenus à l’écart. Pas de mesure récente homogène des quatorze sur RS-11I. |
| PRSM | 6 niveaux, 26 gestes | [4, 4, 4, 4, 5, 5](../rs10t/README.md). Le transfert de préférence et le classement ont été étudiés séparément. |
| RLAI et RSRV | 6 niveaux chacun, 16 et 18 gestes | [Parcours ordinaires](../rs10t/jeux.csv), distincts des séries de laboratoire. |
| HDLE | 5 niveaux, 404 gestes | [82, 56, 70, 65, 131](../rs10y/README.md). L6 atteint, échec au plafond de 240. |
| HDL2 | 7 niveaux, 290 gestes | [48, 41, 8, 50, 55, 45, 43](../rs11g/README.md). Aucun crédit L8 déduit de cette série. |
| HDL3 | 3 niveaux publiés, 130 gestes. L4 ajoute 51 en développement. | [RS-11H](../rs11h/README.md) puis [RS-11I](README.md). Les trois variantes de L3 n’établissent pas le transfert du L4. |

## 7. Ce que les jeux de poignées ont apporté à la perception

**HDLE et les transformations bloquées.** [Le déplacement contrôlé d’une pièce](../rs10v/README.md) donne successivement zéro, deux, zéro puis deux effets de transformation. Une cause commune peut donc neutraliser plusieurs mécanismes. [RS-10W](../rs10w/README.md) transforme l’espace disponible en donnée de décision. [RS-10Y](../rs10y/README.md) révise la participation au déplacement sans effacer les succès antérieurs. Le L4 coûte un geste supplémentaire et le L5 est gagné. Le premier geste du L6 ne produit pas le déplacement attendu. L’hypothèse d’un corps masqué reste à vérifier.

**HDL2 et les couches visibles.** [Au premier geste du L1](../rs10z/README.md), six pixels intérieurs passent de l’apparence du mur à celle du sol. GSR présuppose un passage et vérifie l’entrée au geste 6. La caisse relève l’acteur au geste 13. [Deux circuits](../rs11c/README.md) puis [des interventions sur les superpositions](../rs11e/README.md) montrent pourquoi une lecture statique peut rester ambiguë. La priorité d’affichage d’une poignée est une propriété du rendu. Déduire la présence du bouton sous la poignée exige des preuves distinctes.

**HDL3 et les emboîtements.** [Avant la correction](../rs11f/README.md), 51 des 80 commandes laissaient le plateau inchangé, dont 33 clics et six essais d’Espace à vide. Le premier contact est maintenant testé au geste 2. Les gestes 10 et 23 activent une surface. Le [calcul géométrique](../../../../src/sic/contour-geometry.ts) teste les translations intermédiaires et les profils complémentaires. Au L3, deux porteurs sont affectés à des faces distinctes. Au L4, le risque est de réserver la mauvaise destination à une charge. Le [dossier de la bifurcation](README.md) conserve les images et les explications concurrentes. Ces contrôles ne constituent pas un simulateur physique universel.

## 8. Resolution Summary, verbalisation et projet de dialogue

**Ce qui est disponible.** [La vue de synthèse](../../../../src/sic/resolution-summary.ts) reçoit des faits de choix et de retour. [Le rendu anglais](../../../../src/sic/resolution-language-en.ts) accepte des propositions structurées et des lectures spécialisées. [Le contrat Inner Voice](../../inner-voice/RESOLUTION-SUMMARY.md) distingue la question, la réponse, la révision et ce qui reste ouvert, à côté de Why, Check et Observed. Une amélioration du texte visible ne prouve pas que la décision change. Une preuve utilisée par le moteur peut aussi rester absente du texte.

**Ce que les archives permettent de chiffrer.** La [campagne éditoriale F](../../sic-choice-rationale-109/candidate-f-campaign-audit.md) conserve les parcours des 109 jeux avec trois contrôles éditoriaux encore ouverts. La [relecture G](../../sic-choice-rationale-109/candidate-g-progress.md) concerne FT09, SPOR et ESCT. Elle classe 758 champs en blanc et 184 en orange sur 942, avec zéro absent. Le champ Why d’ESCT à l’action 85 repasse en orange après relecture. Il s’agit d’une décision éditoriale sur trois jeux. La conformité des champs à une grammaire et la présence de texte à l’écran ne donnent pas la part de phrases composées sur v428.

**Critère à garder.** Une phrase préécrite, choisie par identifiant ou complétée par interpolation reste un texte hérité. Pour parler de composition, il faut pouvoir retrouver les faits qui déterminent le sujet, la relation, les objets, la modalité et, selon le cas, la cause ou la date. Modifier un fait doit modifier la proposition correspondante. Retirer sa source doit rendre la phrase plus prudente ou empêcher son émission. À l’inverse, couper l’affichage devrait laisser les actions et la mémoire inchangées. Ce dernier contrôle reste à établir pour l’ensemble du moteur.

À la reprise, mesurer séparément pour chaque champ et chaque version les textes composés à partir des faits, les textes fixes ou interpolés, les faits insuffisants et les champs indéterminés. Vérifier aussi les moments décisifs et la compréhension humaine. **Aucun pourcentage actuel de verbalisation dynamique n’est établi.**

**Vers le dialogue.** Un premier test serait de répondre à quatre questions sur le même geste, à partir de la même preuve. Pourquoi cet essai ? Quelle autre hypothèse était plausible ? Quel retour a tranché ? Qu’est-ce qui ferait changer le choix ? Sur HDL3 L4, la question de l’empreinte et celle de la rotation doivent pouvoir recevoir des réponses distinctes. Une réponse sur une expérience provoquée doit l’indiquer. Il reste à construire une gestion générale des références, du contexte conversationnel et des corrections dans le temps.

## 9. Mesure, coût et livraison

Le [processus de réemploi](../rs10t/LIVRAISON.md) vérifie le moteur, les déclarations, le jeu, les plafonds, la chronologie, les empreintes et les effets observés. Les preuves valides sont réutilisables par jeu. Une édition documentaire ne requiert aucune nouvelle partie. Une expérience instrumentée peut exiger des données absentes d’une ancienne trace. Un échec reproductible au plafond est une observation utile, distincte d’une panne d’infrastructure.

- La [campagne de 111 jeux](../rs10t/README.md) a pris 15 min 22 s avec 27 lots et un pic de 19 travailleurs, pour 1 h 58 min 27 s cumulées. Chaque partie conserve un seul travailleur.
- En [RS-11H](../rs11h/README.md), les 20 lots de développement ont occupé une fenêtre de 8 min 53 s. Le contrôle de continuité a relu 31 parties et en a lancé zéro. L’objectif de livraison en cinq minutes vise le temps après acquisition des preuves, jusqu’au site vérifié. Les durées de campagne ne mesurent pas ce délai.
- La [campagne RS-11I](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49640890972) a été déclenchée avant la pause. Elle s’est terminée pendant la rédaction, avec 22 tâches réussies en environ 12 min 05 s. Les 20 lots ont pris 9 min 21 s du premier départ au dernier retour, avec un pic de 20 et 87 min 01 s cumulées. Le contrôle final a réutilisé 31 parties et démarré zéro partie. Les [35 comparaisons](comparaison-35.json) vérifient le SHA des sources, le même jeu, le même mode, la même cible, les crédits, les gestes et l’empreinte de trajectoire face aux reçus de RS-11H. L’identité des trajectoires ne garantit pas celle des explications ou des temps de réflexion. La [note de reprise](README.md) localise les reçus.

## 10. Ce que le chantier d’algèbre peut reprendre

Le problème commun est de savoir **quelles conclusions restent valides quand un fait change**. Trois expériences délimitent un premier noyau à discuter.

| Cas conservé | Opération à exprimer | Test de fidélité |
|---|---|---|
| PRSM, lecture manquée | Séparer « pouvoir accéder » de « connaître la valeur » et relier chaque conclusion à ses preuves. | Retirer la lecture de valeur doit préserver un accès confirmé indépendamment. |
| SS10 L2, deux explications d’une porte ouverte | Calculer les actions communes aux modèles compatibles et l’utilité future d’une distinction. | Si les deux modèles autorisent la sortie, supprimer l’expérience inutile. Si leurs recommandations divergent, reconsidérer le test. |
| HDL3 L4, charge et empreinte | Exprimer des rôles distincts, la compatibilité, une affectation commune et une mise à jour datée. | Une affectation impossible, une recherche incomplète et une observation manquante doivent produire trois diagnostics différents. |

Il existe déjà des briques pour ces opérations. Le premier enjeu théorique est de spécifier leurs entrées, leurs sorties, les conditions de validité et la façon dont elles se composent. La comparaison à connaissances égales doit conserver les explications vérifiables, y compris quand le trajet ne change pas. Une application à une famille de jeux réservée à l’avance apporterait une preuve plus forte de généralité.

**RS reste en pause.** La [fiche de transmission](ALGEBRE-SYMBOLIQUE.md) propose le démarrage de la conversation distincte. Ce rapport n’engage aucune migration, campagne supplémentaire ou publication.
