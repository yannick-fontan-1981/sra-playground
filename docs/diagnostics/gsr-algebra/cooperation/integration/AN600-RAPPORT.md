# AN589–600 · Qu’est-ce qui rend le dernier geste décisif ?

**À ouverture identique, la politique adaptative gagne POLA et atteint 10 premiers niveaux sur 137. Quand l’ouverture change, elle revient à 9.** Le témoin qui maximise l’amplitude prévue atteint 11 dans les deux campagnes. Il reste la référence à battre. Sur COMB, la prise en compte de l’ordre des gestes améliore la prédiction d’un passage après apprentissage local.

[Protocole](AN589-PLAN.md) · [Résultats](AN600.json) · [Rejeux](AN600-replay.json) · [Politique figée avant les deux campagnes](https://github.com/yannick-fontan-1981/sra-playground/commit/33600145753707195dd13b44625335e6d995a90f)

## AN589–592 · Réfuter les premières explications

Après les deux premiers essais d’AN576 sur les neuf jeux déjà gagnés, GSA cherche à séparer succès et échecs de la même commande. Le module [goal-views](../../../../../src/gsa/goal-views.mjs) distingue les relations et effectifs de la scène, la position des objets de signature unique (MotionTree et Logos), et les événements récents. Une absence de signature admet plusieurs explications. L’identité de deux objets indiscernables reste indéterminée. Une règle contient au plus deux littéraux stables sur tous les succès.

Le joueur fournit 16 règles initiales. En réutilisant les réponses de calibration au premier geste, on obtient 25 hypothèses. Sur 65 préparations modifiées, 24 opposent les prévisions d’au moins deux familles. Seules cinq règles sur 25 résistent aux tests. La réinduction propose 22 règles, avec doublons possibles entre familles. Elles doivent encore faire leurs preuves.

- **GRAV** · Le rééquilibrage des couleurs 0 et 6, le voisinage de deux objets et le changement de commande ont tous des contre-exemples. La révision propose entre autres une conjonction reliant le voisinage des groupes 8 et 14 à l’absence de déplacement d’un objet. Un voisinage est estimé par les rectangles englobants. Ces règles descriptives sont locales.
- **COMB** · Le contact des couleurs 0 et 8 déclenche quatre alertes erronées au troisième essai. Les sondages éliminent cette règle et l’alternance simple. La révision teste ensuite si les deux dernières commandes diffèrent et si la dernière est la commande locale 1.

## AN593–596 · Prédire avant le premier passage local

[Apprentissage](../../../../../src/gsa/finish-models.mjs) sur les préfixes d’AN577, avec les cinq jeux gagnants du développement comme sources potentielles. La famille de destination entière est exclue. Chaque famille de prédicats possède un arbre de profondeur maximale quatre. Les observations transférées ne comprennent ni nom, ni couleur, ni position absolue, ni numéro de commande. Les indices identifient seulement des gestes dans un épisode.

Sur les [532 menus historiques](AN595.json), sept incluent une fin gagnante. La moyenne simple des trois arbres en place zéro en tête, l’investigation deux, la commande décalée trois. Ce diagnostic est rétrospectif. Les scores ne sont pas des probabilités calibrées.

La [politique adaptative](../../../../../src/gsa/finish-policy.mjs) calcule la moyenne des trois scores. Aux gestes 2 à 4 elle ajoute 0,45 fois leur étendue pour préférer les expériences qui départagent les hypothèses. Après échec, chaque feuille consultée est divisée pour les prochaines décisions par un plus la somme de ses scores initiaux lors des échecs. La correction est limitée à cet épisode. Toutes les variantes donnent priorité aux commandes encore inexplorées dans le même état.

## AN597–598 · Campagnes natives

137 premiers niveaux, trois essais de huit gestes maximum, calibration AN505 commune. Les deux premiers essais proviennent des reçus AN576. Après une réussite antérieure, le troisième est conservé. Les 19 passages du témoin sont donc préservés par construction. Chacun des 128 autres jeux reçoit un nouvel essai natif par variante. AN597 garde le premier geste AN513, AN598 le change sur les 128 jeux en privilégiant une commande non utilisée en ouverture, puis l’amplitude prévue. Aucun appel au joueur SIC.

| Politique | AN597 niveaux / essais réussis | Ajout | AN598 niveaux / essais réussis | Ajout |
|---|---:|---|---:|---|
| Scène | 10 / 20 | LS19 | 10 / 20 | POLA |
| Objets | 9 / 19 | — | 10 / 20 | POLA |
| Histoire | 9 / 19 | — | 9 / 19 | — |
| Moyenne fixe | 9 / 19 | — | 9 / 19 | — |
| Adaptative | 10 / 20 | POLA | 9 / 19 | — |
| Premier indice disponible | 10 / 20 | LS19 | 10 / 20 | POLA |
| Amplitude maximale | 11 / 21 | POLA, SPOR | 11 / 21 | POLA, SPOR |
| Commande décalée | 10 / 20 | CD82 | 9 / 19 | — |

Sur les 35 jeux hors apprentissage, seul POLA ajoute un passage aux quatre jeux du témoin. Cette réserve a déjà servi à des évaluations. CD82 provient du témoin décalé, qui exécute l’indice disponible suivant autour du choix adaptatif. Les 315 succès comptés dans les 16 variantes partagent de nombreux parcours. Les **26 séquences gagnantes distinctes** ont été rejouées depuis le départ et contrôlées par le compteur natif. Les 13 jeux de leur union ne sont pas le score d’une seule politique. Aucun résultat sur les niveaux supérieurs ni sur le site.

## AN599–600 · Causalité et ordre temporel

Pour les neuf nouvelles séquences distinctes, [remplacer un geste ou le supprimer](an599-edits.mjs) en gardant la suite fixée. Les 46 substitutions légales du dernier geste et ses neuf suppressions échouent. Sur POLA (5, 0, 0, 2, 0), les six remplacements du troisième geste échouent aussi. Le dernier geste était choisi à égalité de score. L’utilité d’une commande dans un parcours ne prouve pas la justesse de l’explication qui l’a suggérée.

Les [269 contrôles locaux](an599.mjs) contiennent 41 cas avec un état absent des essais et sondages locaux précédents. Aucun de ces 41 cas ne gagne. Nouvelle question expérimentale, l’ordre de deux événements séparés peut-il mieux distinguer une préparation réussie ? Le [module temporel](../../../../../src/gsa/ordered-trigger.mjs) dérive les paires ordonnées réellement observées et réutilise le séparateur de règles. Trois jeux fournissent une règle. Après un test par insertion, le [contrôle complémentaire](an600-check.mjs) parcourt les préfixes de longueur 1 à 4 sur trois commandes par jeu, en excluant les préfixes déjà utilisés et les parcours interrompus ou illégaux.

| Jeu | Préfixes évaluables | Passages détectés avant → après | Fausses alertes avant → après |
|---|---:|---:|---:|
| COMB | 81 | 5 → 9 sur 10 | 7 → 3 |
| ONDE | 87 | 0 → 9 sur 19 | 0 → 0 |
| SP80 | 111 | aucune règle → 2 sur 7 | aucune règle → 7 |

Sur COMB, la commande 0 est proposée quand les deux dernières commandes diffèrent et que 0 a déjà précédé 1, même à distance. Cette règle est réfutée par le préfixe 0, 1, 2, 1 et manque le passage après 0, 1, 2, 2. Les 81 préfixes ne représentent que 18 états observés. Sur SP80, deux passages détectés concernent deux états nouveaux, avec quatre fausses alertes et deux passages manqués sur les 39 cas nouveaux. Les 7 958 gestes de diagnostic additionnels sont comptés séparément des parties et des rejeux. Aucune de ces règles révisées après coup n’a servi au choix des gestes d’AN597–598.

## Reproduction

Node 24 depuis ce dossier. Sans `--write`, les scripts vérifient les reçus. 433 tests d’intégration réussis, aucun ignoré.

```powershell
foreach ($i in 0..2) { node an592.mjs --part=$i }
node an594.mjs
node an595.mjs
foreach ($i in 0..2) {
  node an597.mjs --part=$i
  node an597.mjs --part=$i --fresh
  node an599.mjs --part=$i
  node an599-edits.mjs --part=$i
  node an600-time.mjs --part=$i
}
node an600-check.mjs
node an540-replay.mjs --finish
node an600.mjs
node --test --test-concurrency=2 "*.test.mjs"
```

## Reprise

AN601–612 proposés. Chercher l’événement qui annule une préparation et distinguer ordre, durée, répétition et remise à zéro. Utiliser les échecs de COMB et SP80 comme contre-exemples. Tester les règles sur des états distincts avant de les autoriser à changer une décision. Geler une politique qui arbitre entre l’amplitude et les explications concurrentes, mesurer séparément l’apport de la révision et du désaccord, puis comparer au témoin de 11 jeux sur de nouvelles ouvertures.
