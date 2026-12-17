# Comment faire coopérer mémoire, planification, invention et métacognition

**[E0–E9 · Étendre le catalogue théorique des 267 capacités](exhaustivite/README.md)**

**[Plan prioritaire U0–U9 · Moteur symbolique universel](MOTEUR-UNIVERSEL.md)** · Les lots C ci-dessous documentent les travaux antérieurs.

[Résultats des lots C0 et C1 sur six jeux, avec vérification de SS17 L1](C0-C1.md)

[Lot C2 · Régression des objectifs et crédit de SS12 L2](C2.md)

[Lot C3 · Invention d’un critère de reconnaissance et crédit de SS12 L3](C3.md)

[Lot C4 · Réexamen après blocage, crédit de SS12 L4 et ajout de DIMS aux essais](C4.md)

[Lot C5 · Deux lectures indépendantes et un passage à préparer pour un autre acteur dans DIMS L1](C5.md)

[Lots C6 et C7 · Découpage fonctionnel sur SS12 L5 et réparation de trajet sur DIM2 L1](C6-C7.md)

[Inventaire après C5 · 267 questions de capacité et leurs épreuves](INVENTAIRE.md)

[Analogie entre jeux · Mémoire des cas et mémoire des méthodes](ANALOGIE.md)

[Lots C8 à C10 · Comparaison du rappel de méthodes et du choix générique sur DIM2 L2](C8-C10.md)

[Lot C11 · Passages temporaires et DIMS L2](C11.md)

[Lot C12 · Révision locale d’un matériau masqué et DIM2 L3–4](C12.md)

[Lots C13 à C15 · Les huit niveaux de DIM2 et la continuité des poussées](C13-C15.md)

Suite du [bilan de pilotage](../PILOTAGE.md) · Proposition de chantier et [essai exécutable](essai.mjs) · 16 décembre 2026

**Quelle inconnue, si je la levais, changerait mon prochain geste utile au but ?** C’est la question commune. Elle permet aussi de décider qu’une inconnue peut rester ouverte. Le périmètre du premier développement serait une décision difficile, depuis son premier prérequis incertain jusqu’au retour de l’action. On conserve Logos, le GSR, les lecteurs et l’autorité d’exécution en place.

## Une expérience que l’on peut rejouer

À la racine du dépôt, avec Node 24, lancer `node docs/diagnostics/gsr-algebra/cooperation/essai.mjs`. Le programme importe six modules du projet. Aucun jeu du catalogue n’est chargé.

Un colis doit être envoyé par la voie + si une borne est alimentée et par la voie − sinon. Un envoi erroné est définitif. On connaît les gestes, le but et le fonctionnement du lecteur. On ignore comment l’alimentation persiste. Chaque ligne d’apprentissage part d’un circuit réinitialisé.

| Impulsions dans l’ordre | Borne lue | Courant observé |
|---|---|---|
| A | A | oui |
| B | A | non |
| A | B | non |
| B | B | oui |
| A puis B | B | oui |
| B puis A | A | oui |

Le nom de la borne interrogée ne suffit pas. En ajoutant des propriétés calculées sur le passé, le moteur trouve deux règles à une propriété compatibles avec les six mesures. **La borne a déjà été activée** et **la borne est la dernière activée**. La première propriété est disponible dans la mémoire temporelle. La seconde sort d’une énumération de comparaisons entre attributs anciens et présents. Le choix de la grammaire reste humain.

Sur un circuit neuf, on active X puis Y. Pour X, les deux règles imposent des envois opposés. Pour Y, elles s’accordent. Le raisonnement en remontant depuis la livraison retient la mesure du courant et la préparation du lecteur. Il élimine la pesée, qui ne tranche aucune condition d’envoi.

| Situation testée | Décision mesurée | Explication |
|---|---|---|
| X, pas de détour | Préparer, lire, envoyer + ou − | La première étape ne révèle rien. La seconde permet de choisir. |
| Y, même histoire | Envoyer + | Les deux lois conseillent le même geste. |
| X, relais disponible | Marcher, remettre le colis | La livraison en deux gestes couvre les deux lois. Les distinguer en coûterait trois. |

La mesure de X est réinjectée dans l’induction. Le test vérifie la prévision obtenue après U puis V pour U. Seul le banc connaît la loi véritable. Les deux circuits reçoivent les mêmes gestes tant qu’ils donnent les mêmes réponses publiques.

**Résultat local.** Deux paires de noms × deux lois × trois situations donnent 12 parcours terminés. Pour chaque paire, deux gestes disponibles sans relais ou une lecture illisible ne permettent pas de garantir l’envoi. Une recherche coupée à un nœud reste indéterminée. Trois contrôles supplémentaires couvrent le retour absent, inattendu ou périmé. Le banc teste un principe sur un graphe déterministe fourni. Il ne découvre ni le but, ni les gestes, ni toute la physique d’un jeu. Il n’accorde aucun crédit de niveau.

## La coopération à chaque décision

La mémoire publie une version de la situation. Chaque capacité répond avec ses preuves sur **cette même version**. L’interface minimale proposée ci-dessous peut d’abord être calculée en lecture seule à partir des traces.

~~~ts
type Cadre = {
  session: string
  epoch: number
  revision: number
  observation: string
  restant: number
}
type Dossier = {
  cadre: Cadre
  but: string
  acquisAProteger: string[]
  faitManquant: string
  preuves: string[]
  hypotheses: { id: string, dependDe: string[], prediction?: string }[]
  options: {
    prefixe: string[]
    branches: { retourVisible: string, suite: string[], coutTotal: number }[]
    risques: string[]
    recherche: 'terminee' | 'interrompue'
  }[]
}
~~~

Les chaînes désignent des références aux faits, termes et commandes typés existants. Les prédictions sont attachées en pratique à chaque couple hypothèse–option. L’identifiant de l’image seul ne date pas une observation. Une révision peut changer à image égale.

| Moment | Responsable | Produit transmis |
|---|---|---|
| Observer | Lecteurs, suivi des objets et mémoire | Faits datés, visibilité, identités ambiguës, événements attribuables au geste |
| Questionner | [28 cohérences](../causal-01/COHERENCES.md) et buts | Relation supposée, condition déclenchante, prédiction réfutable, but éventuellement servi |
| Expliquer | Modèles et induction | États encore possibles, prédictions publiques ou inconnues, références aux preuves |
| Préparer | Raisonnement rétrograde, procédures et simulation | Prérequis bloqué, meilleur chemin commun et alternatives conditionnelles |
| Arbitrer | Métacognition puis autorité native | Comparaison des coûts et risques, une seule proposition à autoriser |
| Réviser | Mémoire puis consommateurs concernés | Retour vérifié, hypothèses conservées ou contredites, plans à recalculer |

Par exemple, trois acteurs et trois cibles jaunes déclenchent la question d’un appariement un à un. Construire les couples plausibles, chercher une affectation complète, puis regarder si occuper une cible change les possibilités des autres. Une affectation impossible contredit cette combinaison de contraintes. Un décompte égal ne démontre ni la fonction des couleurs ni l’obligation de couvrir toutes les cibles. Si deux cohérences utilisent le même comptage, sa preuve reste unique.

### Règles d’intégration

- Conserver un journal des faits et un graphe de dépendances **fait → hypothèse → prérequis → plan**. Une observation démentie ou réattribuée invalide les conclusions qui en dépendent. Conserver les autres preuves et réévaluer les conclusions qui disposent d’un second appui. Une simulation écrit dans sa branche locale uniquement.
- Dans le [runtime natif](../../../../src/logos-engine/v6-native-runtime.ts), garder un seul chemin d’autorisation. Calculer les avis à partir d’une vue immuable avant engagement. Certaines propositions peuvent muter la mémoire. Ne jamais appeler deux fois `propose` pour comparer. Si nécessaire, extraire d’abord une fonction pure de prévision.
- Exécuter seulement le préfixe encore vérifié, au plus 16 commandes et dans le budget restant. Contrôler après chaque geste. À la première mesure discriminante, divergence, perte d’acquis ou transition de niveau, suspendre la suite. Respecter le cycle natif de préparation, retour immédiat, scellement et enregistrement. Réconcilier une seule fois le retour avec la proposition correspondante. Rejeter un avis périmé.
- Limiter le travail au prérequis actif et à ses dépendances. Réutiliser une prévision si son contexte, ses preuves et son horizon sont encore valides. Un calcul interrompu conserve le statut inconnu. Revenir au choix natif admissible si aucun avis qualifié ne le remplace.

## Les quatre travaux à mener

### 1 · Représenter ce qui reste invisible

Un état possible est un couple **(loi, mémoire interne supposée)** avec ses justifications. La loi précise comment cette mémoire évolue. Deux histoires sous la même loi peuvent donner des états différents. Dans l’essai, après X puis Y, les mémoires possibles sont l’ensemble {X,Y} et le dernier élément Y. On peut les recalculer sur le préfixe observé.

Pour le jeu, conserver l’ensemble B des couples encore possibles. Après le geste a et le retour public o, calculer

~~~text
B suivant = { (m, z') pour (m, z) dans B
              si z' est un successeur possible de z sous a selon m
              et que sa projection publique ne contredit pas o }
~~~

Un détail masqué ne permet aucune élimination. Une transition non modélisée reste à part, avec une prévision inconnue qui empêche de revendiquer une garantie générale. Si tout est réfuté, contrôler d’abord la lecture et l’attribution du retour, puis rouvrir la famille de modèles. Après une réinitialisation, séparer les lois éventuellement transférables des valeurs locales à reconstruire.

Sur [SS20](../models/M03.md), aux gestes 49 et 56, les observations coïncident si on retire le numéro du tour. Les retours diffèrent. L’image précédente distingue cette paire, avec seulement 31 répétitions encore comparables sur la trace. Tester dans l’ordre le présent seul, la dernière transition, puis une mémoire mise à jour par événement. Mesurer sur des épisodes réservés les erreurs **et** la part de cas où le moteur ose prédire. Ajouter l’historique complet rendrait chaque situation presque unique.

Réutiliser [les épisodes](../../../../src/sic/algebra/episodes.ts), [les propriétés temporelles](../../../../src/sic/algebra/context.ts), [les horloges](../../../../src/sic/algebra/event-clocks.ts) et [la confrontation au retour](../../../../src/sic/algebra/alternatives.ts). Ajouter une mémoire explicitement attachée à chaque loi. Fusionner deux états seulement si leurs conséquences sont équivalentes sur les suites étudiées. Garder la limite de cette équivalence.

### 2 · Remonter du but à la première condition incertaine

Partir d’un but vérifiable, en signalant s’il est seulement supposé. Pour chaque fait requis, chercher les actions qui le produisent **ou** les procédures qui le réalisent. Chaque possibilité exige **toutes** ses conditions. Pour une action déterministe sans effet conditionnel qui produit un fait utile et ne détruit aucun autre fait requis, la régression s’écrit

~~~text
besoins avant a = (besoins après a moins effets ajoutés par a) ∪ préconditions de a
~~~

Avec effets conditionnels, séparer les cas et vérifier chaque suite vers l’avant. Distinguer **rendre p vrai** et **savoir si p est vrai**. Le lecteur renseigne sur le courant, il n’alimente rien. Mémoriser les couples besoins–états déjà examinés et couper les cycles qui reviennent sans ressource ou connaissance supplémentaire.

Sur [SS17](../models/M03.md), la porte s’ouvre quand B est occupée alors que A l’était déjà. « B suffit » et « A et B sont nécessaires » expliquent ce retour. Chercher d’abord si le trajet peut préserver A. Si libérer A est indispensable, comparer les suites prédites. Un essai réversible où B est seule, depuis un état comparable avant ouverture, pourrait les séparer. Retirer A après ouverture testerait aussi la persistance de l’ouverture. Ces deux expériences répondent à des questions différentes.

Étendre [les prérequis](../../../../src/sic/inner-voice-prerequisite.ts) et [la comparaison des suites](../../../../src/sic/inner-voice-continuations.ts) par ce graphe de besoins. Alimenter [le planificateur conditionnel](../../../../src/sic/algebra/contingent.ts) avec les actions pertinentes. Regrouper les mondes par retour visible avant chaque choix. Vérifier qu’un filtrage trop strict n’élimine pas une préparation indirecte en le comparant à une recherche sans filtre sur de petits cas.

### 3 · Inventer un concept qui explique une erreur

Déclencher cette recherche si des situations identiques dans le vocabulaire actuel donnent des résultats opposés, ou si tous les modèles échouent. S’il reste deux lois crédibles qui conseillent des gestes différents, privilégier d’abord un essai capable de les distinguer.

1. Extraire une paire en désaccord et des exemples où l’explication actuelle fonctionne. Conserver uniquement l’information disponible avant la décision.
2. Énumérer par complexité croissante de petites expressions typées. Sélectionner un événement, projeter un rôle, comparer deux valeurs, tester une existence ou compter depuis un changement. Exemple de concept plus riche à rechercher sur grille, « cet objet a-t-il touché ce support depuis son dernier déplacement ? »
3. Regrouper les expressions identiques sur les exemples en gardant leurs variantes pour les futurs désaccords. Donner la priorité aux plus courtes qui corrigent l’erreur sans casser les cas déjà expliqués. Rejeter les raccourcis fondés sur le nom du jeu, l’identité brute ou une information future.
4. Figer la définition. Prédire sur d’autres épisodes puis, quand c’est possible, faire varier la propriété en maintenant les autres conditions. Une propriété prédictive devient utilisable pour anticiper. Prétendre qu’elle permet de produire un effet demande ce contrôle supplémentaire. Conserver les contre-exemples et les conditions de validité.

Brancher l’énumérateur sur [les contrastes](../../../../src/sic/algebra/contrasts.ts), [l’induction](../../../../src/sic/algebra/conditions.ts) et [les exceptions](../../../../src/sic/algebra/exceptions.ts). L’essai n’implémente qu’une petite grammaire de comparaisons. Le changement de noms teste une invariance limitée.

### 4 · Décider quand réfléchir davantage

Comparer les options sur le même ensemble de mondes et avec le même budget. Exclure les violations d’acquis obligatoires. Séparer les branches inconnues, la couverture du but et le coût maximal incluant préparation, essai, remise en état et fin du trajet. Pour deux options entièrement évaluées, reprendre [`valueInformation`](../../../../src/sic/inner-voice-information.ts).

~~~text
gain = (mondes couverts avec essai − mondes couverts sans essai,
        coût sans essai − coût avec essai)
~~~

Pour X, le meilleur envoi fixé à l’avance couvre 1 loi sur 2 en un geste. La politique avec mesure couvre 2 sur 2 en trois gestes. Gain **(+1, −2)**. Avec le relais, le gain de l’enquête devient **(0, −1)**. La couverture prime, puis l’économie. Deux lois compatibles ne valent pas deux probabilités égales. Normaliser les variantes redondantes avant de compter. Toujours préciser les hypothèses sur lesquelles porte la garantie.

La métacognition doit aussi gérer le coût du calcul lui-même. Prévoir un plafond de nœuds et de temps distinct du nombre de gestes. Si un plan sûr est déjà disponible, approfondir seulement une piste qui peut encore faire mieux. Si une information manque, consulter d’abord la mémoire. Si un test peut changer la décision et laisse le temps de terminer, le chiffrer. Si une recherche est coupée, conserver sa frontière et sa borne optimiste. Si la lecture est fiable et toutes les explications démenties, demander un nouveau concept. Journaliser le motif d’arrêt et comparer ensuite bénéfice prévu et obtenu. Réutiliser `compareSearchAccess` pour identifier ce que la recherche rend accessible.

## Ordre du chantier et preuves à exiger

| Lot | Modification limitée | Preuve attendue avant extension |
|---|---|---|
| C0 · Observer | Reconstituer le premier blocage sur SS17 L1, SS12 L2 et SS20 L1 en lecture seule. | Traces natives inchangées. Localiser si le fait manque, si le trajet manque ou si le classement l’écarte. |
| C1 · Mémoriser | Faire vivre deux hypothèses contradictoires avec leurs états et leurs preuves. | Même image, histoires différentes. Retour absent, tardif, réfutant tous les modèles ou changement de niveau correctement traités. |
| C2 · Planifier | Sur SS17, remonter d’un trajet jusqu’à la condition litigieuse. Comparer maintien des deux contacts, test et détour. | Une première décision différente, un retour prédit et une suite encore faisable. Si la porte ne bloque aucun trajet, changer de prérequis. |
| C3 · Enrichir | Induire une propriété manquante depuis les contradictions restantes. | Amélioration hors apprentissage à couverture comparable. Vérifier par retrait qu’elle modifie le plan. |
| C4 · Arbitrer | Donner à l’agent un budget de réflexion et une règle d’arrêt. | Éviter les essais inutiles et conserver les essais décisifs. Sur SS12 L2, exiger un effet exploitable après contact. |
| C5 · Qualifier | Comparer moteur figé, priorité simple et coopération complète. Retirer les capacités une par une puis par paires. | À départ L1 et budgets identiques, obtenir un crédit supplémentaire attribuable. Contrôler les 203 acquis locaux et une famille réservée avant toute conclusion de transfert. |

Sur [SS12 L2](../models/M06.md), passer de 188 à 45 clics et obtenir six changements visibles en vingt essais supplémentaires n’a apporté aucun crédit de plus. C’est le garde-fou du chantier. Pour chaque divergence, conserver le coût du calcul, les gestes, les acquis perdus, le premier fait effectivement obtenu, la suite utilisée et le verdict du jeu. Si une simple priorité obtient le même résultat à moindre coût, la conserver.

**Premier livrable recommandé.** Une seule décision de SS17 expliquée du but au retour, avec l’alternative qu’aurait choisie le moteur actuel. Si les deux lois conduisent toujours au même choix, ce désaccord peut attendre. C’est aussi une réussite de la métacognition, distincte d’une victoire en jeu.
