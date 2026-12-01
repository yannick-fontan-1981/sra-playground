# Composition des charges — jalon de composant

Base U : `0698339ca2dcdfc4f56393d96ed48c52a04379ca`. Branche locale : `sic/phase04-load-composition`. Aucun push, main ou Site par cet agent.

## Ce qui est établi

Le diagnostic de référence reconstruit exactement les 95 premières commandes et images du reçu public trois-circuits. Le reçu U n'avait produit aucun état public nouveau par rapport à e630 sur ce cas. Les deux lois pression→porte sont acquises, le pousseur a un effet documenté, mais `arrangeActors` gardait les charges fixes et les autres planificateurs requéraient des contrats absents. Le retrait direct risquait une fermeture sur l'acteur si la charge ne suivait pas : cette conséquence est conditionnelle au comportement de la charge, mais elle reste bloquante.

Le prototype distingue les effets acquis pour un acteur et un corps de charge compatibles des deux hypothèses d'une expérience. Il n'avance jamais dans une recherche d'objectif en supposant le résultat de cette expérience. Les deux hypothèses passent le garde de conditions ; une preuve positive et une preuve négative contradictoires maintiennent l'incertitude. `canUndo` actuel n'est pas un critère d'admission. Les appuis de plateformes attestés sont conservés pendant la recherche.

Les dix contrats de primitive passent. La vérification TypeScript ciblée, avec les options strictes du projet, passe. Les objets de mémoire de l'essai de composant passent le sérialiseur natif réel `splitNativeState`, sans nettoyage JSON préalable.

## Effet physique nouveau, sans victoire

L'essai de composant repart de la carte synthétique publique, avec uniquement images, commandes, objectif et retours. La politique n'a reçu ni plan d'auteur ni état interne du noyau. Les 60 premières commandes/images sont identiques au reçu U. La commande 61 rappelle le pousseur depuis son objectif, tandis que l'autre acteur maintient le contrôle d'accès. À la commande 74, la charge passe réellement de `11,8` à `11,9` : c'est une poussée mesurée sur le contrôle de chargement. À la commande 91, l'autre acteur se retire latéralement et déplace réellement la charge de `11,9` à `10,9`.

Le composant reste `NOT_FINISHED` à 96 opérations. Il ne reproduit pas l'arbitrage entre toutes les familles, les tickets, le budget actif ou la récupération native. Il ne vaut donc aucune victoire SIC, paire stricte, chaîne complète ou transfert indépendant. Les coordonnées ci-dessus ne servent qu'à localiser les retours publics dans le diagnostic ; aucune coordonnée de cas ne décide du code de production.

## Limites et prochaine décision

La préparation n'est pas encore conservée à travers les changements d'acteur : un service antérieur ramène le pousseur vers l'objectif après sa poussée, avant que l'expérience préparée ait été exécutée. Le prochain changement doit réutiliser `pendingExperiment`, avec revalidation des positions, charges, conditions et budget, et couper les préfixes avant une nouvelle sélection qui doit être liée à l'image courante.

La sûreté d'une expérience locale n'établit pas sa récupérabilité ni sa valeur pour l'objectif entier. Après le retrait latéral, la charge peut limiter les possibilités de circulation ; l'état inédit et la nouvelle preuve de rôle doivent être distingués d'un progrès de parcours complet. Il faut vérifier la continuation physique après ce retour avant d'annoncer un candidat de parcours. Aucun garde pression→porte n'a été supprimé.

Le registre d'effets est encore limité au niveau courant ; le transfert entre niveaux et la réfutation ciblée restent à qualifier par les contrats contrastés. La promotion reste bloquée également par le contrôle historique SS06 en cours de diagnostic par l'équipe.

## Reprise

Les scripts sont `audit-sic-load-composition.mjs` (U exact, préfixe reçu), `probe-sic-load-composition.mjs` (reconstruction U et plan isolé), et `run-sic-load-component.mjs` (boucle de la famille seule, sans reçu natif). Les deux premiers arguments sont le manifeste `phase03/integration/local-evidence/union-manifest.json` et son reçu `union-receipts/f4-three-circuit-hydraulic-handoff-v2.candidate.json`. Le troisième argument est le dossier de sortie pour les diagnostics, le fichier de sortie pour la boucle. `checkpoint.json` conserve les empreintes, acquisitions et prochaine action. Les grandes preuves sont archivées en gzip déterministe.
