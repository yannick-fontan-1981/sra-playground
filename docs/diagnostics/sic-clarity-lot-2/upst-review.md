# UPST — lot 2, revue et correction de producteur

## Point de reprise

- Branche de destination : `codex/sic-clarity-lot-2`.
- Base de code inspectée : `966661d1a2537918c5bb9be20f980efafdabd2ef` (main après PR #318).
- Périmètre historique effectivement lu dans l'ordre : **72/72 actions F**, six niveaux, les trois canaux et leur texte hérité.
- Nouveau producteur : `src/sic/choice-compartment-growth-rationale.ts`, raccordé par `compartmentGrowthChoiceRationale` dans `compartment-growth.ts`.
- Cette étape change uniquement les métadonnées d'explication. Les commandes, recherches, choix de passage, gardes, retours natifs et textes hérités restent identiques.
- Aucun champ n'est admis en blanc par cette modification. Aucun score nouveau n'est attribué.
- Le SHA du commit qui contient ces fichiers et le résultat du rejeu natif seront enregistrés dans le fichier de reprise du lot. **Ne pas assimiler une lecture F à un résultat de ce nouveau code.**

Prochaine action exacte : sur le SHA de ce changement, exécuter `node --test tests/sic-compartment-growth-clarity.test.ts`, rejouer UPST depuis L1 avec un worker et les plafonds d'origine, comparer le parcours aux 72 actions F, puis relire séparément Why, Check et Observed des 72 actions. Ouvrir d'abord les actions ci-dessous dans le viewer. L'environnement local est devenu indisponible pendant cette étape : le code et les tests ont été préparés via l'API GitHub ; leur exécution est une étape distincte à documenter.

## Preuve historique réutilisée

Source F : `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`, run `48395000648`.

- Reçu : [candidate-f-native-receipts/UPST.json](../sic-choice-rationale-109/candidate-f-native-receipts/UPST.json).
- Texte et note précédemment publiés : [candidate-f-sampled-quality-review.md, section UPST](../sic-choice-rationale-109/candidate-f-sampled-quality-review.md).
- Lecture chronologique de cette étape : corpus F extrait `by-game/UPST.jsonl.gz`, disponible au moment de la revue sous `/workspace/scratch/4429860ada02/audit-f/extracted/`. Ne pas dépendre de ce chemin temporaire pour un prochain rejeu.
- Actions par niveau : **19, 4, 11, 7, 14, 17** ; total **72**, six niveaux terminés, aucun undo/reset.
- Reçu F : **41 Why absents**, tous issus de `sic_verify_compartment_growth`.
- Empreinte événementielle du reçu : `5fedacc95fc6cd527b5bf270ae59801201b67301347b8bb4d640dd1fecb08527`.
- La note F **2,0/5** reposait sur A1 et A72. Elle reste inchangée. La lecture étendue ne vaut pas qualification de nouveaux textes ni preuve visuelle complète.

La vérification du code exact de main confirme que la famille n'y attache pas de `choice` à son explication. Les trous F ne sont donc pas déclarés résolus par un changement local aperçu dans un ancien checkout.

## Lecture dans l'ordre : où le lecteur devait deviner le lien

| Action globale / coup du niveau | Décision avant le clic | Ce que la phrase doit rendre explicite |
| --- | --- | --- |
| L1 A19 / 19 | Pièces de quatre pixels, même forme, effet d'ouverture appris, huit tours | L'ouverture est étayée par un essai antérieur ; le résultat de la première rencontre reste inconnu. |
| L3 A25 / 2 | Trois participants, une ressource, deux passages ; score 3×1/2 ; douze tours | Pourquoi cette route est prioritaire ; ouvrir un passage ne prouve pas encore l'alimentation. |
| L3 A28 / 5 | Pièce de cinq pixels contre référence de neuf ; autres petits participants séparés | Préparer leur accès tout en gardant la référence isolée. |
| L3 A29 / 6, A31–33 / 8–10 | Route vers les ressources, barrière finale conservée ; cinq puis quatre, trois et deux passages fermés | Distinguer taille et accès : même une pièce assez grande doit disposer d'une route préparée. |
| L4 A40 / 6 | Neuf pixels contre treize ; cible déjà accessible ; passage hors de l'approche ; douze tours | Pourquoi **fermer** un passage maintenant : avancer un tour sans casser l'accès déjà acquis. |
| L5 A50–54 / 9–13 | La taille 21=21 est déjà acquise ; la route n'est pas entièrement ouverte | La suite prépare l'approche et ne dépend plus d'une croissance supplémentaire. |
| L6 A62–70 / 7–15 | Même bifurcation après la croissance observée à A61 : 21=21 mais route incomplète | Expliquer les passages restants et la barrière protégée, plutôt que répéter une intention de croissance. |
| L6 A72 / 17 | Taille 21=21, route préparée, cinq tours | Pourquoi ouvrir la dernière barrière maintenant ; distinguer victoire officielle et contact physique observé. |

Les actions L3 A30, L4 A37 et L6 A71 sont des essais de correspondance exacte d'une autre famille ; leur présence doit rester visible dans la chronologie. Elles ne sont pas supprimées ni expliquées après coup par la famille de croissance.

## Comparaison des canaux sur les mêmes actions F

### L4 A40 — fermeture qui laisse un tour à la croissance

**Why hérité :**

> The tracked piece covers 9 pixels and the reference piece covers 13. Toggling the passage at column 39, row 18 spends one turn and preserves the links already opened along the planned approach. The reserve shows 12 turns left.

**Why composé F :** absent.

**Check hérité :**

> Check whether the passage at column 39, row 18 closes and whether the tracked piece grows beyond 9 pixels.

**Check composé F :** absent.

**Observed hérité :**

> The passage at column 39, row 18 closed. The reserve went from 12 to 11 turns. The largest piece in the tracked growth state now covers 13 pixels, up from 9.

**Observed composé F :** `40 pixels changed. The return supported the prediction after Click.`

Le nouveau Why candidat capture le participant déjà accessible, la fermeture choisie, le tour attendu et les connexions conservées. Le nouveau Check candidat demande séparément fermeture, taille et réserve. Le retour composé F perd les trois faits utiles du retour hérité : il demeure non admis.

### L6 A62 — taille acquise, route encore incomplète

**Why hérité :**

> The tracked piece covers 21 pixels and the reference piece covers 21. The next passage on the approach reaches 2 smaller pieces while keeping the reference isolated. The reserve shows 14 turns left.

**Why composé F :** absent.

Le nouveau producteur joint la comparaison de taille au nombre réel de passages encore fermés sur la route sélectionnée. Il nomme le passage suivant et la barrière qui protège la référence. Le Check demande le nombre de passages restant après cette ouverture et une comparaison de la taille avec sa mesure précédente ; il n'exige plus une croissance au-delà d'une taille déjà suffisante. Le test oppose ce cas à la même approche avec une référence plus grande : seule cette seconde situation conserve la question de croissance.

Le texte exact et les coordonnées des deux pièces doivent provenir du nouveau reçu. Aucun exemple synthétique n'est présenté ici comme la phrase effectivement émise à A62.

### L6 A72 — dernière ouverture

**Why hérité :**

> The pieces measure 21 and 21 pixels. Connect the prepared route when the growing sprite reaches the required size. The reserve shows 5 turns left.

**Why et Check composés F :** absents.

**Observed composé F :** `SIC completed level 6.`

**Observed hérité :**

> The available images leave the predicted contact unverified. The final board stayed visible after the winning action. A patch of 31 connected pixels changed between row 52, column 36 and row 58, column 42. 8 other regions changed. The exact winning condition remains open. The game recorded another completed level.

Le producteur ajoute un candidat Why/Check fondé sur la taille et la route sélectionnées. Il n'invente aucun contact dans Observed. Le détail hérité doit rester orange tant que le producteur de retour ne conserve pas cette incertitude et les régions réellement observées.

## Faits capturés avant le geste

La capture conserve la phase effectivement retenue, le passage et son ouverture attendue, les boîtes/couleurs/aires des pièces, la route sélectionnée et ses passages ouverts, sa barrière encore fermée, les connexions avant/après bascule, les participants déjà accessibles, la réserve, les références d'apprentissage et le classement alimentaire calculé par le moteur.

La capture ne lance aucune nouvelle recherche et ne modifie pas le choix. L'anglais provient uniquement de l'AST grammatical existant ; aucune phrase entière héritée n'est convertie en certificat. La première rencontre n'est certifiée que si la forme correspond et si la capture contient une preuve d'apprentissage.

## Tests fournis et limites de validation

`tests/sic-compartment-growth-clarity.test.ts` contient des cas synthétiques qui appellent le véritable sélecteur temporel :

1. Taille suffisante avec trois passages encore fermés : le choix reste l'ouverture suivante de l'approche. En retirant le participant qui rend cette approche possible, le choix disparaît.
2. Référence plus grande et cible déjà accessible : fermeture d'un passage extérieur à l'approche, connexions conservées.
3. Approche déjà ouverte : ouverture de la dernière barrière, attente de rencontre sans affirmation de contact accompli.
4. Première rencontre : forme et preuve d'ouverture requises ; résultat encore inconnu.
5. Alimentation : formule et égalité du classement visibles ; contrôle explicite des ressources.
6. Preuve future : refus par la capture native.

Ces tests n'ont pas encore été exécutés lors de la rédaction initiale de cette note. Leur réussite, puis le rejeu natif source-identifié, sont nécessaires avant toute conclusion de non-régression.

## À rapprocher lors de l'intégration commune

Aucune modification de grammaire, rendu ou registre d'admission n'est faite dans ce lot.

- **Observed des passages temporisés** : composer ouverture/fermeture, réserve avant/après et variation de taille ou de ressources à partir des mesures déjà produites par `timedPassageReturn`. Contre-exemple requis : UPST L3 A25 conserve sept ressources et laisse l'alimentation non confirmée.
- **Observed de fin de niveau** : ne pas remplacer «contact non vérifié» par la seule victoire. Comparer L6 A72 aux animations probantes L3 A34, L4 A41 et L5 A55.
- **Choix rappelés d'une autre famille** : A20–24, A26–27, A42–43 et A48 utilisent `recall.compartment_*`. Leur producteur partagé n'est pas modifié ici.
- **Admission** : après lecture de l'anglais effectivement rejoué, qualifier Why, Check et Observed séparément et conserver le texte orange dès qu'un détail utile est perdu.

## Actions à ouvrir dans Playground

Démarrer UPST au niveau 1 en mode SIC et conserver la même session. Dans le résumé chronologique ouvrir **L1 A19**, **L3 A25/A29/A34**, **L4 A39/A40/A41**, **L5 A49/A50/A55**, **L6 A61/A62/A70/A71/A72**. Les numéros A désignent le compteur global ; les coups locaux sont donnés dans le tableau ci-dessus. Inspecter les preuves avant/après et l'animation de A72 pour vérifier explicitement ce qui reste non attesté.

Intégration sur main et publication du site : différées conformément à la coordination des cinq lots.
