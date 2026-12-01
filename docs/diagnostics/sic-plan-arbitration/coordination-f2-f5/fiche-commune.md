# Fiche commune de coordination SIC F2 F3 F4 F5

Version 1 du 30 novembre 2026 — Identifiant `SIC-COORD-F2-F5-20261130-v1`.

Cette fiche est transmissible aux quatre fenêtres. Elle fixe les responsabilités, les budgets, les remises et les critères de crédit. Le coordinateur tient un seul registre, `registre.json`, et décide des priorités à partir des preuves reçues. F2, F3 et F4 produisent les arènes et les candidats ; F5 prépare sa réserve privée et valide indépendamment. Aucun résultat nouveau n’est acquis par la présente fiche.

## 1 Référence et point de départ

Dépôt : `yannick-fontan-1981/sra-playground`.

Référence publiée donnée par Yannick et point de départ commun : `657157bb5349f34ae63247e64c3a6e03c6d838be`.

| Mesure | État importé du cycle 51 | Portée |
| --- | ---: | --- |
| Paires strictes cumulatives | 22 sur 831 | Témoins historiques, dédupliqués |
| Paires du panneau actif archivé | 10 sur 831 | Sept profils au SHA `0210bdb34ff6f7273a72f8c110a31f47752c2bea` |
| Chaînes complètes de signatures | 0 sur 128 | Critère structurel de l’audit existant |
| Preuves fortes de transfert de parcours entier | 0 sur 128 | Aucun reçu de cette nature transmis |
| Exécutions des niveaux officiels SS10–SS25 | 0 | Scellés maintenus |
| Rejeu indépendant au SHA publié dans cette coordination | Non effectué | Aucun crédit actif nouveau |

Le SHA publié est un enfant direct du candidat testé. La comparaison Git contient trois documents et deux scripts modifiés ; elle ne constitue pas un rejeu. Les dix paires du panneau archivé ne sont donc pas renommées « rejouées sur 657157… ».

Les reçus historiques mêlent des comparaisons à 96 opérations et 85 secondes avec des contrôles à 80 opérations et 70 secondes. On conserve leurs budgets d’origine. La prochaine comparaison utilise le budget commun ci-dessous pour ses deux versions.

Le registre statique de référence est `cycle-30-matrice-sources-ss10-ss25.json`, identifié dans l’audit par SHA-256 `ed8452cee2deb813aa423274ca2935d67dd2315579844c99fcec815d9d612263`. Les numéros de paires gardent leur sens et leur indexation à partir de 1 dans cette version.

## 2 Périmètre autorisé et informations accessibles

Les 128 niveaux officiels SS10–SS25 restent sous scellés pour toutes les fenêtres, F5 comprise. Cette fiche n’autorise aucune ouverture du test officiel. Les concepteurs peuvent consulter le registre statique autorisé et exécuter les noyaux de règles sur leurs propres cartes. Une carte reconstruite depuis une disposition officielle ne devient pas synthétique par changement de couleurs ou de coordonnées.

SIC reçoit uniquement les observations publiques, les commandes disponibles et l’objectif public. Les observations publiques incluent les pixels et les retours normalement exposés par l’interface. Aucun état interne, type d’objet fourni par le noyau, solution, identifiant de famille ou association action–effet secrète ne décide du comportement du moteur.

Le générateur et le vérificateur peuvent employer les états internes de leurs propres cartes pour établir la faisabilité et contrôler une trace. Ces informations restent dans la couche d’évaluation, séparée de SIC. Les projections d’état utilisées par l’audit ne sont pas des entrées de décision.

Avant tout script de tests ou d’audit, vérifier son périmètre et ses imports. Les tests natifs et `npm run test:sic-continuity` restent requis avant intégration d’un changement moteur, sur le périmètre autorisé. Si une commande ouvre les niveaux scellés, employer un sélecteur sûr ou consigner le contrôle bloqué ; la consigne de scellement prime.

## 3 Répartition et premières priorités

| Fenêtre | Travail attendu | Première décision à faire changer |
| --- | --- | --- |
| F2 | Maintenir une condition, transmettre son maintien, puis la libérer au moment utile ; couvrir une relève trompeuse et une libération qui détruit un acquis | Autoriser ou refuser le départ du porteur initial à partir d’un retour confirmant la relève |
| F3 | Découvrir depuis les pixels les fonctions superposées d’un même objet ; séparer leurs conditions de validité et réviser seulement l’effet contredit | Choisir l’expérience qui départage les fonctions avant un déplacement engageant |
| F4 | Construire un parcours continu combinant plusieurs mécanismes et une révision réellement nécessaire du plan | Choisir un nouveau sous-but après contradiction tout en conservant les acquis encore valides |
| F5 | Sceller une réserve indépendante, rejouer les versions figées et émettre le verdict | Établir quels gains, pertes et preuves subsistent à budget égal |

Les trois acteurs sont prioritaires : 2 paires attestées sur 299, contre 8 sur 287 à deux acteurs et 12 sur 245 à quatre acteurs.

F2 commence par le groupe `bard/warrior/wizard`, avec changement de pression et de matière et deux rôles déplacés : 24 paires non attestées dans le registre. Le groupe `thief/wizard` de même signature en contient 22.

F3 commence sans changement de pression pour réduire le doublon expérimental avec F2 : `bard/thief` et `merchant/thief/warrior`, matière et deux rôles déplacés, comptent chacun 19 paires non attestées. Le registre ne décrit pas directement les fonctions superposées ; ces nombres justifient une priorité exploratoire et ne sont pas des gains promis.

F4 prend comme premier point d’appui proposé `quartet-handoff-23-elbow`, arène synthétique du cycle 51 gagnée en 19 opérations contre un plafond à 96 pour sa référence. Elle articule deux échanges, un retrait temporaire, un changement d’axe du partenaire et un retour au but. Ce choix n’établit pas qu’elle est la plus proche d’un niveau officiel. Le premier maillon de preuve manquant est un reçu sur le SHA actif couvrant une chaîne cible entière dans une seule trajectoire.

Chaque lot initial comprend une composition principale, au moins deux variations de transfert qui changent les apparences, positions ou commandes, un cas ambigu et un cas contradictoire. Ces rôles peuvent être remplis par les mêmes cas si le manifeste le précise. Ajouter un témoin sans le mécanisme étudié pour vérifier que la correction n’impose pas ce mécanisme partout. Le nombre de graines et de répétitions est figé avant le rejeu.

Une permutation de couleur, de position, de nom ou de graine est une variation de transfert. Elle ne crée une nouvelle composition que si elle modifie une dépendance, une incompatibilité, une condition de validité ou la première décision justifiée. F3 possède la découverte des effets ; F2, les conditions du maintien et de la relève ; F4, leur articulation dans un parcours.

## 4 Budget commun

Profil `COMMON-96-85-v1` : **96 opérations maximum et 85 000 millisecondes actives maximum par épisode**, jusqu’au premier plafond atteint. Le dernier retour doit confirmer la victoire dans les deux plafonds.

Une opération est chaque commande effectivement soumise au monde : déplacement, clic de sélection ou d’action, attente explicite, action refusée ou sans effet, undo et reset. Une série native compte chacune de ses commandes exécutées, même si elle provient d’une seule décision. Une commande seulement proposée et non soumise ne consomme pas une opération. Le compteur doit satisfaire `operations = commandes ordinaires soumises + undo + reset`, sans double comptage.

Undo et reset ne remboursent ni opérations ni temps et n’ouvrent pas un nouvel épisode. Ils restent dans le journal intégral. La mémoire conservée ou invalidée après récupération est déclarée et identique avant/après. Un épisode à plusieurs étapes synthétiques partage le même budget ; ses acquisitions ne sont pas gratuites.

Le temps actif est mesuré par horloge monotone dès la disponibilité de la première observation de l’épisode jusqu’au retour terminal ou à l’arrêt. Il comprend perception, raisonnement, recherche, inférence éventuelle, garde, commandes, récupération et traitement des retours. Les durées d’attente qui font partie du mécanisme sont incluses. Installation, compilation et attente du runner avant l’épisode sont exclues. Aucun calcul dépendant du cas n’est déplacé hors compteur.

Le reçu contient le temps actif consommé, le temps mural, la méthode de mesure et les éventuelles exclusions d’infrastructure préenregistrées. Le plafond configuré ne remplace pas la mesure consommée. Les anciens reçus incomplets restent historiques ; ils ne sont pas réécrits rétroactivement.

La référence de qualification est le dernier SHA moteur actif au gel de la comparaison. Une comparaison supplémentaire à la référence publiée initiale reste possible et garde son propre identifiant. Si le SHA actif change avant promotion, rejouer les preuves pertinentes sur la nouvelle version intégrée avant de leur attribuer le statut actif.

Un seul worker SIC par épisode. Consigner matériel, versions, limites de recherche, parallélisme externe, mémoire initiale et politique de cache. Les deux versions utilisent le même corpus figé, les mêmes graines, la même initialisation, les mêmes paramètres et le même matériel ou une classe de machines explicitement équivalente. Tout apprentissage préalable fait partie du protocole de transfert déclaré, avec son coût.

Par défaut, une répétition par cas déterministe et graine fixée. Pour un système stochastique, préenregistrer au moins trois répétitions appariées et publier toutes les issues ; aucune sélection du meilleur essai. L’ordre avant/après est fixé avant exécution. Une erreur d’infrastructure conserve sa ligne et son motif ; elle ne transforme pas silencieusement le dénominateur.

Toute dérogation possède un identifiant, un motif et un horodatage antérieurs au premier rejeu de la comparaison. Elle s’applique aux deux versions et à une strate séparée. Elle ne remplace pas un échec au budget commun. Un changement ultérieur de corpus, de règle ou de budget ouvre une nouvelle comparaison.

## 5 Trois mesures et une distinction interne au parcours

### Victoire synthétique

Une victoire exige un verdict terminal du noyau sur une carte synthétique identifiée, après les commandes réellement produites par SIC et dans le budget. Elle est comptée par cas et par répétition, sur le corpus préenregistré. Une solution d’auteur ou un oracle prouvant la faisabilité est une preuve physique distincte.

Les témoins négatifs ou les mondes qui ne peuvent pas être départagés dans le budget gardent leurs propres critères. Une abstention justifiée peut réussir ce contrôle, mais ne devient pas une victoire terminale.

### Paire stricte appariée

Le crédit reprend `adjacentWitness` dans `scripts/sic-ordered-checkpoints.mjs` : deux signatures de transitions ordonnées dans un même profil, avec trois indices strictement croissants et un état intermédiaire commun ; mêmes variations abstraites de ressources, déplacements de rôles, rotation et liens entre changements de pression. L’ensemble exact des rôles observés doit être identique, et non seulement son cardinal.

Le profil doit provenir d’un épisode synthétique gagné, son reçu être identique au reçu publié et son empreinte être vérifiée. Les projections et l’audit sont externes au moteur. L’équivalence de deux signatures n’établit pas celle des observations, des causes intermédiaires ou de la politique.

Clé unique : `sourceSha256 | jeu | niveau | numero_de_paire`. Plusieurs témoins ou contributeurs enrichissent la même ligne et ne donnent qu’une unité de crédit. Une paire à deux acteurs ne remplace pas une paire à trois acteurs. Une renumérotation de la source exige une migration explicite.

### Parcours entier

Le registre conserve deux champs, sans changer le sens du chiffre historique :

- `signature_complete_witness` reprend `completeWitness` : toutes les étapes ordonnées de la source, de l’état initial au dernier état d’un seul profil, avec le même ensemble de rôles, les conditions initiales de pression et leurs liaisons sur toute la chaîne.
- `whole_course_transfer_receipt` exige en plus un reçu indépendant établissant le contrat de transfert complet : observations suffisantes, commandes et effets admissibles, préconditions maintenues, causalité et invalidations pertinentes, révision, état initial et verdict terminal préservés.

Le contrat fort décrit une correspondance explicite entre les traces et les obligations autorisées du registre statique ; F5 vérifie chaque obligation et cite sa preuve. Il ne peut pas conclure à une propriété perceptive ou causale absente des données accessibles. Une obligation non vérifiable reste un maillon manquant. Si seule l’ouverture d’un niveau officiel permettrait de la trancher, le transfert fort reste non attesté jusqu’à une autorisation distincte.

Une union de paires obtenues sur plusieurs épisodes ne constitue jamais un parcours. Une victoire synthétique, même très composée, ne fait pas augmenter automatiquement le compteur sur 128. Une chaîne complète de signatures reste un résultat structurel ; elle n’est ni une victoire officielle ni, à elle seule, une preuve forte de transfert. Aucun test officiel n’est autorisé par ces critères.

## 6 Format obligatoire des remises

Identifiant stable : `SIC-F2-0001`, `SIC-F3-0001`, `SIC-F4-0001` ou `SIC-F5-0001`, suivi d’un numéro de révision. Une remise publique comporte :

| Pièce | Contenu nécessaire |
| --- | --- |
| `remise.json` | Manifeste conforme aux champs du modèle joint, SHA complets avant/après, propriétaire, état, corpus, budgets, revendications et liens |
| `bilan.md` | Les quatre rubriques de la section 10, avec un diagnostic réfutable |
| `resultats.jsonl` | Une ligne par cas et répétition, avant et après, y compris échecs et incidents |
| `evenements.jsonl` et profils | Commandes publiques, retours et empreintes ordonnés, récupération comprise ; projections réservées à l’audit |
| Rejeu | Commande exacte, version du harness, configuration, dépendances et localisation des artefacts |
| Empreintes | SHA-256 des octets de chaque pièce et du manifeste de corpus figé, avec la méthode de canonicalisation si nécessaire |

Le modèle `remise-modele.json` est volontairement une proposition incomplète. Les valeurs nulles ne sont pas des preuves ni des zéros mesurés.

Chaque composition précise ses prérequis, les effets acquis, ce qui doit être maintenu, la relève ou l’incompatibilité, les retours confirmant et infirmant chaque effet, leur portée et la suite attendue du raisonnement. Déclarer les compositions parentes pour repérer les doublons.

La première décision nouvelle est une commande effectivement exécutée, repérée par son numéro d’opération, à historique public comparable. Donner commande avant/après, empreinte de l’observation et référence du retour justifiant l’écart. Un commentaire de plan ou une intention non exécutée ne suffit pas.

Chaque ligne de résultat identifie : cas, famille, répétition, graine publique ou identifiant opaque privé, carte et noyau par empreintes, SHA déclaré et manifeste exécutable effectivement chargé pour cette version, harness, configuration, budget, compteurs détaillés, temps actif consommé, verdict, motif d’arrêt, empreinte du journal et localisation du reçu. Le nombre de cas uniques et le dénominateur cas multipliés par répétitions sont distincts. Le verdict terminal et le succès au critère d’un contrôle négatif ou indiscernable sont également séparés.

Les versions sont exécutées depuis des sources figées. Un chargeur substituant seulement certains fichiers doit fournir la liste et les empreintes de tous les composants réellement chargés, notamment politiques et modèles ; un simple paramètre `reference` ne prouve pas l’identité de l’exécutable.

Pour chaque paire revendiquée : clé complète, témoin, indices d’états, rôles, reçu, empreinte du profil et résultat de l’audit. Pour le meilleur parcours candidat : cible statique si elle est connue, préfixe ordonné attesté, première obligation sans preuve et expérience qui pourrait la trancher. Ne pas inventer une cible officielle à partir du nom d’une arène synthétique.

F5 transmet une version expurgée de ce format : identifiants opaques, engagements, compteurs, verdict et attestations de rejeu. Ses artefacts privés sont référencés par engagement cryptographique ; ils ne sont pas joints à la remise publique.

## 7 Crédit et tenue du registre unique

États : `proposition`, `recu_auteur`, `rejoue_f5`, `rejoue_actif`, `rejete`, `invalide`. Le statut d’une preuve et la promotion d’un moteur restent deux informations distinctes.

Sans reçu, une remise reste une proposition. Un reçu d’auteur la rend examinable. Le crédit nouveau de coordination exige le rejeu F5, les contrôles de provenance, de budget et de déduplication, et un verdict explicite. Une attestation active exige ensuite que la preuve porte sur le SHA moteur actif exact. Une identité de sources démontrée peut être consignée séparément ; elle n’est pas appelée « rejeu ».

Le coordinateur écrit seul les décisions dans `registre.json`. Les autres fenêtres soumettent leurs remises et ne modifient pas les compteurs centraux. Git conserve les révisions. Les documents de bilan sont des vues de ce registre, jamais des registres concurrents. Les références historiques restent citables et ne sont pas écrasées.

À chaque réception, calculer sur le même corpus : nouvelles victoires, victoires perdues, victoires conservées, échecs conservés et incidents. Pour les paires, distinguer nouveauté historique, réattestation d’une paire ancienne, doublon et perte d’attestation active. L’absence de rejeu ou l’absence d’une signature dans une trajectoire plus courte ne prouve pas à elle seule une régression fonctionnelle.

Le cumul historique est l’union des clés munies d’au moins une preuve historique encore valide. Le panneau actif est recalculé uniquement depuis les preuves du SHA actif, avec son état de complétude. On ne calcule jamais la capacité active par « 22 plus les nouvelles paires ». Un compteur non mesuré vaut `null`, pas zéro. Toute invalidation conserve son motif et son reçu.

Le budget, l’audit, le registre statique et les critères sont versionnés. Une correction de mesure entraîne une nouvelle projection explicite ; les anciennes définitions ne sont pas remplacées silencieusement.

## 8 Conflits entre fenêtres et promotion

Déclarer les fichiers, symboles, contrats et données partagés touchés. Une collision peut exister entre fichiers différents : acquisition des effets, validité des preuves et consommation par le plan peuvent dépendre du même contrat.

Si deux fenêtres touchent une partie commune du moteur, leur coexistence reste non créditée jusqu’à un test commun sur un SHA intégré unique. F5 rejoue l’union des cas concernés, les témoins antérieurs affectés et au moins un cas qui sollicite les deux modifications dans le même épisode. Le budget et les critères restent identiques à ceux de la référence active précédente.

Les branches isolées servent à attribuer les gains. La coexistence exige le reçu de la version intégrée. Si l’attribution d’un gain reste ambiguë, comparer la référence, chaque modification isolée et leur combinaison sur les mêmes cas.

Une victoire perdue sur un contrôle obligatoire bloque la promotion, même si le gain net est positif. Une régression confirmée sur une paire ou un coût devenu hors budget est documentée et corrigée avant promotion. Un arbitrage exceptionnel relève d’une décision explicite, distincte du crédit scientifique ; aucune compensation silencieuse.

Ordre de priorité : lever un défaut de mesure ou une régression, apporter une composition causale nouvelle, attester des clés encore absentes, puis prolonger la meilleure chaîne complète. Un doublon peut être utile comme robustesse ou réduction de coût, mais ne reçoit pas un second crédit de couverture.

## 9 Réserve et verdict F5

F5 scelle sa réserve, sa partition, ses budgets, ses répétitions et ses critères avant d’examiner les corrections candidates. Il réserve des familles de règles entières, puis des combinaisons inédites et des variantes perceptives ; il sépare témoins positifs, négatifs et cas indiscernables.

Le manifeste public donne les effectifs par catégories générales, la version des règles et critères, la date de scellement et un engagement SHA-256 calculé avec un sel privé de forte entropie. F5 conserve le sel, les cartes, les graines, les solutions et les traces révélatrices hors du dépôt partagé et des échanges de conception. Le coordinateur ne demande que les engagements et reçus expurgés.

Le verdict cite les SHA exacts, le sceau, le budget, le dénominateur, les résultats appariés, les incidents et les empreintes des artefacts privés. Le premier écart et le maillon manquant sont décrits abstraitement ; les exemples détaillés de diagnostic viennent du corpus public. Aucune trace permettant de reconstruire la réserve n’est transmise.

Une réserve divulguée ou utilisée pour guider les corrections est marquée comme exposée et remplacée pour les revendications futures de validation aveugle. Les résultats antérieurs restent datés ; ils ne deviennent pas des validations indépendantes d’un candidat ultérieur.

F5 rejoue les reçus existants sur le SHA actif avant de lui attribuer leur maintien. Le premier objectif de validation est donc de distinguer, parmi les 22 paires historiques, les preuves reproductibles, les signatures simplement absentes des nouveaux parcours et les régressions effectives. Ce rejeu concerne les arènes synthétiques autorisées.

## 10 Réponse du coordinateur à chaque remise

1. **Composition et première décision.** Nommer la dépendance nouvelle, son lien avec les compositions connues, le premier geste effectivement changé et la preuve qui le justifie. Verdict de nouveauté : nouvelle composition, variation, robustesse, coût ou doublon.
2. **Référence et résultats.** Donner SHA avant/après/actif, budget et corpus ; victoires gagnées, perdues et conservées, incidents et régressions. Préciser les reçus d’auteur et ceux rejoués par F5.
3. **Paires et preuve active.** Lister les clés nouvelles après déduplication, les réattestations, les doublons, les pertes et les preuves effectivement rejouées sur le SHA actif. Publier séparément cumul historique et panneau actif.
4. **Parcours et prochain maillon.** Donner le candidat le mieux étayé, la chaîne ordonnée attestée, le premier maillon sans preuve, le test discriminant et la décision suivante : accepter, demander un test commun, réorienter, corriger ou rejeter.

## Sources vérifiées à la référence publiée

- [Règles du dépôt](https://github.com/yannick-fontan-1981/sra-playground/blob/657157bb5349f34ae63247e64c3a6e03c6d838be/AGENTS.md).
- [Frontière du cycle 51](https://github.com/yannick-fontan-1981/sra-playground/blob/657157bb5349f34ae63247e64c3a6e03c6d838be/docs/diagnostics/sic-plan-arbitration/cycle-51-frontiere-transfert.json).
- [Passage transmis du cycle 51](https://github.com/yannick-fontan-1981/sra-playground/blob/657157bb5349f34ae63247e64c3a6e03c6d838be/docs/diagnostics/sic-plan-arbitration/cycle-51-passage-transmis.md).
- [Reçus du cycle 51](https://github.com/yannick-fontan-1981/sra-playground/blob/657157bb5349f34ae63247e64c3a6e03c6d838be/docs/diagnostics/sic-plan-arbitration/cycle-51-recu-passage-transmis.json).
- [Audit de transfert](https://github.com/yannick-fontan-1981/sra-playground/blob/657157bb5349f34ae63247e64c3a6e03c6d838be/scripts/audit-sic-transfer-frontier.mjs).
- [Définitions des témoins ordonnés](https://github.com/yannick-fontan-1981/sra-playground/blob/657157bb5349f34ae63247e64c3a6e03c6d838be/scripts/sic-ordered-checkpoints.mjs).
- [Harness de rejeu public](https://github.com/yannick-fontan-1981/sra-playground/blob/657157bb5349f34ae63247e64c3a6e03c6d838be/scripts/sic-public-world-replay.mjs).

Les empreintes des sources et les 22 clés historiques sont consignées dans le registre. La présente initialisation vérifie les documents et leur cohérence, sans exécuter le moteur, les arènes ni les niveaux officiels.
