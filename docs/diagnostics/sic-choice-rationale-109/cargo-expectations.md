# Attentes cargo : contrat précommande, hypothèses et preuve de réfutation

## Lot livré, sans admission automatique

Ce lot ajoute un canal d'attente composé à partir du contrat natif de `pivot-cargo.ts`. Il couvre les **445 actions cargo de C**, réparties entre huit critères : **441 opérations dont la mécanique a déjà été mesurée** et **quatre premiers essais**. Ces 445 actions appartiennent au parcours GABA ; deux autres actions de ce jeu emploient un autre producteur et sont hors de ce lot.

L'expression « opération mesurée » ne signifie pas que la nouvelle disposition donnera nécessairement le résultat prévu. L'action **356, niveau 6**, en fournit un contre-exemple réel : SIC connaît l'attache, prévoit que quatre tuiles proches forment un groupe, puis découvre que seule une partie s'attache. L'attente initiale reste conservée et la constatation acquise réfute ce regroupement.

Le patch ne modifie ni le composeur Why, ni ses 445 clauses, ni les anciennes formulations disponibles, ni le registre des variantes qualifiées. **Zéro phrase n'est admise en blanc par ce lot.** Les attentes composées restent candidates à une revue séparée de la raison et du résultat. Leur présence ne doit pas être comptée comme 445 phrases qualifiées ni comme une migration achevée : la formulation héritée demeure orange lorsque la qualification manque.

## Données réellement disponibles avant la commande

Le producteur possède déjà `local.at`, la suite `local.steps`, le plan de grille, la couleur du contrôleur, les couleurs libres des groupes et les destinations compatibles. Pour une étape de série, l'état prévu avant la commande provient de l'étape précédente du même préfixe ; la série ne peut continuer qu'après acquisition du retour et admission de son garde. Le nouveau canal ne lit aucun retour futur ni aucune phrase héritée.

`facts.forecast` retient ces valeurs, et uniquement ces valeurs :

| Fait retenu | Usage natif existant | Rôle dans l'attente composée |
|---|---|---|
| Intention, commande, drapeau de mécanique connue | Choix du producteur et de P05, P07 ou P02 | Sépare un effet appris d'une première hypothèse : `Check that` / `Check whether` |
| Couleur et positions avant/après du contrôleur | `witnessed()` exige sa présence à l'arrivée et son départ si la position change | Identifie la pièce et sa case d'arrivée, ou la case où elle doit rester |
| Empreintes avant/après de tous les groupes | Le garde contrôle leur présence, la cohérence de chaque groupe et les cellules quittées | Identifie les tuiles déplacées ou immobiles et leurs positions prévues |
| Groupe tenu avant/après et groupe concerné | Le plan transporte, tourne, attache ou relâche ce groupe | Lie le déplacement des tuiles au contrôleur, sans confondre les autres groupes |
| Couleur libre du groupe | L'attache doit s'en distinguer ; la dépose doit la retrouver | Nomme la couleur attendue à la dépose ; n'invente pas une couleur d'attache |
| Cellules de réception compatibles | Précondition géométrique de la dépose dans le plan | Situe précisément les tuiles qui doivent rester sur les cases de réception |
| Origine, pas de grille et marque centrale | Conversion cellule/pixels employée par le garde | Conserve le lien entre les coordonnées de la phrase et les régions publiques à vérifier |

Le texte principal énumère les cases lorsque la forme l'exige. Une ligne contiguë de plus de deux cases est exprimée par ses deux extrémités, avec le nombre exact de tuiles. Les positions de tous les autres groupes restent dans le certificat ; le texte dit simplement qu'ils doivent rester en place. Il n'affirme pas que leur couleur est inchangée, car ce n'est pas ce que vérifie ce garde.

## Huit critères et exemples réels

| Critère | Actions C | Type de contrat |
|---|---:|---|
| `cargo.attach_modeled` | 1 | Premier essai d'attache |
| `cargo.move_modeled` | 1 | Premier essai de translation |
| `cargo.turn_modeled` | 1 | Premier essai de rotation |
| `cargo.drop_modeled` | 1 | Premier essai de dépose |
| `cargo.attach_measured` | 21 | Attache après acquisition de cette mécanique |
| `cargo.move_measured` | 374 | Translation après acquisition de cette mécanique |
| `cargo.turn_measured` | 25 | Rotation après acquisition de cette mécanique |
| `cargo.drop_measured` | 21 | Dépose après acquisition de cette mécanique |
| **Total** | **445** | **441 opérations mesurées, quatre essais** |

Les quatre premières hypothèses se trouvent au niveau 1, aux actions globales **1, 2, 9 et 14**. Extraits des attentes produites, à lire dans leur champ Expectation avant la commande :

- **Action 1, attache :** “Check whether all 3 tiles change color between row 8, column 10 and row 10, column 10 while the group stays in place.” La pièce cyan doit aussi rester en ligne 7, colonne 10, et les deux autres groupes doivent rester en place.
- **Action 2, translation :** “Check whether the cyan piece moves from row 7, column 10 to row 6, column 10. Check whether all 3 tiles move with the cyan piece to occupy the cells between row 7, column 10 and row 9, column 10.” Les deux autres groupes sont attendus immobiles.
- **Action 9, rotation :** “Check whether the clockwise rotation moves all 3 tiles to occupy the cells between row 1, column 6 and row 1, column 8.” La pièce cyan reste en ligne 1, colonne 9. Le sens horaire vient de la projection native conservée, pas d'une lecture de l'animation après coup.
- **Action 14, dépose :** “Check whether all 3 tiles return to the yellow color while the group occupies the receiving cells between row 1, column 2 and row 1, column 4.” La couleur jaune est la couleur libre du groupe dans le modèle ; aucune couleur d'attache future n'a été inventée.

À l'action 356, l'attente acquise avant la commande est notamment : “Check that all 4 tiles change color between row 2, column 2 and row 5, column 2 while the group stays in place.” Le résultat natif `attachment_distinguishes_touching_loads` permet de clore ce préfixe et de réviser le modèle. `record()` produit alors une constatation `refuted` et deux groupes distincts. Une mécanique déjà acquise a donc permis d'essayer une nouvelle disposition ; elle n'a pas transformé cette disposition en certitude.

## Modification de source

`choice-cargo-expectation.ts` est un module indépendant. `withCargoExpectation` conserve le critère, la clause Why et les références de preuve, puis ajoute `expected` et `facts.forecast`. Il vérifie que le critère, le caractère mesuré ou hypothétique et la commande correspondent aux faits de la raison. Une projection absente, incohérente ou non finie ne crée aucune attente admissible.

Dans `pivot-cargo.ts`, `explainCargoChoice` transmet les données du contrat déjà choisi. La sélection, les commandes, les préfixes, les gardes, la mise à jour du modèle, les budgets et les règles de victoire ne changent pas. `choice-route-rationales.ts` reste strictement inchangé ; son SHA-256 à la base D est :

`892d837b0c251528bcba662aff78e4683d29386fccd05d7cb99fede203d716c3`

Aucun identifiant de jeu, numéro de niveau, parcours enregistré, couleur ou position absolue n'est ajouté au code de production. Les scènes publiques servent uniquement aux tests et aux reçus diagnostiques.

## Vérifications effectuées

### Recomposition des 445 attentes depuis C

Les **37 propositions natives distinctes** de C sont reconstruites depuis leur état retenu avant commande. Le test compare chaque action projetée et chaque ancien certificat Why avec la source C ; les 445 correspondent. Chaque nouveau certificat se sérialise dans le graphe natif et reste inchangé après la lecture du retour public.

Les retours sont ensuite vérifiés par le garde natif : **439 verdicts correspondent aux reçus C**. Pour **six fins de niveau**, le reçu de garde détaillé n'est pas présent dans l'extrait : le contrôle utilise explicitement le progrès officiel du retour public, aux actions 47, 84, 151, 239, 345 et 447. Ce contrôle de frontière ne prouve pas à lui seul toute l'empreinte géométrique finale ; l'animation de fin doit servir à cette revue lorsque nécessaire. Le corpus compact garde les références d'artefact, offsets, tailles et SHA de chaque source publique.

### Rejeu chronologique ciblé depuis le niveau 1

Un rejeu du producteur natif avec le vrai dispatcher GABA termine le premier niveau en **47 commandes**. Les 47 commandes et les **états publics complets avant/après** sont identiques à C. Il couvre les quatre premières hypothèses, leur acquisition, puis le réemploi de la mécanique connue. Les 47 attentes sont retenues avant l'exécution et restent immuables après le retour.

Ce test emploie directement le producteur et le jeu, avec une borne diagnostique de 60 commandes. Il ne constitue pas le wrapper de campagne, sa mesure chronométrique ou la continuité SIC. Le reçu précise cette portée et conserve son empreinte de parcours.

### Tests de causalité et de contradiction

**21 tests ciblés passent**, dont 18 nouveaux et trois tests existants. Ils couvrent les huit critères sur douze scènes publiques, la garde avant chaque commande et le retour après celle-ci. En particulier :

- Retirer le fait « mouvement appris » fait choisir P05 au lieu de P07, limite le préfixe à un essai et remplace `Check that` par `Check whether`.
- Changer la couleur libre attendue à la dépose change la phrase et fait refuser l'ancien retour public par le même garde natif.
- Changer une destination légale dans le prochain geste retenu change la commande, les mots et le verdict sur l'ancien retour. Ce test de sensibilité ne prétend pas valider une solution de remplacement complète.
- Retirer la pièce de l'arrivée prévue réfute la projection et scelle le préfixe, sans réécrire la phrase initiale.
- Le préfixe menant à l'action 356 est réacquis jusqu'à la réfutation du regroupement. La prévision de quatre tuiles demeure consultable après cet affinage.
- Sans variante qualifiée, l'attente affichée reste la formulation héritée et son statut `prewritten`. Des faits non exploitables restent une lacune.

TypeScript passe également. Les commandes, empreintes des fichiers et preuves de ces contrôles figurent dans `cargo-expectations-local-acceptance.json`.

## Lacunes restant à fermer

La mémoire ancienne retient des booléens de mécanique acquise et des références publiques récentes. Elle ne conserve pas toujours un reçu typé reliant chaque opération à la mesure précise qui l'a établie, avec ses conditions de réutilisation. Le présent lot expose honnêtement le fait consommé par le moteur ; il n'invente pas rétrospectivement ce reçu depuis le dernier état connu.

Un correctif séparé doit retenir cette provenance **au moment exact de l'acquisition**, la transférer avec ses conditions entre niveaux et préserver la réfutation 356. Tant que ce lien et la revue indépendante des formulations ne sont pas clos, **les 441 prévisions de mécanique connue restent non qualifiées**. Les quatre hypothèses initiales ont elles aussi besoin de leur admission de variante. Why, Expectation et Observed demeurent trois canaux distincts à contrôler ; ce lot ne prétend pas avoir remplacé les trois.

La campagne sur un nouveau SHA gelé et la continuité protégée restent nécessaires avant intégration finale. Ce document et ses reçus décrivent un patch ciblé vérifié, pas un nouveau résultat global sur 109 jeux.
