# État des principes de raisonnement dans SIC

[Ouvrir la carte interactive](audit.html) · [Table des principes](principes.csv) · [Index des jeux](jeux.csv) · [Premier inventaire](../inventaire/README.md) · [Reproduire](METHODE.md)

**Sur les 25 principes initiaux**, 3 disposent d’un calcul général pour l’opération délimitée, 17 sont partiellement formalisés, 2 apparaissent comme des comportements implicites et 3 fonctions précises n’ont pas été retrouvées. Les sept propositions suivantes sont séparées pour garder le dénominateur de départ. Elles comptent trois calculs communs et quatre mécanismes partiels, dont une fonction isolée.

L’audit vise le moteur de [RS-05I fusionnée](https://github.com/yannick-fontan-1981/sra-playground/tree/5bbf04f17). La branche expérimentale des jonctions est extérieure à cette base. Le contrôle de main à la révision 084843f4e relève des changements de restitution dans quatre fichiers sous src. Les verdicts et les tests sont fixés à RS-05I.

## Comment interpréter la liste

- **Général** signifie qu’un calcul commun agit dans des usages distincts ou dans l’exécution partagée. Une sonde en vérifie le comportement. La qualification porte sur le calcul décrit et sa représentation d’entrée. Elle ne garantit pas un transfert à tout jeu inédit.
- **Partiel** indique une règle explicite limitée à un domaine ou une partie du problème. P29 est un cas particulier. La fonction existe mais son emploi dans la partie reste à démontrer.
- **Implicite** désigne un résultat que la structure actuelle permet d’obtenir sans représenter séparément l’opération visée.
- **Non retrouvé** désigne une absence probable dans le périmètre recherché. Les mécanismes voisins et les limites de cette conclusion figurent dans chaque fiche.

La liste traite de la présence des capacités dans le code. Le degré de preuve causale est une autre question. Une intervention réussie dans un jeu n’atteste pas une capacité commune. Inversement, une fonction générale peut exister sans avoir déterminé la réussite d’un jeu particulier. Les identifiants P sont ceux de cet audit. Les identifiants C rapprochent les observations de la [bibliothèque de cohérences](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17/src/sic/coherence-library.ts). La correspondance proposée est analytique.

## Ce que la structure du code laisse apparaître

1. **Le passage de témoin crée une préparation physique** (P06). Une stratégie hérite du monde modifié par une autre. La fonction à isoler serait d’attribuer une possibilité nouvelle au geste qui l’a ouverte. FITE donne une piste et GLOB une limite.
2. **La recherche dans l’espace et le temps peut produire une attente** (P21). Quand le même lieu à deux phases est traité comme deux états, la recherche peut utiliser un détour. Le rôle temporel du détour et son remplacement par une autre boucle restent à expliciter. SIGN fournit des interventions précises.
3. **Les trois fonctions encore introuvables sont différentes.** P05 exige de retracer une dépendance entre preuves. P10 demande d’expliquer pourquoi une obligation est apparue. P20 distingue les effets physiques substituables et les connaissances obtenues. Les preuves actuelles permettent de formuler les tests, sans établir l’absence absolue de tout mécanisme équivalent.

## Les 25 entrées d’origine


| ID | Verdict | Opération auditée |
|---|---|---|
| P01 | Général | Départager deux modèles par leurs prédictions |
| P02 | Partiel | Agir malgré plusieurs modèles compatibles |
| P03 | Partiel | Isoler ce qui appartient à un objet |
| P04 | Partiel | Rétablir les conditions d’un essai |
| P05 | Non retrouvé | Détecter une prémisse commune entre stratégies |
| P06 | Implicite | Transmettre une possibilité créée pendant l’exploration |
| P07 | Partiel | Garder l’information d’un détour |
| P08 | Partiel | Retrouver un rôle dans une autre disposition |
| P09 | Partiel | Distinguer sélection, préparation et transaction |
| P10 | Non retrouvé | Reconnaître une obligation créée par son propre plan |
| P11 | Partiel | Préserver la possibilité d’achever la suite |
| P12 | Partiel | Donner une fonction à un état intermédiaire |
| P13 | Partiel | Réserver les ressources nécessaires à la suite |
| P14 | Partiel | Transmettre le maintien d’une condition |
| P15 | Général | Calculer la position d’action accessible |
| P16 | Partiel | Conserver les acquis pendant une correction |
| P17 | Général | Composer des effets sous conditions |
| P18 | Partiel | Résoudre plusieurs contraintes ensemble |
| P19 | Partiel | Vérifier la réception effective |
| P20 | Non retrouvé | Comparer séparément effet et information de deux commandes |
| P21 | Implicite | Employer un détour comme durée d’attente |
| P22 | Partiel | Synchroniser les arrivées et les ouvertures |
| P23 | Partiel | Anticiper la réaction provoquée |
| P24 | Partiel | Conserver une préparation invisible |
| P25 | Partiel | Relier un effet tardif à une action antérieure |

## Autres mécanismes à distinguer

| ID | Verdict | Opération auditée |
|---|---|---|
| P26 | Partiel | Réfuter précisément ce qui a échoué |
| P27 | Partiel | Valoriser l’option d’annuler une expérience |
| P28 | Général | Interrompre un plan au premier démenti mesuré |
| P29 | Partiel · isolé | Construire deux essais qui ne diffèrent que par une condition |
| P30 | Général | Séparer absence de mesure et réfutation |
| P31 | Partiel | Distinguer un effet confirmé d’un progrès utile |
| P32 | Général | Décider si apprendre vaut le coût de l’essai |

## Les 25 principes initiaux

### P01 · Départager deux modèles par leurs prédictions — Général

Le même calcul cherche une commande disponible pour laquelle deux modèles prédisent des retours différents. Il sert aux contrôles visuels et aux choix conditionnels. La sonde trouve un essai en cas de désaccord et aucun en cas d’accord.

**Limite ou test décisif** · La génération des modèles et le classement quantitatif de toutes les expériences restent locaux. MIND calcule son propre pire résidu.

**Jeux à examiner** · DICO MIND CD82 RLAI RSRV  ·  C13

**Repère** · DICO découpe les réponses par sous-ensembles. MIND exige de conserver l’ordre des retours. Le retrait sur MIND est indéterminé.

**Sonde sur le code** · Un désaccord donne un test. Un accord sur la même commande n’en donne aucun.

[coherence-probe.ts · 11-22](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/coherence-probe.ts#L11-L22) · [control-memory.ts · 121-132](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/control-memory.ts#L121-L132) · [conditional-choice.ts · 179-206](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/conditional-choice.ts#L179-L206) · [feedback-trial.ts · 117-125](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/feedback-trial.ts#L117-L125)

### P02 · Agir malgré plusieurs modèles compatibles — Partiel

La réparation de champ intersecte les corrections des modèles restants. Le repérage sur une carte vérifie l’accord des déplacements. La décision conditionnelle compare stratégie fixe et adaptation.

**Limite ou test décisif** · Ces trois modes d’accord n’emploient pas un même calcul du premier préfixe commun. Le vérifier avec deux modèles qui divergent au second geste.

**Jeux à examiner** · CATL DNOI GMAP RECR SERI STCK SYME  ·  C15 C28

**Repère** · GMAP suggère un premier trajet partagé. SERI peut admettre une réponse unique sous plusieurs règles.

[field-repair.ts · 49-76](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/field-repair.ts#L49-L76) · [chart-route.ts · 208-223](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/chart-route.ts#L208-L223) · [conditional-choice.ts · 244-268](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/conditional-choice.ts#L244-L268)

### P03 · Isoler ce qui appartient à un objet — Partiel

Une translation de couche élimine les mélanges incompatibles avec les couches restées en place. Une autre stratégie compare séparément une fenêtre mobile et une référence fixe.

**Limite ou test décisif** · Le choix de la propriété à immobiliser dépend de la scène. Tester une couche masquée et un fond mobile avec le même raisonnement.

**Jeux à examiner** · CLRS GRIL KLOT LKEY WEAV  ·  C01 C24

**Repère** · CLRS attribue les pixels en déplaçant une couche. KLOT contraint les positions possibles sous un masque.

[layered-fit.ts · 332-366](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/layered-fit.ts#L332-L366) · [framed-search.ts · 71-75](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/framed-search.ts#L71-L75)

### P04 · Rétablir les conditions d’un essai — Partiel

SIC calcule une origine de programme, contrôle des recadrages et lie les retours de commandes à une configuration visible.

**Limite ou test décisif** · Revoir la même grille et les mêmes commandes ne garantit pas le même contexte. Rejouer une commande témoin après une restauration et contrôler le retour.

**Jeux à examiner** · GLOB REGN REWI TN36 SC25  ·  C17 C24

**Repère** · Une origine différente peut expliquer une instruction apparemment incorrecte dans GLOB. Le retour visuel seul reste ambigu.

[program-origin.ts · 91-118](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/program-origin.ts#L91-L118) · [framed-search.ts · 71-75](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/framed-search.ts#L71-L75) · [observed-command-frontier.ts · 24-48](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/observed-command-frontier.ts#L24-L48)

### P05 · Détecter une prémisse commune entre stratégies — Non retrouvé

Le compteur de prédictions écarte une adresse ou une observation déjà comptée. Deux adresses et deux références distinctes suffisent pour donner deux appuis. Il ne reçoit pas la généalogie de la mesure.

**Limite ou test décisif** · Aucun contrôle trouvé qui reconnaisse deux conclusions issues du même calcul perceptif entre familles. Faire varier uniquement l’origine commune et observer le poids donné aux deux votes.

**Jeux à examiner** · HANO DICO SKBN FITE SYME  ·  C24 C15

**Repère** · HANO partage la mesure des supports. DICO partage la mesure de scène et de retour. L’effet causal de chaque fonction commune reste ouvert.

**Sonde sur le code** · Répéter l’adresse ou la référence donne un seul appui. Avec deux adresses et deux références, le compteur en retient deux sans examiner leur ascendance.

[independent-prediction.ts · 1-24](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/independent-prediction.ts#L1-L24) · [field-repair.ts · 48-76](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/field-repair.ts#L48-L76) · [learn-correspondence.ts · 1-22](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/learn-correspondence.ts#L1-L22)

### P06 · Transmettre une possibilité créée pendant l’exploration — Implicite

Le programme suivant agit dans le monde déjà modifié. Sur FITE L1, retirer le quatrième geste isolé rompt la suite fixe. Des préparations spécialisées sont aussi nommées.

**Limite ou test décisif** · Le relais physique se produit sans qu’une attribution commune relie l’occasion créée au geste exploratoire. Masquer uniquement cette attribution, à état physique constant, dès qu’elle existe.

**Jeux à examiner** · FITE UPST SS04 GLOB  ·  C08 C26

**Repère** · Sur FITE L1, retirer le quatrième geste isolément rompt la suite fixe. Sur SS04 L4 et GLOB L6, le premier changement visible reste dispensable.

[v6-native-runtime.ts · 1839-1851](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/logos-engine/v6-native-runtime.ts#L1839-L1851) · [public-input-exploration.ts · 1380-1402](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/public-input-exploration.ts#L1380-L1402) · [test-prepared-effects.ts · 646-669](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/test-prepared-effects.ts#L646-L669)

### P07 · Garder l’information d’un détour — Partiel

La mémoire conserve des essais par portée et leur propriétaire. Une autre famille peut éviter un test déjà silencieux si sa projection est conservée. Une animation transitoire bloque ce raccourci.

**Limite ou test décisif** · Le mécanisme transmet certains faits. Il n’établit pas la valeur de toute excursion pour la décision suivante. La jonction UPST est un ajout postérieur à RS-05I.

**Jeux à examiner** · LP85 UPST ONDE  ·  C13 C25

**Repère** · Sur UPST L1, masquer la preuve au geste 7 change le choix et la partie s’arrête sans crédit. Sur LP85 L8, le partage épargne une nouvelle recherche.

**Sonde sur le code** · La transmission d’une absence de réaction est acceptée avec projection conservée. Elle échoue avec une animation, le même propriétaire ou une autre projection.

[functional-memory.ts · 32-57](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/functional-memory.ts#L32-L57) · [functional-memory.ts · 79-84](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/functional-memory.ts#L79-L84) · [functional-memory.ts · 116-135](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/functional-memory.ts#L116-L135) · [learn-scope-effects.ts · 138-147](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/learn-scope-effects.ts#L138-L147)

### P08 · Retrouver un rôle dans une autre disposition — Partiel

La mémoire rattache un clic crédité à des motifs et vérifie le déplacement de sélection avant un nouvel essai. D’autres contrôles possèdent leurs propres conditions de transfert.

**Limite ou test décisif** · Le rôle est réutilisable dans des interfaces reconnues. Il reste à transférer une même fonction entre deux représentations qui ne partagent ni le motif ni le type de commande.

**Jeux à examiner** · ONDE CRAF ETAG HOLE ISOS LIFE LS20 MEMO TR87 UPST  ·  C01 C25

**Repère** · Sur ONDE, empêcher l’écriture du rôle au niveau 1 change le quatrième geste du niveau 2. La jonction transférée dans deux scènes constitue un autre cas borné.

[visible-relations.ts · 124-178](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/visible-relations.ts#L124-L178) · [visible-relations.ts · 185-218](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/visible-relations.ts#L185-L218) · [control-memory.ts · 56-102](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/control-memory.ts#L56-L102)

### P09 · Distinguer sélection, préparation et transaction — Partiel

SB26 possède des phases de sélection, de pose et de soumission. Seule la pose prévoit le retrait du stock et la mise à jour de la case. Un autre module mémorise les sélections d’actionneurs.

**Limite ou test décisif** · Les étapes sont définies par leurs domaines. Tester une transaction dont le débit ou le crédit intervient une commande plus tard.

**Jeux à examiner** · SB26 SS07 SP80 SWCH  ·  C11 C24

**Repère** · SB26 distingue sélection et inscription. SS07 permet de vérifier le contrôle au déplacement suivant.

[slot-transfer.ts · 76-95](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/slot-transfer.ts#L76-L95) · [observed-actuator-arrangement.ts · 51-73](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/observed-actuator-arrangement.ts#L51-L73)

### P10 · Reconnaître une obligation créée par son propre plan — Non retrouvé

SIC sait préserver des obligations et compenser un déplacement. Sur AS66 L5 et CATR L1, les interventions de l’audit identifient des dépendances qui disparaissent en retirant deux blocs ensemble.

**Limite ou test décisif** · Aucun raisonnement commun trouvé qui attribue une obligation à son geste créateur puis teste les quatre combinaisons de conservation des deux blocs. Une compensation réussie ne fait pas ce diagnostic.

**Jeux à examiner** · AS66 CATR  ·  C08 C18 C27

**Repère** · AS66 L5 réussit avec les deux blocs ou sans les deux. CATR L1 échoue avec B seul, alors que retirer aussi B rétablit le crédit.

[coherence-library.ts · 128-145](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/coherence-library.ts#L128-L145) · [compose-field-relations.ts · 37-58](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/compose-field-relations.ts#L37-L58) · [effect-composer.ts · 40-46](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/effect-composer.ts#L40-L46)

### P11 · Préserver la possibilité d’achever la suite — Partiel

La couverture de tracé cherche un chemin complet avant le prochain point. Le transport calcule les positions encore accessibles en présence des pièces.

**Limite ou test décisif** · Les notions de chemin résiduel et d’accès à une pièce sont spécialisées. Tester la même contrainte avec une ressource non spatiale dont la consommation ferme la suite.

**Jeux à examiner** · AMZE CASC CAVA CN04 GIGO PORT SK48 VOIS ZIPP SKBN COLM  ·  C05 C26

**Repère** · CN04 doit laisser un chemin disjoint. ZIPP consomme les cases du retour.

[trace-coverage.ts · 158-173](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/trace-coverage.ts#L158-L173) · [contact-frontier-search.ts · 71-116](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/contact-frontier-search.ts#L71-L116)

### P12 · Donner une fonction à un état intermédiaire — Partiel

La composition des déplacements de cases libres peut déplacer un occupant déjà bien placé pour libérer la route. Un test vérifie le rétablissement de la cible.

**Limite ou test décisif** · L’emplacement temporaire n’est pas évalué par une fonction commune à la place libre, au support et à la recharge. Changer le but final et conserver la même étape de dégagement.

**Jeux à examiner** · BP35 ELAS GRAV HANO LOGI RE86 SS03 KA59 LF52  ·  C09 C26

**Repère** · GRAV utilise une butée pour régler un arrêt. HANO libère une pièce sans perdre les autres transferts.

[vacancy-composition.ts · 1-30](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/vacancy-composition.ts#L1-L30) · [population-placement.ts · 242-256](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/population-placement.ts#L242-L256) · [sic-role-composition.test.ts · 6-15](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/tests/sic-role-composition.test.ts#L6-L15)

### P13 · Réserver les ressources nécessaires à la suite — Partiel

Le calcul des fusions confronte stocks et besoins. Les choix conditionnels tiennent compte du coût d’un essai et de l’éventuelle annulation.

**Limite ou test décisif** · Les ressources matérielles, l’énergie et l’information ne sont pas arbitrées dans une représentation commune. Tester une ressource qui sert à la fois de support et de consommable.

**Jeux à examiner** · DAME KEYD LF52 LS19 RLAI RSRV RSWP SNAR SU15 CAVA COLM  ·  C04 C28

**Repère** · RSRV consomme une partie de ce que l’essai mesure. LF52 donne à une même pièce un rôle de matière et de support.

[merge-for-demand.ts · 321-375](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/merge-for-demand.ts#L321-L375) · [conditional-choice.ts · 199-239](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/conditional-choice.ts#L199-L239) · [inner-voice-undo.ts · 7-23](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/inner-voice-undo.ts#L7-L23)

### P14 · Transmettre le maintien d’une condition — Partiel

Le moteur distingue le changement de porteur de la permanence de l’ouverture. Un plan hydraulique contrôle la disponibilité des plateformes au passage.

**Limite ou test décisif** · Ces tests connaissent les contrôles et le type de passage. Vérifier que le même relais fonctionne pour une obligation non spatiale et détecte une interruption au milieu du transfert.

**Jeux à examiner** · M0R0 SS04 SS05 SS08 DC22  ·  C05 C19

**Repère** · SS04 échange les places. SS05 peut confier le maintien à l’objet transporté. Le retrait de préfixe ne suffit pas à prouver ce mécanisme.

[coherence-library.ts · 138-146](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/coherence-library.ts#L138-L146) · [observed-hydraulic-relay.ts · 72-91](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/observed-hydraulic-relay.ts#L72-L91)

### P15 · Calculer la position d’action accessible — Général

Une même recherche calcule les positions d’approche à partir des mouvements disponibles, des obstacles et des transitions interdites. Elle est utilisée pour préparer un contact et pour transporter un passager.

**Limite ou test décisif** · Le calcul est général pour les plateaux traduits dans cette représentation. Déduire quel côté est utile et ce que signifie recevoir une charge reste à la charge des programmes locaux.

**Jeux à examiner** · CGWL KA59 SKBN SS01 SS02 SS06 SS09 WA30 ETAG  ·  C07 C08

**Repère** · SS02 nécessite une position arrière. WA30 demande une orientation commune au moment de la remise.

**Sonde sur le code** · Deux pas dans les deux orientations testées. Un obstacle ou une transition interdite supprime le chemin.

[contact-frontier-search.ts · 71-116](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/contact-frontier-search.ts#L71-L116) · [passenger-transport.ts · 15-49](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/passenger-transport.ts#L15-L49) · [contact-frontier.ts · 613-627](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/contact-frontier.ts#L613-L627)

### P16 · Conserver les acquis pendant une correction — Partiel

La recherche sur les relations partagées projette les positions des pièces de plusieurs salles et rejette une combinaison qui manque une destination. La composition de champs conserve des obligations déjà satisfaites.

**Limite ou test décisif** · Le calcul suppose que le domaine a déjà identifié les relations à protéger. Il reste à découvrir celles qui changent hors de la zone attendue et à les incorporer au choix suivant.

**Jeux à examiner** · CATR FT09 POLA R11L SEQN TRCP VALV VC33 SS09  ·  C04 C18 C22

**Repère** · Sur CATR L1, le clic étudié modifie 59 pixels dont 38 hors des deux rectangles et de la marque. Le mécanisme exact du blocage ultérieur reste ouvert.

[observed-shared-relations.ts · 216-229](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/observed-shared-relations.ts#L216-L229) · [compose-field-relations.ts · 37-58](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/compose-field-relations.ts#L37-L58)

### P17 · Composer des effets sous conditions — Général

Un même moteur vérifie les préconditions, le maintien avant, pendant et après, puis les effets attendus. Il est appelé pour des acteurs et des plateformes. Deux représentations synthétiques donnent le même plan et un maintien rompu le bloque.

**Limite ou test décisif** · Le domaine fournit les conditions et les états intermédiaires. Une condition oubliée ne sera pas découverte par le composeur.

**Jeux à examiner** · COMB PIPE PRTL SELE TRIA TR87  ·  C21 C25

**Repère** · TRIA pose la question de la stabilité du second effet. COMB suggère de chercher la nouveauté dans les combinaisons.

**Sonde sur le code** · Deux représentations de l’état donnent deux étapes. Une précondition, une condition intermédiaire ou un résultat invalides suffisent à rejeter le plan.

[effect-composer.ts · 1-46](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/effect-composer.ts#L1-L46) · [effect-composer.ts · 100-117](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/effect-composer.ts#L100-L117) · [observed-actor-composition.ts · 989-1003](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/observed-actor-composition.ts#L989-L1003) · [observed-hydraulic-relay.ts · 72-91](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/observed-hydraulic-relay.ts#L72-L91)

### P18 · Résoudre plusieurs contraintes ensemble — Partiel

Les quotas de préfixes ont leur propagation propre. Le calcul de dispositions partagées exige simultanément toutes les destinations. Le composeur peut vérifier des conditions déjà données.

**Limite ou test décisif** · Vérifier une conjonction est plus restreint que découvrir et résoudre les interdépendances entre couverture, encombrement et capacité. Tester un mélange de ces contraintes.

**Jeux à examiner** · AR25 COLM GABA HPDL KATA S5I5 TEQU THER SS06  ·  C02 C07 C28

**Repère** · HPDL impose l’union des couvertures. GABA impose de vérifier toute la charge en rotation.

[observed-prefix-quotas.ts · 28-61](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/observed-prefix-quotas.ts#L28-L61) · [observed-shared-relations.ts · 216-229](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/observed-shared-relations.ts#L216-L229) · [effect-composer.ts · 40-46](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/effect-composer.ts#L40-L46)

### P19 · Vérifier la réception effective — Partiel

Une stratégie produit des preuves sur la réception. Pour le rail, le contrôle relit les cases et les charges prévues. Une image finale peut masquer la remise.

**Limite ou test décisif** · La définition du témoin acceptable dépend du receveur. Provoquer un mouvement correct sans remise, puis une remise visible uniquement dans les images intermédiaires.

**Jeux à examiner** · GARE SPOR SWCH SP80 SS01 SB26  ·  C11 C14

**Repère** · GARE distingue trajet et réception. SWCH distingue le contact du cadre et l’installation.

[framed-reception.ts · 259-280](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/framed-reception.ts#L259-L280) · [observed-rail-transfers.ts · 279-320](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/observed-rail-transfers.ts#L279-L320)

### P20 · Comparer séparément effet et information de deux commandes — Non retrouvé

SIC lit des animations et écarte les faux silences. Le banc extérieur repère 15 substitutions conservant la suite stabilisée. Dans 13 cas le paquet d’images diffère.

**Limite ou test décisif** · Aucun choix trouvé qui classe deux commandes par équivalence de continuation puis par information distincte. Des images différentes ne prouvent pas à elles seules une information utile.

**Jeux à examiner** · GORI GLOB REGN UPST CATR  ·  C20 C13

**Repère** · Sur GLOB, GORI et REGN, 15 substitutions gardent les grilles stabilisées et les crédits. Les images intermédiaires diffèrent dans 13 cas.

[functional-memory.ts · 79-84](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/functional-memory.ts#L79-L84) · [effect-usefulness.ts · 14-36](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/effect-usefulness.ts#L14-L36) · [animation-contact.ts · 47-71](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/animation-contact.ts#L47-L71)

### P21 · Employer un détour comme durée d’attente — Implicite

La recherche distingue position et phase et peut revenir sur la même case à une autre phase. Sur SIGN L6, quatre paires de déplacements rendent la suite gagnante. La phase est explicitement modélisée.

**Limite ou test décisif** · L’équivalence de plusieurs détours comme moyens d’attendre émerge de la recherche. Aucun répertoire commun trouvé qui choisisse un détour selon sa durée et en vérifie le retour dans un autre domaine.

**Jeux à examiner** · SIGN FOGW AS66 SMLP  ·  C12 C19

**Repère** · Sur SIGN L6, enlever deux gestes rompt la fin. Quatre paires rétablissent la suite. Un autre changement interne commun reste possible.

[marker-rendezvous.ts · 106-149](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/marker-rendezvous.ts#L106-L149) · [marker-rendezvous.ts · 167-178](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/marker-rendezvous.ts#L167-L178) · [marked-lattice.ts · 196-208](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/marked-lattice.ts#L196-L208)

### P22 · Synchroniser les arrivées et les ouvertures — Partiel

Un solveur calcule des dates pour plusieurs acteurs et vérifie qu’elles coïncident. Un autre cherche l’interception selon le cycle du mobile.

**Limite ou test décisif** · Les horloges et les périodes admissibles restent propres aux modèles. Tester ensemble deux mobiles de périodes différentes et une ouverture intermittente.

**Jeux à examiner** · AS66 CWSE DC22 ESCT EVAS G50T SMLP TU93 UPST  ·  C12 C23

**Repère** · SMLP demande une arrivée simultanée. EVAS dépend du passage de la patrouille.

[shared-arrival-timing.ts · 272-306](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/shared-arrival-timing.ts#L272-L306) · [marker-rendezvous.ts · 106-149](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/marker-rendezvous.ts#L106-L149)

### P23 · Anticiper la réaction provoquée — Partiel

Le poursuivant explore les positions futures du couple acteur et cible. La pose sur une ligne comporte des prédictions sur la réponse adverse.

**Limite ou test décisif** · Les modèles de fuite et d’opposition sont séparés. Il manque une procédure commune qui découvre puis réévalue la réaction à chaque action possible.

**Jeux à examiner** · CONN FUIT TICT FITE RECR  ·  C08 C22

**Repère** · FUIT déplace la cible en l’approchant. TICT dépend du meilleur coup restant à l’adversaire.

[reactive-target.ts · 328-374](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/reactive-target.ts#L328-L374) · [observed-line-placement.ts · 148-181](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/observed-line-placement.ts#L148-L181)

### P24 · Conserver une préparation invisible — Partiel

Une séquence peut avancer à grille identique dans SC25. Le calcul de supports cycliques distingue explicitement des phases de même apparence. Pour une même source et une même commande, deux destinations incompatibles laissent une transition indéterminée dans le graphe commun.

**Limite ou test décisif** · Les mémoires locales peuvent maintenir une étape. Le graphe ne crée pas deux états distingués par l’histoire. Chercher le suffixe d’actions le plus court qui prédit les deux réponses.

**Jeux à examiner** · SC25 SIGN REGN  ·  C11 C25

**Repère** · SC25 fournit un cas où une grille inchangée masque une préparation. SIGN montre une divergence au premier geste suivant le retour.

**Sonde sur le code** · Trois retours B, C, B pour une même commande laissent une seule destination indéterminée.

[observed-command-frontier.ts · 24-49](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/observed-command-frontier.ts#L24-L49) · [phased-support-route.ts · 117-150](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/phased-support-route.ts#L117-L150) · [sic-phased-support.test.ts · 12-27](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/tests/sic-phased-support.test.ts#L12-L27)

### P25 · Relier un effet tardif à une action antérieure — Partiel

Le plan de plots projette les virages avant le départ. Le module de croisement observe le changement après l’action d’une rangée. Ces liens s’appuient sur la structure attendue du jeu.

**Limite ou test décisif** · La simulation d’un trajet prévu ne départage pas toutes les causes possibles d’un effet inattendu. Modifier une seule décision antérieure en gardant le reste du parcours.

**Jeux à examiner** · MOTO WEAV G50T GLOB SP80  ·  C12 C24

**Repère** · MOTO configure la trajectoire avant le départ. WEAV oblige à identifier quel axe a produit la couleur visible.

[arrange-turn-posts.ts · 157-192](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/arrange-turn-posts.ts#L157-L192) · [arrange-turn-posts.ts · 476-500](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/arrange-turn-posts.ts#L476-L500) · [crossing-rows.ts · 254-264](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/crossing-rows.ts#L254-L264)

## Sept mécanismes supplémentaires

### P26 · Réfuter précisément ce qui a échoué — Partiel

Un écart lisible entre une pose prévue et la pose observée crée une objection liée à la configuration, à l’acteur et à l’action. Le rappel de la même portée exclut cette prévision. L’entrée ordonnée bloque son propre couple grille et commande.

**Limite ou test décisif** · Ces exclusions reposent sur des clés différentes. Vérifier que le même geste reste permis sous un autre contexte et que deux familles partagent la bonne objection.

**Jeux à examiner** · SS08 SS09 MIND  ·  C11 C25

**Repère** · Une prévision contredite ne doit pas condamner les autres emplois de la commande.

[coherence-library.ts · 39-51](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/coherence-library.ts#L39-L51) · [coherence-access.ts · 136-143](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/coherence-access.ts#L136-L143) · [observed-actor-composition.ts · 8156-8166](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/observed-actor-composition.ts#L8156-L8166) · [feedback-trial.ts · 304-312](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/feedback-trial.ts#L304-L312)

### P27 · Valoriser l’option d’annuler une expérience — Partiel

Le calcul ajoute le coût de l’annulation, compare les suites possibles et conserve la position en cas d’égalité. Pour les décisions conditionnelles, l’option peut sauver un essai informatif.

**Limite ou test décisif** · L’annulation requiert une interface compatible et une restauration vérifiée. Tester son utilité sous une autre forme de réversibilité, sans bouton d’annulation.

**Jeux à examiner** · RLAI RSRV  ·  C17 C13

**Repère** · Le coût d’un essai dépend aussi de ce qu’on pourra faire après l’avoir annulé.

**Sonde sur le code** · Annuler si le retour coûte moins. Conserver la suite à égalité ou si le retour excède le budget.

[inner-voice-undo.ts · 7-22](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/inner-voice-undo.ts#L7-L22) · [conditional-choice.ts · 199-229](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/conditional-choice.ts#L199-L229) · [conditional-experiment.ts · 193-212](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/conditional-experiment.ts#L193-L212)

### P28 · Interrompre un plan au premier démenti mesuré — Général

Le moteur décide après chaque commande si la suite est toujours admissible. Un démenti, une frontière officielle, le budget ou une demande de clôture suffisent à arrêter le préfixe.

**Limite ou test décisif** · Un verdict inconnu peut laisser la suite ouverte si rien d’autre ne l’interdit. Ce mécanisme n’atteste donc pas que toutes les prévisions ont été vérifiées.

**Jeux à examiner** · SS06 WA30  ·  C05 C11

**Repère** · Un plan de plusieurs gestes reste révisable entre deux commandes.

**Sonde sur le code** · La suite peut continuer avec un verdict inconnu. Un démenti, une frontière ou un budget épuisé l’arrêtent.

[plan-step.ts · 24-36](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/plan-step.ts#L24-L36) · [v6-native-runtime.ts · 1592-1601](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/logos-engine/v6-native-runtime.ts#L1592-L1601) · [v6-native-runtime.ts · 1770-1786](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/logos-engine/v6-native-runtime.ts#L1770-L1786)

### P29 · Construire deux essais qui ne diffèrent que par une condition — Partiel · isolé

Une fonction construit deux préparations qui diffèrent par le dernier mouvement d’un sujet, avant de tester l’autre avec une commande identique. Les tests et la sonde produisent bien ces deux branches.

**Limite ou test décisif** · Fonction isolée. Aucun appel direct trouvé sous src hors de sa définition. Son existence ne prouve aucune contribution aux 111 succès. Chercher un ticket natif qui choisisse, exécute et compare les deux branches.

**Jeux à examiner** · Aucun jeu attribué  ·  C11 C13

**Repère** · On peut chercher un couple d’expériences où seule l’occupation d’un site change. Aucun jeu attribué.

**Sonde sur le code** · Deux préparations sont produites, a puis a et a puis b. Cette sonde appelle directement la fonction.

[role-occupancy-experiment.ts · 1-45](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/role-occupancy-experiment.ts#L1-L45) · [sic-role-composition.test.ts · 23-40](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/tests/sic-role-composition.test.ts#L23-L40)

### P30 · Séparer absence de mesure et réfutation — Général

Un évaluateur commun distingue prémisse absente, essai non réalisé, résultat inconnu, confirmation et contradiction. La mémoire des contrôles et celle des essais partagés le consultent.

**Limite ou test décisif** · La qualité des prémisses dépend du programme appelant. La fonction fournit un verdict, elle ne décide pas seule de l’action suivante. Tester une même image manquante sous deux lecteurs.

**Jeux à examiner** · LP85 RLAI RSRV  ·  C11 C24

**Repère** · Le défaut d’une condition de mesure ne suffit pas à invalider une règle.

**Sonde sur le code** · Les cinq verdicts sont distincts, y compris lorsque le témoin manque.

[inner-voice-common.ts · 19-42](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/inner-voice-common.ts#L19-L42) · [control-memory.ts · 76-92](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/control-memory.ts#L76-L92) · [functional-memory.ts · 126-135](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/functional-memory.ts#L126-L135)

### P31 · Distinguer un effet confirmé d’un progrès utile — Partiel

Le transport mémorise des arrivées correctement prédites qui ne satisfont aucune obligation. Après deux observations distinctes du même effet sans changement de contexte, une autre offre justifiée peut passer devant.

**Limite ou test décisif** · Ce déclassement porte sur une destination de transport. Il faudrait le tester sur une opération symbolique répétée et le suspendre si le délai est lui-même utile. Il se distingue de P20, qui compare deux commandes.

**Jeux à examiner** · SS08 SS09  ·  C09 C10

**Repère** · Une prédiction exacte peut présenter peu d’intérêt pour la suite.

**Sonde sur le code** · La priorité ne change ni avec une référence dupliquée ni après satisfaction du but. Deux références distinctes sans progrès favorisent une alternative justifiée.

[effect-usefulness.ts · 14-35](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/effect-usefulness.ts#L14-L35) · [observed-actor-composition.ts · 2316-2326](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/observed-actor-composition.ts#L2316-L2326) · [observed-actor-composition.ts · 2358-2366](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/observed-actor-composition.ts#L2358-L2366) · [observed-actor-composition.ts · 8066-8075](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/observed-actor-composition.ts#L8066-L8075)

### P32 · Décider si apprendre vaut le coût de l’essai — Général

Une fonction commune compare plan fixe et réponse adaptée. Elle favorise l’expérience si elle sauve des cas ou, à réussite égale et positive, réduit le coût. Elle sert au choix conditionnel et aux plaques de pression.

**Limite ou test décisif** · La fonction a besoin de prévisions sur les mêmes mondes et le même horizon. Elle ne les construit pas. Contrairement à P01, le test peut être informatif et pourtant délibérément écarté.

**Jeux à examiner** · RLAI RSRV  ·  C13 C09

**Repère** · Un essai peut séparer deux hypothèses sans modifier le meilleur plan.

**Sonde sur le code** · Une issue sauvée ou une économie à réussite égale justifie le test. Une égalité simple ne le justifie pas. Des comptes invalides donnent un verdict inconnu.

[inner-voice-information.ts · 5-49](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/inner-voice-information.ts#L5-L49) · [conditional-choice.ts · 253-267](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/conditional-choice.ts#L253-L267) · [pressure-group-transfer.ts · 243-256](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/pressure-group-transfer.ts#L243-L256) · [sic-value-information.test.ts · 6-15](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/tests/sic-value-information.test.ts#L6-L15)
