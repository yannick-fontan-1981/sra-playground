# Chantier SIC — généraliser les stratégies de composition à partir des explications

**Date : 9 décembre 2026 — fuseau utilisateur UTC−03.**  
**Statut : cadrage opérationnel et premières analyses documentaires terminés ; aucune nouvelle capacité de transfert revendiquée.**  
**Dépôt :** [yannick-fontan-1981/sra-playground](https://github.com/yannick-fontan-1981/sra-playground).  
**Branche source examinée :** codex/sic-choice-rationale-109.  
**Commit de l’état des lieux :** [bc698dc0d89f91a7d42d1fb9673ef296afe25836](https://github.com/yannick-fontan-1981/sra-playground/commit/bc698dc0d89f91a7d42d1fb9673ef296afe25836).  
**Branche de ce document :** docs/sic-generalisation-composition-20261209.

Ce document traduit la demande de Yannick : utiliser les explications dynamiques, précises et compréhensibles pour reconnaître des stratégies de composition communes, déterminer leurs conditions relationnelles, proposer de nouveaux domaines d’application et éprouver ces propositions dans de vrais jeux interactifs. Il contient un plan de travail et une analyse initiale du code et des témoins existants. Les étapes futures sont explicitement distinguées de ce qui a été effectivement lu ou mesuré.

## 1. Résultat recherché

Le résultat attendu est une stratégie de composition que SIC sait reconnaître, construire, exécuter et réviser dans des situations nouvelles. Une stratégie précise comment organiser plusieurs effets, sous-buts ou expériences en fonction de leurs dépendances. Elle peut modifier l’ordre des opérations, préparer un accès, préserver un acquis, organiser un relais, différer une action ou revoir un plan après une contradiction.

Les phrases anglaises rendent cette organisation intelligible. Leur structure, les faits et les critères dont elles proviennent permettent de proposer des abstractions. Les jeux servent à éprouver la validité et l’utilité de ces abstractions.

Une étape convaincante doit établir la chaîne suivante :

1. Une explication précise révèle une relation ou une limite identifiable.
2. La comparaison de deux épisodes permet de proposer une stratégie et ses conditions.
3. Un mécanisme commun peut reconnaître ces conditions à partir des observations et connaissances autorisées.
4. Des jeux nouveaux demandent une recomposition effective des opérations.
5. Les résultats permettent d’élargir, de restreindre, de scinder ou de rejeter le principe proposé.

Le partage d’une fonction de code, la ressemblance des phrases et la réussite de deux parcours connus ne suffisent pas à établir cette chaîne.

## 2. Décisions de cadrage issues de la demande

| Point | Décision du chantier | Conséquence pratique |
| --- | --- | --- |
| 1. Deux jeux proches par le raisonnement, différents graphiquement | Commencer par une paire de jeux existants ; documenter leur parenté relationnelle et leur différence visuelle. | FT09–KA59 est la paire candidate initiale ; DICO–LP85 fournit un témoin de calibration. La sélection reste révocable après l’analyse. |
| 2. Priorité à la stratégie de composition | Extraire les règles d’organisation des effets et obligations. | Une liste de primitives ou un scénario fixe ne suffit pas. Les nouvelles situations doivent pouvoir exiger un ordre ou des sous-buts différents. |
| 3. Conditions relationnelles | Décrire l’applicabilité par les rôles, relations, dépendances, incompatibilités et conditions temporelles. | Les noms de jeux, numéros de niveaux, couleurs absolues, coordonnées fixes et routes témoins restent des métadonnées de diagnostic, jamais des sélecteurs de comportement. |
| 4. De vrais jeux ARC-AGI-3 et des raccourcis contrôlés | Produire des jeux inédits jouables, multiétapes et compatibles avec les conditions d’interaction ARC-AGI-3 du projet. | Un moteur de règles indépendant fournit les observations et la victoire. La nécessité de la capacité visée est examinée séparément de la solvabilité. Ces jeux ne sont pas présentés comme des jeux officiels de l’organisateur. |
| 5. Expérimentation dans les causes d’échec | Diagnostiquer la capacité à concevoir, choisir, atteindre et interpréter une expérience discriminante. | Un échec de découverte ne doit pas être automatiquement classé comme échec de planification. |
| 6. Recherche de généralité | Autoriser extension, restriction justifiée, séparation de mécanismes, abstraction de rôles et recomposition. | Rapporter séparément élargissement de couverture, correction d’une règle trop large et coût d’utilisation. |

## 3. État des lieux vérifié et capacité à commencer maintenant

### 3.1 Corpus disponible

Le rapport de reçus E, consulté au commit d’état des lieux, conserve les résultats de la source figée **d634ed055be4d381f9fcf57d31f436cc0c84a3a8**, run **48378843208** :

- 109 jeux et 708 niveaux terminés ;
- 19 768 actions publiques et cinq récupérations ;
- 708 préfixes de niveau et 109 traces publiques intégrales identiques à la référence conservée ;
- 19 031 raisons composées et 737 raisons composées absentes ;
- un registre d’admission vide dans le gel E, distinct des admissions FT09 postérieures au gel.

Ces données proviennent du [rapport archivé de campagne E][e-audit]. Elles ne constituent pas une nouvelle exécution de ce chantier. Une raison composée n’est pas automatiquement une raison admise en blanc, ni une preuve de généralisation.

Lors de la lecture directe de GitHub Actions pour ce document, les 26 lots étaient réussis. Le job de continuité E **148572136077** s’est terminé avec succès le 9 décembre à **16:48:17 UTC−03** ; l’agrégation finale était encore en cours lors de cette lecture. Cet état est une observation de l’API, et ne réécrit pas le rapport archivé qui indiquait encore la continuité ouverte. [Run et jobs][e-run].

Les notes E disponibles dans le point de reprise concernent les rejeux natifs locaux FT09 et SPOR ; les 107 autres jeux conservent leur note historique C. Une note de clarté sur cinq n’est pas un score de généralisation. Voir le [point de reprise E][e-progress] et les [règles de qualification humaine][clarity].

### 3.2 Ce que l’on peut analyser immédiatement

| Travail | État | Limite |
| --- | --- | --- |
| Lire le code des producteurs, le langage de clauses et les conditions d’admission | Commencé et documenté dans ce fichier | L’audit est lié au commit bc698dc0. |
| Examiner les preuves de composition et les effets localement neutres ou défavorables | Premiers témoins FT09 et KA59 identifiés | Certains témoins détaillés sont des rejeux locaux historiques ; ils ne doivent pas être rebaptisés E. |
| Comparer les graphismes | Quatre images publiques C examinées, dont FT09 et KA59 | Une image de chaque jeu ne prouve pas l’indépendance des mécanismes. |
| Construire deux graphes relationnels d’épisodes | Prêt à commencer avec les sources citées | Il faut suivre chaque prémisse jusqu’à sa capture et sa consommation. |
| Rechercher une stratégie commune et des conditions d’application | Prêt comme analyse de candidats | La similarité d’un justificatif ne prouve pas un mécanisme commun de sélection. |
| Généraliser les conclusions à toute la cohorte | Pas établi | Les textes et leurs preuves demandent des revues ciblées ; la complétude du corpus ne vaut pas complétude de l’analyse. |
| Affirmer un nouveau transfert ou une nouvelle composition autonome | Pas établi | Nécessite des jeux nouveaux, des traces natives et les comparaisons décrites plus bas. |

**Décision : commencer les analyses poussées sur une paire maintenant.** Une revue éditoriale parfaite des 109 jeux n’est pas un préalable à cette première analyse. Pour chaque épisode choisi, il faut cependant revenir aux faits et au code, plutôt que prendre une phrase disponible comme une connaissance certifiée.

## 4. Sélection de la paire et première analyse effective

### 4.1 Paire candidate principale : FT09–KA59

| Dimension | FT09 | KA59 |
| --- | --- | --- |
| Présentation observée | Cellules colorées, petits motifs d’instruction et correspondances entre motifs et champ. | Pièces, ouverture, passages et séparations géométriques. |
| Témoin de composition | Au niveau 6, les actions 66, 71 et 72 sont décrites comme neutres pour le nombre immédiat de contraintes insatisfaites. | Au niveau 5, l’action 145 augmente une distance locale de 21 à 24 pixels. |
| Justification disponible | La combinaison complète satisfait les contraintes ; l’omission d’un effet laisse une contrainte insatisfaite. | Le détour contourne une séparation ; le suffixe choisi atteint l’ouverture et le même suffixe privé du geste termine ailleurs. |
| Expérimentation | L’action 63 teste un effet groupé ; 64 exploite le retour confirmé. | Les effets de déplacement, transfert et rythmes ont leurs mesures et conditions de réemploi. |
| Hypothèse commune | Accepter une neutralité ou une dégradation locale lorsque des dépendances établies et un suffixe admissible permettent d’accomplir les obligations finales. | Même hypothèse à examiner, avec des mécanismes géométriques et temporels différents. |

Sources : [revue FT09][ft09-review] et [première divergence KA59][ka59-review].

**Ce qui est établi :** les revues décrivent des contributions utiles sans amélioration immédiate du critère local, et les présentations publiques examinées diffèrent nettement.

**Ce qui reste une hypothèse :** un même mécanisme de composition peut reconnaître, sélectionner et réviser ces contributions dans les deux domaines.

**Limite essentielle :** supprimer un geste du suffixe déjà choisi démontre au mieux sa contribution à ce suffixe. Cela ne démontre ni sa nécessité dans toutes les solutions, ni l’optimalité du parcours, ni l’existence actuelle d’une stratégie générique de sélection. « Ce geste fait partie d’un plan gagnant » est une description trop faible pour constituer le principe recherché.

L’analyse doit identifier la condition produite ou préservée par le geste, l’opération qui la consomme, les alternatives considérées et les gardes qui rendent le suffixe admissible. Elle doit vérifier si ces relations ont guidé le choix ou ont été reconstruites sur le plan choisi.

### 4.2 Identité des témoins historiques

La revue FT09 décrit notamment un rejeu local à tête 5e72ec62, avec source modifiée et empreinte d’arbre **7c087ae0b844507239742b005c1b698cae9c126624bd70248ce6e315f6fd31b0**. L’épisode 63/64 expose les observations et confirmations utilisées. Le document de revue reste historique, même lorsqu’il est lu depuis bc698dc0.

Le témoin KA59 détaillé dans [ka59-local-acceptance.json][ka59-local] indique :

- tête source 0ca02038aabdb99708f95fb95558181d6b6987f4 ;
- source modifiée : true ;
- empreinte d’arbre **3589b697cbd0c81c8fca0714668a9024cac73ebc0e0fc2492db11375f3e1f531** ;
- action 145, niveau 5, critère **contacts.detour_for_complete_fitting_route** ;
- observation de décision finissant par **epoch:5:revision:145:frame:f7ed603725c01899**.

La comparaison des trajectoires E avec la référence ne transfère pas automatiquement les certificats ni la revue éditoriale de ces témoins sur E. Les analyses s’appuient d’abord sur ces références comme points d’entrée ; les décisions retenues pour une qualification doivent ensuite être liées à leur source native exacte.

### 4.3 Témoin de calibration : DICO–LP85

La [revue des choix de portée][scope-review] décrit un traitement déjà partiellement commun : **sic_subset_experiment**, avec 71 décisions historiques DICO et 35 LP85 ; LP85 apporte aussi 35 décisions de **sic_learn_scope_effects**.

Le rapprochement porte sur : acquérir le rôle d’un contrôle, accéder à un groupe utile, choisir un test qui distingue des hypothèses, conserver les candidats compatibles et confirmer. Cette paire est utile pour vérifier que l’analyse retrouve un mécanisme commun réel et distingue expérimentation et application.

Les images publiques examinées montrent des lampes/circuits groupés dans DICO et une autre géométrie de cellules et contrôles dans LP85. Sa redescription ne sera pas comptée comme une nouvelle généralisation : une partie de la factorisation existe déjà.

M0R0–KA59 reste une autre piste sur maintien d’appui et préparation de contact. Son alignement relationnel et la différence visuelle de M0R0 ne sont pas établis par cette lecture ; cette paire n’est pas retenue comme premier pilote.

### 4.4 Provenance de l’inspection visuelle

Les matrices et palettes ont été lues dans les fixtures publiques, puis affichées au plus proche, sans nouvelle exécution :

| Jeu | Fixture | Épisode public |
| --- | --- | --- |
| FT09 | tests/fixtures/sic-field-prefix-public.json.gz | L1, séquence 3 |
| KA59 | tests/fixtures/sic-contact-prefix-public.json.gz | L5, séquence 142 |
| DICO | tests/fixtures/sic-scope-choice-public.json.gz | L1, séquence 1 |
| LP85 | tests/fixtures/sic-scope-choice-public.json.gz | L8, séquence 108 |

Les fixtures portent la source C **71ad8b32…**. Ce sont des témoins graphiques historiques, pas des captures E ni un test de transfert.

## 5. Objet à extraire : une stratégie de composition conditionnelle

L’unité d’analyse est un épisode comprenant plusieurs décisions et retours. Elle doit être assez longue pour exposer une dépendance et sa consommation, mais assez courte pour en vérifier les prémisses.

Le principe candidat comprend au minimum :

- **Rôles :** objets, acteurs, commandes, effets, ressources et buts concernés, avec leurs associations observées.
- **Relations d’applicabilité :** effet qui prépare une condition, condition requise par un autre effet, incompatibilité, accès, association de rôle et éventuelle dépendance temporelle.
- **Obligations :** ce qui doit être obtenu, maintenu, consommé, protégé, restauré ou libéré.
- **Stratégie de composition :** comment choisir un ordre, intercaler une expérience, réserver une ressource, réutiliser un effet ou changer de plan.
- **Alternatives :** voies ou supports admissibles, critères réels de choix et informations manquantes.
- **Conditions de fin :** retours qui confirment l’acquisition, l’utilisation ou la libération d’une obligation.
- **Révision :** observations qui invalident une relation, une association ou la composition retenue.
- **Portée :** domaine proposé, témoins effectifs, contre-exemples et inconnues.
- **Coûts :** actions, calcul, temps actif et coût des expériences.

Les types d’objets et les apparences peuvent devenir variables lorsque leurs rôles le permettent. Une couleur peut néanmoins porter une information dans un jeu ; elle ne doit être effacée qu’après avoir distingué sa valeur absolue de la relation qu’elle signale. Les coordonnées peuvent identifier les faits d’un épisode sans devenir des constantes de la stratégie.

Les relations sont traitées avec trois états : **établies dans le modèle courant, contredites, inconnues**. L’absence d’information ne devient pas une preuve de négation. Une relation vraie mais inaccessible aux observations ne constitue pas une condition opérationnelle utilisable par SIC.

### 5.1 Différence avec une séquence fixe

Une routine « préparer, traverser, libérer » ne démontre pas une composition nouvelle. Le même principe doit pouvoir produire, selon les relations :

- un relais avant la traversée ;
- deux traversées avant la libération ;
- une expérience avant de décider si le maintien est nécessaire ;
- une autre voie si le maintien détruit un acquis ;
- une libération immédiate après confirmation d’un accès désormais permanent.

Le graphe de dépendances et les retours doivent déterminer l’organisation. Une séquence témoin ne doit pas servir de solution cachée.

### 5.2 Séparer quatre niveaux de preuve

1. **Phrase intelligible :** un humain comprend le pourquoi, le comment, le lieu et le moment pertinents.
2. **Justification fidèle :** les faits et critères antérieurs sont liés à la décision.
3. **Analyse du plan :** une propriété du parcours est reconstruite et vérifiée, avec son statut d’analyse.
4. **Stratégie opérationnelle :** le moteur reconnaît les relations et s’en sert pour construire une nouvelle composition.

Les quatre niveaux ont une valeur. Aucun ne donne automatiquement le crédit du suivant. Le schéma linguistique des clauses aide à lire les relations ; il ne remplace pas leur représentation ni leur consommation dans le moteur.

## 6. Protocole d’analyse et d’extraction

### Étape 1 — Choisir deux épisodes comparables

Dans la paire FT09–KA59, sélectionner un épisode de préparation ou de recul local et ses retours. Conserver les préfixes nécessaires à l’acquisition des effets ; ne pas examiner un état tardif comme si le moteur disposait de connaissances innées.

Documenter le SHA ou l’empreinte de source, les références natives, les observations antérieures, le but courant, les commandes et les budgets. Conserver les anciennes formulations et les phrases dynamiques comme deux sources de questions ; revenir aux faits pour trancher.

**Sortie :** deux épisodes lisibles et deux graphes relationnels vérifiables.

### Étape 2 — Aligner les relations et les obligations

Comparer les rôles et les relations, même si les objets et commandes diffèrent. Distinguer :

- une même structure avec des instances différentes ;
- une structure plus générale dont les deux épisodes sont des spécialisations ;
- une ressemblance de formulation sans correspondance de calcul ;
- des informations manquantes empêchant la comparaison.

Une factorisation doit conserver l’identité des variables partagées, les préconditions, les effets secondaires et les gardes. Si les stratégies sont différentes, préserver cette différence au lieu de forcer une abstraction.

**Sortie :** une proposition de principe ou un rejet documenté de la paire.

### Étape 3 — Déterminer une frontière candidate

À partir de la justification, classer les caractéristiques :

- paramètres probablement variables ;
- conditions nécessaires à la justification retenue ;
- conditions suffisantes connues dans le modèle ;
- contraintes peut-être trop fortes ;
- hypothèses concurrentes encore compatibles avec les épisodes.

La flexibilité maximale guide les propositions. L’acceptation repose sur les connaissances et expériences disponibles. Plusieurs principes peuvent rester en concurrence.

Remonter depuis l’effet visé pour déterminer ce que la composition doit garantir. La condition résultante doit être évaluable depuis les pixels, commandes et connaissances acquises. « Choisir le bon plan » n’est pas une condition opérationnelle.

**Sortie :** un domaine proposé, ses justifications et les questions qui détermineraient sa frontière.

### Étape 4 — Construire les jeux et contre-épreuves

Créer des jeux complets selon la section 7. Séparer variation visuelle, variation relationnelle, découverte des effets et composition nouvelle. Conserver une réserve indépendante de structures et de combinaisons, non utilisée pour les corrections.

**Sortie :** jeux de développement, jeux de réserve, manifeste d’évaluation et contrôle des raccourcis.

### Étape 5 — Comparer et diagnostiquer

Figer référence et candidate. Exécuter depuis L1 avec les observations et budgets prévus. Comparer victoires, coûts, expériences, premières décisions divergentes, obligations conservées et invalidations.

Appliquer la taxonomie de la section 8. Les diagnostics avec information privilégiée sont séparés du score principal.

**Sortie :** bilan causal de gains, pertes et limites.

### Étape 6 — Décider de l’évolution du principe

Un résultat peut conduire à élargir le domaine, restaurer une condition oubliée, remplacer une contrainte trop particulière, séparer deux mécanismes ou abandonner une abstraction.

Une restriction correcte augmente la justesse de l’application sans nécessairement augmenter la couverture. Le rapport doit conserver cette distinction.

**Sortie :** principe révisé, témoins conservés, contre-exemples, décision de poursuite et prochaine question précise.

## 7. Cahier des charges des nouveaux jeux

### 7.1 Des jeux interactifs complets

Les nouveaux jeux doivent être exécutables manuellement et par l’agent avec le même adaptateur public que les jeux du projet. Ils disposent d’un état initial, de transitions, d’observations graphiques, de commandes, de niveaux cohérents et d’un verdict terminal fourni par le moteur de règles.

Le parcours doit permettre d’acquérir les informations pertinentes avant d’exiger une composition nouvelle. Une phase d’apprentissage peut être intégrée aux premiers niveaux ; les relations apprises restent utilisables ensuite selon le contrat de mémoire prévu.

Le moteur ne reçoit ni solution, ni script de réussite, ni état interne, ni identifiant lui permettant de sélectionner un traitement spécifique. L’objectif et les mécanismes doivent pouvoir être inférés avec les informations publiques. Le test ne doit pas exiger de distinguer des mondes sans expérience accessible permettant de les départager.

Les micro-tests et scènes synthétiques restent utiles au développement. La qualification du transfert s’effectue sur les jeux complets et leurs parcours chronologiques.

### 7.2 Croiser apparence et structure de composition

| Présentation | Dépendances déjà connues | Dépendances recomposées |
| --- | --- | --- |
| Aspect familier | Contrôle de conservation du comportement. | Test de recomposition, avec perception moins perturbée. |
| Aspect différent | Test de reconnaissance des rôles et de réemploi. | Test conjoint de transfert des rôles et de composition nouvelle. |

Deux jeux ayant le même graphe sous deux apparences différentes peuvent établir un transfert de perception et de rôles. Une nouvelle capacité de composition demande aussi une variation d’ordre, de dépendance, de maintien, de conflit, d’effet secondaire ou de condition de fin.

Les variations d’aspect doivent conserver les informations nécessaires pour reconnaître les rôles ; une suppression d’indice est une variation informationnelle à mesurer séparément.

### 7.3 Variation de l’information et des expériences

Pour une même structure, prévoir des cas où :

- l’effet a déjà été acquis dans les niveaux précédents ;
- deux hypothèses d’effet restent possibles ;
- une expérience accessible les départage ;
- l’expérience demande elle-même un accès ou une préparation ;
- un effet retardé peut être confondu avec celui de la commande suivante ;
- un résultat contredit une association et exige une révision ciblée.

La comparaison entre ces cas aide à déterminer si le blocage vient de la composition ou de l’acquisition des relations.

### 7.4 Contrôle des raccourcis

Le contrôle porte sur la nécessité de la capacité évaluée, pas sur l’obligation de suivre une solution écrite par le concepteur.

Pour chaque jeu, rechercher notamment :

- une sortie atteignable sans remplir la dépendance visée ;
- un succès par commandes répétées ou une exploration triviale dans le budget ;
- un effet secondaire qui contourne toutes les obligations ;
- un indice graphique ou identifiant qui encode directement la solution ;
- une faille de compteur, de changement de niveau, de reset ou de verdict ;
- une solution qui réussit sans acquérir une information supposée indispensable.

Dans les petites arènes finies, une exploration exhaustive du moteur de règles peut établir qu’aucun parcours gagnant ne contourne une obligation, pour un ensemble d’actions et une borne explicitement déclarés. Dans les autres cas, consigner les recherches alternatives, leurs budgets et ce qui reste non exclu. Une recherche interrompue ne prouve pas l’absence de raccourci.

Une solution alternative valide compte comme victoire. Si elle évite la capacité étudiée, elle réduit la valeur du jeu pour cette mesure ; on corrige le jeu pour une campagne future, sans nier rétroactivement la victoire.

Même un jeu sans contournement de l’obligation ne prouve pas à lui seul que le moteur a raisonné comme prévu : une recherche aveugle peut retrouver un parcours. Les traces, les contre-épreuves et l’ablation du mécanisme sont nécessaires pour attribuer le gain.

### 7.5 Solvabilité et indépendance

Le moteur de règles et son verdict doivent être indépendants du principe proposé par SIC. Le générateur peut connaître les règles pour construire et vérifier les mondes ; ces informations restent hors des entrées de l’agent.

Vérifier séparément :

- l’existence d’un parcours gagnant ;
- la possibilité d’acquérir les informations nécessaires ;
- la faisabilité dans le budget annoncé ;
- l’absence de contournement détecté de l’obligation ciblée.

Un parcours humain ou une solution de référence aide à calibrer le niveau. Il ne suffit pas à prouver que toutes les hypothèses sont identifiables ni que le moteur dispose d’un accès raisonnable à l’information.

Fixer les budgets avant la comparaison, compter les sélections, expériences, retours, Undo et Reset, et conserver les échecs. Les seuils existants du projet restent applicables tant qu’un changement n’est pas explicitement décidé et comparé.

## 8. Taxonomie des échecs, avec expérimentation explicite

| Cause candidate | Question de diagnostic | Observation utile |
| --- | --- | --- |
| Perception ou association | Les objets et rôles pertinents ont-ils été reconnus ? | Première association absente, ambiguë ou contradictoire. |
| Découverte du but | Le moteur a-t-il identifié une condition de réussite plausible ? | Hypothèses de but et retours officiels disponibles. |
| Modèle d’effet | A-t-il correctement interprété les interactions déjà effectuées ? | Prévision avant commande et retour qui la confirme ou la contredit. |
| Conception d’expérience | Sait-il proposer un geste dont les issues sépareraient les hypothèses ? | Hypothèses concurrentes, issues attendues et différence informative. |
| Accès à l’expérience | Peut-il atteindre le sujet, la zone ou la configuration nécessaire ? | Préparation accessible, coût, garde, interaction effectivement exécutée. |
| Sélection d’expérience | Choisit-il une expérience utile parmi celles accessibles ? | Priorité, répétitions inutiles, budget restant et valeur de la distinction. |
| Exploitation du retour | La nouvelle information modifie-t-elle le modèle ou le plan ? | Hypothèse éliminée, association révisée, décision suivante. |
| Reconnaissance du principe | Les relations satisfont-elles ses conditions d’application ? | Conditions évaluées comme vraies, fausses ou inconnues. |
| Composition | Le moteur organise-t-il les sous-buts, ressources et effets correctement ? | Premier conflit, maintien perdu, libération prématurée ou ordre inadmissible. |
| Exécution et continuité | Le plan valide est-il correctement exécuté et interrompu si nécessaire ? | Tickets natifs, gardes, clôtures et effets physiques. |
| Budget ou instrument | La recherche est-elle coupée, ou le cas mal spécifié ? | Limite atteinte, information non identifiable, verdict incohérent, raccourci. |

Un même échec peut avoir plusieurs causes. Distinguer la première divergence observée de l’explication causale finalement étayée.

### Diagnostics contrôlés

Sur des cas de développement, on peut :

- fournir une représentation relationnelle correcte pour isoler la composition ;
- fournir les effets pertinents pour isoler la planification de leur acquisition ;
- imposer une expérience informative, puis laisser le moteur interpréter son retour ;
- conserver les effets mais retirer la stratégie de composition candidate ;
- retirer une prémisse déterminante et observer si la justification ou le comportement concerné devient inadmissible.

Ces conditions utilisent des informations ou interventions supplémentaires. Elles ne reçoivent aucun crédit dans le score principal. Un cas de réserve dont les détails sont révélés pour diagnostic est retiré de cette réserve.

Le retrait d’une prémisse n’a pas à changer toute commande si une autre justification indépendante reste suffisante. Le contrôle doit viser la conclusion réellement dépendante de cette prémisse.

## 9. Critères de réussite et décisions d’arrêt

La qualification du premier principe exige :

1. Deux épisodes sources correctement liés aux connaissances disponibles avant les décisions.
2. Une correspondance relationnelle vérifiée, avec différences conservées.
3. Des conditions d’application reconnaissables par le moteur.
4. Une implémentation commune dont la sélection n’utilise pas l’identité des jeux.
5. Une adaptation à au moins une modification de composition, au-delà de l’apparence.
6. Un traitement approprié d’un cas ambigu et d’un cas contradictoire.
7. Des parcours natifs depuis L1 et des résultats dans les budgets prévus.
8. Une absence de régression sur le périmètre protégé et la continuité SIC.
9. Une explication intelligible du changement, liée aux opérations réellement exécutées.
10. Un bilan séparant les réussites, les coûts, les diagnostics et la portée de la preuve.

Les seuils numériques de la réserve sont fixés avant son ouverture. Les deux jeux initiaux donnent une analyse de cas, pas une estimation statistique de généralité universelle.

Réviser ou arrêter le lot si :

- les deux épisodes partagent seulement un récit ou un suffixe gagnant ;
- la nouvelle condition reste impossible à reconnaître depuis les entrées autorisées ;
- les jeux n’exigent pas la capacité ciblée ;
- les observations ne permettent pas d’acquérir l’information dans le budget ;
- le gain ne survit pas à des variantes indépendantes ;
- le coût ou les régressions rendent l’abstraction inutilisable.

Un rejet de paire, une condition restrictive découverte ou un principe scindé est un résultat de recherche exploitable. Ne pas prolonger automatiquement le chantier par une nouvelle architecture.

## 10. Plan d’exécution et livrables limités

| Lot | Travail | Livrable | Condition de sortie |
| --- | --- | --- | --- |
| A — Analyse de paire | Lire les épisodes FT09/KA59, reconstruire les dépendances, distinguer critère de choix et analyse du suffixe. | Revue de paire et deux graphes liés aux traces. | Principe candidat précis, rejet motivé ou données manquantes nommées. |
| B — Conditions et reconnaissance | Définir les rôles, gardes, obligations, incertitudes et conditions de réemploi. Rechercher le mécanisme commun existant avant d’ajouter du code. | Une fiche de principe et un adaptateur minimal vers les structures existantes. | Conditions opérationnelles et expériences discriminantes identifiées. |
| C — Jeux | Créer deux présentations de développement et des recompositions, puis une réserve indépendante. Vérifier les raccourcis et l’information accessible. | Jeux exécutables, manifeste et rapport de validité. | Jeux jouables, nécessaires à la mesure et budgets figés. |
| D — Moteur et diagnostic | Modifier seulement le mécanisme justifié par les constats ; comparer référence, candidate et condition privée du mécanisme. | Traces natives et bilan des causes d’échec. | Gain ou absence de gain établi dans le périmètre annoncé. |
| E — Intégration | Vérifier continuité, régressions, généricité et qualité des explications ; conserver les limites. | Commit intégré et bilan de transfert. | Résultat suffisamment vérifié pour la décision suivante. |

Les noms de fichiers futurs sont décidés au moment des premiers livrables. Réutiliser les journaux, références et outils de comparaison existants ; éviter de reproduire le registre éditorial dans un second registre généraliste.

### Priorité immédiate

Effectuer le lot A sur le recul local FT09/KA59 et utiliser DICO/LP85 pour vérifier la capacité de la méthode à retrouver une expérimentation déjà partagée. Ne pas créer immédiatement une grande collection de jeux ni une nouvelle couche universelle.

Les travaux de qualification des phrases sur les 109 jeux peuvent continuer parallèlement. L’analyse de généralisation consomme des épisodes sourcés et signale leurs lacunes ; elle ne modifie pas rétroactivement les admissions ni les résultats de campagne.

## 11. Respect des contrats existants

Les [règles du dépôt][agents] restent applicables :

- GitHub est la source durable ; commits petits et poussés régulièrement.
- Toute grande campagne SIC complète se déroule sur GitHub Actions, sur un SHA figé, avec lots équilibrés et résultats vérifiés.
- Les parcours partent de L1, conservent les connaissances et utilisent les budgets prévus.
- Une décision peut exposer un préfixe justifié d’au plus 16 commandes ; chaque retour vérifie les prémisses et une contradiction interrompt la série.
- Toute modification du moteur, du pack ou de l’arbitrage exige le contrôle test:sic-continuity avant intégration.
- Les preuves de généricité doivent inclure des transferts distincts, une ambiguïté et une contradiction.
- Les réserves existantes ne deviennent pas des données de développement. Le présent pilote n’ouvre pas SS10–SS25 ; la présence de SS10 dans un contrôle externe de continuité ne l’autorise pas comme source d’abstraction.
- Aucune relivraison du site n’est impliquée par ce document seul. Les futures modifications destinées à un essai suivent la chaîne de publication et de vérification définie dans AGENTS.md.

## 12. Audit du moteur de grammaire et de construction anglaise

### 12.1 Mesure de taille

Mesure au commit **bc698dc0d89f91a7d42d1fb9673ef296afe25836**. Les lignes comprennent commentaires et lignes vides. Les octets sont ceux des sources UTF-8, vérifiés contre les blobs Git. Il ne s’agit ni du bundle distribué, ni de la mémoire occupée, ni d’un profil de vitesse.

| Périmètre | Fichiers | Lignes source | Octets |
| --- | ---: | ---: | ---: |
| Cœur anglais : reasoning-english.ts | 1 | 396 | 34 294 |
| Projection faits/retours : resolution-reasoning.ts | 1 | 454 | 33 610 |
| Rendu lié aux certificats : resolution-language-en.ts | 1 | 62 | 3 761 |
| Producteurs, attentes et certificat : choice-*.ts | 28 | 6 289 | 592 556 |
| Admission et héritage : resolution-explanation-migration.ts | 1 | 136 | 8 459 |
| Historique et présentation : resolution-summary.ts | 1 | 737 | 50 573 |
| **Périmètre explicite ci-dessus** | **33** | **8 074** | **723 253** |

Le registre généré **src/sic/choice-rationale-reviewed.json** ajoute **483 971 octets**, hors de ce total. Les tests, scripts d’audit, moteurs de perception et autres composants SIC sont également hors du total. Le module native-resolution.ts couvre la capture native et beaucoup d’autres responsabilités ; ses 2 334 lignes et 160 553 octets ne sont pas ajoutés artificiellement au seul moteur de texte.

La mesure est reproductible en comptant les cinq fichiers explicitement nommés et les 28 fichiers src/sic/choice-*.ts à ce SHA. Le cœur anglais correspond au blob **837b61158a68ce54781218d3f161c51d90bbc96f**.

**Conclusion de taille :** le cœur grammatical est compact ; la couche d’explication complète est substantielle. Environ 82 % des octets du périmètre mesuré appartiennent aux producteurs choice-*.ts. La complexité principale est la sélection du contenu et de ses justifications par famille.

### 12.2 Construction réellement présente

Le [cœur anglais][grammar] contient :

- 376 entrées nominales et 152 verbes avec formes enregistrées ;
- neuf catégories de termes : nom, couleur, commande, référence, position, quantité, expression fixe limitée, liste et paire ;
- cinq catégories de clauses : action, suite de phrases, comparaison, test et lien ;
- dix connecteurs : because, when, while, and, or, so, to, but, if, although ;
- présent, passé, modaux, négation, accords, articles, prépositions, positions relatives et compléments ;
- des termes et clauses récursifs, réalisés par renderTerm, renderClause et renderSentence.

Les producteurs assemblent réellement des termes, actions, comparaisons et liens selon les faits. L’anglais est contrôlé, à lexique explicite. La génération examinée n’utilise pas de LLM ni de bibliothèque externe de traitement du langage ; package.json ne déclare que TypeScript et Vite comme dépendances de développement.

Cette composition reste alimentée par des branches métier écrites à la main. Le système ne découvre pas automatiquement la phrase pertinente à partir d’un graphe causal universel.

### 12.3 Séparation des responsabilités observée

1. Les producteurs choice-*.ts construisent une justification structurée à partir de leurs faits.
2. [choice-rationale.ts][capture] conserve critère, faits, preuves, clause, but, attente, contexte de capture et continuation ; la capture contrôle notamment les références étrangères ou futures.
3. [resolution-reasoning.ts][projection] projette les retours vers les observations et sépare les canaux.
4. Le cœur anglais réalise la phrase.
5. [resolution-explanation-migration.ts][admission] et le registre éditorial décident, par canal, de l’admission ou du maintien de l’héritage orange.
6. resolution-summary.ts organise l’historique présenté.

Cette séparation est une base utile. Le renderer ne sélectionne pas les actions. La qualité grammaticale, la fidélité et l’admission éditoriale restent des questions distinctes.

### 12.4 Limites et dette à surveiller

- L’AST est principalement linguistique. Il ne représente pas à lui seul les obligations quantifiées, les variables liées, les intervalles de validité et leurs preuves.
- Le connecteur entre clauses **until** n’existe pas dans l’union actuelle des liens ; le mot existe seulement parmi les prépositions attachant un terme. Une obligation « maintenir jusqu’à événement » doit donc être examinée au niveau sémantique, puis rendue avec une construction adéquate.
- Le renderer assemble les liens récursivement sans planification générale du discours, hiérarchisation des informations ni gestion complète des répétitions.
- Les expressions it/them sont des éléments de surface ; ce noyau ne comporte pas de suivi conversationnel général de leurs antécédents.
- Le lexique, les formes et la validation sont dans le même fichier. Sa longueur reste modeste mais certaines lignes sont très denses.
- La validation de forme ne prouve ni la justesse du raisonnement ni une rédaction claire. Certains champs sont davantage contraints par TypeScript que par la validation exécutée sur un objet reçu.
- Les grands producteurs contiennent des branches spécialisées : choice-route-rationales.ts compte 696 lignes / 70 671 octets ; choice-structure-rationales.ts, 541 lignes / 51 090 octets. C’est un point d’entrée pour rechercher des structures communes, pas un motif suffisant pour lancer une refonte générale.
- Les adaptateurs de couleurs et de commandes relient encore le cœur au domaine des jeux. Une réutilisation hors SRA demanderait d’isoler proprement ces dépendances.

Pour ce chantier, lire conjointement les clauses, les faits, les critères et les relations réellement consommées. Une normalisation des phrases seule perdrait des différences importantes.

## 13. Évolution possible vers un interlocuteur SRA

### 13.1 Extension raisonnable : questions sur les épisodes

Le socle actuel pourrait servir à un interlocuteur spécialisé répondant à :

- Pourquoi cette action a-t-elle été choisie ?
- Quelle expérience a établi cet effet ?
- Qu’est-ce que le moteur attendait ?
- Quel retour a contredit cette hypothèse ?
- Quelle condition du plan devait rester vraie ?
- Que sait-on réellement de cette autre possibilité ?

Les références, certificats, retours et le générateur fournissent des briques utiles. Une réponse sur une alternative doit désigner une alternative effectivement examinée ou annoncer une nouvelle analyse ; elle ne doit pas inventer une comparaison antérieure.

Il resterait à ajouter l’interprétation de la question, l’identification de l’épisode visé, la recherche dans les traces, le choix du contenu, l’état du dialogue, la résolution des références entre tours, les demandes de précision et l’expression des informations manquantes.

La voie proposée est :

1. recevoir une question et déterminer le sujet demandé ;
2. extraire les faits et justifications disponibles ;
3. construire une réponse structurée avec ses limites ;
4. utiliser le générateur anglais commun ;
5. conserver le contexte nécessaire au tour suivant.

Le mode d’interprétation de la question peut être choisi séparément : commandes guidées, analyse symbolique ou aide linguistique. Aucun de ces choix n’est implémenté par le présent document.

### 13.2 Portée de l’architecture actuelle

Aucune architecture conversationnelle complète ni engagement de feuille de route chatbot n’a été établi dans le périmètre lu. La conclusion est une **possibilité de réemploi**, pas l’affirmation qu’un chatbot était déjà prévu.

Un chatbot général demanderait aussi compréhension des entrées, connaissances, suivi de dialogue, recherche et planification des réponses. L’extension du lexique ne fournit pas ces capacités.

Préserver le cœur de réalisation, clarifier les données sémantiques et tester d’abord un dialogue limité aux épisodes SRA serait une progression raisonnable. Ce chantier conversationnel reste séparé du pilote de généralisation afin que son périmètre ne bloque pas l’expérience principale.

## 14. Bilan de cette remise et prochaine action

### Effectué

- Lecture des règles du dépôt et des rapports E au commit bc698dc0.
- Vérification ponctuelle du run E : lots et continuité réussis ; agrégation encore en cours à cette lecture.
- Analyse des témoins FT09 et KA59, avec conservation de leurs limites et identités historiques.
- Identification du témoin DICO–LP85 déjà partiellement factorisé.
- Inspection des quatre représentations publiques historiques.
- Audit de 33 modules de la couche d’explication, métriques des sources et examen de l’architecture grammaticale.
- Définition du protocole, des jeux, des diagnostics d’expérimentation et des critères de décision.

### Non effectué dans cette remise

- Aucun nouveau jeu de ce chantier créé ou exécuté.
- Aucune modification de l’apprentissage, de la composition ou de la grammaire.
- Aucun nouveau score de transfert ni admission éditoriale attribué.
- Aucun lot réservé ouvert, aucune campagne relancée, aucun site publié.

### Prochaine action recommandée

**Lot A : reconstruire et comparer les dépendances de FT09 L6 et KA59 L5, puis décider si l’acceptation d’un recul local peut devenir une stratégie de composition commune et opérationnelle.**

Le premier livrable doit nommer la condition préparée ou préservée, son consommateur, les gardes, les alternatives et l’expérience nécessaire lorsque ces relations sont incertaines. Il doit conclure par une proposition précise, un rejet de l’analogie ou la liste courte des preuves manquantes.

## 15. Références scientifiques et portée

- [Mitchell, Keller et Kedar-Cabelli — Explanation-Based Generalization: A Unifying View, 1986](https://link.springer.com/content/pdf/10.1023/A%3A1022691120807.pdf) : extraction de conditions suffisantes à partir d’une explication et exigence d’opérationnalité. La validité dépend des connaissances utilisées.
- [Plotkin — A Note on Inductive Generalization, 1970](https://webcms3.cse.unsw.edu.au/static/uploads/course/COMP3431/16s2/d16c590ce547157f3d267e60cfc50edae666cde2afae46d90a3848df1232c713/Machine_Intelligence_5_1970_Plotkin.pdf) : généralisation structurale commune à plusieurs expressions. Une factorisation n’est pas à elle seule une preuve sur le monde.
- [Wong et al. — Leveraging Language to Learn Program Abstractions and Search Heuristics, 2021](https://proceedings.mlr.press/v139/wong21a.html) : utilisation d’annotations langagières pour guider abstraction et recherche. Les annotations externes de cette méthode diffèrent des explications produites par SIC.
- [Solar-Lezama — Program Sketching](https://dspace.mit.edu/entities/publication/ba8c3c2f-ab29-4334-bcb1-abcb8da0f6a9) : boucle de proposition et validation par contre-exemples. Des jeux échantillonnés ne donnent pas les garanties d’un vérificateur exhaustif.

Ces travaux fournissent des idées méthodologiques. Ils ne valident ni le principe candidat FT09–KA59 ni l’architecture de généralisation future du SRA.

[e-audit]: https://github.com/yannick-fontan-1981/sra-playground/blob/bc698dc0d89f91a7d42d1fb9673ef296afe25836/docs/diagnostics/sic-choice-rationale-109/candidate-e-campaign-audit.md
[e-progress]: https://github.com/yannick-fontan-1981/sra-playground/blob/bc698dc0d89f91a7d42d1fb9673ef296afe25836/docs/diagnostics/sic-choice-rationale-109/candidate-e-progress.md
[e-run]: https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48378843208
[clarity]: https://github.com/yannick-fontan-1981/sra-playground/blob/bc698dc0d89f91a7d42d1fb9673ef296afe25836/docs/diagnostics/sic-choice-rationale-109/human-clarity-qualification.md
[ft09-review]: https://github.com/yannick-fontan-1981/sra-playground/blob/bc698dc0d89f91a7d42d1fb9673ef296afe25836/docs/diagnostics/sic-choice-rationale-109/ft09-source-review.md
[ka59-review]: https://github.com/yannick-fontan-1981/sra-playground/blob/bc698dc0d89f91a7d42d1fb9673ef296afe25836/docs/diagnostics/sic-choice-rationale-109/ka59-first-divergence.md
[ka59-local]: https://github.com/yannick-fontan-1981/sra-playground/blob/bc698dc0d89f91a7d42d1fb9673ef296afe25836/docs/diagnostics/sic-choice-rationale-109/ka59-local-acceptance.json
[scope-review]: https://github.com/yannick-fontan-1981/sra-playground/blob/bc698dc0d89f91a7d42d1fb9673ef296afe25836/docs/diagnostics/sic-choice-rationale-109/candidate-e-scope-source-review.md
[agents]: https://github.com/yannick-fontan-1981/sra-playground/blob/bc698dc0d89f91a7d42d1fb9673ef296afe25836/AGENTS.md
[grammar]: https://github.com/yannick-fontan-1981/sra-playground/blob/bc698dc0d89f91a7d42d1fb9673ef296afe25836/src/sic/reasoning-english.ts
[capture]: https://github.com/yannick-fontan-1981/sra-playground/blob/bc698dc0d89f91a7d42d1fb9673ef296afe25836/src/sic/choice-rationale.ts
[projection]: https://github.com/yannick-fontan-1981/sra-playground/blob/bc698dc0d89f91a7d42d1fb9673ef296afe25836/src/sic/resolution-reasoning.ts
[admission]: https://github.com/yannick-fontan-1981/sra-playground/blob/bc698dc0d89f91a7d42d1fb9673ef296afe25836/src/sic/resolution-explanation-migration.ts

