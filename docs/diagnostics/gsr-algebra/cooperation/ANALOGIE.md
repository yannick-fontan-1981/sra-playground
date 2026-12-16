# Se souvenir d’une solution ou se souvenir de la façon de chercher

**Proposition après C5, sans activation dans le solveur.** L’agent devrait pouvoir dire « j’ai déjà rencontré une dépendance de ce genre » et, même sans précédent de ce genre, « dans ce type d’impasse, telle méthode vaut souvent la peine ». La deuxième aptitude est la plus transférable en principe. Sa valeur dans SIC reste à mesurer.

## Ce que fait déjà SIC

- [coherence-transfer.ts](../../../../src/sic/coherence-transfer.ts) extrait, à partir d’un résultat crédité et de reçus, trois formes de relation. Il peut reconnaître une impulsion maintenant un passage, le rétablissement d’une commande ou le remplacement de ce qui assure un maintien. Les sites sont reliés à nouveau dans le plan candidat.
- [observed-actor-composition.ts](../../../../src/sic/observed-actor-composition.ts) appelle `otherSituations` sur les hypothèses du plan. Après succès, `explainSuccess` peut enrichir un historique limité à 32 explications. La reprise exige un contexte compatible. Le rapprochement donne un motif de prédiction, sans établir que la décision a changé.
- [functional-memory.ts](../../../../src/sic/functional-memory.ts), [motion-transfer.ts](../../../../src/sic/motion-transfer.ts) et [les épisodes](../../../../src/sic/algebra/episodes.ts) fournissent respectivement des observations fonctionnelles, des rôles transférables et du rappel borné. Le [runtime](../../../../src/logos-engine/v6-native-runtime.ts) initialise le [magasin de connaissances](../../../../src/logos-engine/v6-knowledge-store.ts) avec l’identifiant de session.
- Dans le parcours examiné, je n’ai pas identifié de bibliothèque persistante de cas inter-jeux, filtrée par provenance, qui apprendrait aussi les gains comparés des méthodes. La réutilisation de code générique sur plusieurs jeux ne prouve pas ce type d’apprentissage.

### Six vérifications du rapprochement actuel

Exécuter à la racine, sous Node 24, `node docs/diagnostics/gsr-algebra/cooperation/audit-analogie.mjs`. Le [micro-test](audit-analogie.mjs) fournit au moteur deux événements C11 puis C17, avec les mêmes deux sites, puis change les sites de (4,8) à (7,23). Les noms A et B sont des conventions de l’essai. La fonction ne reçoit pas d’identité de jeu faisant autorité.

| Entrée synthétique | Résultat |
|---|---|
| Crédit source manquant | Aucune explication |
| Observation source identique | Aucun rappel |
| Autre observation du jeu A | Une correspondance |
| Observation du jeu B | Une correspondance |
| Ordre temporel inversé | Aucune |
| Un site diffère entre les deux événements | Aucune |

La condition actuelle `p.source !== source` distingue deux références d’observation. Elle ne suffit pas à prouver qu’elles appartiennent à deux jeux distincts. Ce test ne démontre aucune fuite dans les campagnes passées. Il mesure la portée d’une fonction à laquelle on a fourni une mémoire synthétique.

## Trois degrés d’abstraction

| Mémoire | Ce qu’elle conserve | Question posée au rappel |
|---|---|---|
| Cas | Avant, geste, après, but, résultat, contexte et contre-exemple | Une situation d’un autre jeu offre-t-elle une piste ? |
| Schéma causal | Variables de rôle, relations obligatoires, effets attendus, limites et test de réfutation | Quelle relation inconnue ici pourrait être vraie ? |
| Méthode | Signature de l’impasse, capacités essayées, alternative témoin, gain, coût et incertitude | Quel raisonnement vaut-il la peine d’essayer ? |

Le cycle rappeler, réutiliser, réviser et retenir est décrit par [Aamodt et Plaza](https://www.iiia.csic.es/~enric/papers/Aamodt_1994_Case.pdf). Pour comparer des relations plutôt que l’apparence seule, voir [Gentner](https://groups.psych.northwestern.edu/gentner/papers/Gentner83.2b.pdf). Le troisième niveau rejoint la [sélection d’algorithmes selon l’instance](https://arxiv.org/abs/1210.7959) et la [valeur du calcul](https://people.eecs.berkeley.edu/~russell/papers/mitecs-metareasoning.pdf).

### Exemple de raisonnement inédit à tester

Supposons qu’un jeu passé ait appris qu’un objet peut maintenir une plaque pendant qu’un acteur s’éloigne. Dans un autre jeu, une plateforme mobile pourrait maintenir une liaison entre deux régions. Les pièces et les actions diffèrent. Le point commun potentiel est la nécessité de **préserver une condition pendant une autre action**.

1. Le cas rappelle l’épisode de la plaque. Une hypothèse concurrente est qu’une impulsion suffit.
2. Le schéma suggère de chercher un moyen de conserver la liaison, en laissant encore ouverte la nature de ce moyen. Si l’agent doit rester sur la plaque, son départ doit couper la liaison. Si une impulsion suffit, la liaison peut persister. Un délai reste une troisième possibilité.
3. La mémoire des méthodes peut recommander un test de retrait contrôlé, même si aucun souvenir ne mentionne une plaque.
4. Comparer le retrait à une attente de même durée si l’interface le permet, à conditions comparables. Protéger la possibilité de revenir. Si les prédictions restent indiscernables, suspendre le jugement.
5. Seulement après un retour local probant, adapter le plan par régression. Le choix exact des commandes vient du jeu en cours.

Les 34 gestes de DIMS L1 ne démontrent pas cet apprentissage. Le schéma relatif à l’acteur avait été fourni par le développeur. Pour tester son invention, il faut aussi neutraliser le schéma fourni et comparer à l’agent qui le possède déjà.

## Comment ignorer vraiment le jeu courant

Séparer la mémoire de travail de la partie, nécessaire à la découverte, de la bibliothèque historique gelée. Deux protocoles sont utiles.

- **Jeu exclu** · retirer toutes les parties anciennes du titre, niveaux, réinitialisations, variantes cosmétiques et doublons compris. L’agent peut apprendre depuis le début de la partie courante. Pour une mesure stricte par niveau, réinitialiser aussi ce rappel entre niveaux et publier les deux résultats séparément.
- **Famille exclue** · retirer en plus les titres dérivés du même générateur ou de la même famille mécanique définie avant le réglage. Un changement de nom ou de palette ne crée pas une famille indépendante.

L’évaluateur détient l’identité canonique du jeu et le registre de filiation. Il filtre les données **avant** apprentissage, indexation, consolidation, choix des seuils et statistiques. Le raisonneur reçoit des relations et des identifiants de preuve opaques. L’identité du titre ne devient jamais une caractéristique de décision.

Chaque résumé, règle induite, échec et statistique hérite de l’union des origines de ses parents. Refuser une origine inconnue. Si un agrégat mélange le jeu cible et des jeux autorisés, le reconstruire sur les seules sources autorisées ou l’écarter. Un modèle global déjà entraîné sur la cible doit lui aussi être reconstruit pour le pli. Huit assertions du micro-test couvrent le principe sur des origines déclarées. Elles ne valident ni le catalogue des clones ni la chaîne réelle de données.

Geler la bibliothèque pendant l’essai. Interdire l’écriture des résultats dans les autres bras. Les données du jeu testé ne deviennent éventuellement admissibles que pour un autre pli. Un jeu déjà connu des développeurs reste un cas de développement. La preuve finale exige une famille indépendante gardée secrète jusqu’au gel.

## Comment calculer la pertinence

Représenter la situation par un graphe de rôles, contraintes, transitions connues, objectifs non satisfaits et inconnues. Partir des relations du problème courant, puis chercher un sous-graphe source compatible. Une variable peut rester à découvrir. Une contradiction sur une condition obligatoire bloque la projection de cette loi.

Pour une correspondance f, prendre comme première mesure la fraction des relations pertinentes de la requête qui trouvent un témoin conservant les rôles et l’ordre. Distinguer les relations absentes des relations réfutées. Si aucune relation discriminante n’est mesurée, s’abstenir. Comparer ensuite les explications à couverture égale par leurs contre-exemples et le coût du test local. Conserver les correspondances concurrentes si l’alignement est ambigu.

Pour une méthode m dans un contexte x, enregistrer sur des départs appariés et à budget égal

~~~text
ΔV = victoire(avec m) − victoire(témoin)
ΔA = gestes(témoin) − gestes(avec m)      uniquement si les deux gagnent
ΔT = temps(avec m) − temps(témoin)       rappel inclus
~~~

Regrouper d’abord par famille source afin qu’une centaine de relectures d’un titre ne domine pas le classement. Fournir le nombre de familles, la dispersion, les régressions et les désaccords. Ne pas convertir une simple corrélation historique en effet de la méthode. Comparer d’abord la probabilité de finir sous budget lorsqu’elle est estimable, puis l’économie à réussite comparable. En cas de données faibles, garder le choix standard et tester la piste dans une branche d’évaluation. Une méthode rappelée peut recommander un calcul ou un test. Elle ne valide ni une loi ni une action.

## Essai minimal à mener avant tout déploiement

1. Constituer une archive de reçus publics, réussites et échecs compris. Partir des trois motifs existants et journaliser la première situation où le rappel changerait le choix, sans le modifier.
2. À préfixe identique, comparer six bras. Aucune mémoire externe, cas par ressemblance visuelle, cas par structure, schémas abstraits seuls, méthodes seules, puis combinaison. Ajouter un témoin aux résultats permutés pour détecter un effet du calcul supplémentaire.
3. Mesurer couverture des rappels, rang du précédent utile, prédictions locales réfutées, choix réellement modifiés, nouveaux crédits, régressions, coût complet et gestes économisés. Conserver les analogies nuisibles, même si l’agent s’est ensuite rattrapé.
4. Pour SS12 L5, tenter le rappel de la méthode « séparer les rôles quand une classe unique rejette la scène ». Vérifier qu’elle propose une expérience réellement discriminante. Pour DIMS, distinguer le rappel d’un passage à préparer de l’invention d’un matériau relatif à l’acteur.
5. N’attribuer un gain inter-jeux qu’après exclusion vérifiée, rejeu natif, retrait causal et réplication sur famille réservée. Publier les résultats négatifs. Si les méthodes seules font aussi bien que la combinaison, retenir le mécanisme le plus simple.

**Décision proposée.** Commencer par mémoriser les impasses et les résultats comparés des méthodes. En parallèle, instrumenter le rappel de cas existant. Attendre le premier gain hors jeu avant d’investir dans une grande base de souvenirs ou d’ajouter une nouvelle bibliothèque de résolution.
