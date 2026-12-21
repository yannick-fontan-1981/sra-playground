# AN97–120 · Donner la priorité aux cohérences attendues

## Où placer cette faculté dans les 443 capacités ?

**P01** déclenche une cohérence sur des faits reliés. Le catalogue possède déjà cette opération. L’attention persistante demandée par Yannick est une propriété de la boucle de décision. Nous la contrôlons séparément de la taille du catalogue, qui reste à **443**. La faculté d'inventer des motifs qui expliquent les cas encore incompris demanderait une preuve distincte.

| Moment du raisonnement | Capacités principales | Ce que nous pouvons vérifier |
|---|---|---|
| Détecter | P01 | Relations présentes, témoins compatibles, commande associée ou manquante |
| Se souvenir de la question | A05, D06, AA05 | Provenance, rappel des commandes récentes et sous-épisodes pertinents |
| Construire et mesurer un but | P02, P03, P04, P08 | Préparation, satisfaction, continuation et maintien dans le modèle fini |
| Interroger le monde | L08, T01, T02, K04 | Désaccord entre prévisions, expérience discriminante, choix conditionnel |
| Arbitrer | P07, S06 | Priorités exactes, coût d'une répétition dans le modèle visible |
| Réviser | F02, J01 | Réfutation et comparaison de deux prévisions sur le même retour |

L’identifiant **C01 du catalogue** désigne une correspondance entre observations. **C01 des cohérences** désigne une attente qui naît de deux marques communes. Les numéros des 28 règles et les identifiants du catalogue sont deux nomenclatures différentes.

## Protocole

1. **AN97–102.** L’inventaire précédent comptait 21 identifiants employés comme étiquettes sans invocation observée du contrat correspondant. Chaque nouvelle invocation passe par le routeur commun. Le reçu distingue les calculs en amont, la prévision et le contrôle après retour. Les appels déclenchés dans une expérience particulière peuvent contribuer au diagnostic sans changer le choix.
2. **AN103–108.** Une petite mémoire conserve six transitions au plus. A05, D06 et AA05 interrogent les quatre plus récentes avec des identifiants de source. Une image atteinte à plus grand coût peut perdre sa préférence pour l’exploration. Deux images identiques ne prouvent pas que les états cachés sont identiques. Le plan reproduisant un exemple visible se limite à une acquisition suivie d'une application, ou à une application seule. Les preuves sur le graphe portent sur cette hypothèse. Le retour public doit encore confirmer la prédiction.
3. **AN109–114.** À chaque décision, les lecteurs projettent les faits pertinents dans l’observation courante. Les jointures de `expectedCoherences` recherchent les témoins des 28 règles en préservant les égalités et distinctions de rôles. P01 reçoit les déclenchements liés et vérifie séparément la couverture par une commande. Il peut rester une question sans commande. Le banc isolé compare les déclenchements à un second calcul algébrique, avec renommage, observation étrangère et alias interdits.
4. **AN115–120.** Les questions reportées qui restent présentes gagnent en priorité. Une application visible préparée est prioritaire. Pour les autres candidats, la comparaison lexicographique P07 favorise successivement l'ancienneté plafonnée à quatre avec bonus d'information, le nombre de règles compatibles avec préférence pour le geste initial non dominé, puis le moindre coût. Le choix stable départage les égalités. Les gestes supplémentaires ne remplacent que l’exploration. Les procédures déjà engagées restent protégées.

## Ce que signifie « systématique »

Pour chaque commande, les règles satisfaites se répartissent entre celles qui disposent d'une commande associée et celles qui n’en disposent pas. Elles se répartissent aussi entre celles qui concordent avec le geste retenu et les questions différées. Le contrôle vérifie ces deux partitions, les disparitions entre deux observations et la présence d'un appel P01. Un ensemble vide est un résultat recevable lorsque les lecteurs ne fournissent pas les relations requises.

Il faut distinguer cinq événements.

- Une règle se déclenche sur les faits fournis.
- Une commande est reliée à au moins un témoin.
- La commande choisie est compatible avec la règle.
- Le classement modifie effectivement le geste par rapport au témoin neutre.
- Un crédit terminal est obtenu.

L'agent suit l'attente par numéro de règle sur des observations consécutives. Plusieurs témoins d’une même règle peuvent donc partager une priorité. Un geste compatible solde la priorité de la règle pour cette décision. Le succès sémantique de chacune des 28 prévisions n'est pas encore vérifié séparément. F02 vérifie les prévisions binaires émises et les procédures spécialisées vérifient leurs propres effets. Les capteurs spatiaux examinent au plus dix composantes de taille bornée. Une concordance de marques, un axe ou une poursuite de déplacement restent des hypothèses. Les faits d'entrée ne couvrent pas tout ce qu'un observateur humain pourrait inférer.

## Comparaisons et reprise

Les parties reprennent au niveau 1. L’environnement ne transmet au contrôleur ni code du jeu, ni trajectoire de référence, ni solution. Les lectures de scène et les opérations partagées avec SIC sont réutilisées. Aucune proposition du décideur SIC n'est autorisée. Pour chaque jeu, le témoin AN96c doit reproduire les commandes et les retours archivés. Les trois variantes partagent graines, plafonds et groupes. Le témoin neutre utilise les nouveaux lecteurs et exécute en priorité une procédure d’exemple reconnue, puis le geste initial sinon. L'actif applique le classement des questions aux mêmes candidats. Le vérificateur compare les deux calculs avant leur première divergence. Le coût d'examen est donc aussi présent chez le témoin neutre.

Une première exécution a rencontré des noms d'objets ambigus dans THER et DIM2. Deux formes disjointes peuvent avoir le même coin de rectangle englobant. L'identifiant spatial utilise désormais un pixel appartenant réellement à la composante. Son unicité vaut dans l'image courante. C01 doit reconstruire la correspondance temporelle. Le test comprend deux masques disjoints et leur translation.

La seconde campagne (AN120b) a permis à C09 de détourner l'exploration vers une position devenue cliquable après un déplacement. La coïncidence temporelle peut venir d'une animation indépendante. AN120c conserve le déclenchement de la question et vérifie en plus que le clic précédent a touché le masque de l'objet déplacé avant de lui donner la priorité. Un contact reste un indice causal à éprouver. Cette correction est postérieure à l'observation des résultats.

Pour reconstruire les mesures sous Node 24 depuis la racine du dépôt avec ses dépendances installées, lancer les commandes suivantes. La vérification compare les tableaux aux trois bras archivés et crée une copie du tableau de bord dans un dossier temporaire.

```powershell
$lab = 'docs/diagnostics/gsr-algebra/cooperation/integration'
node "$lab/an96-verify.mjs" AN120c
node "$lab/an96-view.mjs" AN120.html AN120c
node --test --test-concurrency=1 "$lab/an120.test.mjs" "$lab/an96.test.mjs" "$lab/i3-library.test.mjs" "$lab/i3b-routing.test.mjs" "$lab/i3c.test.mjs" "$lab/an-night.test.mjs" "$lab/an.test.mjs" "$lab/a12.test.mjs" "$lab/a11.test.mjs" "$lab/i16.test.mjs" "$lab/i9.test.mjs"
```
