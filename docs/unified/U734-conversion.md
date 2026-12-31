# U734 · Qui maintient l'accès et à quel moment le libérer ?

[Mandat P2](GSA-unification-modelisation-raisonnement-decision.md) · [Gel U734a](https://github.com/yannick-fontan-1981/sra-playground/commit/9d39dc199a274d7be1a5a23bd6b4ffe7c5c3a2e1) · [Projets sources](evidence/U723b-coexistence.json.gz) · [Prévisions, retraits et contrôles](evidence/U734b-access.json.gz)

**Un seul changement de porteur confirmé.** Sur DIM6, pendant trois décisions successives, le trajet suppose qu'un acteur puisse quitter son appui et être remplacé par une charge. Le retrait de cette liberté rend le trajet incompatible avec l'hypothèse de maintien. Le contrôle est passif. Aucun geste ni niveau n'est attribué à cette vérification.

## Matrice de conversion

Cette table complète [les 46 références et les interventions par forme](U727-registres.md). Le degré s'applique à la ressource effectivement transmise à un chemin, jamais à tout un jeu. L'atlas contient toujours 900 formes. Les archives d'une politique ou une méthode gardée en témoin ne lui donnent aucun droit dans K.

| Besoin et effet demandé | Perception et finalité encore fournies | Transformations et paramètres | Preuve, abandon et retrait | Premier acte et degré |
|---|---|---|---|---|
| Atteindre sans condamner une couverture ou un contact | Capteur, repère, mobile, surface, récepteur proposé, marques. Arrivée seule ou couverture et association relèvent d'hypothèses programmées | K lie les rôles et explore arêtes et contacts selon les possibilités locales. Le calcul de faisabilité historique subsiste | ZIPP perd six niveaux au retrait de la couverture. Le retrait de l'association coûte un niveau sur CAVA. À CAVA 3 le mobile n'est plus reconnu de manière exploitable. Ne pas conclure d'un seul déplacement réussi | Calcul et commande K, degré 2. Détail des [premiers choix](U729-reconstruction.md) |
| Rétablir une correspondance sans imposer trop tôt un ordre | Signes, complémentarité et convention possible d'une jauge. Les affectations satisfaisantes sont calculées historiquement | K reconstruit les couples, les préfixes communs, les échanges et les bifurcations | SB26 perd un niveau si l'indice ne peut plus influer. Le premier indice simple réussit aussi. Sans indice et devant des issues irréversibles opposées, la prudence peut imposer l'abstention | Commande K, degré 2. En O, un couple favori peut déjà être le seul proposé, degré 1 au mieux |
| Restaurer une régularité | Maillage, groupes, famille de symétries ou de répétitions et valeur régulière proposée | Les écarts de champ de SYME et DNOI donnent des sites de correction à K. Portée locale, collective ou nulle testée | Après disparition de la relation, plus de correction justifiée. Le retrait du droit de comparer ne coûte aucun niveau sur cette paire. Dans le relais, le retrait de la forme `reasoning.induction.mode` coûte des niveaux sur ces deux départs, voir U725 | K, degré 2 sur les arguments et leur ordre. La découverte du sens de la régularité reste externe |
| Assurer un passage, remplacer ou rétablir un support | Appariement, coordonnées, acteurs, rôles, sites, calendrier et chemin fournis par le modèle de mouvement | [Vérification](../../src/gsa/knowledge/common/continuity.mjs) de l'occupation et de l'entrée continue, sans réinterpréter les ordres du projet | DIM6 et SS07 ci-dessous. L'occupation ne tranche ni la polarité d'un lien ni l'autorisation d'emprunter une surface. Retirer la mémoire d'entrée ou le changement de porteur | Projet reçu et contrôlé, degré 1. La commande appartient à R. L'approvisionnement d'un stock consommable reste à éprouver |
| Interrompre ou préserver une suite | R conserve son intention et ses projections. H et le secours restent des politiques opaques | Le cycle de K distingue intention, effet et crédit. Le secours reçoit au plus un rôle attesté par plusieurs arrivées | SS18 ci-dessous. Sur CAVA, [oublier le rôle](U732-transmission.md) coûte quatre niveaux après passage de main. Deux historiques physiquement équivalents peuvent diverger | R et H gardent leurs décisions de degré 0. Le secours ne relève pas de K |

O reçoit les [programmes fournis](U733-projets-fournis.md) sans leurs votes, au degré 1 quand il les contrôle. [Le graphe de K](../../scripts/unified/detached-model.mjs) exclut les producteurs de programmes. K reconstruit 34 niveaux sur les trois ressources converties, dont zéro sur A. Le relais R obtient 95 niveaux, dont 61 proviennent du mouvement. Renommer l'ancien projet ou contrôler ses effets ne comble pas cet écart.

## Vérification d'une obligation au fil d'un projet reçu

Le [banc](../../scripts/unified/verify-access-projects.mjs) reprend trois parcours déjà exposés de A. Départ depuis la première image, mêmes budgets et mêmes commandes. Au moment de la consultation il vérifie l'empreinte des propositions du relais, extrait de la projection les participants, les positions et les fenêtres de passage et scelle les prévisions. Le contrôleur ignore la commande préférée, les conclusions du lecteur, ses bits de visite, la réputation du proposant et le crédit futur. Seul le rôle actuellement lié peut bénéficier d'une entrée constatée. Une frontière, une lacune ou un changement de référentiel suspendent cette preuve. L'expiration ne prouve aucune sortie.

L'évaluation au tour suivant emploie la position issue du même décodeur historique et la confronte à la projection antérieure. Le calcul direct remonte séparément l'histoire des positions et retrouve les 636 verdicts de passage. Le second rejeu natif vérifie les empreintes des retours et, pour chaque passage, les pixels des deux voisinages de 3 × 3. Tous deux changent dans les 49 cas. Cela confirme un changement local, sans rendre l'identité de l'acteur indépendante de la perception historique.

| Départ | Crédits et commandes | Consultations avec fenêtre | Obligations | Position prévue, autre, inconnue | Passage suivi dès l'entrée | Entrée reconstituée | Retour du même côté |
|---|---|---:|---:|---|---:|---:|---:|
| DIM6 | 8/8 en 277 | 236 | 342 | 339, 0, 3 | 23 | 8 | 3 |
| SS07 | 4/8 en 203 | 145 | 217 | 215, 2, 0 | 14 | 0 | 0 |
| SS18 | 2/8 en 127 | 53 | 77 | 76, 0, 1 | 3 | 1 | 0 |
| Ensemble | 14/24 en 607 | 434 | 636 | 630, 2, 4 | 40 | 9 | 3 |

Les 434 consultations font partie de 609 consultations totales, deux abstentions comprises. Les deux démentis de position portent sur **un seul** geste, le 162 de SS07, et deux participants. La projection fournie est une branche particulière, le démenti de cette branche n'invalide pas toutes les lois. Les quatre retours sans mesure restent inconnus. Sur 52 sorties vers le point annoncé, trois sont des retours du même côté. Retirer la mémoire d'entrée rend les 52 inattribuables. Les neuf traversées supplémentaires ont une entrée reconstituée alors que la fenêtre a été déclarée tard. Elles ne deviennent ni des anticipations supplémentaires ni des crédits. Parmi les 49 sorties, exiger que le passage soit encore visiblement ouvert en écarterait deux. Une lecture est absente et une autre est négative.

**DIM6.** Aux commandes 129 à 131, il faut conserver l'occupation du site 25 pour le passage du participant 0 au site 38. Le modèle fourni projette qu'au geste 131 l'acteur 1 libère le site 25, repris par une de ses charges. Les neuf pixels voisins changent lors du remplacement. La position lue au retour confirme le nouvel occupant puis la traversée se termine au geste 145. Une seule substitution sous-tend les trois alertes du contrôle à porteur fixe. En autorisant le changement de porteur, 512 contrôles d'occupation sont satisfaits, contre 509 avec identité imposée. Les 124 autres conditions dépendent notamment de liens ou d'une polarité que le vérificateur ne peut pas justifier. Masquer la ressource retire la possibilité même de conclure. Une substitution dans un plan reçu ne prouve ni invention de cette substitution ni renouvellement d'un stock.

**SS18.** La sortie de (51,24) à (54,24) au geste 73 coïncide avec une fermeture. La fonction doit rester disponible jusqu'au franchissement. Une obligation de maintenir le passage ouvert après la sortie serait excessive ici. Un contrôle différent, [U683o](evidence/U683o-model.json.gz), montre pourquoi la fin du parcours compte. Le premier crédit arrive à 43 gestes au lieu de 55. À état public et budget suivants égaux, le choix du pilote varie, puis la partie s'arrête à un crédit au lieu de huit. Ces trajectoires ne sont pas celles du relais étudié ci-dessus. La première divergence de mémoire et les interventions suivantes doivent être isolées avant d'attribuer la perte.

## Coûts, contrôles et suite

Node 24.22.1, à la révision U734a pour le banc et à la remise suivante pour le test d'archive. Utiliser un chemin de sortie neuf.

```sh
node scripts/unified/verify-access-projects.mjs ../u-lab/U734a.json.gz
node --test --test-concurrency=2 tests/unified/common-continuity.test.mjs tests/unified/common-access-record.test.mjs tests/unified/common-schedules.test.mjs
```

Dix tests réussis. Le contrôle complet, relectures et bras compris, prend 3,94 s écoulées et 6,56 s CPU. Le seul observateur de continuité prend 0,012 ms en médiane, 0,026 ms au p95 et 1,33 ms au maximum. Les lectures historiques et les opérations de l'examinateur sont exclues de ce dernier chronométrage. Aucune nouvelle branche de recherche dans le pilote. Les données sont toutes de développement. La prochaine épreuve doit forcer la création d'un moyen ou d'une expérience conditionnelle avant le choix et mesurer son effet sur la suite. U447z et les exclusions restent inchangés.
