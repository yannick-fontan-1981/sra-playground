# Explicabilité des phrases dynamiques — barème et calcul

## Barème antérieur retrouvé

Le programme [`sic-compositional-language-program.md`](../../architecture/sic-compositional-language-program.md), section « Critères de fin », exige déjà une note de **0 à 5** pour la clarté, la fidélité, la continuité, le vocabulaire et l'utilité des preuves, publiée par jeu avec les ancrages d'action. Le checkout `b28ccdecf7faee3082ceaaa727a9eaae7f4742f3` ne contient pas de formule de pondération ni de jeu de notes chiffrées pour ce barème. Il serait donc trompeur de présenter une pondération nouvelle comme un ancien calcul reproduit.

La demande du 9 décembre conserve cette échelle, intègre le vocabulaire dans la clarté pour une personne non technique et demande explicitement la couverture des moments décisifs. Les cinq axes ci-dessous sont pondérés à égalité. Ce changement est déclaré ici ; les anciennes phrases à trous ne sont pas notées à nouveau et leur éventuelle bonne rédaction ne donne aucun point aux phrases dynamiques.

## Cinq axes de qualité

| Axe, sur 5 | Question de revue | Ce qui ne suffit pas |
| --- | --- | --- |
| Clarté, vocabulaire compris | Une personne non technique comprend-elle ce qui motive ce geste, avec des objets et des relations identifiables ? La grammaire et la longueur aident-elles à comprendre ? | Une phrase non vide, une syntaxe typée ou des coordonnées seules. |
| Fidélité au choix du moteur | Les éléments de la phrase correspondent-ils aux faits effectivement retenus avant le geste, à l'hypothèse et au critère de comparaison ? L'incertitude reste-t-elle visible ? | La seule réussite du jeu, une explication plausible après coup ou un nom de stratégie. |
| Logique des enchaînements | L'essai, son attente, son résultat et la décision suivante ont-ils une relation intelligible ? La révision et la réutilisation des acquis apparaissent-elles ? | Une suite de commandes et un résultat officiel sans lien causal. |
| Utilité des preuves | Peut-on retrouver l'observation, la portée du fait, la comparaison et le retour avec leurs bons ancrages ? La preuve aide-t-elle à comprendre le motif ? | Un hash, une référence existante ou un compteur de pixels ne prouvent pas seuls la justification. |
| Couverture des moments décisifs | Les moments repérés ont-ils les trois textes composés, leurs faits source et une preuve préalable liée ? Les niveaux non atteints et les récupérations restent-ils comptés ? | Une moyenne sur les nombreux gestes routiniers qui masquerait une lacune au changement de mécanisme. |

Pour les quatre premiers axes, les jugements éditoriaux sont conservés par jeu, avec les textes effectivement relus, leur empreinte et les raisons du score. Les scores de revue sont autorisés de 0 à 5 ; la précision affichée du total est de 0,1 point et n'est pas une mesure psychométrique.

| Repère | Interprétation de la revue |
| --- | --- |
| 0 | Aucun contenu dynamique correspondant à cet axe n'est attesté dans les cas relus, ou une contradiction matérielle le rend inutilisable. |
| 1 | Fragment peu utile : action ou constat isolé, lien décisif incompréhensible. |
| 2 | Intention ou mécanisme reconnaissable, mais un lien causal, une identification ou une preuve déterminante manque. |
| 3 | Chaîne compréhensible dans les cas relus, avec des défauts ou des limites encore significatifs. |
| 4 | Explication claire et fidèle dans les cas relus, preuves utiles, défauts limités. La note demeure provisoire si la revue est partielle. |
| 5 | Très bonne qualité sur l'axe examiné. Ce jugement sur des exemples ne dispense jamais de la qualification de toutes les variantes ni des autres canaux. |

## Calcul publié

`Note dynamique = (Clarté + Fidélité + Enchaînement + Preuves + Couverture décisive) / 5`.

Les cinq valeurs sont sur 5, le résultat est arrondi à un chiffre après la virgule. Le taux de migration n'est pas un coefficient du calcul. Un texte candidat peut être lisible alors que sa qualification est encore ouverte ; inversement un texte qualifié peut rester difficile à lire.

La cinquième valeur est un indicateur reproductible : `5 × moments avec raison, attente et résultat composés, faits source retenus et preuve préalable liée / moments repérés`. Elle est arrondie à 0,1. C'est une couverture du **contenu dynamique candidat**, distincte de la couverture sémantiquement qualifiée. Une phrase orange reste donc une lacune de migration, même quand le texte dynamique candidat a reçu des points de qualité.

Les moments repérés sont l'entrée et la dernière action de chaque niveau, la première occurrence de chaque variante de clause, chaque récupération, et les retours explicitement marqués contradictoires. Une même opération ne compte qu'une fois. Pour chaque niveau sans aucune action exécutée, l'entrée et la fin sont deux moments absents. Cette sélection mécanique ne prétend pas épuiser les moments décisifs réels : la revue doit encore compléter les cas où le changement déterminant ne modifie pas la forme de clause. KA59 conserve notamment les lacunes des niveaux non parcourus.

## Portée des notes C

La campagne évaluée est figée sur `71ad8b32e1f0f18529e4221438ab02c45392f625`, run `48314867800`. Les 26 archives, leurs reçus et les index par jeu fixent les textes et les dénominateurs. Le **corpus de travail conserve 517 cas sélectionnés** : première action, entrée dans le dernier niveau atteint, dernière action, changement de critère, raison la plus longue, première raison absente s'il y en a une, et chaque récupération. FT09 ajoute explicitement les actions 63 et 64 demandées et les actions 46, 47, 48 et 61 du défaut numérique découvert ensuite.

La **revue éditoriale effectuée porte sur 327 opérations** de ce corpus : premières et dernières actions, raisons les plus longues, cinq récupérations et neuf actions FT09. Les textes composés et les faits récapitulatifs de ces opérations ont été relus. Les autres cas sélectionnés restent disponibles pour poursuivre la revue ; ils ne sont pas déclarés relus. Les champs `reviewedSamples` énumèrent exactement les opérations évaluées. Les constats de fidélité reposent sur ce rapprochement aux faits retenus et restent provisoires tant que la revue des branches source, de toutes les preuves détaillées et des variations causales n'est pas achevée.

La [revue FT09 étendue](ft09-candidate-c-review.md) a trouvé un compteur de progression périmé aux actions C 47–61. L'ajout des cas 46, 47, 48 et 61 pénalise la fidélité et l'enchaînement de FT09, malgré les preuves valides des actions 63/64. Les corrections source de la candidate suivante ne sont pas créditées à la note historique C. C'est une limite concrète de l'échantillonnage initial et une raison de conserver le statut provisoire.

Les **109 notes sont provisoires** : les exemples relus ne couvrent pas nécessairement chaque variante, l'inventaire des moments décisifs est mécanique et la qualification indépendante des attentes et résultats reste ouverte. Les champs `reviewCoverage` et `limitations` donnent cette portée pour chaque jeu. Une note ne vaut ni preuve de victoire, ni preuve de transfert, ni certificat de migration.

Les compteurs de migration C restent historiques et indiquent séparément `composed_qualified`, `prewritten`, `absent`, ainsi que les clauses structurées en attente. Ils ne deviennent pas les compteurs d'un moteur modifié ou d'un registre de qualification ultérieur. L'interface doit afficher explicitement le nom de la campagne et son SHA lorsqu'elle présente ces notes à côté d'une session plus récente.

## Reproduction et garde contre une note périmée

Après extraction et indexation intègres des 26 lots :

```bash
node scripts/sic-explainability-rating.mjs corpus EXTRACTED REPORT_JSON CORPUS_JSON
node scripts/sic-explainability-rating.mjs compile CORPUS_JSON REVIEW_JSON RATINGS_JSON RATINGS_MD
node scripts/sic-explainability-rating.mjs summary RATINGS_JSON SUMMARY_JSON
node --test tests/sic-explainability-rating.test.mjs
```

Le compilateur exige exactement les 109 jeux du corpus, le même SHA, une appréciation motivée pour chaque axe éditorial, des ancrages existants et l'empreinte exacte des textes relus. Il refuse une déclaration de revue complète fondée sur un échantillon. Les tests vérifient notamment qu'un changement de taux de migration ne change pas la note, qu'une phrase ou une source modifiée invalide la revue antérieure et qu'une récupération ou un niveau non observé reste une lacune.
