# RS-05K.3 — Supposer une cohérence, justifier une lacune
## Proposition scientifique et contrat d’implémentation

**Décision proposée.** Construire un moteur de suppositions conditionnelles qui distingue la correspondance observée, la couverture attendue d’une structure, l’absence mesurable d’un rôle et l’intérêt d’agir. Une région uniforme ne devient une lacune fonctionnelle que relativement à un modèle, une portée, une échéance et une fonction dont la justification reste explicite.

**Base examinée.** Dépôt yannick-fontan-1981/sra-playground ; branche feat/rs-05k-chantier-commun ; commit complet **24be9c9fdfbda6947859f8293d4049f7af2e0e2f**. La référence distante de la branche a été vérifiée et correspond à ce commit. Les huit documents et les sept modules prioritaires demandés ont été lus, ainsi que les modules de mémoire, de transfert, de valeur de l’information, les types natifs et les tests nécessaires à leur interprétation.

**Nature de cette livraison.** Il s’agit d’un diagnostic du code et d’une spécification proposée. Aucun moteur RS-05K.3 n’a été implémenté ; aucune nouvelle campagne de jeu ni nouvelle décision de CGWL/ESCT n’a été examinée. Les nombres ci-dessous sont des résultats consignés dans le dépôt, pas des résultats reproduits pendant cette étude. Aucune règle cachée ni solution des jeux n’a été lue.

Le dossier comprend ce document, les interfaces autonomes RS05K3-contracts.ts, le catalogue déclaratif RS05K3-tests.json, la transmission RS05K3-transmission-Codex.md et un manifeste des sources. Les interfaces et les tests proposés ne doivent pas être présentés comme des fonctions déjà présentes dans le dépôt.

## 1. Diagnostic de l’existant

### 1.1 Le couplage C01/C02 n’est pas une simple identité de prédicats

Dans relation-hypotheses.ts, C01 exige correspondence ; C02 exige correspondence et incomplete. La séparation syntaxique existe donc déjà. Deux mécanismes la neutralisent pratiquement :

- visibleGap détecte une rangée ou colonne de quatre rectangles identiques ou davantage, avec des espacements égaux sauf un intervalle double et une région interpolée uniforme. RelationEngine.prepare transforme systématiquement ce résultat en correspondence=true et incomplete=true.
- Le contrat selectiveEdit demande ensemble C01, C02, C08, C11, C13, C24 et C25 avant de proposer son expérience. Une simple modification des compteurs n’ouvrirait donc pas les expériences actuellement bloquées par l’absence de C02. [S02] [S03]

Le lecteur de pairs force également les deux booléens après une modification isolée, lorsqu’un seul autre élément diffère encore. Les lecteurs du catalogue et des supports utilisent incomplete dans deux autres sens : configurations non visitées et étapes restantes d’un plan. Ces sens sont utiles, mais ils ne décrivent pas tous une pièce manquante. [S02] [S16]

**Diagnostic :** le manque principal est une représentation intermédiaire de la relation, du domaine attendu et de l’obligation. Deux booléens compressent des questions différentes et rendent leurs présupposés difficiles à contester.

Le test historique exige explicitement que incomplete=false suspende le contrat sélectif. Ce comportement doit rester protégé pour le contrat historique, nommé et versionné. Les contrats généraux de K.3 seront ajoutés à côté, puis migrés avec des comparaisons précises. Une réinterprétation silencieuse de C02 modifierait la portée des preuves antérieures. [S18]

### 1.2 Une interpolation ne prouve ni absence, ni fonction

visibleGap ne donne pas directement un ordre de clic ; cette prudence est correcte. Cependant, sa sortie se limite essentiellement à une boîte, une orientation, un pas et un nombre de membres. Elle n’explicite pas les hypothèses suivantes :

- La segmentation est suffisamment fiable pour reconnaître les entités concernées.
- Les objets de mêmes dimensions et couleur appartiennent à une même structure.
- Le pas minimal explique la structure mieux qu’une alternance ou plusieurs groupes.
- L’intervalle uniforme est inoccupé dans le sens pertinent.
- Le domaine devrait être couvert maintenant.
- Une occupation supplémentaire aurait une fonction.
- Une action permettrait cette occupation sans détruire une autre fonction.

Aucune de ces propositions ne découle automatiquement de la suivante ou de la précédente. Une zone uniforme peut représenter un objet, un passage, un code, une réserve, un état transitoire ou un décor. Lorsque plusieurs lacunes géométriques sont possibles, le détecteur actuel s’abstient ; K.3 doit conserver cette ambiguïté sous forme de candidats au lieu de la transformer en absence de question. [S02]

Le cercle le plus dangereux serait :

> interpolation → emplacement attendu → rôle obligatoire → confirmation de l’interpolation.

Ajouter un nœud « fonction » ne résout pas ce cercle si sa seule ascendance reste le vide interpolé. Une fonction peut être conjecturée par abduction à partir d’un motif ; elle ne devient soutenue qu’après un apport vérifiable supplémentaire.

### 1.3 Le catalogue mélange plusieurs niveaux logiques

Les sources distinguent trois dispositifs qu’il faut conserver séparément :

| Dispositif | Fonction réelle | Risque de confusion |
|---|---|---|
| Catalogue RS-04 | Minima et expériences proposés pour ouvrir des questions | Lire une condition de départ comme une connaissance acquise |
| coherence-library.ts | Vérifications d’une route dans un RelayModel spécialisé | Donner à un contrôle local une portée universelle |
| relation-hypotheses.ts | Sept conditions instrumentées et un contrat sélectif | Transformer les codes C en votes indépendants |

Dans explainRoute, C07 vérifie la participation de tous les acteurs ; C09 constate au moins une plateforme visitée. Ce sont des contrôles propres au modèle de route, pas des définitions universelles de complémentarité et d’utilité. C16 y vérifie un échange d’occupation. K.3 doit pouvoir représenter une réciprocité sans échange de positions. [S06]

C25 révèle une différence de sens particulièrement utile : le catalogue pose la question d’un effet qui pourrait cesser après libération d’une condition ; le registre K vérifie que les valeurs de la dernière transition sont encore les valeurs courantes. Les deux questions sont légitimes, mais leurs confirmations ne sont pas interchangeables. C24 désigne aussi bien une question sur la provenance qu’une vérification obligatoire de la chaîne ticket–retour. [S03] [S09]

**Recommandation :** conserver C01…C28 comme familles de questions, et versionner les contrats exécutables qui les instancient. Chaque occurrence doit porter sa formule, ses variables, sa portée et sa provenance. Une liste de codes C n’est pas une preuve.

### 1.4 L’arbitrage et les modèles sont encore locaux

selective-dependence.ts oppose deux modèles prédéfinis : la valeur protégée reste stable ou elle change. Cela permet une expérience utile de dépendance sélective. Cela ne représente pas encore la concurrence entre lacune, espace utile, asymétrie informative, état intermédiaire et erreur de perception. Les alternatives rendues par evaluate sont des actions et leurs coûts, pas un ensemble général d’interprétations. [S03] [S07]

review est une fonction pure qui distingue prémisse manquante, absence de test, mesure inconnue, confirmation et contradiction. Avant l’action, evaluate l’utilise pour confirmer l’admissibilité d’une expérience. Ce verdict ne confirme pas le modèle du monde. Le type de la proposition jugée doit devenir obligatoire : admissibilité, prédiction, effet, progrès ou transfert. [S04]

La classe InnerVoice.prepare/acquire lit ensuite un ticket déjà autorisé. Elle ne choisit pas la commande. L’arbitrage avant sélection et la restitution après sélection sont donc deux responsabilités distinctes. Une ablation de l’affichage ne mesure pas l’utilité de l’arbitrage. [S05] [S12]

### 1.5 K.2 fournit une base solide, mais pas encore un graphe général de justifications

K.2 relie une transition effectivement exécutée à ses lecteurs ultérieurs, vérifie le ticket, retire ensemble la transition et sa copie, et distingue une proposition sélectionnée d’un geste identique choisi ailleurs. Les trois retraits LP85 montrent une dépendance informationnelle précise à monde inchangé. [S08] [S11]

La structure Finding porte toutefois essentiellement une source et un recalcul avec/sans cette source. Elle ne représente pas encore toutes les justifications alternatives d’une conclusion, par exemple :

\[
(a \land b) \lor (c \land d).
\]

Retirer a doit faire disparaître la première justification, tout en préservant la conclusion si c et d restent valides. Retirer la dernière justification suspend la conclusion ; cela ne prouve pas sa négation.

Le mécanisme doit aussi accueillir des racines perceptives statiques. Une lecture d’occupation peut avoir une source observable sans être une transition. Elle ne doit pas recevoir un faux ticket d’expérience pour entrer dans le système.

### 1.6 La mémoire, P32 et le transfert existent déjà

La proposition ne part pas d’une mémoire vide :

- FunctionalMemory partage des essais sourcés, des séries, des rôles et des contrôles ; elle conserve déjà deux associations de série concurrentes dans un cas précis.
- valueInformation compare un nombre de mondes résolus et des coûts incluant préparation, observation, restauration et achèvement à horizon commun.
- coherence-transfer.ts extrait trois schémas prédéfinis, puis propose leur réassociation avant l’envoi sur une autre situation. [S13] [S14] [S15]

L’extension demandée est une représentation générale de leurs prémisses, alternatives, portées et preuves, ainsi qu’une extraction de règles conditionnelles plus ouverte. Dire que le projet ne possède ni mémoire, ni EBG, ni valeur de l’information serait inexact.

### 1.7 Ce que les résultats permettent réellement d’affirmer

Le rapport K documente 111 jeux, 720 crédits et 19 632 gestes sans divergence d’empreinte face à une référence composite historique I/J. Cette campagne porte sur b673164f0 ; elle n’est pas une nouvelle comparaison SIC/active intégrale sur 24be9c9fd. Les 18 gestes gagnés auparavant en J appartiennent déjà à la référence. [S10]

Les 868 détections C01/C02 sur 54 jeux comprennent des examens répétés. Les 84 applications COMB/TEQU sont communes aux sept conditions ; les 78 confirmations et six crédits terminaux ne constituent pas sept validations indépendantes. Les gestes des parcours réels restent identiques à la référence. [S10]

K.2 documente 396 gestes et 26 crédits sur quatre parcours en observation, trois retraits LP85 et des variantes de laboratoire. Le document signale que les 111 jeux n’ont pas été rejoués après ces évolutions. [S11]

**Conclusion du diagnostic.** L’existant établit une discipline précieuse d’expériences et de provenance. Il ne démontre pas encore une capacité générale à décider qu’une absence est fonctionnellement anormale. K.3 doit mesurer le passage d’une hypothèse à une décision justifiée, au-delà de la couverture des détecteurs.

### 1.8 Limite fondamentale : certaines absences sont indécidables avec les observations disponibles

Soient deux modèles h et k compatibles avec l’historique public. Si toutes les politiques admissibles dans le budget restant produisent les mêmes observations sous h et k, aucune procédure utilisant seulement ces données ne peut garantir de les départager.

La bonne sortie est alors « interprétations encore compatibles » ou « indécidable dans cette classe de tests », accompagnée de la portée et du budget. Le second verdict exige un certificat d’équivalence couvrant toute la classe annoncée. Si seule une recherche bornée a échoué, écrire « aucun test discriminant trouvé dans ce budget ». Une intention cachée n’est pas une propriété accessible par simple raisonnement sur des pixels.

L’objectif opérationnel est donc :

> Déterminer quelles interprétations restent compatibles, quelle obligation chacune crée, quelle expérience peut modifier une décision, et jusqu’où la conclusion est justifiée.

Cette limitation ne disparaît pas en augmentant le nombre de cohérences.

## 2. Conditions formelles des six cohérences prioritaires

### 2.1 Sémantique commune

On distingue :

- \(O_t\) : observations publiques acquises jusqu’à t, avec leurs racines.
- \(M_t\) : connaissances conditionnelles actuellement utilisables, avec versions et portées.
- \(h\) : hypothèse ou environnement d’hypothèses compatibles.
- \(S\) : domaine fini explicitement délimité ; il peut contenir des objets, emplacements, états, événements ou rôles.
- \(\pi\) : projection perceptive ou fonctionnelle versionnée.
- \(g\) : objectif public ou sous-objectif explicitement hypothétique.
- \(I\) : instant, liste de frames acquises ou fenêtre d’observation définie.

Une activation signifie « la question mérite d’être représentée ». Elle ne signifie ni « la règle est vraie », ni « une anomalie existe », ni « il faut intervenir ».

Chaque contrat possède trois niveaux :

1. **Ouverture** : conditions suffisantes pour instancier une supposition.
2. **Soutien** : faits ou expériences qui augmentent la justification de cette supposition dans sa portée.
3. **Autorisation** : conditions supplémentaires permettant de proposer un geste admissible et utile.

Un contrat peut rester ouvert sans expérience disponible. Cette impossibilité pratique de tester ne vaut pas réfutation. Le moteur doit exposer le motif : pas d’action, retour non observable, coût excessif ou modèle insuffisant.

### 2.2 C01 — Correspondance

**Formule d’ouverture proposée :**

\[
A_{01}(X,Y,\mu,\pi) =
\operatorname{Observed}(X)\land\operatorname{Observed}(Y)
\land \operatorname{DistinctSubjects}(X,Y)
\land \operatorname{AnchoredCandidate}(\mu,X,Y,\pi).
\]

AnchoredCandidate exige une relation de comparaison effectivement calculable, liée à un attribut observable, une organisation relationnelle ou une interface déjà reconnue. Le critère de comparaison est déclaré avant son évaluation ; il ne peut être défini comme « ce qui donne le bon résultat ».

\(\mu\) n’est pas nécessairement une bijection. Les correspondances partielles, plusieurs-à-un et ambiguës restent possibles. L’injectivité, la totalité, l’ordre et la conservation d’un attribut constituent des hypothèses distinctes.

**Soutien.** Une correspondance descriptive peut être vérifiée dans la projection courante. Sa capacité à prédire un autre objet ou un effet doit être testée sur une donnée qui n’a pas servi uniquement à ajuster \(\mu\). Une réponse à une action soutient une relation fonctionnelle supplémentaire ; elle ne transforme pas rétroactivement toute ressemblance en cause.

**Rivales obligatoires selon le contexte.** Ressemblance sans fonction commune ; permutation différente ; correspondance partielle ; plusieurs réalisateurs du même rôle ; segmentation erronée.

**Expérience.** Interroger une paire ou une interface sur laquelle deux appariements préenregistrés divergent. Aucune complétude n’est requise.

**Réfutation.** Une correspondance revendiquée totale est contredite par un témoin hors correspondance dans un domaine correctement couvert. Une règle fonctionnelle liée à \(\mu\) est contredite par un retour recevable qui exclut sa prédiction. Cela ne réfute pas la ressemblance descriptive.

### 2.3 C02 — Complétude

C02 doit être reformulée comme une question sur la **couverture d’exigences explicites**. Elle ne présuppose pas que la structure soit incomplète.

Un schéma de couverture est :

\[
\Sigma=(S,R_\Sigma,\operatorname{Realizes},G_\Sigma,\operatorname{Origin},\operatorname{Status}),
\]

où \(R_\Sigma\) est l’ensemble des rôles ou exigences attendus, et \(G_\Sigma\) les gardes d’application.

**Ouverture :**

\[
A_{02}(\Sigma,t)=
\operatorname{ExplicitScope}(\Sigma)\land
\operatorname{TraceableOrigin}(\Sigma)\land
\operatorname{ApplicableOrConjectured}(G_\Sigma,t)
\land \operatorname{EvaluableRequirements}(\Sigma).
\]

L’origine peut être une structure interpolée, un contrat appris, une précondition de plan ou une relation de couverture attestée. Une origine conjecturale produit une complétude conjecturale ; elle ne produit aucune obligation acquise. C01 n’est pas une condition nécessaire.

Pour un rôle r, définissons :

\[
\operatorname{Missing}_{\Sigma,\pi,I}(r)=
\operatorname{Expected}_\Sigma(r)
\land\operatorname{Due}_\Sigma(r,I)
\land\operatorname{Covered}_\pi(S,r,I)
\land\operatorname{NoRealizerObserved}_\pi(r,S,I).
\]

Covered est un certificat local : domaine inspecté, projection, capacité de discrimination, occlusions connues et instants réellement acquis. NoRealizerObserved résulte d’une énumération couverte ou d’une mesure négative explicite. L’échec d’une recherche de candidat ne suffit pas.

**Portée de cette formule.** Elle établit un manque sous un schéma et une projection. Elle ne démontre pas une absence ontologique. Une différence entre « non détecté », « non présent selon cette projection » et « non disponible pour ce rôle » doit rester visible.

Pour parler de fonction :

\[
\operatorname{FunctionalGap}_{h}(r,g)=
\operatorname{Missing}_{\Sigma,\pi,I}(r)
\land \operatorname{RelevantRequirement}_{h}(r,g).
\]

RelevantRequirement indique le sens de la nécessité : pour un plan témoin précis, pour un contrat local, ou pour tout plan dans un modèle fermé complètement exploré. Ces sens ne sont jamais fusionnés. Un besoin créé par le plan actuel peut disparaître en choisissant un autre plan.

**Soutien fonctionnel.** Une observation d’effet, un contrat appris ou une dépendance vers un objectif apporte une justification supplémentaire à la seule interpolation. Vérifier l’ascendance entière des preuves pour empêcher le cycle vide → schéma → rôle → obligation → vide.

**Rivales.** Domaine complet sous un autre découpage ; espacement intentionnel ; absence fonctionnelle ; symbole négatif ; étape non échue ; occlusion ; rôle réalisé ailleurs ; régularité accidentelle.

**Expérience.** Selon l’interface disponible : sonder l’accès, mesurer un effet, comparer un ajout avec un témoin, attendre une échéance publique, remplacer un réalisateur ou retirer une condition. « Remplir » est une possibilité parmi ces expériences.

**Réfutation.** La conclusion « r est nécessaire pour g dans ce contexte » est contredite si ce même g est satisfait dans un contexte comparable et si l’absence de tout réalisateur de r est certifiée. Une autre voie réussie réfute une nécessité globale, pas nécessairement la nécessité propre au plan initial. Un schéma descriptif de totalité est, lui, évalué par ses exigences descriptives. Une intervention prédite réparatrice qui empêche l’effet attendu contredit sa prédiction fonctionnelle recevable. Un résultat graphique conforme ne confirme pas à lui seul l’utilité.

**Cas obligatoire.** Une structure complète active l’audit de C02 avec résultat « exigences satisfaites » et zéro lacune. Compter séparément activation et déficit.

### 2.4 C03 — Symétrie

**Ouverture :**

\[
A_{03}(S,T,P)=
\operatorname{Anchored}(T,S)
\land T\neq\operatorname{id}
\land\operatorname{DeclaredInvariant}(P)
\land\exists x\in S:T(x)\neq x.
\]

Pour une réflexion ou un échange réciproque de rôles, \(T^2=\operatorname{id}\). D’autres groupes de transformations peuvent être représentés, avec leur contrat propre. Le domaine et les propriétés préservées sont explicites. Un axe visible peut ouvrir une conjecture avant qu’un correspondant soit trouvé ; il ne la confirme pas.

**Soutien.** Vérifier des relations ou objets tenus à l’écart de l’ajustement de T. Si T a été inventée uniquement pour expliquer tous les points disponibles, enregistrer ce coût de sélection et garder sa portée descriptive.

**Rivales.** Translation, répétition, échange d’étiquettes, symétrie partielle, asymétrie informative, coïncidence.

**Expérience.** Choisir une observation où les transformations prédisent des retours distincts. Une transformation peut porter sur des rôles ou relations, pas seulement sur des pixels.

**Réfutation.** Un invariant prédit est violé dans la portée couverte, sans erreur de liaison ni changement de contexte. Une exception peut restreindre le domaine au lieu d’annuler toutes les symétries.

**Interdiction.** Une asymétrie ne constitue une lacune que si C02 possède une attente distinctement justifiée. C03 peut donc être pertinente dans une structure volontairement asymétrique.

### 2.5 C07 — Complémentarité

**Ouverture :**

\[
A_{07}(a,b,g)=
a\neq b
\land\operatorname{Requirements}(g,\{r_1,r_2,\ldots\})
\land\operatorname{CandidateContribution}(a,r_1)
\land\operatorname{CandidateContribution}(b,r_2)
\land r_1\neq r_2.
\]

La décomposition du but et les capacités des contributions portent leurs sources. Le but peut être conjecturé ; son statut se propage.

**Soutien.** Dans des conditions comparables, comparer A seul, B seul et A+B. Selon la question, ajouter le témoin sans contribution et inverser l’ordre. Distinguer couverture conjointe, nécessité individuelle, redondance, interaction et simple composition séquentielle.

**Rivales.** Une contribution suffit ; les contributions sont substituables ; l’ordre produit tout l’effet ; une troisième condition gouverne le résultat ; l’association inhibe les effets.

**Expérience.** Construire les variantes accessibles depuis des états comparables. Une restauration visuellement identique ne suffit pas à garantir l’identité de l’état fonctionnel.

**Réfutation.** L’affirmation « les deux sont nécessaires » est contredite par une réussite comparable avec une seule. Cela n’annule pas nécessairement le fait que les deux peuvent contribuer.

**Interdiction.** Tous les acteurs participant à une réussite ne signifie pas que tous sont nécessaires.

### 2.6 C09 — Utilité fonctionnelle

**Ouverture :**

\[
A_{09}(a,e,g)=
\operatorname{GroundedInteraction}(a)
\land\operatorname{PredictedEffect}(a,e)
\land\operatorname{ExplicitRelevanceQuestion}(e,g).
\]

g peut être un objectif public, une obligation conditionnelle ou une capacité future précisément décrite. Si le but est inconnu, le moteur peut ouvrir la question de la fonction ; son utilité reste inconnue.

**Soutien.** Un retour recevable confirme un effet local. P31 examine séparément si cet effet satisfait une exigence, ouvre une continuation témoin, préserve une ressource ou améliore une décision. L’utilité peut être instrumentale ou informationnelle ; les deux sont comptées séparément.

**Rivales.** Effet esthétique ; effet sans conséquence ; effet redondant ; utilité locale mais coût global excessif ; progrès créé artificiellement par un détour ; nuisance pour un autre objectif.

**Expérience.** Comparer la suite pertinente avec et sans l’effet, à horizon et budget communs. S’il n’existe aucune suite témoin, la valeur reste une estimation explicite ou une inconnue.

**Réfutation.** Une affirmation d’utilité précise est contredite lorsque sa conséquence annoncée n’apparaît pas dans une mesure qualifiée. Un seul essai sans effet ne prouve pas qu’un objet est « décoratif pour toujours ».

Une absence peut elle-même réaliser un rôle utile : laisser passer, séparer, coder une valeur ou préserver une réserve. C09 ne contient aucun axiome « tout élément doit servir ».

### 2.7 C16 — Réciprocité

**Ouverture :**

\[
A_{16}(a,b,e)=
a\neq b
\land\operatorname{DirectedEffectEvidenceOrHypothesis}(a,b,e)
\land\operatorname{Actionable}(b)
\land\operatorname{ObservableResponse}(a).
\]

La qualité de l’effet A→B est conservée : fait local attesté ou conjecture. La comparaison des contextes est une prémisse de test.

**Soutien.** Une action de B doit produire un effet sur A, prédit avant l’action, dans des conditions comparables. Conserver les rivales sens unique, cause tierce, dépendance d’un contexte ou simple échange géométrique.

La relation converse \(R^{-1}\) n’est pas une preuve de réciprocité : inverser la notation d’une relation ne réalise aucune expérience. Une opération undo n’est pas non plus, à elle seule, une action de B sur A. Réciprocité, symétrie et réversibilité ont donc des contrats distincts.

**Réfutation.** Un test de retour effectivement réalisé, lisible et temporellement clos exclut l’effet annoncé. Sans clôture du délai prévu, le retour reste en attente ou inconnu.

### 2.8 Interactions avec les autres cohérences

| Cohérence | Rôle dans K.3 | Protection contre une inférence excessive |
|---|---|---|
| C08 | Dépendances entre conditions, effets et réalisateurs de rôles | Dépendance observée localement ≠ indépendance universelle des autres variables |
| C11 | Attribution expérimentale sous conditions de comparabilité | Une transition après un geste peut aussi contenir une évolution spontanée |
| C13 | Contraste entre prédictions lisibles pour une même expérience | Différence de modèles ≠ différence observable ; information ≠ utilité |
| C24 | Hypothèses sur l’origine pertinente d’un fait | La validation technique de provenance reste obligatoire même en ablation C24 |
| C25 | Conditions de maintien et d’expiration des effets ou connaissances | État encore visible ≠ persistance fonctionnelle démontrée |
| C27 | Réparation locale et préservation d’acquis | La modification la plus petite peut être insuffisante ; garder la réorganisation globale |
| C28 | Préconditions et ordre partiel entre obligations | Une voie disponible n’est pas la seule voie possible ; éviter les cycles de justification |

C04, C06, C12, C14, C17, C19, C20, C21 et C26 peuvent fournir des contraintes supplémentaires selon le domaine. Elles ne sont pas toutes requises pour chaque expérience. Le registre doit déclarer les dépendances propres à chaque contrat.

Aucun nouveau principe P n’est imposé à ce stade. La qualification d’une absence nécessite un opérateur de domaine et de couverture, combiné à P24, P26 et P30. Son irréductibilité à ces opérations n’est pas établie. Le nommer P33 maintenant ajouterait un numéro avant de démontrer une capacité.

## 3. Architecture de représentation symbolique

### 3.1 Six objets que le moteur doit pouvoir distinguer

| Objet | Exemple abstrait | Ce qu’il ne faut pas en déduire |
|---|---|---|
| Observation | Une projection voit une région uniforme à l’instant t | Qu’aucun objet ou état caché n’y existe |
| Relation descriptive | Trois éléments ont le même attribut et un ordre régulier | Qu’ils ont la même fonction |
| Hypothèse | Une série devrait conserver un pas sur ce domaine | Que ce domaine doit être rempli |
| Obligation conditionnelle | Pour ce plan et sous h, le rôle r doit être satisfait avant U | Que tous les plans requièrent r |
| Prédiction | Si l’expérience e est exécutée sous ces gardes, y doit être visible | Qu’e a eu lieu ou que y a été observé |
| Connaissance réutilisable | Une règle conditionnelle appuyée par des expériences dans une portée | Que sa portée est universelle |

Le graphe doit permettre un rôle réalisé par un objet, une relation, un état, un événement ou une absence d’occupation. Il faut donc éviter un schéma qui identifie tout rôle à un objet à créer.

Exemple : le rôle « passage disponible » peut être réalisé par la non-occupation d’une région. Le rôle « réponse acquise » peut être réalisé par un événement antérieur attesté alors que l’image est revenue à son état initial.

### 3.2 Frontière entre perception et raisonnement

Les lecteurs publics produisent des faits typés depuis les données accessibles : entités, géométrie, attributs, états visibles, commandes disponibles, événements et crédits officiels. Les coordonnées servent à mesurer une relation et à lier une action à l’interface. Elles ne sont pas des constantes choisies pour résoudre un jeu.

Le noyau utilise des identifiants symboliques opaques et des relations telles que sameAttribute, adjacent, realizes, requires, enables et preserves. La dimension de grille et la palette appartiennent à un adaptateur. Un lecteur de graphe, de catalogue ou de succession temporelle doit pouvoir alimenter le même noyau.

Une propriété de forme peut être une garde légitime si elle décrit l’interface pertinente. La retirer par principe serait aussi arbitraire que la figer. Ce qui est interdit est la constante liée à un cas particulier, sans rôle dans l’explication.

Les références de session, de révision et d’épisode servent à la validité et au rapprochement des tickets. Leur valeur ne choisit jamais une politique de jeu.

### 3.3 Identité, portée, validité et contradiction

Chaque fait possède un sujet, une formule, sa portée, ses sources et sa projection. Chaque règle porte une version et chaque liaison de rôle conserve ses alternatives.

Le statut logique d’une proposition a quatre valeurs :

- **supported** : au moins un support positif valide et aucun support négatif applicable.
- **refuted** : un support négatif valide, sans support positif applicable.
- **unknown** : aucun support concluant disponible dans la portée.
- **conflict** : supports positifs et négatifs simultanément applicables dans un même environnement d’hypothèses ; conflit à examiner. Des supports opposés sous deux environnements incompatibles représentent des alternatives, pas une contradiction de la connaissance.

Ces statuts sont distincts des verdicts de test de review : confirmed, contradicted, unknown, suspended et not-tested. Le test juge une prédiction datée ; le statut logique résume les justifications d’une proposition.

Une contradiction ne rend pas tout le graphe inutilisable. Le moteur isole la portée, la liaison, les gardes et les règles impliquées. Des propositions incompatibles peuvent être conservées dans des environnements d’hypothèses séparés.

### 3.4 Les absences sont des objets de connaissance

Une absence stocke au minimum :

1. Ce qui a été cherché : objet, attribut, rôle, effet ou événement.
2. Où et quand cela a été cherché.
3. Le lecteur et sa version.
4. Les sources effectivement acquises.
5. Le certificat de couverture ou son insuffisance.
6. Le schéma qui attend éventuellement ce témoin.
7. Le statut de l’attente et celui de l’absence.
8. Les explications concurrentes et les tests disponibles.

Les valeurs possibles comprennent non observé, partiellement observé, occlus, non réalisé dans le domaine couvert et réalisé ailleurs. Une absence temporelle indique les frames effectivement acquises ; quelques échantillons ne prouvent pas qu’un événement n’est jamais survenu entre eux. Une fenêtre fermée exige une règle de clôture observable ou une garantie explicite du transport.

La négation par défaut n’est admise que dans un domaine local déclaré clos. La suppression d’un fait de mémoire n’ajoute jamais automatiquement sa négation.

### 3.5 Les obligations ne sont pas des normes gratuites

Une obligation relie un objectif ou contrat, une exigence, ses conditions, sa date d’exigibilité et sa preuve. Sa nécessité est typée :

- **Pour ce plan** : une précondition justifiée d’une étape l’exige, ou un retrait qualifié empêche ce plan précis. La simple utilisation d’une condition dans une suite réussie ne démontre pas sa nécessité.
- **Pour ce contrat** : une interface ou règle conditionnelle attestée la requiert.
- **Pour tout plan dans un modèle fermé** : une preuve exhaustive dans le modèle le justifie.
- **Conjecturée** : la condition est envisagée mais non établie.

Une nécessité globale dans l’environnement ne peut pas être déduite d’une seule suite réussie. Une recherche interrompue ne fournit pas la troisième forme de nécessité. Les obligations peuvent exiger la conservation d’un vide, la présence d’un objet, une transition, une attente ou une relation.

L’obligation reçoit une justification dans le même graphe que les faits. Son ascendance permet de détecter le raisonnement circulaire et de réviser une règle EBG qui l’utilise.

### 3.6 Circulation des faits et autorité

~~~mermaid
flowchart TD
  O["Observations publiques"] --> L["Lecteurs et couverture"]
  L --> G["Graphe de faits et preuves"]
  G --> H["Hypothèses compatibles"]
  H --> E["Expériences prédites"]
  G --> A["Arbitrage explicable"]
  E --> A
  A --> N["Sélection et ticket SIC"]
  N --> R["Retour public qualifié"]
  R --> G
  G --> V["Summary et dialogue"]
~~~

Le graphe de preuves est partagé, mais les écritures ont un propriétaire. Les lecteurs ajoutent des faits sourcés ; le noyau ajoute des dérivations ; le réconciliateur ajoute les retours validés. La restitution lit ces objets. Elle ne produit ni preuve ni priorité.

L’interface de dialogue future peut interroger : pourquoi ce geste, quelle prémisse manque, quelle alternative subsiste, quelle preuve changerait le choix. K.3 fournit ces requêtes structurées. Il ne revendique pas encore la compréhension libre de toute question en langage naturel.

### 3.7 Mémoire et budgets

Préserver la mémoire fonctionnelle existante et lui associer des vues de preuves plutôt que dupliquer les grilles. Séparer :

- État physique actuellement reconnu.
- Historique des événements.
- Hypothèses encore compatibles.
- Règles conditionnelles proposées ou validées.
- Liaisons courantes entre rôles et instances.

Après un changement d’épisode, les identités locales expirent ; les règles transférables peuvent survivre si leur politique de validité le permet. Elles doivent être réassociées à des instances visibles et satisfaire leurs gardes. Un undo peut restaurer une position sans effacer l’information acquise, mais il ne rétablit pas gratuitement les conditions d’une expérience.

Les bornes de calcul sont explicites : taille du domaine, profondeur des compositions, nombre d’environnements, budget de simulation, mémoire des événements. Si un plafond est atteint, la sortie porte truncated ou unknown. Les supports non explorés ne sont pas considérés inexistants.

## 4. Génération des hypothèses concurrentes

### 4.1 Une grammaire de modèles, sans moteur de texte

La génération utilise une grammaire versionnée de relations, transformations, rôles, domaines de couverture, dépendances et phases. Le moteur instancie des schémas à partir des faits ; il ne demande pas à un modèle de langage d’inventer une explication.

La grammaire initiale doit permettre au minimum :

| Facette | Alternatives proposées |
|---|---|
| Organisation | Série unique, plusieurs sous-groupes, périodicité alternée, relation accidentelle |
| Correspondance | Totale, partielle, plusieurs-à-un, liaison ambiguë |
| Couverture | Attendue maintenant, attendue plus tard, optionnelle, domaine déjà complet |
| Occupation | Présence, absence selon projection, occlusion, réalisateur situé ailleurs |
| Fonction du vide | Lacune, passage, séparation, codage négatif, réserve, absence sans effet identifié |
| Dynamique | État stable, préparation invisible, phase transitoire, effet différé |
| Transformation | Réflexion, translation, permutation, symétrie partielle, asymétrie pertinente |
| Interaction | Contribution conjointe, redondance, inhibition, sens unique, réciprocité conditionnelle |

Toutes ces alternatives ne sont pas instanciées partout. Un schéma exige ses variables et ses ancrages. Le moteur conserve aussi un résidu « mécanisme non représenté », afin que le dernier modèle énuméré ne gagne pas par élimination arbitraire.

### 4.2 Des hypothèses compatibles peuvent coexister

« Correspondance complète », « symétrie descriptive » et « vide utile » peuvent être vrais simultanément. Ce ne sont donc pas trois classes exclusives auxquelles attribuer des probabilités normalisées.

Le moteur construit des environnements compatibles par combinaison de facettes. Une exclusion peut venir de propositions opposées sur le même sujet, la même propriété, la même portée et le même instant, ou d’une contrainte conjointe démontrée : capacité, cardinalité ou ordre temporel, par exemple. Les ensembles incompatibles sont enregistrés comme des nogoods contextualisés et sourcés ; les seules exclusions deux à deux ne suffisent pas.

P24 doit être étendu explicitement : sa fiche actuelle traite des préparations invisibles et des histoires qui peuvent différer à image égale. K.3 utilise cette idée pour conserver aussi plusieurs interprétations structurelles. Les 26 fiches ne sont pas les identifiants P01 à P26 ; les six calculs communs sont un autre ensemble du catalogue. [S17] [S19]

### 4.3 Génération en sept opérations

1. Lire les faits et leurs incertitudes, sans consulter les résultats futurs.
2. Délimiter les domaines candidats à partir d’indices publics.
3. Instancier les correspondances et transformations ancrées.
4. Construire les schémas d’attentes avec leur origine et leur statut.
5. Associer les absences mesurées aux rôles attendus, sans fusionner leurs preuves.
6. Instancier les fonctions candidates et leurs rivales pertinentes.
7. Dédupliquer les modèles équivalents pour les prédictions actuelles, tout en conservant les différences qui peuvent importer à une expérience ultérieure.

Chaque candidat enregistre la version du générateur, les liaisons, les prémisses utilisées, les inconnues et les motifs de rejet. La génération ne doit pas supprimer une hypothèse seulement parce qu’elle est coûteuse à tester. Elle peut différer son étude avec un motif explicite.

### 4.4 Exemple de trace, entièrement synthétique

Considérons un domaine S comportant des éléments appariables et une région g sans réalisateur détecté dans la projection disponible. Ce scénario ne décrit aucun des jeux réservés.

- h1 : g devrait réaliser un rôle requis pour un effet e.
- h2 : la non-occupation de g réalise le rôle passage.
- h3 : g code une valeur négative pertinente.
- h4 : le rôle n’est exigible qu’après un événement encore absent.
- h5 : g n’appartient pas au domaine de couverture.
- h6 : le lecteur ne reconnaît pas le réalisateur.
- h? : une explication non représentée reste possible.

Les h ne deviennent pas six votes. Une expérience d’accès peut départager h1 et h2 si leurs retours prévus sont incompatibles et lisibles. Un ajout graphique peut laisser h1, h3 et h4 indépartageables. Le moteur peut donc choisir une observation ou un geste commun, sans affirmer ce que le vide « veut dire ».

Après un retour qui rend le passage impraticable, h2 reçoit un appui fonctionnel local. Une hypothèse de complétude peut rester vraie pour une autre structure ; elle ne justifie plus l’ajout dans cette portée. Si aucun retour ne départage les modèles, l’incertitude est conservée.

### 4.5 Éviter la sélection rétrospective des hypothèses

Les prédictions et leurs évaluateurs sont figés avant l’envoi. Une hypothèse inventée après le retour porte le statut de réparation du modèle ; elle n’est pas comptée comme une prédiction réussie.

Les modifications de seuils, de domaines et de fonctions de lecture déclenchent une nouvelle version. Un gain observé après ces modifications est exploratoire jusqu’à un nouveau test réservé.

## 5. Arbitrage explicable

### 5.1 Arbitrer les actions sans prétendre connaître le vrai modèle

L’arbitre reçoit un ensemble de modèles compatibles, leurs preuves, les obligations établies ou conditionnelles, les actions publiques admissibles et les expériences possibles. Sa sortie distingue :

- Agir sur une conclusion suffisamment soutenue dans sa portée.
- Agir parce que le geste convient à plusieurs modèles sans les départager.
- Réaliser une expérience de valeur justifiée.
- Différer une question dont les conditions manquent.
- Laisser SIC choisir avec les moyens historiques disponibles.

L’arbitre n’élit pas une cohérence gagnante. Il ne somme ni les codes C, ni les lecteurs, ni les copies d’une observation.

### 5.2 Ordre de décision proposé

1. **Recevabilité.** Vérifier identité, portée, validité des sources, commandes disponibles, liaison de cible et gardes natives. Une prédiction issue d’un contexte périmé est suspendue.
2. **Obligations établies.** Repérer les actions qui violent une exigence actuellement justifiée, selon la portée du modèle. L’absence de preuve de violation ne vaut pas garantie de sécurité dans un environnement inconnu.
3. **Geste commun P02.** Rechercher une action disposant, dans chaque modèle explicitement couvert, d’une continuation admissible répondant à l’objectif pertinent.
4. **Dominance.** Éliminer une option seulement lorsqu’une autre lui est au moins équivalente dans les dimensions comparables et meilleure dans l’une d’elles, sous les mêmes hypothèses.
5. **Expérience utile.** Comparer les politiques conditionnées au retour aux politiques qui agissent maintenant.
6. **Incertitude résiduelle.** Si les bornes ne permettent pas de conclure, conserver le choix historique ou appliquer une priorité d’exploration explicitement bornée. Ne pas produire une fausse espérance numérique.
7. **Décision sourcée.** Enregistrer les raisons de sélection et de rejet, leurs preuves, la portée du jugement et les inconnues.

Le résidu de modèle non représenté est toujours déclaré. Un résultat robuste vaut pour la classe de modèles examinée, sauf preuve supplémentaire de couverture. Exiger une garantie sur toutes les lois imaginables paralyserait toute expérimentation.

### 5.3 Le geste commun est une intersection, pas un vote

Pour les environnements vivants \(H\), soit \(A_h\) l’ensemble des premiers gestes possédant une continuation témoin admissible sous h :

\[
A_{\cap}=\bigcap_{h\in H} A_h.
\]

Cette intersection établit une viabilité physique par modèle : pour chaque h, une suite existe. Elle n’établit pas encore l’existence d’une politique que l’agent puisse suivre sans connaître h. Si, après le premier geste, deux modèles restent indiscernables mais exigent deux commandes incompatibles, le geste commun peut mener à un piège informationnel.

Pour qualifier la politique de robuste dans la classe couverte, demander une continuation non anticipatrice : mêmes historiques publics impliquent mêmes actions, jusqu’à une observation qui autorise réellement une bifurcation. Formellement, « pour tout h il existe une suite » est plus faible que « il existe une politique observable valable pour tout h ». Le coût, les ressources et les échéances sont comparés pour cette politique. Un geste commun ne confirme aucun modèle.

Si la recherche de \(A_h\) est interrompue, on ne peut pas assimiler « aucun témoin trouvé » à un ensemble vide exact. Conserver une approximation inférieure, les inconnues et les explorations restantes. L’arbitre doit expliciter que sa garantie ne porte que sur les suites réellement justifiées.

En cas de symétrie parfaite, un choix déterministe unique invariant sous toutes les permutations peut être impossible. Le test attend alors des ensembles de candidats isomorphes et un choix dans la même orbite admissible. Si un témoin public brise la symétrie et rend le choix unique, la commande doit se transformer avec lui.

### 5.4 Portée précise d’Inner Voice

Le noyau de jugement réutilise review et ses contrats de retour. Une nouvelle fonction pure de critique et de classement — nom proposé : arbitrateCoherence — traite les objections, les dépendances communes, les suites et la valeur des expériences. Elle s’exécute avant la sélection native.

InnerVoice.prepare/acquire conserve sa fonction de lecture du ticket et du retour. Le passage au premier adaptateur existant est préservé ; les nouvelles données de preuve sont attachées au ticket plutôt qu’introduites comme un lecteur qui masquerait les autres. [S05] [S12]

Dans la comparaison « sans arbitrage Inner Voice », on remplace uniquement la politique de critique et de classement par une politique directe figée. Les protections de provenance, de déduplication, de recevabilité et de qualification P30 restent identiques. Une ablation globale de review invaliderait la comparaison, car elle retirerait aussi des contrôles indispensables.

### 5.5 Trace d’arbitrage minimale

Chaque décision contient : contexte et versions ; modèles examinés ; obligations actives ; options admissibles ; prévisions ; coût et horizon ; choix ; motifs des refus ; statut des recherches ; preuve ou estimation de valeur ; modèle inconnu restant ; et origine de l’autorité effectivement exercée.

La causalité du choix reste une propriété testable. Une preuve citée peut être redondante : seul un recalcul du sélecteur à état identique établit si son retrait modifie la commande.

## 6. Sélection et valeur des expériences

### 6.1 Une expérience est un contrat avant l’action

Chaque expérience déclare :

- Les hypothèses et leurs versions exactes.
- L’action abstraite puis sa liaison à une commande publique.
- Les gardes, les préconditions de contact et les conditions conservées.
- Une prédiction par hypothèse pertinente, éventuellement sous forme d’ensemble de retours.
- Le témoin à lire, la projection et sa version.
- L’horizon, les frames attendues et la règle de clôture.
- Les issues illisibles ou non prévues.
- Les décisions qui suivraient les issues recevables.
- Les coûts d’accès, d’action, d’observation, de restauration et de continuation.

Le scellement fixe ces données avant exécution. Il ne fige pas arbitrairement le monde : une garde devenue fausse invalide l’essai. Une hypothèse révisée après le retour reçoit une nouvelle version.

### 6.2 Discrimination et pouvoir de décision

Pour une expérience e, \(Y_h(e)\) désigne les retours admissibles sous h.

Un départage certain entre h et k exige, dans le contexte qualifié :

\[
Y_h(e)\cap Y_k(e)=\varnothing,
\]

et une lecture assez précise pour distinguer les ensembles. Des prédictions différentes mais qui se recouvrent peuvent fournir une information partielle. Elles ne garantissent pas un verdict binaire.

La valeur décisionnelle dépend des continuations. Si toutes les issues aboutissent à la même politique pertinente sur l’horizon complet, avec les mêmes coûts et conséquences, l’information ne change pas la décision. Un effet physique de l’expérience peut néanmoins avoir une utilité propre, à mesurer séparément.

Les expériences disponibles ne sont pas limitées au remplissage : accès, observation d’un autre site, permutation de rôles, maintien ou libération d’une condition, comparaison de contributions, attente d’une échéance, et changement de contexte permis par les commandes publiques. Aucune commande d’attente, d’undo ou de remise à zéro n’est inventée si l’interface ne l’offre pas.

### 6.3 Critère de valeur avec probabilités justifiées

Si une distribution b sur des mondes mutuellement exclusifs et exhaustifs dans la portée est justifiée, la valeur nette d’une expérience peut être écrite :

\[
V(e,b)=
\mathbb{E}_{y\mid b,e}
\left[\max_{\pi_y\in\Pi_{\mathrm{apres}}(e,y)}
\mathbb{E}_{h\mid y,b,e}
U(h,e;\pi_y\mid s,H)\right]
-\max_{\pi\in\Pi_{\mathrm{maintenant}}}
\mathbb{E}_{h\mid b}U(h,\pi\mid s,H)
-C_{\mathrm{hors}\ U}(e).
\]

U évalue la trajectoire complète depuis s : préfixe expérimental e, effets et crédits obtenus pendant ce préfixe, puis continuation. Les suites de \(\Pi_{\mathrm{apres}}\) respectent l’état transformé, le budget restant et les observations disponibles ; elles sont non anticipatrices. Le coût de restauration appartient à la continuation si une restauration est nécessaire. Les coûts déjà inclus dans U ne sont pas soustraits une deuxième fois.

\(\Pi_{\mathrm{maintenant}}\) est une classe de politiques de référence fixée avant le calcul, qui n’effectue pas ce test initial e : actions immédiates admissibles, politique commune ou politique SIC/directe déclarée. Si elle contenait déjà toutes les politiques adaptatives, dont e suivi de la meilleure suite, la différence ne pourrait pas justifier une valeur positive de e. H et les coûts partagent des unités explicites, éventuellement un budget vectoriel ; les millisecondes ne sont pas converties en gestes sans convention annoncée.

Cette formule compare deux politiques sur le même horizon. Elle ne traite pas une intervention physique comme une mesure gratuite laissant le monde intact. Elle est un objectif normatif ; son calcul exact peut être trop coûteux.

L’idée de valoriser les calculs par leur influence sur les décisions reprend le principe de métaraisonnement de Russell et Wefald. La formule et les contrats d’intervention ci-dessus sont une proposition pour K.3, pas une fonction existante du dépôt. [R03]

### 6.4 Sans probabilités calibrées

K.3 ne doit pas transformer un nombre d’hypothèses en probabilité. Le nombre de versions syntaxiques d’une même hypothèse ne peut pas augmenter son poids.

Le régime initial recommandé est :

1. Comparer les contraintes et les suites prouvées.
2. Utiliser des bornes de gain et de coût lorsque disponibles.
3. Retenir une expérience si sa valeur inférieure est positive dans la classe couverte.
4. À défaut, appliquer une priorité d’exploration à coût borné, annoncée comme telle.
5. Ne jamais appeler cette priorité une espérance ou une probabilité.

Une politique de regret maximal peut être proposée si les utilités comparables existent. Elle conserve ses hypothèses de modèle et ne constitue pas une garantie contre le résidu inconnu.

Le module valueInformation actuel peut rester un backend spécialisé lorsque les mondes sont réellement distincts, couverts et comparables. Il ne faut pas lui passer le nombre de propositions compatibles comme si chacune était un monde indépendant. Son commentaire exige déjà un coût complet et un horizon commun. [S14]

### 6.5 Conditions d’une expérience coûteuse

Une petite augmentation des gestes est admissible si elle produit une capacité démontrée : départage utile, révision correcte, réemploi dans une autre situation ou réduction d’un risque documenté. Elle doit être chiffrée, plafonnée avant le transfert et comparée à l’heuristique directe.

Une information irréutilisable ne justifie pas indéfiniment son coût. Une série de tests conformes qui ne change ni les obligations, ni les modèles pertinents, ni les décisions doit devenir redondante dans sa portée.

Le coût de la sélection d’expérience elle-même est mesuré. Une recherche exhaustive du meilleur test peut être plus coûteuse que le test qu’elle cherche à économiser. Les bornes et la profondeur de planification appartiennent au manifeste de gel.

### 6.6 Qualifier les retours sans surinterprétation

| Situation constatée | Verdict proposé |
|---|---|
| Proposition jamais exécutée | not-tested, sans preuve physique |
| Geste préparatoire exécuté, contact pertinent non réalisé | Test de contact non réalisé |
| Garde ou identité invalidée | suspended |
| Retour reçu mais témoin illisible | unknown |
| Délai pas encore clos | Attente ouverte, puis unknown si acquisition insuffisante |
| Retour compatible avec plusieurs hypothèses | Soutien local partagé, aucun départage exclusif |
| Retour incompatible avec une prédiction recevable | contradicted pour cette prédiction et sa portée |
| Retour hors de toutes les prédictions | Réouvrir la classe de modèles et diagnostiquer les gardes |
| Crédit officiel avec transition de niveau | Crédit enregistré ; effet local séparément confirmé ou inconnu |

Une seule transition peut tester plusieurs prédictions. Elle reste une seule expérience racine. Le progrès, la conformité et le crédit sont trois axes distincts.

## 7. Provenance, identification des preuves et révision

### 7.1 Étendre K.2 sans casser son identité expérimentale

Les racines sont typées : observation publique, transition exécutée et crédit officiel. Une transition conserve la chaîne complète de K.2 : session, épisode, révision, observation avant/après, commande complète, index, ordre et ticket.

Des projections différentes de la même racine peuvent produire plusieurs faits. Elles ne produisent pas plusieurs expériences indépendantes. Les racines peuvent également partager des groupes de corrélation : même mesure, même lecteur, même intervention ou même hypothèse de segmentation.

La filiation logique permet de dédupliquer et de retirer les conséquences pertinentes. Elle ne suffit pas à établir l’indépendance statistique de deux expériences distinctes.

### 7.2 Justifications ET/OU et environnements d’hypothèses

Une justification j contient une conclusion, une polarité, des prémisses conjointes, des suppositions, une règle versionnée et une portée. Plusieurs justifications de la même conclusion sont alternatives.

Pour une conclusion c :

\[
L(c)=\min_{\subseteq}\left\{
\bigcup_i E_i\cup A_j\cup\{(\operatorname{rule}_j,\operatorname{version}_j,\operatorname{scope}_j)\} :
j\text{ justifie }c,\ 
E_i\in L(p_i),\
\operatorname{Compatible}\left(\bigcup_i E_i\cup A_j\right)
\right\}.
\]

Chaque \(E_i\) représente un environnement de sources, d’hypothèses et de versions nécessaires. La minimisation conserve une antichaîne de supports : une justification strictement plus exigeante n’apporte pas un nouvel appui logique à une conclusion déjà obtenue avec moins de prémisses.

Le calcul est effectué séparément pour les polarités positive et négative. Une contradiction n’existe qu’à l’intérieur d’un environnement compatible où les deux sont soutenues.

L’inspiration est celle des systèmes de maintien des hypothèses : une proposition est étiquetée par les ensembles de suppositions sous lesquels elle tient. K.3 ajoute les sources d’observation, les tickets et les limites de couverture propres au projet. [R02]

### 7.3 Révision après un résultat contraire

Si la prédiction découle de :

\[
h\land b\land q\land c\Rightarrow y
\]

et qu’un retour qualifié établit \(\neg y\), le moteur enregistre d’abord l’incompatibilité de cette conjonction avec le résultat. Il n’a pas automatiquement prouvé que h seul était faux.

Les explications de l’écart peuvent viser le modèle h, la liaison b, la mesure q, le contexte c ou une hypothèse auxiliaire. Le système conserve les diagnostics compatibles, priorise les tests qui les distinguent et suspend les conclusions qui n’ont plus de support valide.

Cette distinction reprend l’idée de diagnostics concurrents à partir d’une description et d’une observation contradictoires. Il serait illégitime d’attribuer toute contradiction à la seule cohérence nommée dans le ticket. [R04]

Les cycles non fondés sont refusés. Des règles récursives fondées peuvent être évaluées au plus petit point fixe ; elles ne créent aucun fait initial. Les dépendances négatives doivent être stratifiées ou évaluées dans des environnements explicites. Un cycle de suppositions ne confirme jamais sa propre conclusion.

### 7.4 Retraits contrefactuels à état identique

Le retrait informatique retire une racine et toutes ses copies des vues de calcul. Il invalide uniquement les justifications qui dépendent de cette racine. Les conclusions ayant un autre support complet survivent.

Le masque de retrait doit atteindre :

- Les lectures directes de la mémoire.
- Les projections et caches dérivés.
- Les règles apprises dont la dernière justification dépend de cette racine.
- Les contraintes et obligations produites par ces règles.
- Les propositions et le classement qui consomment ces résultats.

Le plateau, le temps courant, les actions publiquement disponibles, l’état physique, les ressources, l’historique non visé et la graine de choix restent identiques. L’admissibilité symbolique, les candidats et les priorités sont recalculés : le retrait peut justement rouvrir un geste auparavant écarté. Recalculer seulement le générateur de proposition n’établit pas un changement de commande : il faut repasser par le sélecteur effectif.

Le rapport local distingue le premier maillon changé : fait utilisable, hypothèse, proposition, classement, commande ou trajectoire. La commande avec/sans preuve est prédite avant le retour du retrait.

Une preuve étrangère doit réellement être présente dans la mémoire et hors des ancêtres de la décision examinée. Une référence inexistante est un autre test, plus faible, d’innocuité de l’API.

### 7.5 Retrait informatique et retrait physique

Supprimer une information tout en conservant l’état physique teste l’usage de cette information. Supprimer un geste d’un parcours change le monde et teste la nécessité physique de ce geste pour la suite considérée.

K.2 distingue déjà ces questions avec LP85 et le témoin FITE. Les deux expériences ne peuvent pas être agrégées sous une même mesure de « preuve causale ». [S11]

Une absence d’effet après retrait individuel ne prouve pas que le mécanisme est inutile : une autre justification ou stratégie peut assurer le même choix. Le rapport doit signaler redondance, substitution et interactions, avec quelques retraits conjoints préspécifiés lorsque nécessaires.

### 7.6 Expiration et limites de calcul

Les règles de session, annulation, séquence et changement d’épisode de K.2 sont conservées. Une connaissance générale peut survivre à l’épisode sans conserver une liaison d’objet invalide.

Le nombre d’environnements peut croître très vite. Les plafonds doivent produire un drapeau de complétude du calcul. Si certains supports n’ont pas été énumérés, un retrait ne permet pas de déclarer qu’aucun autre support n’existe. Le système suspend ou recalcule dans le budget disponible.

Un certificat d’impossibilité indique toujours son modèle, son domaine et sa borne. Un échec de recherche de preuve ou d’expérience reste une inconnue.

## 8. Généralisation par EBG

### 8.1 Ce que l’EBG peut légitimement fournir

L’EBG classique généralise une explication relativement à une théorie du domaine, un concept cible et des critères d’opérationnalité. Elle ne transforme pas, à elle seule, une observation unique en loi universelle. [R01]

Pour SRA, il faut distinguer deux opérations :

1. **Acquisition empirique** : construire et éprouver une règle d’effet ou une relation fonctionnelle.
2. **Compilation explicative** : dériver de ces règles une condition réutilisable, en conservant leurs hypothèses et leur portée.

Si la théorie du domaine contient encore une supposition, la règle compilée reste conditionnelle à cette supposition. L’appeler « connaissance » ne doit pas en effacer l’origine.

Le module existant de transfert extrait trois motifs prédéfinis. Il est conservé comme backend spécialisé et témoin de compatibilité ; il ne faut pas lui attribuer une induction ouverte qu’il ne réalise pas. [S15]

### 8.2 Pipeline de généralisation proposé

1. Choisir une conclusion cible : effet local, obligation satisfaite, continuation rendue admissible, ou politique conditionnelle utile. Un crédit officiel isolé ne décrit pas nécessairement sa cause.
2. Récupérer un graphe d’explication dont les retours sont qualifiés et dont les règles sont versionnées.
3. Remonter aux prémisses suffisantes, y compris identité, visibilité, phase, accès, ressources et conditions de maintien.
4. Remplacer les instances par des variables de rôle ; garder les égalités, relations et contraintes réellement utilisées.
5. Tester les suppressions de prémisses dans la théorie et par contre-exemples lorsqu’ils sont disponibles. Une absence de contre-exemple dans un budget court ne justifie pas la suppression.
6. Produire un schéma avec gardes opérationnelles, prédiction, limites et conditions de réfutation.
7. Proposer sa réassociation avant une nouvelle action.
8. Vérifier ses gardes puis le retour, et enregistrer le réemploi dans la filiation.
9. Réviser le schéma ou sa portée après contradiction sans effacer les épisodes antérieurs.

L’EBG ne choisit pas simplement les traits communs aux victoires. Elle conserve les traits nécessaires à l’explication. Des traits visuels peuvent disparaître si leur rôle se réduit à identifier une interface ; ils restent des conditions explicites s’ils affectent réellement l’interaction.

### 8.3 Exemple de règle transférable

Exemple abstrait, sans référence à un jeu :

> Si une opération U a une précondition de rôle r établie dans le contexte c, si aucun réalisateur de r n’est disponible dans le domaine correctement couvert, si un opérateur public a est connu conditionnellement pour réaliser r, et si son accès et ses conditions de préservation sont vérifiés, alors a est un candidat pour rendre U admissible. Après a, vérifier r avant de proposer U.

Cette règle généralise une **restauration de précondition**, pas une commande « remplir le trou ». Elle peut s’appliquer à une configuration, un support, un signal ou un événement, si les lecteurs fournissent les mêmes relations.

Sa conclusion reste une proposition conditionnelle. Elle ne garantit ni le crédit officiel, ni la nécessité globale du plan U, ni la validité d’un effet sous un contexte jamais comparé.

### 8.4 Ce qui doit être interdit au schéma appris

Le validateur rejette :

- Identifiants de jeux, niveaux ou trajectoires.
- Coordonnées absolues et valeurs de palette conservées depuis l’épisode source.
- Identifiants d’instances, d’actions concrètes ou de tickets utilisés comme conditions de résolution.
- Réécriture d’un ancien contrat comme si une garde découverte après le succès était déjà connue avant l’expérience.
- Phrases du Summary utilisées comme mémoire logique.
- Certitude universelle issue d’une seule confirmation locale.

Une garde induite après le retour est admissible dans une nouvelle règle candidate. Elle exige une validation prospective et ne peut améliorer rétrospectivement le taux de prédictions de l’ancien contrat. Des constantes de structure sont permises lorsqu’elles sont justifiées par le schéma : arité d’une relation, nombre d’entrées d’une interface, borne mesurée. Elles ne sont pas automatiquement généralisées. Une région et une action sont réassociées à partir de l’observation courante.

### 8.5 Trois niveaux de preuve du transfert

| Niveau | Manipulation | Conclusion admissible |
|---|---|---|
| Invariance de représentation | Palette, positions, orientation, noms, ordre des entités | Le mécanisme ne dépend pas de ces détails dans les cas testés |
| Transfert de rôle | Apparence différente avec même interface ; apparence similaire avec rôle différent | La réassociation suit les conditions fonctionnelles dans les cas testés |
| Généralisation de mécanisme | Autre domaine avec même structure de dépendance, nouveaux distracteurs et contre-loi | Une règle conditionnelle est réutilisable au-delà du lecteur initial |

Le retrait de la règle EBG ou de sa preuve pertinente doit modifier la première décision qui prétend l’utiliser, ou révéler une redondance documentée. Le retrait d’une règle étrangère doit préserver cette décision.

Un jeu de transfert ne devient pas indépendant parce qu’on change sa palette. Les variations et contre-exemples doivent être générés ou réservés avant d’inspecter leurs nouveaux résultats. CGWL et ESCT sont des tests prospectifs de la nouvelle politique ; leurs noms et certains compteurs sont déjà connus.

### 8.6 Connaissances et dialogue futurs

Une connaissance est stockée avec sa règle, ses gardes, ses sources, sa portée, ses validations et ses contre-exemples. Le dialogue peut alors restituer :

- « Je suppose cette relation parce que ces faits satisfont ses conditions de départ. »
- « Cette fonction reste une hypothèse ; cette autre explication subsiste. »
- « Je propose ce test parce que ses retours changeraient ces décisions. »
- « Cette observation contredit cette conjonction ; je révise cette liaison. »
- « Cette règle peut être réemployée si ces gardes sont vérifiées. »

Ces phrases sont des projections de données structurées. Désactiver le renderer doit laisser inchangés les choix, la mémoire et les règles apprises. La capacité de raisonnement ne dépend d’aucune génération de texte.

## 9. Pseudocode, interfaces et raccordement au code

Les interfaces complètes sont fournies dans RS05K3-contracts.ts. Elles sont autonomes et ne constituent pas un remplacement prêt à compiler dans le dépôt. Le pseudocode ci-dessous emploie ces interfaces ; les fonctions auxiliaires sont **à implémenter**, sauf les points de raccordement explicitement indiqués comme existants.

### 9.1 Interfaces structurantes

| Interface proposée | Responsabilité |
|---|---|
| PublicSnapshot, NativeStamp | Transport public, identité, disponibilité des actions et incertitudes |
| SymbolicScene, SymbolicFact, Claim | Faits observés/dérivés et objet précis de chaque jugement |
| CoverageSchema, CoverageWitness, AbsenceClaim | Attente, domaine, couverture et absence qualifiée |
| Obligation, NecessityScope | Exigence conditionnelle et portée de sa nécessité |
| Hypothesis, ModelSet | Interprétations compatibles, versions, résidu inconnu et état d’énumération |
| SupportGraph, Justification, SupportLabel | Justifications ET/OU, racines, hypothèses et révision |
| SealedExperiment, FrozenReasoningBasis | Prédictions et définitions immuables avant envoi |
| CertifiedPolicy, ReferencePolicyClass | Politique observable, couverture, non-anticipation et référence de valeur |
| Arbitration, ExperimentReturn | Choix, attribution réelle, retours et progrès séparés |
| LearnedRule, RuleApplication | Règle conditionnelle, liaisons, preuves et validation de transfert |
| NativeBridge, ReasoningCore | Frontière publique et noyau sans texte |

Le vocabulaire des prédicats est fermé et versionné. Il peut être étendu par des contrats documentés ; une chaîne arbitraire n’autorise pas l’exécution de code. Les formules quantifiées portent sur des domaines bornés explicites.

Les types readonly ne suffisent pas à garantir l’immutabilité d’exécution. Le runtime doit copier ou geler profondément les objets scellés et calculer les empreintes sur une sérialisation canonique. Conserver les anciennes définitions lorsqu’une hypothèse est révisée.

### 9.2 Boucle de préparation à une vraie frontière de décision

~~~typescript
// Pseudocode de conception. Les auxiliaires nommés ici sont proposés.
function prepareBoundary(publicSnapshot, nativeContext, configuration) {
  if (nativeContext.hasAuthorizedPrefix) {
    // Le runtime conserve ses gardes et sa clôture de préfixe.
    // Ne pas relancer une délibération complète entre deux gestes justifiés.
    return nativeContext.continueOrCloseByExistingGuards();
  }

  const cacheKey = canonicalPreparationKey(
    publicSnapshot, configuration, currentKnowledgeVersions()
  );
  if (preparationCache.has(cacheKey)) return preparationCache.get(cacheKey);

  const scene = bridge.read(publicSnapshot);
  const nativeBefore = captureNativeDecisionState(nativeContext);
  const knowledge = configuration.mode === "observe"
    ? isolatedShadowKnowledgeFollowingRealEvents(scene.context)
    : activeKnowledgeForThisPolicy(scene.context);
  const view = knowledge.readVersionedMemory();
  const graph = knowledge.readSupportGraph();

  const hypotheses = core.generateHypotheses(scene, view.learnedRules);
  registerTypedClaimsAndHypotheses(graph, hypotheses);
  requireGroundedOrExplicitlyAssumed(graph.checkGrounding());

  const models = core.constructWorlds(hypotheses);
  const drafts = core.proposeExperiments(scene, models);

  for (const draft of drafts) {
    draft.branches = constructObservableContinuations(
      scene, models, draft, configuration.searchBudget
    );
    // Ne pas combiner des suites par monde comme si h était observable.
    auditNonAnticipationAndCoverage(draft.branches);
    auditFullTrajectoryCosts(draft);
  }

  const basis = freezeReasoningBasis({
    hypotheses, models, claims: currentClaims(),
    assumptions: currentAssumptions(),
    rules: currentVersionedRules(),
    evidenceGraph: graph
  });

  const sealed = drafts.map(draft =>
    bridge.seal(draft, publicSnapshot.stamp, basis)
  );
  const decision = core.arbitrate(
    scene, models, sealed, configuration.arbitration
  );

  appendProspectiveDecisionRecord(scene, basis, sealed, decision);

  if (configuration.mode === "observe") {
    // Les calculs nouveaux écrivent seulement dans une vue d'observation.
    // Aucune nouvelle priorité, mémoire de décision SIC ou commande n'est écrite.
    assertNativeDecisionStateUnchanged(nativeBefore, nativeContext);
    return cacheOnce(cacheKey, noInfluenceOnHistoricalSelection());
  }

  return cacheOnce(cacheKey, projectIntoNativeCandidate(
    decision, scene, nativeContext
  )); // proposition seulement ; l'autorité reste native
}
~~~

L’affectation de draft.branches indique ici une construction conceptuelle : dans l’implémentation readonly, construire un nouvel ExperimentDraft. La fonction de sélection reste celle du runtime. Le code nouveau ne distribue pas directement une commande au jeu.

### 9.3 Rattachement au ticket réellement choisi

~~~typescript
function onNativeSelection(ticket, nativeSelection) {
  // Chaque ticket réel est suivi, même sans expérience BCA correspondante.
  registerPendingNativeTicket(ticket, nativeSelection);
  const preregistered = lookupSealedAt(ticket.stamp.observationRef);

  const compatible = preregistered.filter(experiment =>
    sealedActionMatchesActualCommand(experiment, ticket, bridge)
  );

  for (const experiment of compatible) {
    const chosen = sealedActionForActualCommand(experiment, ticket);
    const bound = bridge.attach(experiment, chosen, ticket);

    storePending(bound, {
      attributed: nativeSelection.usedThisProposal(experiment.id)
    });
  }

  // Les autres propositions restent des projets non exécutés.
  // Elles n'obtiennent pas de faux ticket pour produire "not-tested".
  recordUnselectedDraftsWithoutInventingExecution(preregistered, compatible);
}
~~~

Un geste identique choisi indépendamment peut fournir un retour aux prédictions déjà scellées. Il ne prouve pas que l’arbitrage nouveau a choisi ce geste. L’appariement d’action compare la commande complète, la cible, les références et l’index, pas seulement ACTION6.

### 9.4 Qualification, révision et mémoire

~~~typescript
function onNativeReturn(returned) {
  const pending = pendingFor(returned.ticket);

  if (!pending || !bridge.matches(pending.ticket, returned)) {
    recordTransportMismatch(returned);
    expireInvalidAttribution(returned);
    return;
  }

  const executed = qualifyActuallyExecutedStep(pending.ticket, returned);
  if (!executed) {
    recordNonExecutionOrQualifiedInterruption(pending, returned);
    closeOnlyAppropriatePendingWindows(pending);
    return;
  }

  const root = registerExecutedTransitionExactlyOnce(
    pending.ticket, executed
  );
  recordOfficialCreditOnce(pending.ticket, returned.officialCredits);
  appendSamplesToObservationWindows(root, returned.observedSamples);
  bufferReturnForNativePrefix(root, returned, pending);

  const guard = checkOnlyCurrentPremisesAndReturn(pending, returned);
  if (guard.requiresStop) requestExistingNativePrefixClosure(guard.reason);
  if (!nativePrefixIsClosed()) return;

  onNativePrefixClosed();
}

// Aussi appelé quand une annulation clôt un préfixe après ses gestes exécutés.
function onNativePrefixClosed() {
  reconcileClosedPrefixInExecutionOrderExactlyOnce();
  flushReasoningAtAuthorizedBoundary();
}

function flushReasoningAtAuthorizedBoundary() {
  const judgements = [];
  for (const event of drainReturnsNotYetProcessedByReasoning()) {
    for (const bound of event.boundExperiments) {
      const receipt = bridge.qualify(bound, event.returned);
      appendImmutableJudgementRevision(bound, receipt, event.root);
      finalizeOnlyQualifiedPredictionsOrKeepWindowOpen(bound, receipt);
      judgements.push(...finalOrImmediatelyDecisiveJudgements(receipt));
      recordProgressOncePerRootAndObligation(event.root, receipt.progress);
    }
    const observedFacts = qualifyOrdinaryPublicReadings(event.root, event.returned);
    updatePolicyScopedMemory(event.root, observedFacts);
  }

  const revision = graph.revise(judgements);
  invalidateOnlyUnsupportedBindingsRulesAndConclusions(revision);
  recordUnexpectedOutcomesAndOpenDiagnostics(judgements);

  for (const target of eligibleExplanationTargets(judgements)) {
    const candidate = compileConditionalExplanation(target, graph);
    if (candidate && generalisationValidator.accepts(candidate)) {
      retainAsCandidateWithProspectiveValidation(candidate);
    }
  }

  // Le rendu est facultatif ; il ne réécrit pas la mémoire du décideur.
  publishImmutableReasoningProjectionIfEnabled();
}
~~~

Une interruption peut contenir un préfixe réellement exécuté. Le réconciliateur distingue ces gestes des gestes non envoyés et conserve leurs faits valides. Entre gestes d’un préfixe autorisé, seuls les rapprochements, observations et contrôles de garde sont effectués. La révision générale et l’EBG attendent la clôture et la réconciliation ordonnée unique.

Une fenêtre encore ouverte ne reçoit pas un verdict négatif définitif. Les échantillons ultérieurs ajoutent des sources et des révisions de qualification sans réécrire le ticket ni la prédiction initiale. Une observation ultérieure au retour immédiat passe par le gestionnaire des fenêtres : il vérifie les commandes intermédiaires, le contexte et le déclencheur de clôture, puis programme le jugement à une frontière autorisée. Un événement positif peut être décisif avant la fin d’un délai ; une absence exige sa clôture qualifiée. Les crédits sont enregistrés une fois par ticket, même si aucune expérience BCA n’y est liée.

### 9.5 Retrait d’une preuve et recalcul complet

~~~typescript
function counterfactualWithdrawal(snapshot, rootIds, policyConfiguration) {
  const frozen = cloneExactPreDecisionState(snapshot);
  const originalPublicActions = digest(frozen.publicActions);
  const originalWorld = digest(frozen.publicPhysicalState);

  const withMechanism = runPureFullSelection(frozen, policyConfiguration);
  requireSameCommandAsRealControlOrScheduleReleaseCheck(
    withMechanism, frozen.actualControlTicket
  );

  const mask = canonicalizeRootsAndAliases(rootIds);
  const cutGraph = frozen.supportGraph.withdraw(mask);
  const cut = detachedKnowledgeView(frozen, cutGraph, mask);

  // La donnée publique et le monde restent les mêmes.
  // Les candidats symboliques peuvent changer.
  const withoutMechanism = runPureFullSelection(cut, policyConfiguration);

  assert(digest(cut.publicPhysicalState) === originalWorld);
  assert(digest(cut.publicActions) === originalPublicActions);
  assertNoMaskedRootReadThroughCaches(cut);

  return {
    withMechanism, withoutMechanism,
    removedRoots: mask,
    firstChange: findFirstChangedReasoningLink(
      withMechanism, withoutMechanism
    )
  };
}
~~~

Si la connaissance est réellement dérivable d’une autre preuve non retirée, sa conservation est correcte. Une expérience d’ablation doit nommer exactement l’information masquée et les chemins de réacquisition autorisés. Les retraits de mémoire K.2 sont le premier cas à conserver ; un retrait perceptif nouveau exige une définition supplémentaire de sa frontière.

### 9.6 Généralisation d’une explication

~~~typescript
function compileConditionalExplanation(target, graph) {
  const proof = selectAuditableSufficientExplanation(target, graph);

  if (!proof || proof.hasUnqualifiedReturns || proof.hasUngroundedCycle)
    return undefined;

  const lifted = liftInstancesToRoles(proof);
  const guards = regressTargetToOperationalPremises(lifted);
  const candidate = { ...lifted, guards };

  for (const guard of deterministicGuardOrder(guards)) {
    const test = tryRemoveGuardWithinTheory(
      candidate, guard, configuredGeneralisationBudget()
    );
    if (test.hasSoundSufficiencyCertificate)
      removeGuardWithCertificate(candidate, guard, test.certificate);
    else
      keepGuardAndRecordUnknownOrCounterexample(candidate, guard, test);
  }

  return {
    ...compileSchema(candidate),
    remainingAssumptions: preserveEmpiricalAndModelAssumptions(proof),
    sourceExperiments: canonicalExperiments(proof),
    status: "candidate",
    requiredValidation: prospectiveRoleAndCounterlawTests()
  };
}
~~~

### 9.7 Raccordement incrémental au dépôt

| Point existant | Modification proposée |
|---|---|
| RelationEngine.prepare | Ajouter une vue de faits et d’hypothèses ; conserver le cache par référence |
| visibleGap | Produire un indice sourcé et ses alternatives de domaine ; ne pas produire seul une obligation |
| relation-hypotheses.ts | Conserver le contrat sélectif historique ; ajouter des contrats versionnés indépendants |
| RelationEngine.release/returned/observe | Rattacher les prédictions scellées, qualifier le retour, étendre les reçus |
| VoiceProofs | Préserver la chaîne K.2 ; ajouter un adaptateur vers les racines et justifications générales |
| FunctionalMemory | Partager les preuves et règles conditionnelles sans dupliquer les grilles ni confondre les durées de vie |
| review, discriminatingTests, valueInformation | Réutiliser les noyaux dans leurs contrats ; étendre les entrées avec des vérifications de portée |
| InnerVoice.prepare/acquire | Projeter les mêmes faits après sélection ; préserver les adaptateurs existants |
| NativeProposal et reçus natifs | Ajouter des références structurées à la décision, aux prédictions et à leur origine |
| Resolution Summary | Composer les explications depuis ces références ; rendu désactivable sans effet sur le raisonnement |

Les noms de nouveaux modules possibles sont coherence-facts.ts, coherence-schemas.ts, coherence-models.ts, coherence-experiments.ts et coherence-supports.ts. Ce sont des propositions de découpage ; K3a ne doit pas créer d’emblée une infrastructure vide dans cinq fichiers.

Le code retenu doit être évalué au niveau natif. Des tests de fonctions pures ne suffisent pas à établir qu’une proposition influence le ticket ni que le préfixe continu reste exécuté correctement.

## 10. Batterie de tests et protocole expérimental

### 10.1 Trois niveaux de vérification

Le catalogue RS05K3-tests.json contient **57 scénarios déclaratifs**, répartis en neuf suites. Son statut est proposed-not-executed. Chaque cas donne les conditions, l’intervention, les assertions attendues, les mesures et la conclusion qu’un échec réfuterait.

Il faut distinguer :

1. **Contrats unitaires** : validité des faits, supports, absences, prédictions et révisions.
2. **Scènes natives contrôlées** : commandes réelles, tickets, retours et continuité.
3. **Parcours chronologiques** : depuis L1, mémoire, budget, décisions et crédits réels.

Une fonction pure correcte ne garantit pas que la bonne commande sera émise. Une victoire seule ne garantit pas que la preuve revendiquée a servi.

### 10.2 Couverture des tests

| Suite | Cas | Question principale |
|---|---|---|
| Correspondance et complétude | T01–T10 | Correspondance complète, obligation indépendante, vide utile, occlusion, état temporaire et rôle relationnel |
| Six cohérences prioritaires | T11–T22 | Transformations rivales, complémentarité versus redondance, utilité versus animation, réciprocité versus cause commune |
| Graphe de preuves | T23–T28 | Racine commune, copies, supports alternatifs, portée, cycles et corrélations |
| Identité et retours | T29–T34 | Ticket étranger, mesure tardive, prédiction rétrospective, liaison ambiguë et histoire invisible |
| Valeur des expériences | T35–T42, T57 | Horizon complet, coût de restauration, ressource finale, budget, choix réel et politique non anticipatrice |
| Retraits et causalité | T43–T46 | Preuve étrangère présente, référence inexistante, redondance et résultat hors modèle |
| Transfert et EBG | T47–T52 | Invariance, rôle, contre-loi, autre domaine, retrait de règle et révision de portée |
| Intégrité d’exécution | T53–T55 | Observe, texte désactivé, aperçus répétés et limites de calcul |
| Gel expérimental | T56 | Réserves CGWL/ESCT et absence de réglage intermédiaire |

Les fixtures doivent comporter des paires initialement indiscernables. Le raisonneur reçoit les mêmes observations avant l’expérience et doit conserver la même ambiguïté. Le mécanisme de la fixture est connu du banc de test, mais inaccessible au raisonneur. Le code des jeux réels, leurs solutions et leurs états cachés ne servent jamais d’oracle d’action.

### 10.3 Comparaisons A–H

| Bras | Intervention | Ce qu’il mesure |
|---|---|---|
| A | SIC historique avec configuration et références explicites | Performance de référence |
| B | Heuristique directe forte, publiée avant le test, avec les mêmes connaissances initiales | Apport de l’architecture au-delà d’une règle directe correctement informée |
| C | BCA avec mêmes faits, hypothèses et candidats recevables ; politique directe de classement | Contribution de BCA sans le nouvel arbitrage métacognitif |
| D | Même base avec critique, choix commun qualifié et valeur de décision d’Inner Voice | Apport marginal du nouvel arbitrage |
| E | Retrait individuel de chaque générateur/contrat de cohérence pertinent | Contribution et redondance des cohérences |
| F | Retrait d’une racine principale préannoncée, de ses copies et des dérivations sans autre support | Dépendance informationnelle à monde identique |
| G | Retrait d’une preuve étrangère réellement présente | Spécificité du retrait |
| H | Variantes indépendantes, modèles contradictoires et contre-exemples | Robustesse et portée réelle du transfert |

Ajouter A-observe pour vérifier la non-interférence, et D sans rendu pour vérifier l’indépendance du texte. La suppression de la règle EBG apprise est une ablation distincte lorsque son réemploi est revendiqué.

SIC contient déjà des mécanismes BCA historiques, et l’heuristique B peut elle-même manipuler des symboles. Ces bras comparent des politiques et l’usage de leurs preuves ; ils ne démontrent pas une supériorité abstraite du « symbolique » sur une catégorie de systèmes mal définie. [S20]

**B à connaissances égales.** Fournir les mêmes observations accessibles, mémoire initiale, faits appris, interfaces et possibilités d’action. Si D reçoit une règle acquise sur l’entraînement, B doit y avoir accès dans la comparaison du seul arbitre. Ne pas lui fournir gratuitement les résultats futurs de D. Une règle directe peut égaler D ; cette parité est un résultat.

Sur des trajectoires divergentes, chaque politique paie les expériences qui lui donnent de nouvelles connaissances. Compléter cette comparaison par des décisions appariées sur des états issus d’un préfixe public commun. Il ne faut pas comparer deux captures identiques provenant d’histoires différentes comme si la mémoire et les phases étaient identiques.

**C/D.** Le masque d’ablation concerne le nouveau classement et sa critique. La provenance, P30, les gardes natives et la déduplication restent actifs. P01, P05, P24 et le maintien logique des réfutations restent communs. Fixer avant l’expérience si le calcul P02 est proposé aux deux bras ; recommandation : oui, avec les mêmes certificats, afin que la différence mesure son emploi dans l’arbitrage. Le détail exact du masque appartient au manifeste.

**E.** Retirer C24 comme générateur de question ne désactive jamais les contrôles obligatoires de provenance. Retirer une cohérence peut avoir zéro effet si une autre justification suffit. Les retraits conjoints utiles pour comprendre cette redondance sont préspécifiés, pas sélectionnés uniquement après avoir vu un gain.

**F/G.** Le même univers d’actions publiques est conservé. L’éligibilité symbolique et les candidats peuvent changer ; c’est précisément l’effet recherché. Enregistrer avec et sans retrait jusqu’à la commande réellement sélectionnée.

### 10.4 Développement CWSE et gel prospectif

CWSE est le seul jeu réel de développement désigné. Les comptes connus — 72 détections sur 194 examens pour CWSE, 57 pour CGWL et 57 pour ESCT — servent à organiser l’étude, pas à annoter des vrais manques. [S10]

Le développement commence par une première décision ciblée depuis L1 et sa chaîne de preuves. Il ne nécessite pas de rejouer les 111 jeux après chaque changement.

Avant d’étudier les nouvelles décisions sur CGWL et ESCT, figer :

- SHA du code, version des dépendances et du runtime.
- Lecteurs, projections, contrats C, générateurs et règles de révision.
- Algorithme d’EBG et mémoire initiale issue de l’entraînement.
- Politique B, masque C/D et retraits E/F/G.
- Budgets de gestes, calcul, mémoire et observation.
- Critères de résultat, métriques, unités et plafond du surcoût admis.
- Générateurs de variantes, graines et séparation développement/test.
- Catalogue d’hypothèses et traitement du résidu inconnu.
- Empreintes des scripts de mesure et des fichiers de configuration.

Après gel, aucune adaptation entre CGWL et ESCT. Leur exécution peut être séparée pour les coûts, mais l’inspection du premier résultat n’autorise aucun réglage du second.

L’apprentissage en ligne fait partie de la politique testée si son mécanisme a été figé. Chaque jeu de transfert démarre par défaut d’une copie de la même mémoire initiale ; le transfert séquentiel de CGWL vers ESCT serait un autre protocole à annoncer.

Si une correction utilise un résultat réservé, ces données deviennent des données de développement pour la nouvelle version. Un nouveau témoin réservé est alors nécessaire à une nouvelle revendication indépendante.

### 10.5 Mesures et dénominateurs

| Mesure | Définition opérationnelle |
|---|---|
| Niveaux | Crédits officiels, par niveau et cumul depuis L1 |
| Gestes | Toutes commandes effectivement envoyées, essais, préparations, restaurations et resets séparément |
| Décisions modifiées | Commandes différentes à état apparié, distinguées des propositions/classements différents |
| Hypothèses | Instances canoniques créées, versions, ouvertes, suspendues et réfutées par retour recevable |
| Expériences | Protocoles effectivement éprouvés au geste testant, regroupés par événement/ticket partagé ; contrats évalués, transitions, sources, propositions non choisies et commandes coïncidentes comptés séparément |
| Utilité informationnelle | Modèles ou décisions modifiés par un retour ; aucun double comptage par code C |
| Utilité de politique | Suite, coût, obligation ou crédit amélioré selon le protocole apparié |
| Connaissances transférées | Règles réassociées avant action, gardes vérifiées, retour, et effet de retrait documenté |
| Calcul | Temps du lecteur, génération, preuve, arbitrage et rendu ; temps natif et mural total séparés |
| Mémoire | Pic du processus et supplément imputable aux structures nouvelles ; taille des modèles/supports/caches |
| Erreurs | Confusion sur données adjudicables, couverture, abstentions et inconnues |
| Continuité | Tickets, préfixes autorisés, clôtures, effets physiques et réconciliations |

Une expérience conforme peut être inutile. Une expérience contradictoire peut être utile. Un crédit ne confirme pas nécessairement la prédiction physique, surtout si le changement de niveau masque le témoin.

Une préparation seule n’est pas une expérience effectivement éprouvée. Plusieurs hypothèses ou contrats évalués par le même geste ne créent pas plusieurs interventions indépendantes. Un protocole comprenant plusieurs gestes possède un regroupement explicite de ses tickets et une condition indiquant quand son test a réellement eu lieu.

Mesurer l’utilité attendue avant l’action, l’information obtenue au retour et le bénéfice observé de la politique. Aucune de ces trois mesures ne remplace les deux autres.

### 10.6 Faux positifs, faux négatifs et cas non adjudicables

Évaluer séparément :

1. La détection d’indices.
2. La justification d’une conclusion.
3. La vérité fonctionnelle dans un contexte défini.
4. La décision d’agir.

Générer une hypothèse concurrente fausse n’est pas un faux positif si elle reste explicitement conjecturale. Une conclusion vraie par chance peut être injustifiée.

Sur des fixtures contrôlées, calculer précision, rappel, matrice de confusion et couverture. Ajouter les abstentions sur positifs identifiables au dénominateur d’un rappel opérationnel annoncé ; publier également les cas positifs non identifiables depuis les données disponibles. Ne pas améliorer artificiellement le résultat en omettant les cas difficiles.

Sur les jeux réels, conserver une classe non adjudicable quand aucun retour public n’établit la vérité fonctionnelle. Il serait incorrect de calculer un rappel exhaustif à partir des seuls 868 déclenchements ou de considérer toutes les cases non remplies comme des faux négatifs.

### 10.7 Coûts et validité de la comparaison

Exécuter les jeux depuis L1, avec mêmes plafonds, même mémoire initiale, un worker par parcours et mêmes règles de reset. Réutiliser uniquement des reçus compatibles en code exécutable, entrées, configuration et budget. Les références historiques et les comparaisons sur une même révision sont rapportées séparément.

La non-interférence logique du mode observe ne suffit pas à garantir l’égalité des parcours sous limite murale : son calcul peut provoquer un timeout. Mesurer ce surcoût sans lui accorder silencieusement du temps gratuit. Une divergence due au plafond temporel est une régression de coût, pas une décision nouvelle démontrée.

Pour les performances temporelles, utiliser plusieurs répétitions et un ordre équilibré afin de limiter l’effet de charge et d’échauffement. Un minimum proposé de cinq répétitions pour les microbenchmarks permet d’exposer médiane, étendue et dispersion ; il ne justifie pas une précision statistique élevée. Les parcours déterministes ne deviennent pas autant d’expériences indépendantes en répétant la même graine.

La campagne complète éventuelle respecte AGENTS.md : SHA unique, lots équilibrés sur GitHub Actions, jeux en série dans chaque lot, couverture et agrégation des empreintes. [S21]

## 11. Étapes d’implémentation et critères de réussite

### 11.1 Progression recommandée

| Étape | Périmètre | Critère mesurable de sortie |
|---|---|---|
| K3a | Séparer indices, correspondances, couverture et obligation, en observation | Dix cas minimaux de transmission passent ; C01 sans lacune et C02 sans C01 représentables ; contrat historique conservé ; zéro commande modifiée par le nouveau chemin d’observation |
| K3b | Hypothèses compatibles, justifications ET/OU et absences qualifiées | T23–T34, cas de visibilité et cycles passent ; toutes copies retirées ; support alternatif conservé ; prédictions antérieures vérifiables |
| K3c | Expériences et retours sur CWSE | Au moins un départage prospectif utile ou une conclusion documentée d’absence de départage ; chaque test a un coût, un retour qualifié et une attribution exacte |
| K3d | Arbitrage, valeur et EBG conditionnelle | Contrôles A/B/C/D sur mêmes entrées ; politique non anticipatrice ; retrait prédit le premier maillon changé ; contre-loi empêche transfert abusif |
| K3e | Gel puis CGWL/ESCT et variantes réservées | Aucun réglage ; deux parcours rapportés ; au moins un réemploi causalement établi hors CWSE pour revendiquer transfert ; échecs et parité publiés |
| K3f | Qualification élargie | 57 contrats de conception traduits et exercés ; continuité native ; campagne de catalogue sur SHA figé si adoption envisagée |

Les critères de K3c ne prétendent pas garantir qu’un jeu particulier contienne l’expérience recherchée. Si CWSE ne la fournit pas sous les contraintes, le lot livre le diagnostic et reste expérimental. Il ne change pas de cible après coup pour annoncer le succès initial.

Pour revendiquer une nouvelle capacité générique dans le dépôt, suivre aussi les exigences de rôles : parcours réel depuis L1, au moins deux scénarios de transfert distincts, cas ambigu, cas contradictoire, vérification dans les tickets et contrôle de continuité. [S21]

### 11.2 Critères bloquants

Les tests normatifs doivent produire zéro :

- Obligation présentée comme acquise sur la seule base du vide qui l’a suscitée.
- Confirmation d’un modèle depuis la seule activation d’un code C.
- Double comptage d’une racine ou attribution à un ticket étranger.
- Réfutation due à un retour illisible, trop tôt ou non exécuté.
- Conclusion d’impossibilité fondée sur un budget épuisé.
- Suppression d’un support indépendant encore valide.
- Requalification rétrospective d’une prédiction.
- Usage d’un identifiant de jeu/niveau ou d’une solution.
- Modification de politique due au texte affiché.
- Politique prétendument robuste qui choisirait une suite selon un monde non observable.

Ces zéros sont des exigences sur les contrats et les tests couverts. Ils ne démontrent pas l’absence de tout défaut possible dans le monde.

### 11.3 Validation de capacité et adoption sont deux décisions

**Capacité validée expérimentalement.** Une relation conditionnelle donne lieu à des prédictions préalables ; une expérience utile les distingue ; une contradiction est révisée précisément ; une règle est réemployée hors du cas de réglage ; les retraits montrent son rôle. Une hausse limitée des gestes peut être admise si elle est quantifiée et respecte un plafond fixé avant le transfert.

**Supériorité de politique.** D obtient un crédit supplémentaire ou économise des gestes à crédits égaux face à A et B, avec coûts acceptables et preuve d’attribution. Si B égale D, écrire parité. Une meilleure structuration des explications reste un bénéfice distinct, pas une économie fictive.

**Adoption comme référence.** Elle exige en plus la conservation des crédits protégés, la continuité, la maîtrise des coûts extrêmes et l’absence de régression non expliquée. Cette proposition ne recommande pas de remplacer SIC à l’issue de la seule dissociation C01/C02.

La feuille de route mentionne un gain de crédit ou de gestes hors CWSE ; la demande actuelle autorise également un léger surcoût associé à une capacité générale démontrée. Le rapport doit conserver ces deux verdicts, sans réduire la demande à une course au compteur. [S01]

### 11.4 Limites et décisions à figer pendant le développement

Les seuils numériques de latence, mémoire et surcoût de gestes ne sont pas connus à ce stade. Ils seront fixés à partir de la mesure CWSE et des plafonds existants, avant le gel. Le manifeste doit contenir des valeurs effectives ; un champ « à définir » empêche le passage au transfert.

La généralité demeure relative au vocabulaire, aux lecteurs, aux classes de modèles et aux expériences testées. Une nouvelle représentation exige un adaptateur public et ses propres erreurs de lecture. K.3 doit rendre cette frontière visible, pas la masquer derrière le mot « général ».

## 12. Transmission et réponses opérationnelles

### 12.1 Réponse aux dix questions du chantier

| Question | Réponse que le moteur doit pouvoir produire |
|---|---|
| Pourquoi supposer une correspondance ? | Relation candidate, sujets, attributs ou relations comparables, ancrage et alternatives |
| Pourquoi attendre la complétude ? | Schéma de couverture, origine, domaine, gardes et statut de l’attente |
| Comment déterminer qu’un élément manque ? | Rôle attendu et exigible, recherche couverte, absence qualifiée et projection |
| Pourquoi devrait-il exister ? | Obligation conditionnelle et portée de nécessité, ou reconnaissance que cette nécessité reste hypothétique |
| Quelle fonction remplirait-il ? | Effet prédit sur un objectif, une précondition, une capacité ou une décision |
| Quelles autres explications subsistent ? | Environnements compatibles et mécanismes encore non représentés |
| Quelle expérience départagerait ? | Prédictions incompatibles ou partiellement séparables, commande publique et témoin lisible |
| Cette expérience vaut-elle son coût ? | Comparaison de politiques observables sur horizon commun, coûts complets et limites de l’estimation |
| Que réviser en cas d’écart ? | Conjonction contredite, supports atteints, diagnostics concurrents et conclusions encore soutenues |
| Quelle règle réutiliser ailleurs ? | Schéma conditionnel issu de l’explication, variables de rôle, gardes, portée et réfutation possible |

Ces réponses doivent être accessibles sous forme de données structurées avant toute verbalisation.

### 12.2 Première unité d’implémentation recommandée

Commencer par K3a, en observation : rendre une correspondance représentable sans lacune ; représenter une attente de couverture sans dépendance obligatoire à C01 ; conserver le contrat sélectif historique ; ajouter les sources et les inconnues.

Ne pas chercher à implémenter simultanément les six familles, le graphe complet de justifications, un planificateur général et le dialogue. Le document de transmission contient le prompt autonome, les dix premiers cas et les commandes existantes à utiliser.

L’unité suivante dépend du premier défaut mesuré. Une différence dans le texte ne prouve pas un nouveau raisonnement ; une différence de proposition ne prouve pas une nouvelle commande ; une nouvelle commande ne prouve pas un bénéfice.

### 12.3 Ce que la prochaine instance devra rendre vérifiable

Le compte rendu doit donner la révision, les modifications, les tests réellement exécutés, les résultats mesurés, les limites, le premier écart, son origine et le plus petit lot suivant. Les résultats proposés dans ce dossier ne doivent jamais être recopiés dans une colonne de résultats observés.

Les décisions de publication ou d’adoption ne font pas partie de cette étude de conception. La transmission sépare explicitement la proposition de travail futur des autorisations de cette demande actuelle.

### 12.4 Revendication scientifique visée

RS-05K.3 aura démontré une capacité intéressante si le moteur peut :

1. Conserver plusieurs interprétations d’une même absence.
2. Relier chacune à ses attentes et ses sources.
3. Choisir un geste ou une expérience qui se justifie sous cette incertitude.
4. Utiliser le retour pour réviser exactement les conclusions concernées.
5. Réemployer une règle conditionnelle dans une autre situation.
6. Montrer par retrait quelle information a effectivement changé la décision.

Cette revendication est plus précise qu’un nombre de détections ou qu’une victoire isolée. Elle reste réfutable par les contre-exemples, les retraits et les échecs de transfert. La parité avec B réfute un avantage marginal revendiqué sur cette référence ; elle ne réfute pas l’existence d’une capacité causalement démontrée.

## Annexe A — Sources du dépôt examinées

Toutes les références S sont figées au commit 24be9c9fdfbda6947859f8293d4049f7af2e0e2f. Les numéros de lignes servent de repères dans ce snapshot ; le manifeste contient les identités des blobs et les empreintes de contenu.

| Référence | Fichier et passage principal |
|---|---|
| [S01] | CHANTIER-COMMUN.md : responsabilités, K.2–K.7, réserves et critères |
| [S02] | relation-engine.ts : visibleGap 33–73 ; lecteurs 76–162 ; prepare 222–260 ; release/observe/report |
| [S03] | relation-hypotheses.ts : triggers 16–30 ; deliberate 44–57 ; contrat 111–125 ; coverageEdits 133–177 |
| [S04] | inner-voice-common.ts : types et review 1–41 ; consumes et voiceLinks |
| [S05] | inner-voice.ts : prepare 65–111 ; acquire 114–136 |
| [S06] | coherence-library.ts : registre et explainRoute 64–178 |
| [S07] | selective-dependence.ts : observeIntervention, testPersistence, assessPersistence |
| [S08] | inner-voice-proofs.ts : identité, withdraw, Finding et VoiceProofs |
| [S09] | rs04/catalogue.json : minima et vérifications C01…C28 |
| [S10] | rs05k/RESULTATS.md : référence composite, 868 détections, 84 applications, limites et transferts |
| [S11] | rs05k2/README.md : retraits LP85, transferts, coûts et limites de reproduction |
| [S12] | architecture/raccordement.md : responsabilités, deux emplois d’Inner Voice et contrats de données |
| [S13] | functional-memory.ts : validité, partage, séries concurrentes et reuseScope |
| [S14] | inner-voice-information.ts : valueInformation 3–49 |
| [S15] | coherence-transfer.ts : trois motifs, explainSuccess, otherSituations |
| [S16] | visible-peer-change.ts : peerChange et peerExperiment |
| [S17] | architecture/fiches.md : P02, P05, P24, P26 et autres opérations |
| [S18] | tests/sic-relation-engine.test.ts : contrat historique 31–62 et tests associés |
| [S19] | architecture/README.md : 26 fiches, onze bases, quinze dérivations et six calculs communs |
| [S20] | rs05k/README.md : modes, expériences et commandes de reproduction |
| [S21] | AGENTS.md : rôles, continuité, campagnes et publication |
| [S22] | tests/inner-voice-proofs.test.ts : retrait, identité, attribution, expiration et permutations |
| [S23] | coherence-probe.ts : discriminatingTests et comparaison de classes |
| [S24] | learn-scope-effects.ts : utilisation de mémoire et retrait de preuves |
| [S25] | v6-native-types.ts : observations, propositions et contrats d’exécution |
| [S26] | package.json : versions déclarées et scripts de tests |

## Annexe B — Repères scientifiques primaires

Ces travaux fournissent des repères conceptuels, pas une preuve empirique de l’architecture proposée pour SRA.

- [R01] Tom M. Mitchell, Richard M. Keller et Smadar T. Kedar-Cabelli, « Explanation-Based Generalization: A Unifying View », Machine Learning 1, 1986, 47–80. Théorie du domaine, concept cible, explication et opérationnalité.
- [R02] Johan de Kleer, « An Assumption-based TMS », Artificial Intelligence 28, 1986, 127–162. Justifications et environnements d’hypothèses.
- [R03] Stuart Russell et Eric Wefald, « Principles of Metareasoning », Artificial Intelligence 49, 1991, 361–395. Valeur des calculs rapportée aux décisions externes ; notice primaire et première page consultées.
- [R04] Raymond Reiter, « A Theory of Diagnosis from First Principles », Artificial Intelligence 32, 1987, 57–95. Diagnostics concurrents face à une contradiction entre description et observation.

## Annexe C — Inventaire de livraison et statut

- RS05K3-proposition-scientifique.md : diagnostic, formalisme, mécanismes, pseudocode, protocole et étapes.
- RS05K3-contracts.ts : interfaces proposées ; aucune implémentation du solveur.
- RS05K3-tests.json : 57 scénarios de conception ; aucun verdict expérimental K.3.
- RS05K3-transmission-Codex.md : reprise autonome et prompt du premier sous-lot.
- RS05K3-source-manifest.json : base, sources, identités et empreintes.
- RS05K3-validation.json : contrôles documentaires et syntaxiques effectués sur la livraison.

La validation des fichiers n’est pas une validation de comportement du moteur. Les campagnes, tests natifs et mesures prévues restent à exécuter pendant l’implémentation.

[S01]: https://github.com/yannick-fontan-1981/sra-playground/blob/24be9c9fdfbda6947859f8293d4049f7af2e0e2f/docs/diagnostics/sic-raisonnement-symbolique/CHANTIER-COMMUN.md
[S02]: https://github.com/yannick-fontan-1981/sra-playground/blob/24be9c9fdfbda6947859f8293d4049f7af2e0e2f/src/sic/relation-engine.ts
[S03]: https://github.com/yannick-fontan-1981/sra-playground/blob/24be9c9fdfbda6947859f8293d4049f7af2e0e2f/src/sic/relation-hypotheses.ts
[S04]: https://github.com/yannick-fontan-1981/sra-playground/blob/24be9c9fdfbda6947859f8293d4049f7af2e0e2f/src/sic/inner-voice-common.ts
[S05]: https://github.com/yannick-fontan-1981/sra-playground/blob/24be9c9fdfbda6947859f8293d4049f7af2e0e2f/src/sic/inner-voice.ts
[S06]: https://github.com/yannick-fontan-1981/sra-playground/blob/24be9c9fdfbda6947859f8293d4049f7af2e0e2f/src/sic/coherence-library.ts
[S07]: https://github.com/yannick-fontan-1981/sra-playground/blob/24be9c9fdfbda6947859f8293d4049f7af2e0e2f/src/sic/selective-dependence.ts
[S08]: https://github.com/yannick-fontan-1981/sra-playground/blob/24be9c9fdfbda6947859f8293d4049f7af2e0e2f/src/sic/inner-voice-proofs.ts
[S09]: https://github.com/yannick-fontan-1981/sra-playground/blob/24be9c9fdfbda6947859f8293d4049f7af2e0e2f/docs/diagnostics/sic-raisonnement-symbolique/rs04/catalogue.json
[S10]: https://github.com/yannick-fontan-1981/sra-playground/blob/24be9c9fdfbda6947859f8293d4049f7af2e0e2f/docs/diagnostics/sic-raisonnement-symbolique/rs05k/RESULTATS.md
[S11]: https://github.com/yannick-fontan-1981/sra-playground/blob/24be9c9fdfbda6947859f8293d4049f7af2e0e2f/docs/diagnostics/sic-raisonnement-symbolique/rs05k2/README.md
[S12]: https://github.com/yannick-fontan-1981/sra-playground/blob/24be9c9fdfbda6947859f8293d4049f7af2e0e2f/docs/diagnostics/sic-causal-111/architecture/raccordement.md
[S13]: https://github.com/yannick-fontan-1981/sra-playground/blob/24be9c9fdfbda6947859f8293d4049f7af2e0e2f/src/sic/functional-memory.ts
[S14]: https://github.com/yannick-fontan-1981/sra-playground/blob/24be9c9fdfbda6947859f8293d4049f7af2e0e2f/src/sic/inner-voice-information.ts
[S15]: https://github.com/yannick-fontan-1981/sra-playground/blob/24be9c9fdfbda6947859f8293d4049f7af2e0e2f/src/sic/coherence-transfer.ts
[S16]: https://github.com/yannick-fontan-1981/sra-playground/blob/24be9c9fdfbda6947859f8293d4049f7af2e0e2f/src/sic/visible-peer-change.ts
[S17]: https://github.com/yannick-fontan-1981/sra-playground/blob/24be9c9fdfbda6947859f8293d4049f7af2e0e2f/docs/diagnostics/sic-causal-111/architecture/fiches.md
[S18]: https://github.com/yannick-fontan-1981/sra-playground/blob/24be9c9fdfbda6947859f8293d4049f7af2e0e2f/tests/sic-relation-engine.test.ts
[S19]: https://github.com/yannick-fontan-1981/sra-playground/blob/24be9c9fdfbda6947859f8293d4049f7af2e0e2f/docs/diagnostics/sic-causal-111/architecture/README.md
[S20]: https://github.com/yannick-fontan-1981/sra-playground/blob/24be9c9fdfbda6947859f8293d4049f7af2e0e2f/docs/diagnostics/sic-raisonnement-symbolique/rs05k/README.md
[S21]: https://github.com/yannick-fontan-1981/sra-playground/blob/24be9c9fdfbda6947859f8293d4049f7af2e0e2f/AGENTS.md
[S22]: https://github.com/yannick-fontan-1981/sra-playground/blob/24be9c9fdfbda6947859f8293d4049f7af2e0e2f/tests/inner-voice-proofs.test.ts
[S23]: https://github.com/yannick-fontan-1981/sra-playground/blob/24be9c9fdfbda6947859f8293d4049f7af2e0e2f/src/sic/coherence-probe.ts
[S24]: https://github.com/yannick-fontan-1981/sra-playground/blob/24be9c9fdfbda6947859f8293d4049f7af2e0e2f/src/sic/learn-scope-effects.ts
[S25]: https://github.com/yannick-fontan-1981/sra-playground/blob/24be9c9fdfbda6947859f8293d4049f7af2e0e2f/src/logos-engine/v6-native-types.ts
[S26]: https://github.com/yannick-fontan-1981/sra-playground/blob/24be9c9fdfbda6947859f8293d4049f7af2e0e2f/package.json
[R01]: https://link.springer.com/content/pdf/10.1023/A:1022691120807.pdf
[R02]: https://www.dekleer.org/Publications/An%20Assumption-Based%20TMS.pdf
[R03]: https://www.sciencedirect.com/science/article/pii/000437029190015C
[R04]: https://www.cs.ru.nl/~peterl/teaching/KeR/reiter.pdf
