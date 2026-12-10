# Reprise — SIC explicabilité, lot 3

## Point de reprise vérifié

- Branche : `codex/sic-clarity-lot-3`.
- Base main : `966661d1a2537918c5bb9be20f980efafdabd2ef`, PR #318.
- **Source native vérifiée : `51b3e647199084b91c6d11f389c343887aaac0ab`.**
- Run **48466033980**, succès : https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48466033980.
- Rejeux depuis L1, en série, un worker, références d'origine. TypeScript et tests ciblés réussis sur cette source.
- Référence F : `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`, run `48395000648`. Ses notes ne sont pas attribuées au nouveau SHA.
- Aucun nouveau champ blanc activé ; chaque Why / Check / Observed doit être relu indépendamment.
- Main, campagne complète et publication restent réservés au rapprochement des cinq lots.

## Résultat natif exact

| Jeu | Niveaux | Actions | Why absents F → 51b3 | Why / Check / Observed produits |
| --- | ---: | ---: | ---: | --- |
| PRTL | 6 | 108 | 100 → 93 | 15 / 15 / 108 |
| KA59 | 7 | 311 | 11 → 11 | 300 / 0 / 311 |
| LF52 | 10 | 713 | 8 → 0 | 713 / 12 / 713 |

Les 23 niveaux et 1 132 actions ont les traces, comptes par niveau, récupérations et budgets de F. Les temps mesurés respectent les budgets. **Quinze raisons nouvellement composées ne signifient pas quinze admissions.**

Artefact : `sic-clarity-lot-3-51b3e647199084b91c6d11f389c343887aaac0ab-attempt-1`, ID `16363054202`, SHA-256 `615a91ffb1e0695cdda9ecb83c8ac8fb966e62b3e34784cc22b3f252e81b5211`.

`evidence-51b3/` conserve rapport, reçus, toutes les comparaisons dans l'ordre et paquets ciblés (faits, preuves, observations publiques). Le manifeste contient leurs empreintes. Les journaux bruts restent dans l'artefact.

## Corrections exécutées dans 51b3

- **PRTL** : placement initial et approche finale avec deux appuis chargés. Contrôle actif et absence effective du symbole vérifiés avant commande.
- **LF52** : sélection et saut rattachés au départ, à la pièce sautée, à l'arrivée et à la route vers une pièce. Les huit actions L1 ont maintenant un Why.
- **KA59** : détour A145 L5 précisé par ses positions et son contrefactuel. Les onze absences L7 restent A220–223, A225–229, A288–289.

### Exemple PRTL L6 A104, non admis automatiquement

Hérité : “Move right toward the outlined exit at row 51, column 59. Leave the loads on their supports to preserve the observed opening.”

Composé : “The loads occupy both plates at pixel (39, 55) and pixel (49, 55). The passage at pixel (56, 52) is open. Use Right to approach the marked exit at pixel (59, 51) while the loads stay on their supports.”

Preuve : `evidence-51b3/PRTL/action-104.json.gz`, capturée avant la commande. Observed reste insuffisant : son mouvement générique ne restitue pas la conservation des appuis et du passage.

### Exemple LF52 L1 A2, correction de fidélité à poursuivre

Hérité : “The landing at board position (31, 20) is open and this jump is on a shortest measured route to one remaining piece.”

Composé 51b3 nomme la pièce verte (20,21), la pièce traversée (26,21), l'arrivée libre (32,21), la réduction 5 → 4 et les quatre sauts vers une pièce.

Preuve et texte intégral : `evidence-51b3/LF52/action-2.json.gz`. L'hérité utilise des coordonnées zéro-indexées ; le rendu pixel public est un-indexé. Le modèle n'a pas encore observé son premier retrait : l'amendement local “may move / may remove” doit être gelé et rejoué. Il n'appartient pas à 51b3. Observed “57 pixels changed” perd l'arrivée et la disparition : garder l'hérité.

## Tranche suivante préparée, non encore rejouée

- PRTL : faits de la route entre compartiments, ouverture à déplacer, charge à récupérer/livrer, appuis à préserver. Aucun changement des commandes, tris ou gardes. Douze tests ciblés locaux réussis ; deux formulations encore à clarifier avant gel.
- LF52 : modalité explicite du modèle, cinq tests locaux réussis.
- KA59 : lecture des propositions L7 désormais disponibles ; dépendance future à démontrer sans élargir la garde monopièce.
- Typecheck local interrompu par les ressources (137) après restauration des imports du checkout : non déclaré vert. Le prochain CI validera la source gelée.
- PRTL A7 : le code commun possède déjà la stabilité des pairs, mais le nouveau reçu ne l'exprime pas. Revoir les données transmises, sans annoncer un correctif commun déjà acquis.
- Palette PRTL : ambiguïté à vérifier entre deux encres rendues “cyan”. Cas commun à consigner avant admission.

## Relectures préalables des autres séries

`series-02-prereview.json` à `series-07-prereview.json` conservent les comparaisons F disponibles, leurs faits, pertes de détail et tests proposés. Ce sont des échantillons historiques, sans nouveau rejeu, lecture intégrale, note ou admission.

Ordre : AMZE/CAVA/CLRS ; DAME/ELAS/LIFE ; LKEY/LP85/POLA ; SIGN/SMLP/SS01 ; SS05/STCK/SU15 ; SYME/TN36/WEAV.

## Prochaine action exacte

1. Terminer la revue native PRTL L1 et fin L6, LF52 L1, puis les onze décisions KA59 L7 ; juger les trois champs séparément.
2. Corriger les deux formulations PRTL ; finir le certificat KA59 seulement si sa dépendance est attestée.
3. Geler la tranche suivante, ajouter le nouveau test PRTL au workflow ciblé et rejouer les trois jeux depuis L1.
4. Préparer admissions et notes limitées aux périmètres relus. Consigner grammaire, palette, rendu et producteurs communs pour le rapprochement.
5. Continuer AMZE/CAVA/CLRS depuis leurs comparaisons conservées.

## Gel suivant — priorité-02

La requête priorité-02 porte sur PRTL/KA59/LF52 depuis L1. PRTL conserve les dépendances de transport entre compartiments ; LF52 garde la modalité “may”; KA59 retient neuf approches de contact futur et deux détours multicomposants. Le certificat KA59 vérifie les poses, sélections publiques, phases et consommations futures du chemin déjà choisi. Son Check porte seulement sur le mouvement immédiat et les autres corps préservés. Le coût de cette vérification devra rester dans les budgets du reçu natif.

Les tests ciblés de cette tranche réussissent localement. Le CI de la source gelée doit encore confirmer TypeScript et les trois parcours. Les rapports prtl-native-review-51b3.json et lf52-native-review-51b3.json conservent les jugements distincts et les images. Notes limitées : PRTL 2,3/5 sur 16 actions précisées (L1, A7, fin L6) ; LF52 3,5/5 sur les huit actions L1, uniquement sur 51b3. Les notes historiques par jeu restent inchangées. Aucun registre commun ni champ blanc activé.

Après ce rejeu, relire d'abord les nouveaux Why/Check de PRTL L6 et des onze actions KA59 L7 ; vérifier le may de LF52 sur le texte réellement exécuté. AMZE/CAVA/CLRS sont préparés dans une série séparée.

## Actions exactes à ouvrir dans Playground

## Série 02 préparée après le gel priorité-02

Le gel priorité-02 est `150118b7dbe828c7945341929228fd9991abbf41`, run `48469925609`. TypeScript et les 50 tests ciblés ont réussi en CI ; le rejeu est en cours au moment de cette sauvegarde.

AMZE conserve la chaîne réelle de flèches et la direction du prochain saut. CAVA distingue entrée cliquée, arrivée par portail, sortie visée et collecte encore provisoire. CLRS nomme la couche et la commande actuelle, puis sépare coût initial et transformations restantes. Leurs rapports source contiennent les comparaisons F, les exemples, les contre-épreuves et les limites. Le complément PRTL L1 conserve le retour réel de traversée pour justifier l'approche de sortie. Les 22 tests ciblés de cette série et les contrôles TypeScript ciblés réussissent ; le typecheck global sera vérifié en CI.

Requête suivante : AMZE/CAVA/CLRS, avec PRTL comme témoin explicitement modifié, tous en série depuis L1. Ce témoin complète la validation du premier niveau PRTL. Les nombres et notes de ces nouveaux producteurs restent en attente du reçu de ce nouveau SHA. Les nouvelles branches ne sont pas enregistrées dans l'admission commune ; l'hérité reste disponible.

### Repères à ouvrir

Numéros A globaux depuis L1 ; numéro local entre parenthèses.

- PRTL L1 A1–6 ; L6 A85 (11), A103–108 (29–34).
- KA59 L5 A145 (12) ; L7 A220–223 (16–19), A225–229 (21–25), A288–289 (84–85).
- LF52 L1 A1–8 ; L8 A521 (35) ; L10 A713 (47).

Ce sont des repères de lecture. Le rejeu natif ne constitue pas une inspection visuelle du viewer ni une publication.
