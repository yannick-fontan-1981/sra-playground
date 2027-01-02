# CATL · Inférer une loi depuis les groupes présents

[Source H](../evidence/U858a-linked.json.gz) · [Éléments retenus hors lecteur](../evidence/U862a-relations.json.gz) · [Gel](../U862-protocole.md) · [Résultats](../U862-resultats.md) · [Comparaisons natives](../evidence/U862b-cases.json.gz)

Le professeur isolé H termine les six niveaux en 52 gestes, dont 48 soumissions classées. K vide s’arrête sans crédit après deux clics. L’élève instruit réinduit sa règle sur chaque première observation et termine en 48 clics. Les règles ci-dessous sont lues dans les preuves des décisions. Les nombres associés aux signes sont des valeurs de pixels locales, absentes du cours.

## Première construction et retour par niveau

| Niveau | K / H, gestes | Tests de propriétés au départ | Transitions | Vérifications | Distinction reconstruite sur les vingt exemples visibles |
|---|---:|---:|---:|---:|---|
| 1 | 8 / 10 | 68 | 21 232 | 1 700 | Le signe 8 apparaît-il au moins une fois ? K conserve la loi équivalente testant son absence en inversant la liaison des marques. |
| 2 | 8 / 9 | 64 | 21 091 | 1 533 | Le premier et le dernier signes coïncident-ils ? |
| 3 | 8 / 8 | 71 | 22 835 | 2 046 | Le signe 9 apparaît-il exactement deux fois ? |
| 4 | 8 / 8 | 72 | 22 151 | 1 710 | Le nombre de groupes contigus égale-t-il la longueur ? Cela interdit deux voisins égaux. |
| 5 | 8 / 8 | 64 | 22 730 | 2 085 | Le nombre de groupes contigus égale-t-il le nombre de signes distincts ? Cela interdit à un signe de réapparaître après son groupe. |
| 6 | 8 / 9 | 58 | 21 407 | 1 698 | Une seule occurrence du signe 11 et identité des deux extrémités. Le retrait de la conjonction change le geste 41 et bloque le dernier niveau. |

Chaque ligne comprend deux enquêtes et une sonde dans le compte de toute la décision. Les tests de propriétés sont des comparaisons vectorisées sur les exemples, débités en calcul. Une règle est retenue dans chaque niveau. Les sept soumissions suivantes réemploient cette règle dans le contexte local. Les 42 retours intermédiaires montrent un changement de requête. Les six crédits sans image n’attestent pas le détail de cet effet.

## Montée, puis descente

**Spécialité vers parent.** Le professeur compare les attributs des séries d’exemples et rattache une réponse à un groupe. Le développeur a retenu deux hypothèses génériques, la séparation par une propriété descriptive et la correspondance de marque. Les exemples, les seuils, les contenus et les coordonnées restent hors du cours. La règle explicite de recherche paie d’abord les propriétés élémentaires et considère une conjonction si elles ne suffisent pas. La convention de lecture, l’ordre des outils et la préférence pour le coût descriptif minimal sont fournis. Cette montée a été conçue et vérifiée sur une source exposée. Son acquisition autonome et son usage dans une famille indépendante restent à tester.

**Parent vers spécialité.** Les deux hypothèses réappliquées au même mécanisme de calcul permettent de trouver les six distinctions. Les deux apports séparés restent à zéro, l’association franchit six niveaux. Il s’agit d’une seule première rupture donnant accès à cinq niveaux ultérieurs. Les variantes sans ordre ou sans comparaison bloquent devant le deuxième niveau, le retrait du nombre de signes distincts devant le cinquième. Les contrôles illustrent une spécialisation locale générée dans le langage fourni, limitée aux suites segmentables et aux relations représentées.

**Contre-exemple.** Avec des mots binaires de longueur fixe, « aucun 1 » et « exactement quatre 0 » peuvent être confondus. Quand la longueur passe à trois, l’élève doit pouvoir s’abstenir. Le [contrôle construit](../../../tests/unified/label-induction.test.mjs) distingue cette ambiguïté d’un véritable doublon logique. Il vérifie aussi la prédiction d’une conjonction sur des mots plus longs après renommage des signes. Ce test est extérieur au lecteur en jeu.

**Décision et coût du retrait.** Face au même premier exemple, le témoin privé de la valeur informative du classement obtient la même étiquette que l’élève actif et compare les mêmes propositions, mais clique en (10,11) au lieu de (43,52). Les deux bras dépensent 31 branches. La projection du clic choisi ajoute quatre unités de transition à la version active. Le retrait de toute préférence de mesure modifie aussi les concurrents et retrouve les 48 actions. Le résultat de l’inhibition ciblée dépend donc des autres usages de l’information.

**Persistance.** V1 sur les emplois du cours. La règle née dans chaque niveau est éphémère. La reconstruction après un départ neuf reproduit les décisions, sans restauration d’une règle apprise. Un prochain test distinct doit varier le rôle du support et chercher quand employer ou refuser la loi issue des attributs. Aucun contenu natif ne doit rejoindre une mémoire d’entraînement C.

## Trois verdicts de distillation

| Niveau | Verdict sur cette version | Ce que la preuve permet de dire | Vérification qui manque |
|---|---|---|---|
| N1 · Compétence spécialisée | Éprouvée en développement | K instruit résout six niveaux sur six, dont le dernier exige la combinaison de deux propriétés dans le langage essayé. | Transfert sur une autre situation sans apport supplémentaire. |
| N2 · Généralisation et retour | Partiel | La montée « séparer les classes puis relier la classe à une marque » vient du développeur. La descente retrouve six règles sans leurs opérandes fournis. Une ambiguïté de longueur produit une abstention en laboratoire. | Vérifier une réutilisation hors de cette famille et identifier la portée de la loi lors d’un renversement. |
| N3 · Usage par GSA sur ses opérations | Non éprouvé | Les conjonctions décrivent les signes observés. Même une inférence exacte à ce niveau ne prouve pas que GSA sait classer ses propres occasions de composer. | Apprendre cette distinction à partir de faits antérieurs au choix et de retours ultérieurs, tester l’effet du retrait et le rejet d’une composition nuisible. |

Ces verdicts sont indépendants. Un redémarrage qui répète l’inférence sur une source identique ne constitue aucune preuve de rétention.

## Registre de provenance et prochaine épreuve

[Mandat N1–N3](../GSA-trois-niveaux-enrichissement-intellectuel.md) · [Fiche de référence](../GSA-fiche-trois-niveaux.md) · [Conditions et coûts](../U862-resultats.md). Version U862a en A+B, lecteur H conservé hors choix. Deux services partagent cette fiche et les mêmes six épisodes. La distinction décrit le cas. La correspondance transforme le résultat en intervention. Le témoin U859 ne possédait aucune de ces deux hypothèses d’enseignement sur ces observations.

| Contribution | Ce qui est fourni | Construction de K | Ce qui subsiste |
|---|---|---|---|
| Perception | Segmentation de séries et marques, comparaison d’échelles, exemples visibles du monde | Sélection des groupes et de la nouvelle requête avant le clic | Capteur dans le programme, exemples locaux |
| But et grammaire | H révèle la possibilité de soumettre une classe. Le développeur propose les deux services, les comparaisons et la longueur de description. | Demande de résolution d’un désaccord, cible de réponse possible | Deux propositions persistantes du logiciel, sans exemple |
| Paramètres | Familles de colonnes et conjonction | Valeurs, colonnes variables, association des étiquettes, choix de la règle la moins coûteuse compatible | Une règle locale par niveau |
| Ordre et décision | Essayer la propriété simple avant la conjonction, comparer la mesure attendue aux rivales | Première proposition de marque 15, puis clic retenu | Le programme conserve les moyens de recommencer |
| Retour | Comparateur de changement de requête | Après le premier clic, requête différente. La classe elle-même reste sans réponse individuelle observable. | 42 changements observés, six fins sans mesure |
| Retrait et repli | Départ neuf, retrait, protection des plafonds, H conservé | En cas d’ambiguïté ou d’absence de marque, abstention possible et candidature d’un autre projet | Pas de mémoire transférée |

Sur cette première décision, U859 clique en (14,11), avec 13 118 transitions dépensées au stade du choix. Un seul des deux services, quel qu’il soit, conduit à (10,11) avec 16 217 transitions. Sans liaison, le lecteur dépense 16 232 transitions. Sans autorité il en dépense 18 172, comme au retrait ciblé de la préférence. Avec les deux services actifs, il en dépense 18 176. Tous engagent 31 branches et 1 665 vérifications à ce stade. La dépense de réception est décomptée ensuite. Les deux services ont un usage **N1 V1** en association. Leur généralisation **N2** est documentée à **V0** pour la portée hors source et mobilisée à **V1** pour la redescente locale. Le lien à la commande peut être faux malgré un classement exact, comme dans le bras inversé. Une marque exacte ne compense pas une loi indisponible, comme dans le bras limité aux exemples littéraux.

### N3 · Préserver la portée d’un résultat intermédiaire

**V0, hypothèse du développeur**. [U861b](../U861-premiere-composition.md) signale une occasion réelle de révision. Des séries peuvent avoir la même organisation sous renommage alors que leurs signes diffèrent. Parmi les 344 configurations où une comparaison compacte serait valide sur ce domaine fini, 300 sont écartées par la condition initiale. Une décision erronée et une économie potentielle sont deux questions supplémentaires. Les deux services à étudier sont la prédiction de compatibilité, puis la traduction de cette prédiction en priorité de vérification. Prévoir la portée demandée, les identités déjà établies et les ressources restantes avant tout résultat. Une classe incertaine doit préserver la voie sûre si elle reste disponible. Une classe favorable n’autorise aucune conclusion stricte sans preuve.

| Effet | Verdict au gel | Prochaine épreuve |
|---|---|---|
| Validité | Non éprouvée pour ce transfert | Comparaison indépendante entre identité et répétition sur le même support |
| Voie de calcul | Non éprouvée | Retirer l’induction à adaptateur constant, puis le droit d’influencer le choix |
| Choix ou réussite | Non éprouvé | Inverser l’effet requis à observations égales, chiffrer la dépense totale et le choix |
| Acquisition suivante | Non éprouvée | Mesurer les observations nécessaires pour dissocier deux règles à budgets communs |
| Révision et rétention | Non éprouvées | En C isolé, réouverture après redémarrage et retrait des exemples, interférence et restauration |

La prochaine bénéficiaire envisagée est la révision de liaisons d’un effet partagé, comme pour [LOGI](LOGI.md). Si deux prémisses ne sont interchangeables que pour un seul effet, une conclusion portant sur tout le groupe doit empêcher la substitution. Le diagnostic sur les observations exposées précède une éventuelle épreuve isolée. Aucune réponse de cette fiche n’entre dans le lecteur.

## Évolution du verdict réflexif, U863b

[Retrait du classifieur et de son autorité](../U863-apprendre-verification.md) · [Seuils de comparaison et contre-exemple](../U863-portee.md). Les verdicts de N1 et N2 natifs ne changent pas. N3 passe de V0 à **V1 sur la sélection d’une vérification**, dans un laboratoire exposé, sous correspondance fournie. Le programme apprend deux prédicats à partir de 48 contrôles de ses propres opérations. Sur 420 occasions, 233 contrôles sont choisis et 211 apportent une preuve. Sans influence ou en retirant le classifieur commun on perd ces 211 choix. Le gain de réponses exige la privation du comparateur littéral. L’économie nette est réfutée sur cette grille, puisque tout vérifier sans classer coûte moins. Aucun geste natif changé, aucune analogie découverte sans aide, aucune rétention ni accélération de l’apprentissage suivant établie. La preuve et le geste restent deux effets séparés.

## Redescente dans une autre spécialité, U864b

[HOLE](HOLE.md) · [Mesure](../U864-resultats.md). Le classifieur est le même sur des suites décrites et sur des groupes d’objets imbriqués. La réponse devient un réglage à retenir puis appliquer. Retirer la distinction de classes ou l’association d’une marque de réponse fait perdre six niveaux dans chacune des deux spécialités. Conserver les dimensions et retirer les propriétés du contenu suffit à perdre les six sur HOLE. N2 gagne une seconde application native V1, avec un branchement et des propriétés proposés par le développeur. Le programme retrouve les correspondances dans chaque situation. Aucune source n’est rappelée entre parties et la découverte autonome du rapprochement reste ouverte.

## U866b · Classement des comparaisons et choix d’exemples

[Apprentissage de la portée](../U866-resultats.md). Le classifieur agit sur les égalités qu’il observe au retour, en coopération avec la préparation d’une expérience. Le rapprochement est fourni. Les 560 épisodes comparés ne se réduisent pas aux 448 cas exposés de U863. La révision devient causale dans la sélection d’une représentation, 204 épisodes au seuil contre zéro sans réception utilisée. Le calcul direct à hypothèses égales donne toutefois le même choix pour moins de travail. N3 V1 en C, bénéfice distinct du classifieur général non démontré dans cette épreuve. Rétention et reconnaissance sans rapprochement fourni restent ouvertes.

### Lier une distinction à sa lecture · U867

[U867](../U867-resultats.md) retient un prérequis de lecture acquis par contraste. Le classifieur de comparaison de U866 est inchangé. L’enquête modifie une voie de lecture sur 141 des 224 demandes du troisième support et gagne 50 acquisitions complètes dans le régime compatible. L’élève a induit une relation ordinale, la correspondance des rôles lui a été fournie. V2 en C pour cette relation auxiliaire, pas de progression attribuée au seul classifieur. La sélection de la représentation sans alignement fourni reste à vérifier.

### [U879b · Contrôle des bénéfices croisés](../U879-resultats.md)

N1 et N2. La classe induite lève une égalité 15 ou 12. À calcul de reconnaissance conservé, retirer la sortie laisse 0/6 au lieu de 6/6. Le bénéficiaire HOLE utilise le même calcul de séparation. N3 demeure distinct de la classification pendant le jeu.

### [U889b · Enquête pour la demande suivante](../U889-resultats.md)

Rapprochement fourni. L'opération de classification est réutilisée sur les propres demandes de l'agent. À programme figé, apprentissage et restitution de prédicats, six enquêtes changées à coût égal, quatre décisions suivantes rendues possibles sur 24. N3 V2 en C. Quatre pertes sur inversion imprévue de l'autorisation. Pas de parent natif modifié.

### [U892b · La mesure et son résumé](../U892-resultats.md)

N3 V2 sur les régimes stables. Le classifieur apprend des prédicats sur les résultats d’affectations. Huit restituent correctement les 32 combinaisons à la longueur suivante. Leur réemploi dans la préparation d’une enquête procure 36 réponses supplémentaires après redémarrage en C. L’analogie a été fournie.

### [U894b · Contrôler sa lecture](../U894-resultats.md)

Deux restitutions apprises exigent des contrôles différents devant le même premier résultat. En C, l’élève conserve 96 réponses après redémarrage contre 84 à contrôle uniforme. N3 V2.

## U905 · Classer les conséquences de ses propres moyens d’enquête

[U905b · Classer ce qu’une expérience consomme](../U905-resultats.md). En C, sur huit demandes avec 96 installations et seize lois, la formule induite puis relue change 3 008 premiers instruments et apporte 1 392 réponses sans perte à politique identique, dont 1 296 à nombre de mesures égal. Les seize anciens démentis sont corrigés. La politique courte égale le score immédiat avec 1 968 mesures de moins. L’effet sur l’apprentissage suivant reste à contrôler.

**N3 en C.** Le développeur rapproche la classification et la conservation des moyens de départager les hypothèses. L’élève construit la règle d’interprétation de ses mesures, sans table des lois cibles. Son retrait à coût de lecture égal et la révision d’une règle adverse ont un effet sur les décisions. La reconnaissance autonome de la lignée, le bénéfice hors de ce domaine binaire et la réutilisation native restent à prouver.

## U907 · Coût et réemploi d’une distinction

[U907b · Mesurer l’intérêt d’une enquête pour la décision suivante](../U907-resultats.md). En C isolé, 74 592 réponses après redémarrage contre 70 016 avec la stratégie courte sur 86 016 présentations pondérées. Dont 1 584 gains à nombre de mesures égal. La formule apprise seule ne change aucun essai dans cette comparaison. Son application à la protection des distinctions apporte 4 736 gains et 2 912 pertes, soit +1 824. Aucun transfert natif.

En N3, la classification des pertes de droits et le moment de libérer un instrument se croisent. Le raisonnement, les demandes et leurs familles sont fournis. L’élève induit la loi locale puis choisit l’expérience sans connaître la demande future. La seule mémoire des lois survivantes est réutilisée. Les versions au jugement opposé sont conservées. Pas de reconnaissance autonome de l’analogie, de connaissance durable entre parties natives ni de test indépendant.

### U909b · N3 en laboratoire

La classification par conséquence commune sert à repérer les différences dont une autre question pourrait avoir besoin. Le rapprochement est humain. En [C isolé](../U909-resultats.md), les relations qui différencient les explications encore confondues sont induites puis relues sans les énoncés sources. La décision de suspendre l’enquête libère 2 400 mesures sur les deux séries à futur conforme. Avec une suite inattendue, 2 400 réponses sont perdues. On observe six contrastes utiles distincts sur 32. Aucune transmission de mémoire vers K natif ni preuve de choix autonome du domaine de transfert.
