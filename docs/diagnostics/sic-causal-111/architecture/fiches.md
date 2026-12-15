# Les 26 opérations

[Guide et limites](README.md) · [Table des relations](dependances.csv) · [Définitions originales](https://github.com/yannick-fontan-1981/sra-playground/blob/89cd7bcf63ae9db177a5befc5be862e5e4d8e644/docs/diagnostics/sic-causal-111/cartographie/README.md)

A · Identifier et suivre une preuve

B · Départager des explications

C · Préserver une suite réalisable

D · Suivre les effets dans le temps

E · Décider de l’utilité

| P | Opération | Famille | Nature | Entrées proposées |
|---|---|---|---|---|
| P02 | Agir malgré plusieurs modèles compatibles | E | Dérivation proposée | P11 |
| P03 | Isoler ce qui appartient à un objet | A | Socle proposé | P30 |
| P04 | Rétablir les conditions d’un essai | B | Socle proposé | P30 |
| P05 | Détecter une prémisse commune entre stratégies | A | Socle proposé | Mesures sourcées |
| P06 | Transmettre une possibilité créée pendant l’exploration | C | Dérivation proposée | P09 P11 P30 |
| P07 | Garder l’information d’un détour | A | Dérivation proposée | P04 P30 |
| P08 | Retrouver un rôle dans une autre disposition | A | Dérivation proposée | P03 P30 |
| P09 | Distinguer sélection, préparation et transaction | D | Socle proposé | P30 |
| P10 | Reconnaître une obligation créée par son propre plan | B | Dérivation proposée | P09 P17 P29 |
| P11 | Préserver la possibilité d’achever la suite | C | Socle proposé | P17 |
| P12 | Donner une fonction à un état intermédiaire | C | Dérivation proposée | P11 P17 |
| P13 | Réserver les ressources nécessaires à la suite | C | Dérivation proposée | P11 |
| P14 | Transmettre le maintien d’une condition | C | Dérivation proposée | P17 P19 |
| P16 | Conserver les acquis pendant une correction | C | Dérivation proposée | P17 P18 |
| P18 | Résoudre plusieurs contraintes ensemble | C | Socle proposé | P17 |
| P19 | Vérifier la réception effective | D | Socle proposé | P30 |
| P20 | Comparer séparément effet et information de deux commandes | B | Dérivation proposée | P01 P11 P30 |
| P21 | Employer un détour comme durée d’attente | D | Dérivation proposée | P04 P22 |
| P22 | Synchroniser les arrivées et les ouvertures | D | Socle proposé | P17 |
| P23 | Anticiper la réaction provoquée | D | Dérivation proposée | P17 P30 |
| P24 | Conserver une préparation invisible | A | Socle proposé | P30 |
| P25 | Relier un effet tardif à une action antérieure | D | Dérivation proposée | P09 P30 |
| P26 | Réfuter précisément ce qui a échoué | B | Socle proposé | P30 |
| P27 | Valoriser l’option d’annuler une expérience | E | Dérivation proposée | P04 P11 P32 |
| P29 | Construire deux essais qui ne diffèrent que par une condition | B | Dérivation proposée | P01 P04 |
| P31 | Distinguer un effet confirmé d’un progrès utile | E | Socle proposé | P30 |

### P02 · Agir malgré plusieurs modèles compatibles

Partiel · Décider de l’utilité · Dérivation proposée

**Mécanismes existants** · La réparation de champ intersecte les corrections des modèles restants. Le repérage sur une carte vérifie l’accord des déplacements. La décision conditionnelle compare stratégie fixe et adaptation.

**Abstraction** · Qualifier dans chaque modèle les premiers gestes qui laissent une suite. Intersecter ces ensembles et conserver les mondes couverts par chaque option.

**Entrées** · P11 (suites admissibles)

**Appuis facultatifs** · P05 P01 P32

**Réemplois directs** · Aucun dans ce modèle

**BCA** · C15 exige des avis indépendants. Un geste commun reste possible même si P05 laisse leur indépendance inconnue.

**Inner Voice** · Consigner les modèles couverts et celui qui ferait abandonner le geste. En l’absence d’intersection, rouvrir le choix du test.

**Épreuve proposée** · Rendre un geste commun fatal dans un seul modèle encore compatible. Il doit sortir de l’intersection même si les autres le préfèrent.

**Terrains à examiner** · CATL DNOI GMAP RECR SERI STCK SYME

[field-repair.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/field-repair.ts#L49-L76) · [chart-route.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/chart-route.ts#L208-L223) · [conditional-choice.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/conditional-choice.ts#L244-L268)

### P03 · Isoler ce qui appartient à un objet

Partiel · Identifier et suivre une preuve · Socle proposé

**Mécanismes existants** · Une translation de couche élimine les mélanges incompatibles avec les couches restées en place. Une autre stratégie compare séparément une fenêtre mobile et une référence fixe.

**Abstraction** · Lier traits, objet et repère à une observation. Lors d’un déplacement, séparer ce qui suit le sujet, reste fixe ou demeure ambigu.

**Entrées** · P30 (verdict local)

**Appuis facultatifs** · P29

**Réemplois directs** · P08

**BCA** · C01 propose une identité. C24 exige l’origine de chaque trait attribué.

**Inner Voice** · Conserver les attributions concurrentes avant mouvement. Ne valider au retour que les traits dont le déplacement a été observé.

**Épreuve proposée** · Superposer deux couches, puis n’en déplacer qu’une. L’intersection masquée doit rester indéterminée.

**Terrains à examiner** · CLRS GRIL KLOT LKEY WEAV

[layered-fit.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/layered-fit.ts#L332-L366) · [framed-search.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/framed-search.ts#L71-L75)

### P04 · Rétablir les conditions d’un essai

Partiel · Départager des explications · Socle proposé

**Mécanismes existants** · SIC calcule une origine de programme, contrôle des recadrages et lie les retours de commandes à une configuration visible.

**Abstraction** · Définir les propriétés du contexte dont dépend un essai et une commande témoin. Renvoyer restauré, incompatible ou indéterminé pour cet essai seul.

**Entrées** · P30 (verdict du témoin)

**Appuis facultatifs** · P24 P15

**Réemplois directs** · P07 P21 P27 P29

**BCA** · C17 suggère un retour possible. Le contrôle de restauration exige de retrouver les conditions d’usage.

**Inner Voice** · Préciser avant retour le témoin attendu et les écarts tolérés. Invalider sa réutilisation si ce témoin manque.

**Épreuve proposée** · Deux retours sur la même image, dont un avec lecteur désactivé. Seul le témoin opérant permet de conclure.

**Terrains à examiner** · GLOB REGN REWI SC25 TN36

[program-origin.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/program-origin.ts#L91-L118) · [framed-search.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/framed-search.ts#L71-L75) · [observed-command-frontier.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/observed-command-frontier.ts#L24-L48)

### P05 · Détecter une prémisse commune entre stratégies

Non retrouvé · Identifier et suivre une preuve · Socle proposé

**Mécanismes existants** · Le compteur de prédictions écarte une adresse ou une observation déjà comptée. Deux adresses et deux références distinctes suffisent pour donner deux appuis. Il ne reçoit pas la généalogie de la mesure.

**Abstraction** · Attacher à chaque appui ses parents et sa mesure d’origine. Remonter aux racines partagées. Une filiation manquante laisse l’indépendance ouverte.

**Entrées** · Filiation des mesures à instrumenter

**Appuis facultatifs** · P30

**Réemplois directs** · Aucun dans ce modèle

**BCA** · C24 apporte la provenance. C15 ne peut compter deux chaînes issues de la même lecture comme deux confirmations indépendantes.

**Inner Voice** · Montrer la racine commune, les appuis restants et la conclusion affectée par le retrait. Aucun bonus pour une simple duplication.

**Épreuve proposée** · Dupliquer un calcul sous deux références puis retirer la lecture initiale. Les deux justifications doivent tomber. Deux mesures séparées peuvent encore partager un biais.

**Terrains à examiner** · DICO FITE HANO SKBN SYME

[independent-prediction.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/independent-prediction.ts#L1-L24) · [field-repair.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/field-repair.ts#L48-L76) · [learn-correspondence.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/learn-correspondence.ts#L1-L22)

### P06 · Transmettre une possibilité créée pendant l’exploration

Implicite · Préserver une suite réalisable · Dérivation proposée

**Mécanismes existants** · Le programme suivant agit dans le monde déjà modifié. Sur FITE L1, retirer le quatrième geste isolé rompt la suite fixe. Des préparations spécialisées sont aussi nommées.

**Abstraction** · Comparer les actions réalisables avant et après une préparation. Transmettre la possibilité nouvellement ouverte, sa condition de maintien et son auteur présumé.

**Entrées** · P09 (étape réalisée), P11 (accès futur), P30 (effet mesuré)

**Appuis facultatifs** · P05 P26

**Réemplois directs** · Aucun dans ce modèle

**BCA** · C26 décrit l’ouverture possible. C08 reste hypothétique si un autre événement a pu l’ouvrir.

**Inner Voice** · Distinguer l’ouverture physique du rappel de sa cause. Lier l’usage suivant au fait seulement si le choix le cite réellement.

**Épreuve proposée** · À état préparé identique, masquer la preuve de préparation. Si le geste subsiste, on a démontré la préparation physique seule.

**Terrains à examiner** · FITE GLOB SS04 UPST

[v6-native-runtime.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/logos-engine/v6-native-runtime.ts#L1839-L1851) · [public-input-exploration.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/public-input-exploration.ts#L1380-L1402) · [test-prepared-effects.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/test-prepared-effects.ts#L646-L669)

### P07 · Garder l’information d’un détour

Partiel · Identifier et suivre une preuve · Dérivation proposée

**Mécanismes existants** · La mémoire conserve des essais par portée et leur propriétaire. Une autre famille peut éviter un test déjà silencieux si sa projection est conservée. Une animation transitoire bloque ce raccourci.

**Abstraction** · Au retour d’un détour, conserver les faits dont les prémisses restent vraies dans la portée retrouvée. Enregistrer séparément coût et consommation ultérieure.

**Entrées** · P04 (comparabilité), P30 (verdict)

**Appuis facultatifs** · P20 P05

**Réemplois directs** · Aucun dans ce modèle

**BCA** · C25 borne la persistance. C13 ne s’applique que si une prédiction distingue encore les modèles.

**Inner Voice** · Écrire la preuve, sa date de fin et le modèle qu’elle change. Une observation sans lecteur ultérieur reste disponible sans usage attesté.

**Épreuve proposée** · Retrouver la même grille avec une commande permutée. Le fait visuel peut rester valide et le raccourci associé expirer.

**Terrains à examiner** · LP85 ONDE UPST

[functional-memory.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/functional-memory.ts#L32-L57) · [functional-memory.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/functional-memory.ts#L79-L84) · [functional-memory.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/functional-memory.ts#L116-L135) · [learn-scope-effects.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/learn-scope-effects.ts#L138-L147)

### P08 · Retrouver un rôle dans une autre disposition

Partiel · Identifier et suivre une preuve · Dérivation proposée

**Mécanismes existants** · La mémoire rattache un clic crédité à des motifs et vérifie le déplacement de sélection avant un nouvel essai. D’autres contrôles possèdent leurs propres conditions de transfert.

**Abstraction** · Décrire un rôle par la relation entre commande, sujet et effet. Réattribuer les variables sur une autre disposition puis vérifier une prédiction locale.

**Entrées** · P03 (attributs liés), P30 (verdict)

**Appuis facultatifs** · P29 P05

**Réemplois directs** · Aucun dans ce modèle

**BCA** · C01 ouvre une correspondance. La preuve antérieure ne certifie pas sa persistance C25 après permutation.

**Inner Voice** · Conserver la source du rôle, la nouvelle correspondance et son premier test. Suspendre les emplois ambigus.

**Épreuve proposée** · Permuter les formes et conserver la fonction, puis conserver les formes et permuter la fonction. Le second cas doit rouvrir la liaison.

**Terrains à examiner** · CRAF ETAG HOLE ISOS LIFE LS20 MEMO ONDE TR87 UPST

[visible-relations.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/visible-relations.ts#L124-L178) · [visible-relations.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/visible-relations.ts#L185-L218) · [control-memory.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/control-memory.ts#L56-L102)

### P09 · Distinguer sélection, préparation et transaction

Partiel · Suivre les effets dans le temps · Socle proposé

**Mécanismes existants** · SB26 possède des phases de sélection, de pose et de soumission. Seule la pose prévoit le retrait du stock et la mise à jour de la case. Un autre module mémorise les sélections d’actionneurs.

**Abstraction** · Suivre les transitions séparées de sélection, préparation, engagement et validation. Un changement de vue peut laisser le stock et la demande intacts.

**Entrées** · P30 (verdict par effet)

**Appuis facultatifs** · P19 P25

**Réemplois directs** · P06 P10 P25

**BCA** · C11 motive une transition locale. C24 identifie le sujet de la transaction. La règle de dépôt reste distincte.

**Inner Voice** · Sceller le rôle du point dans la vue courante, l’effet prévu et son échéance. Vérifier indépendamment débit, destination et crédit.

**Épreuve proposée** · Même point, d’abord retour puis ouverture. Retarder le débit d’une action. Aucun dépôt ne doit être conclu du simple changement de vue.

**Terrains à examiner** · SB26 SP80 SS07 SWCH

[slot-transfer.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/slot-transfer.ts#L76-L95) · [observed-actuator-arrangement.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/observed-actuator-arrangement.ts#L51-L73)

### P10 · Reconnaître une obligation créée par son propre plan

Non retrouvé · Départager des explications · Dérivation proposée

**Mécanismes existants** · SIC sait préserver des obligations et compenser un déplacement. Sur AS66 L5 et CATR L1, les interventions de l’audit identifient des dépendances qui disparaissent en retirant deux blocs ensemble.

**Abstraction** · Tester quatre plans à préfixe fixe, avec ou sans création et avec ou sans correction. Chercher si le premier bloc crée précisément la condition que le second rétablit.

**Entrées** · P09 (étapes), P17 (composition), P29 (interventions appariées)

**Appuis facultatifs** · P11 P25

**Réemplois directs** · Aucun dans ce modèle

**BCA** · C08 et C18 proposent la dépendance et sa compensation. C27 seul ne donne pas le sens de la causalité.

**Inner Voice** · Consigner le changement d’obligation entre les blocs et les quatre issues. Sans mesure intermédiaire, conserver une dépendance conjointe sans auteur certain.

**Épreuve proposée** · Plans 11 et 00 viables, 10 bloqué par la condition créée. Lire aussi 01. Si 01 bloque pour une autre raison ou si le préfixe diverge, documenter la limite avant de simplifier.

**Terrains à examiner** · AS66 CATR

[coherence-library.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/coherence-library.ts#L128-L145) · [compose-field-relations.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/compose-field-relations.ts#L37-L58) · [effect-composer.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/effect-composer.ts#L40-L46)

### P11 · Préserver la possibilité d’achever la suite

Partiel · Préserver une suite réalisable · Socle proposé

**Mécanismes existants** · La couverture de tracé cherche un chemin complet avant le prochain point. Le transport calcule les positions encore accessibles en présence des pièces.

**Abstraction** · À partir d’un état, d’un but et d’un horizon borné, rechercher une continuation témoin. Distinguer suite trouvée, impossibilité établie dans la borne et recherche inachevée.

**Entrées** · P17 (transitions sous conditions)

**Appuis facultatifs** · P15 P13 P18

**Réemplois directs** · P02 P06 P12 P13 P20 P27

**BCA** · C26 et C05 suggèrent un accès et une continuité. La preuve porte sur tout le suffixe exigé.

**Inner Voice** · Joindre une suite témoin ou le premier obstacle nécessaire. Une recherche interrompue ne justifie aucun veto.

**Épreuve proposée** · Offrir deux accès locaux. Un seul mène à la fin. Couper ensuite le budget avant la distinction et exiger un verdict inconnu.

**Terrains à examiner** · AMZE CASC CAVA CN04 COLM GIGO PORT SK48 SKBN VOIS ZIPP

[trace-coverage.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/trace-coverage.ts#L158-L173) · [contact-frontier-search.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/contact-frontier-search.ts#L71-L116)

### P12 · Donner une fonction à un état intermédiaire

Partiel · Préserver une suite réalisable · Dérivation proposée

**Mécanismes existants** · La composition des déplacements de cases libres peut déplacer un occupant déjà bien placé pour libérer la route. Un test vérifie le rétablissement de la cible.

**Abstraction** · Relier un état temporaire à l’obligation future qu’il rend réalisable. Vérifier sa nécessité sous une borne et décrire la sortie qui le rend utile.

**Entrées** · P11 (viabilité), P17 (composition)

**Appuis facultatifs** · P06 P16

**Réemplois directs** · Aucun dans ce modèle

**BCA** · C09 devient testable par la suite ouverte. C26 demande un accès identifiable.

**Inner Voice** · Décrire le détour prévu, le sous-but débloqué et la condition de sortie. Marquer le rôle comme hypothétique tant que la suite manque.

**Épreuve proposée** · Changer le but en gardant la même case libre. Si une autre sortie suffit, retirer le caractère nécessaire du détour.

**Terrains à examiner** · BP35 ELAS GRAV HANO KA59 LF52 LOGI RE86 SS03

[vacancy-composition.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/vacancy-composition.ts#L1-L30) · [population-placement.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/population-placement.ts#L242-L256) · [sic-role-composition.test.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/tests/sic-role-composition.test.ts#L6-L15)

### P13 · Réserver les ressources nécessaires à la suite

Partiel · Préserver une suite réalisable · Dérivation proposée

**Mécanismes existants** · Le calcul des fusions confronte stocks et besoins. Les choix conditionnels tiennent compte du coût d’un essai et de l’éventuelle annulation.

**Abstraction** · Projeter la consommation et la restitution des ressources sur chaque suffixe. Calculer les réserves par suite viable sans mélanger leurs minima incompatibles.

**Entrées** · P11 (suite témoin)

**Appuis facultatifs** · P18 P27

**Réemplois directs** · Aucun dans ce modèle

**BCA** · C04 suppose une quantité mesurable. C28 justifie de la réserver pour une exigence identifiée.

**Inner Voice** · Nommer la ressource, le moment de consommation et la première obligation compromise. Garder les réserves alternatives séparées.

**Épreuve proposée** · Deux suites demandent respectivement une clé ou deux unités d’énergie. Ne jamais annoncer qu’aucune ressource n’est requise.

**Terrains à examiner** · CAVA COLM DAME KEYD LF52 LS19 RLAI RSRV RSWP SNAR SU15

[merge-for-demand.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/merge-for-demand.ts#L321-L375) · [conditional-choice.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/conditional-choice.ts#L199-L239) · [inner-voice-undo.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/inner-voice-undo.ts#L7-L23)

### P14 · Transmettre le maintien d’une condition

Partiel · Préserver une suite réalisable · Dérivation proposée

**Mécanismes existants** · Le moteur distingue le changement de porteur de la permanence de l’ouverture. Un plan hydraulique contrôle la disponibilité des plateformes au passage.

**Abstraction** · Exprimer l’invariant indépendamment de son porteur. Contrôler la couverture pendant la relève, y compris la transition et le premier usage par le nouveau porteur.

**Entrées** · P17 (maintien), P19 (réception)

**Appuis facultatifs** · P22 P08

**Réemplois directs** · Aucun dans ce modèle

**BCA** · C19 suggère le substitut. C05 exige une continuité vérifiable même si les poses finales conviennent.

**Inner Voice** · Identifier qui maintient quoi avant, pendant et après. Une image finale seule laisse le maintien intermédiaire inconnu.

**Épreuve proposée** · Introduire une interruption d’une phase entre deux poses visuellement correctes. La relève continue doit perdre sa validation.

**Terrains à examiner** · DC22 M0R0 SS04 SS05 SS08

[coherence-library.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/coherence-library.ts#L138-L146) · [observed-hydraulic-relay.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/observed-hydraulic-relay.ts#L72-L91)

### P16 · Conserver les acquis pendant une correction

Partiel · Préserver une suite réalisable · Dérivation proposée

**Mécanismes existants** · La recherche sur les relations partagées projette les positions des pièces de plusieurs salles et rejette une combinaison qui manque une destination. La composition de champs conserve des obligations déjà satisfaites.

**Abstraction** · Séparer acquis intouchables et acquis restaurables avant une échéance. Corriger la cible en conservant les premiers et en prouvant le rétablissement des seconds.

**Entrées** · P17 (composition), P18 (contraintes conjointes)

**Appuis facultatifs** · P13 P14

**Réemplois directs** · Aucun dans ce modèle

**BCA** · C04 et C18 permettent une compensation. La propagation C22 doit être observée si elle est invoquée.

**Inner Voice** · Noter l’acquis menacé, la permission temporaire et la preuve de restauration attendue.

**Épreuve proposée** · Rendre irréversible un acquis auparavant restaurable. Le même plan de correction doit devenir inadmissible.

**Terrains à examiner** · CATR FT09 POLA R11L SEQN SS09 TRCP VALV VC33

[observed-shared-relations.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/observed-shared-relations.ts#L216-L229) · [compose-field-relations.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/compose-field-relations.ts#L37-L58)

### P18 · Résoudre plusieurs contraintes ensemble

Partiel · Préserver une suite réalisable · Socle proposé

**Mécanismes existants** · Les quotas de préfixes ont leur propagation propre. Le calcul de dispositions partagées exige simultanément toutes les destinations. Le composeur peut vérifier des conditions déjà données.

**Abstraction** · Lier variables et contraintes à un même état. Propager les incompatibilités et construire une affectation commune ou déclarer la recherche incomplète.

**Entrées** · P17 (transitions admissibles)

**Appuis facultatifs** · P15

**Réemplois directs** · P16

**BCA** · C07 et C28 proposent des contributions et des préconditions. C02 s’applique seulement à une lacune observable.

**Inner Voice** · Montrer l’affectation commune ou la première incompatibilité établie entre des solutions locales.

**Épreuve proposée** · Donner à deux buts faisables séparément le même unique support non partageable. Refuser leur réalisation simultanée.

**Terrains à examiner** · AR25 COLM GABA HPDL KATA S5I5 SS06 TEQU THER

[observed-prefix-quotas.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/observed-prefix-quotas.ts#L28-L61) · [observed-shared-relations.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/observed-shared-relations.ts#L216-L229) · [effect-composer.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/effect-composer.ts#L40-L46)

### P19 · Vérifier la réception effective

Partiel · Suivre les effets dans le temps · Socle proposé

**Mécanismes existants** · Une stratégie produit des preuves sur la réception. Pour le rail, le contrôle relit les cases et les charges prévues. Une image finale peut masquer la remise.

**Abstraction** · Distinguer départ, trajet et réception en exigeant un témoin propre au destinataire. Représenter le crédit du jeu par un fait distinct.

**Entrées** · P30 (vérification locale)

**Appuis facultatifs** · P03 P25

**Réemplois directs** · P14

**BCA** · C11 date chaque effet. C14 garde la réception comme condition du but si le domaine l’exige.

**Inner Voice** · Sceller le destinataire, la fenêtre de lecture et le témoin. Conserver une réception indéterminée si seul le départ est visible.

**Épreuve proposée** · Même disparition au départ, une livraison et une perte. Masquer ensuite le signal d’arrivée et exiger un verdict inconnu.

**Terrains à examiner** · GARE SB26 SP80 SPOR SS01 SWCH

[framed-reception.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/framed-reception.ts#L259-L280) · [observed-rail-transfers.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/observed-rail-transfers.ts#L279-L320)

### P20 · Comparer séparément effet et information de deux commandes

Non retrouvé · Départager des explications · Dérivation proposée

**Mécanismes existants** · SIC lit des animations et écarte les faux silences. Le banc extérieur repère 15 substitutions conservant la suite stabilisée. Dans 13 cas le paquet d’images diffère.

**Abstraction** · Comparer deux gestes sur deux axes. À horizon et obligations fixés, tester l’équivalence des suites physiques et la partition des modèles induite par les témoins.

**Entrées** · P01 (prédictions), P11 (suites comparables), P30 (observations)

**Appuis facultatifs** · P32 P29

**Réemplois directs** · Aucun dans ce modèle

**BCA** · C20 propose une équivalence fonctionnelle. C13 exige des prédictions différentes et observables. Une différence de pixels ne suffit pas.

**Inner Voice** · Conserver deux verdicts séparés et les modèles éliminés. P32 traite ensuite la valeur de cette information pour le choix.

**Épreuve proposée** · Même continuation avec deux animations. Dans un cas elles distinguent deux modèles, dans l’autre elles sont purement décoratives.

**Terrains à examiner** · CATR GLOB GORI REGN UPST

[functional-memory.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/functional-memory.ts#L79-L84) · [effect-usefulness.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/effect-usefulness.ts#L14-L36) · [animation-contact.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/animation-contact.ts#L47-L71)

### P21 · Employer un détour comme durée d’attente

Implicite · Suivre les effets dans le temps · Dérivation proposée

**Mécanismes existants** · La recherche distingue position et phase et peut revenir sur la même case à une autre phase. Sur SIGN L6, quatre paires de déplacements rendent la suite gagnante. La phase est explicitement modélisée.

**Abstraction** · Chercher une boucle qui restaure les propriétés utiles hors temps et dont la durée atteint la phase voulue. Inclure coûts et risques dans la substitution.

**Entrées** · P04 (retour compatible), P22 (fenêtre temporelle)

**Appuis facultatifs** · P13 P15

**Réemplois directs** · Aucun dans ce modèle

**BCA** · C12 étaye le cycle. Le remplacement temporel étend C19 au-delà du cas de deux corps compatibles du catalogue.

**Inner Voice** · Dater le départ, prévoir la phase de retour et les invariants. Écarter la boucle si elle consomme le dernier moyen d’agir.

**Épreuve proposée** · Remplacer un détour par une boucle de même durée, puis modifier la dépense ou la phase. Seul le premier remplacement préservant les invariants convient.

**Terrains à examiner** · AS66 FOGW SIGN SMLP

[marker-rendezvous.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/marker-rendezvous.ts#L106-L149) · [marker-rendezvous.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/marker-rendezvous.ts#L167-L178) · [marked-lattice.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/marked-lattice.ts#L196-L208)

### P22 · Synchroniser les arrivées et les ouvertures

Partiel · Suivre les effets dans le temps · Socle proposé

**Mécanismes existants** · Un solveur calcule des dates pour plusieurs acteurs et vérifie qu’elles coïncident. Un autre cherche l’interception selon le cycle du mobile.

**Abstraction** · Calculer les fenêtres d’arrivée, d’ouverture et de maintien dans une horloge commune. Chercher une intersection atteignable en tenant compte des durées.

**Entrées** · P17 (états successifs)

**Appuis facultatifs** · P15 P24

**Réemplois directs** · P21

**BCA** · C23 suggère une échéance commune. C12 demande une répétition mesurée avant d’extrapoler un cycle.

**Inner Voice** · Garder les fenêtres prévues, le décalage toléré et l’observation de coïncidence. Signaler toute phase incertaine.

**Épreuve proposée** · Deux cycles de même période décalés d’un pas et sans recouvrement. Ne pas conclure à partir de la période seule.

**Terrains à examiner** · AS66 CWSE DC22 ESCT EVAS G50T SMLP TU93 UPST

[shared-arrival-timing.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/shared-arrival-timing.ts#L272-L306) · [marker-rendezvous.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/marker-rendezvous.ts#L106-L149)

### P23 · Anticiper la réaction provoquée

Partiel · Suivre les effets dans le temps · Dérivation proposée

**Mécanismes existants** · Le poursuivant explore les positions futures du couple acteur et cible. La pose sur une ligne comporte des prédictions sur la réponse adverse.

**Abstraction** · Composer chaque geste avec les réactions compatibles d’un autre acteur. Séparer évolution autonome et réponse provoquée par le geste.

**Entrées** · P17 (transition), P30 (évaluation)

**Appuis facultatifs** · P01 P29

**Réemplois directs** · Aucun dans ce modèle

**BCA** · C08 suggère une dépendance. C22 suppose une chaîne visible pour qualifier une propagation.

**Inner Voice** · Prédire la réponse conditionnelle et sa rivale autonome avant l’envoi. Conserver les deux si le retour ne les sépare pas.

**Épreuve proposée** · Faire évoluer la cible de la même façon sans intervention. Retirer l’attribution causale même si sa position a été prédite.

**Terrains à examiner** · CONN FITE FUIT RECR TICT

[reactive-target.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/reactive-target.ts#L328-L374) · [observed-line-placement.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/observed-line-placement.ts#L148-L181)

### P24 · Conserver une préparation invisible

Partiel · Identifier et suivre une preuve · Socle proposé

**Mécanismes existants** · Une séquence peut avancer à grille identique dans SC25. Le calcul de supports cycliques distingue explicitement des phases de même apparence. Pour une même source et une même commande, deux destinations incompatibles laissent une transition indéterminée dans le graphe commun.

**Abstraction** · Maintenir des historiques concurrents à image égale si leurs préparations prédisent des effets différents. Les réunir uniquement pour une question où leurs prédictions coïncident.

**Entrées** · P30 (verdict)

**Appuis facultatifs** · P01 P22

**Réemplois directs** · Aucun dans ce modèle

**BCA** · C25 propose une persistance sous condition. C11 ne justifie aucun état caché certain sans effet distinctif.

**Inner Voice** · Conserver la dernière preuve discriminante et sa portée. Un écran répété ne remet pas à zéro une préparation encore plausible.

**Épreuve proposée** · Deux préfixes, même grille, réponse différente au prochain test. Puis rendre les réponses identiques et conserver l’incertitude sur la cause.

**Terrains à examiner** · REGN SC25 SIGN

[observed-command-frontier.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/observed-command-frontier.ts#L24-L49) · [phased-support-route.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/phased-support-route.ts#L117-L150) · [sic-phased-support.test.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/tests/sic-phased-support.test.ts#L12-L27)

### P25 · Relier un effet tardif à une action antérieure

Partiel · Suivre les effets dans le temps · Dérivation proposée

**Mécanismes existants** · Le plan de plots projette les virages avant le départ. Le module de croisement observe le changement après l’action d’une rangée. Ces liens s’appuient sur la structure attendue du jeu.

**Abstraction** · Ouvrir une attente datée, conserver les causes rivales et les interventions intercalées. À l’échéance, relier un effet tardif à une source seulement si les rivales sont départagées.

**Entrées** · P09 (phases), P30 (verdict)

**Appuis facultatifs** · P24 P29

**Réemplois directs** · Aucun dans ce modèle

**BCA** · C24 préserve l’origine. Une échéance unique ne suffit pas à établir la périodicité C12.

**Inner Voice** · Garder une attente intergestes distincte du ticket suivant. Une échéance dépassée sans lecture fiable laisse la cause indéterminée.

**Épreuve proposée** · Intercaler deux causes possibles puis retirer alternativement chacune. Si l’effet demeure dans les deux cas, refuser l’auteur unique.

**Terrains à examiner** · G50T GLOB MOTO SP80 WEAV

[arrange-turn-posts.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/arrange-turn-posts.ts#L157-L192) · [arrange-turn-posts.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/arrange-turn-posts.ts#L476-L500) · [crossing-rows.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/crossing-rows.ts#L254-L264)

### P26 · Réfuter précisément ce qui a échoué

Partiel · Départager des explications · Socle proposé

**Mécanismes existants** · Un écart lisible entre une pose prévue et la pose observée crée une objection liée à la configuration, à l’acteur et à l’action. Le rappel de la même portée exclut cette prévision. L’entrée ordonnée bloque son propre couple grille et commande.

**Abstraction** · Indexer une objection par portée, prémisses, intervention et prédiction. Suspendre ses conclusions dépendantes et conserver les autres hypothèses et leur historique.

**Entrées** · P30 (verdict)

**Appuis facultatifs** · P05 P24 P28

**Réemplois directs** · Aucun dans ce modèle

**BCA** · C11 ancre l’écart mesuré. C25 indique quand revoir une exclusion à la suite d’un changement de conditions.

**Inner Voice** · Conserver la prévision scellée, le retour contraire et les choix réellement rouverts. Une absence de lecture ne réfute rien.

**Épreuve proposée** · Même action et deux prévisions. Contredire seulement la première puis changer la portée. La seconde reste disponible et l’ancienne objection reste datée.

**Terrains à examiner** · MIND SS08 SS09

[coherence-library.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/coherence-library.ts#L39-L51) · [coherence-access.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/coherence-access.ts#L136-L143) · [observed-actor-composition.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/observed-actor-composition.ts#L8156-L8166) · [feedback-trial.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/feedback-trial.ts#L304-L312)

### P27 · Valoriser l’option d’annuler une expérience

Partiel · Décider de l’utilité · Dérivation proposée

**Mécanismes existants** · Le calcul ajoute le coût de l’annulation, compare les suites possibles et conserve la position en cas d’égalité. Pour les décisions conditionnelles, l’option peut sauver un essai informatif.

**Abstraction** · Estimer le coût complet de tester, revenir et réutiliser l’information face à la poursuite immédiate. Inclure la possibilité que le retour échoue.

**Entrées** · P04 (restauration), P11 (suites), P32 (valeur de l’essai)

**Appuis facultatifs** · P13 P07

**Réemplois directs** · Aucun dans ce modèle

**BCA** · C17 autorise une hypothèse de retour. C13 justifie de chiffrer la mesure discriminante conservée.

**Inner Voice** · Afficher les coûts prévus par branche, la preuve de retour et ce qui resterait acquis. Une annulation non attestée reste incertaine.

**Épreuve proposée** · Conserver le coût de retour, effacer seulement la connaissance au retour. L’avantage informationnel attribué à l’essai doit disparaître.

**Terrains à examiner** · RLAI RSRV

[inner-voice-undo.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/inner-voice-undo.ts#L7-L22) · [conditional-choice.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/conditional-choice.ts#L199-L229) · [conditional-experiment.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/conditional-experiment.ts#L193-L212)

### P29 · Construire deux essais qui ne diffèrent que par une condition

Partiel · isolé · Départager des explications · Dérivation proposée

**Mécanismes existants** · Une fonction construit deux préparations qui diffèrent par le dernier mouvement d’un sujet, avant de tester l’autre avec une commande identique. Les tests et la sonde produisent bien ces deux branches.

**Abstraction** · Construire deux préparations comparables, ne faire varier qu’un facteur pertinent puis appliquer la même commande test. Déclarer les autres facteurs non contrôlés.

**Entrées** · P01 (contraste), P04 (contexte comparable)

**Appuis facultatifs** · P03 P17

**Réemplois directs** · P10

**BCA** · C13 propose la divergence attendue. C11 délimite l’intervention. Vérifier séparément que les préparations sont réalisables.

**Inner Voice** · Nommer le facteur, les témoins constants, le point de divergence attendu et les deux retours. Le second bras absent reste non testé.

**Épreuve proposée** · Faire varier à la fois occupation et phase. Rejeter l’isolement du facteur malgré un résultat différent.

**Terrains à examiner** · Aucun jeu attribué

[role-occupancy-experiment.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/role-occupancy-experiment.ts#L1-L45) · [sic-role-composition.test.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/tests/sic-role-composition.test.ts#L23-L40)

### P31 · Distinguer un effet confirmé d’un progrès utile

Partiel · Décider de l’utilité · Socle proposé

**Mécanismes existants** · Le transport mémorise des arrivées correctement prédites qui ne satisfont aucune obligation. Après deux observations distinctes du même effet sans changement de contexte, une autre offre justifiée peut passer devant.

**Abstraction** · Évaluer séparément conformité de l’effet, progression d’une obligation et réduction d’incertitude. Un effet confirmé peut laisser les deux autres axes ouverts.

**Entrées** · P30 (effet évalué)

**Appuis facultatifs** · P11 P05 P32

**Réemplois directs** · Aucun dans ce modèle

**BCA** · C09 et C10 imposent de nommer l’usage et le but. La simple répétition ne démontre pas l’inutilité.

**Inner Voice** · Conserver trois valeurs et leurs preuves. Signaler la répétition au prochain arbitrage seulement si l’objectif et la portée demeurent comparables.

**Épreuve proposée** · Deux effets identiques, l’un lève une incertitude et l’autre répète un fait déjà acquis. Conserver la confirmation des deux.

**Terrains à examiner** · SS08 SS09

[effect-usefulness.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/effect-usefulness.ts#L14-L35) · [observed-actor-composition.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/observed-actor-composition.ts#L2316-L2326) · [observed-actor-composition.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/observed-actor-composition.ts#L2358-L2366) · [observed-actor-composition.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17d0d2889691533cab76d7e218460b621/src/sic/observed-actor-composition.ts#L8066-L8075)
