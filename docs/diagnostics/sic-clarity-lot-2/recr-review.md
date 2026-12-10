# RECR — revue native complète d693

Date : 2026-12-10. Branche de travail : `codex/sic-clarity-lot-2`. Cette note porte uniquement sur la source **`d693e56307b373918d39644c2491a4cbe6c23afd`** et ses **134 actions / 6 niveaux**. Les corrections ultérieures sont exclues de la note.

## Résultat vérifié et portée

Le rejeu depuis le niveau 1 a terminé les six niveaux en `[3,29,31,11,15,45]` actions. Les 134 commandes, leur trace et les préfixes par niveau sont identiques à F. Trace : `4be4de76c6c24bedf078832d5615149b4a0558ee6783abaa817c8b349eaf6b04`. Les compteurs invalid/future/foreign/untraceable/missingWhy valent tous zéro.

Run natif [`48482544000`](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48482544000), job `148933437044`, artefact `16371366380`, SHA-256 `5f83de94492e63ba850b1bfab3ba5eb5ac9c24657862e070b8108e1681b9a9b0`. Le job échoue **après** les quatre reçus et les lignes de revue complets, à `Array.join`, `scripts/sic-clarity-lot-2-run.mjs:147:37`, avec `RangeError: Invalid string length`. Cette panne d’export HTML ne change pas le résultat natif.

Les images ont été réexportées depuis ces mêmes reçus, sans rejouer : run [`48486786372`](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48486786372), job `148947548786`. Les 16 couples avant/après et leurs crops sont relus ; les 20 frames de A3, 2 de A5, 29 de A74 et 20 de A134 ont toutes été inspectées. Aucune inspection visuelle des 118 autres couples n’est revendiquée.

La lecture a suivi A1→A134. Elle couvre les **402 champs**, leurs textes hérités sur la même action et les faits effectivement retenus. Les 71 gabarits textuels ont été rapprochés des 134 valeurs et liaisons dans l’ordre ; les 126 triplets textuels exacts et les 20 variantes de clause sont conservés. Seuls les nombres sont neutralisés pour regrouper la lecture : les données exactes ne sont jamais remplacées dans le dossier de preuve.

Le [JSON intégral](recr-actions-review.json) garde, pour chaque action, textes exacts, faits, références, empreinte de chaque texte, hash de faits, offsets et SHA-256 des segments natifs, acquisition du retour, verdicts séparés et liens visuels. Les alternatives `Observed` sont exclusives dans Playground : chacune est relue séparément ; aucun doublon non affiché n’est pénalisé.

## Verdicts proposés, registre commun inchangé

| Champ | Blanc proposé | Hérité conservé orange |
| --- | ---: | ---: |
| Why | 86 | 48 |
| Check | 121 | 13 |
| Observed, au moins une alternative complète | 61 | 73 |

56 actions ont les trois champs proposés blancs. Ce sont des jugements éditoriaux source d693, pas des admissions appliquées : le reçu natif conserve `qualified=0`, `unreviewed=134`, et aucun registre commun n’est modifié.

Le producteur propre `sic_ordered_replenishment` couvre 38 actions : 17 Why et 38 Check peuvent passer ; ses 38 Observed restent orange. Les 86 actions d’exploration et les 10 actions `sic_test_prepared_effects` restent dans des producteurs communs. Elles sont relues dans cette note, sans correction active commune.

## Premier lien encore à deviner

À A1, le nouveau Why sépare clairement les deux pièces attendues dès maintenant de l’unique survivant prévu après le dernier affrontement. À A2, le bouton violet est localisé, le modèle reste conditionnel et son unicité est bornée à la recherche dans le budget. Le premier trou causal important apparaît à **A3** : la phrase annonce le gain de l’orange au premier duel, puis le Check attend un violet survivant. Le lecteur doit déduire seul la perte des deux cyan et le relais du violet.

`facts.trace` contient pourtant `RIGHT, RIGHT, LEFT, LEFT`. Le même `enemy:0` consomme successivement `ally:0` et `ally:1`, puis `ally:2` élimine `enemy:0` et `enemy:1`. Les 20 frames de A3 confirment cet ordre, puis le passage au niveau 2. Le Why reste orange sur d693.

Le même défaut revient à A134 : trois victoires du bleu sur des jaunes sont suivies d’un duel qui retire le bleu et l’orange ensemble. Le Check violet → cyan est correct ; dire seulement que le bleu survit au premier duel laisse une question centrale ouverte. Les 20 frames gagnantes montrent bien violet et cyan, sans bleu.

## Comparaisons exactes sur la même action

### A2 — Check blanc : la salle suivante devient explicite

**Hérité :**
> Check that the purple piece joins the back of the queue, giving cyan → cyan → purple from front to back. The next encounter should show orange → orange opposite.

**Composé d693 :**
> Begin the comparison at the marked front. Check whether the purple controlled piece follows the earlier queue of the controlled pieces. Check whether the controlled queue at the room at pixel (43, 21) matches the sequence of cyan, cyan, and purple. Check whether the opposing queue at the room at pixel (43, 21) matches the sequence of orange and orange.

`forecast.room=1`, `forecast.queue=[2,2,0]`, `forecast.enemy=[1,1]` et `clarity.rooms` lient la phrase à la salle suivante. L’ordre cyan → cyan → violet, l’ajout à l’arrière et les deux orange de l’hérité restent présents. Le retour acquis et l’image A2 les confirment. L’empreinte exacte des faits est conservée dans la ligne A2 du JSON.

### A34 — Why blanc : le choix compare deux renforts identifiés

**Hérité :**
> The plan starting with the purple piece takes 7 commands and projects 2 pieces left at the end. The best plan starting with blue takes 7 commands and leaves 1 piece. SIC ranks shorter routes first, then longer surviving queues. When purple faces orange at the front, the model expects the purple piece to survive. All 3 tied plans start with this command.

**Composé d693 :**
> The conditional model uses the visible legend and the order of the controlled queue. The visible allowance permits 2 reinforcements. The route with the purple reinforcement at pixel (36, 55) requires 7 commands. The route with the purple reinforcement at pixel (36, 55) projects 2 remaining pieces after the final encounter. The route with the blue reinforcement at pixel (26, 55) requires 7 commands. The route with the blue reinforcement at pixel (26, 55) projects 1 remaining piece after the final encounter. The route with the purple reinforcement at pixel (36, 55) ranks first before the route with the blue reinforcement at pixel (26, 55) because 7 commands equal 7 commands and 2 remaining pieces exceed 1 remaining piece. The conditional model predicts the purple remaining piece after this comparison when the purple controlled piece meets the orange opposing piece at the front of the queues. 3 tied plans agree on Click at pixel (36, 55).

Les candidats retenus ont chacun sept commandes ; la projection du violet garde deux pièces, celle du bleu une. Les boutons viennent de `clarity.lineup`, et le quota ainsi que les survivants proviennent des faits de décision. La phrase ne présente pas ce modèle conditionnel comme une loi déjà établie.

### A75 — Observed blanc, Why orange : les champs restent indépendants

**Hérité Observed :**
> The tracked piece was at column 9, row 6 after the command. The marker at column 3, row 6 did not predict a new arrival for it.

**Composé Observed :**
> The tracked piece at pixel (7, 6) moved to pixel (9, 6). It did not cover the indicated position at pixel (3, 6).

La pièce violette est unique sur cette comparaison et identifiable dans les images : elle passe bien de (7,6) à (9,6). La cible (3,6) n’est pas recouverte. Le composé garde la réfutation et ajoute le point de départ. Le Why demeure orange : il perd le lien explicite entre Space et le témoin d’arrivée de l’ancien niveau.

### A5 — Observed orange : le flash n’a plus de lieu

**Hérité :**
> The change in animation frame 1 was temporary. A patch of 3 connected pixels changed from one color to another between row 25, column 10 and row 25, column 12. After Space in this arrangement, the final board and available inputs matched those before the test.

**Composé :**
> The settled board stayed unchanged after Space. The board changed in 1 of 2 observed frames. All 3 available commands stayed unchanged. This return did not establish direct control of the observed changes.

Les deux frames vérifient le caractère temporaire, mais la région (colonnes 10–12, ligne 25) disparaît du composé. Dire qu’une frame a changé ne permet plus au novice de trouver la réponse à Space. Le Check reste blanc : animation, plateau stabilisé et commandes sont comparés explicitement.

### A134 — Why et Observed orange, Check blanc

**Hérité Why :**
> The queues have 3 pieces on the controlled side and 4 pieces opposite. This is the last visible encounter. The measured ordering and legend predict 2 pieces left on the controlled side. When blue faces yellow at the front, the model expects the blue piece to survive.

**Composé Why :**
> The conditional model uses the visible legend and the order of the controlled queue. The current encounter at the room at pixel (11, 31) compares 3 controlled pieces and 4 opposing pieces. The current encounter is the last encounter of the visible route. The complete plan projects 2 remaining pieces after the final encounter. The conditional model predicts the blue remaining piece after this comparison when the blue controlled piece at pixel (9, 26) meets the yellow opposing piece at pixel (12, 26) at the front of the queues.

Les deux formulations restent incomplètes sur la chaîne des duels. Le composé localise mieux le premier affrontement, mais ne résout pas le lien bleu survivant → file finale sans bleu. `trace=[LEFT,LEFT,LEFT,BOTH]`, `own=[1,0,2]`, `enemy=[2,2,2,1]`, `clarity.finalTypes=[0,2]` en donnent la preuve source.

**Composé Check blanc :**
> Begin the comparison at the marked front. Check whether the opposing queue at the room at pixel (11, 31) clears. Check whether the controlled queue at the room at pixel (11, 31) matches the sequence of purple and cyan.

**Hérité Observed à garder :**
> The winning animation shows the opposing queue empty. The controlled survivors read purple → cyan from front to back. This matches the projected order. The game recorded another completed level.

**Chaque alternative composée Observed :**
> SIC completed level 6.

La fin officielle est vraie, mais elle perd la file opposée vide et l’ordre violet → cyan de l’animation gagnante. Cette perte suffit à garder l’hérité orange.

## Cas communs à rapprocher, sans modification active

1. **A4→A5, A38→A39, A70→A71, A81→A82, puis A90→A91 :** la commande choisie est fidèle au départage courant, mais la cession du plan précédent reste implicite. Le producteur de renfort retourne null lorsque les meilleurs plans ne s’accordent plus sur la première étape. Ce motif de cession n’est pas capturé dans les faits du choix exploratoire ; il faut le conserver avant de l’écrire. Le test doit refuser une causalité inventée lorsque la référence antérieure manque.
2. **A10–15 et A44–49 :** les formes correspondantes et l’historique de non-réponses disparaissent. Les trois champs restent orange. Un test doit comparer cible et pairs retenus, y compris le contrefactuel où un pair change seul.
3. **Flashes transitoires :** A5, A22–23, A39, A58–59, A71–72, A82, A91, A110–111 et A118 perdent la localisation de la région temporaire. Garder la frame et les bornes du patch, puis le retour au plateau initial.
4. **Préparations et transferts communs :** A72/A74/A75/A90/A118 doivent rattacher Space à `preview.witness.command`, `before` et `after`. A73/A83/A86/A88 doivent conserver la portée d’une route trouvée dans la recherche. A93 n’a aucun Check composé. A74 termine le niveau, mais la disparition du bleu ne prouve pas son arrivée au repère ; A90 reste indécidable malgré le pixel cyan retourné.
5. **Résultats sémantiques :** les comptes de pixels et « supported the prediction » ne conservent pas la file, le quota, la salle ou les survivants. Tester chaque alternative Observed seule sur A1/A2/A3/A134 ; conserver tous les détails utiles de l’hérité et le bon moment de l’animation.

Les Checks de transfert A72/A74/A75/A90/A118 peuvent néanmoins passer séparément : ils nomment départ et arrivée hypothétique. La clause héritée sur les « matching pieces » n’a aucun pair retenu (`preview.peers=[]`) sur ces cinq actions ; supprimer cet invariant sans objet ne perd pas de détail utile mesuré.

## Note limitée au périmètre relu

La note utilise le [barème commun](../sic-choice-rationale-109/explainability-rubric.md), blob `66cab3708f9a0d1b17eeb8a39517089c6029d61b`.

| Axe | /5 | Motif principal |
| --- | ---: | --- |
| Clarté, vocabulaire compris | 3,0 | Boutons, salles et files identifiables ; chaînes de duels et nombreux retours encore incomplets. |
| Fidélité au choix du moteur | 3,5 | Valeurs, ordres et quotas sourcés ; modèle conditionnel préservé, mais quelques réserves de recherche et liens antérieurs perdus. |
| Logique des enchaînements | 2,0 | Relais entre duels, repli sur exploration et résultat de certaines hypothèses encore à déduire. |
| Utilité des preuves | 3,0 | Références, offsets, sites et retours vérifiables ; plusieurs phrases restent des gardes ou des comptes abstraits. |
| Couverture des moments décisifs | 4,8 | 27/28 moments mécaniques + A24/A91/A133, soit 30/31 candidats complets ; A93 sans Check. |

**Note dynamique d693 : 3,3/5**, moyenne non arrondie 3,26. La couverture mesure la présence des candidats, pas leur admission. Les anciennes notes F et les jeux non relus ne changent pas. Cette note ne crédite ni le complément eac52f ni un texte isolé non actif.

## Actions exactes à ouvrir dans Playground

Choisir une session RECR portant la source d693, puis le niveau et l’action de niveau ci-dessous. `A` est le numéro global du reçu ; l’autre numéro est l’étape dans ce niveau.

| A globale | Niveau / action du niveau | À examiner |
| ---: | --- | --- |
| 1 | L1 / 1 | Deux survivants immédiats, un survivant après le plan complet. |
| 2 | L1 / 2 | Choix violet, ajout à l’arrière et passage à la salle suivante. |
| 3 | L1 / 3 | Deux cyan perdus avant la victoire du violet. |
| 4 | L2 / 1 | Le bleu gagne puis disparaît ; plusieurs prochains renforts sont à égalité. |
| 5 | L2 / 2 | Repli sur Space puis flash local temporaire. |
| 10 | L2 / 7 | Groupe de formes répétées et contexte des non-réponses perdus. |
| 24 | L2 / 21 | Clic exploratoire utile : ne pas lui inventer une intention de renfort connue. |
| 34 | L3 / 2 | À coût égal, le renfort violet préserve deux survivants contre un pour le bleu. |
| 56 | L3 / 24 | Témoin négatif : cible, plateau, frames et commandes inchangés. |
| 72 | L4 / 9 | Transfert d’un repère ancien et flash local non conservé. |
| 73 | L4 / 10 | Contrôle intermédiaire des deux sites mesurés. |
| 74 | L4 / 11 | Fin du niveau sans confirmation de l’arrivée hypothétique. |
| 75 | L5 / 1 | Déplacement réel du violet opposé à la prédiction du repère. |
| 86 | L5 / 12 | Réfutation : cible blanche, autre site gris foncé. |
| 90 | L6 / 1 | Pièce suivie non retrouvée ; le pixel cyan ne prouve pas son arrivée. |
| 93 | L6 / 4 | Préparation locale et Check composé absent. |
| 116 | L6 / 27 | Alternatives violet ou bleu après le renfort actuel. |
| 134 | L6 / 45 | Trois jaunes éliminés, puis bleu et orange retirés ensemble. |

## Preuves visuelles sauvegardées

- [RECR-A1-4.png](recr-visuals/RECR-A1-4.png) — SHA-256 `3a1128a2179835c2ce0eb1a73a81bb6af96547141dce4cf47048afcb8fc87349`.
- [RECR-A5-34.png](recr-visuals/RECR-A5-34.png) — SHA-256 `249d841bb734954e8135947582a5e0b9f4161c17f47426fe66b2d1bfc5737e01`.
- [RECR-A56-74.png](recr-visuals/RECR-A56-74.png) — SHA-256 `9fc98c459b34da42be1aeaeb91c04cea71398d8d3f6714bde7a0ffd3ad583d5f`.
- [RECR-A75-134.png](recr-visuals/RECR-A75-134.png) — SHA-256 `2ce2756c8aed25186da451f7016d1193510fc30532310b526d18f77a29483aa5`.

Les onze planches d’animation A3/A5/A74/A134 sont sauvegardées dans `recr-visuals/` et indexées avec leurs frames et empreintes dans le JSON intégral. Les colonnes des planches de contact distinguent plateau avant, plateau retourné, crop avant et crop preuve ; une victoire utilise le crop de l’animation gagnante avant le changement de niveau.

## Reprise exacte

Le complément des duels et des prochaines options est publié sur `eac52f907d0e1985727129e0da75be1443ff4f21`, run `48487463707`. Typecheck et tests ont passé selon le coordinateur ; son rejeu natif est encore en cours au moment de cette sauvegarde. Il ne modifie que 27 Why attendus, sans stratégie ni Check. Les textes d693 restent la seule base de la note ci-dessus.

**Prochaine action :** obtenir le reçu eac52f depuis L1 ; vérifier les 134 commandes et les six préfixes F ; comparer les 27 Why effectivement modifiés, leurs preuves et tout autre delta ; reporter les champs inchangés par empreinte. Publier un delta et sa note portant le SHA réellement rejoué. Ensuite terminer la revue native SS07 a738, sans créditer son candidat commun isolé.
