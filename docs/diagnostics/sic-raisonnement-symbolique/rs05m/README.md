# RS-05M et N · Choisir une expérience et apprendre dès la première vue

**14 décembre 2026 · Pilote de recherche, sans modification du moteur par défaut ni du site.** [Protocole initial](PROTOCOLE.md) · [Réserves de transfert](TRANSFERT.md) · [Décisions détaillées](levels.json) · [Gestes par niveau](niveaux.csv) · [Catalogue](catalogue.json)

Le moteur commun expérimental passe de **22 à 26 crédits** sur sept parcours depuis L1. Les quatre crédits supplémentaires avaient des précédents dans les pilotes spécialisés. Leur retour dans une même exécution est le résultat du raccordement. La preuve la plus nette concerne la révision des rôles. Son retrait fait perdre trois crédits. La règle C06 économise 26 gestes sur SS15. Sur SS11, le test choisi identifie la loi plus tôt, mais la recherche directe informée gagne aussi.

## 1 · SS11 L8 et calibration de la confiance

Le [diagnostic avant action](opening.json) et le [choix](choice.mjs) séparent le transfert des rôles appris de la portée encore inconnue. La lecture de L ne suffisait plus. Les six hypothèses combinent trois portées (contact, sol continu ou franchissement de l’eau) et deux catégories de cible (charge seule ou charge et acteur). C13 confronte les prédictions incompatibles. Le contrôleur calcule des chemins complets à savoir identique, émet seulement le préfixe jusqu’au prochain échange, puis confronte l’effet au retour avant de reconstruire la suite. Une réponse absente ou non liée ne réfute aucune hypothèse.

| Stratégie exécutée | Identification au L8 | Gestes L8 | Depuis L1 | Coût cumulé des six hypothèses |
|---|---:|---:|---:|---:|
| Recherche directe informée | 9 | **65** | **323** | 104 |
| Rapport information/coût | 10 | 71 | 329 | 107 |
| Jugement sur le chemin complet | **4** | 69 | 327 | **89** |

Le [calcul](../../../../src/sic/inner-voice-experiment-choice.ts) cumule, à poids égaux, les gestes jusqu’au premier désaccord prédit ou jusqu’à la fin du chemin compatible. Pour le chemin retenu, cinq modèles prédisent un refus au geste 4 et le dernier atteint le but en 69 gestes. Le coût est donc 5 × 4 + 69. Ce critère ignore le prix d'une reprise après réfutation. **Ajustement** · Séparer le coût de connaissance du coût de résolution. Une règle déjà identifiée n’a plus besoin d’être redécouverte.

Les trois exécutions ont les mêmes sept premiers niveaux en 258 gestes. Le [contrôle physique](continuity.mjs) rejoue les commandes sans appeler le solveur, vérifie les images intermédiaires, les signatures de chaque niveau, les échanges et le crédit terminal. [Reçus](continuity.json). Au premier essai choisi, un acteur franchit l'eau sur onze cases et échange sa place avec l'autre. Le retrait de C13 ou du jugement sélectionne le même chemin que la recherche libre dans le comparateur. Le témoin libre est exécuté une fois. Ce retrait est un contrôle de choix, sans exécution de deux moteurs amputés de toute BCA ou de toute voix.

| Variante physique de L8 | Identification pilote / direct | Gestes pilote / direct |
|---|---:|---:|
| Variante de présentation | 2 / 7 | 65 / 63 |
| Carte transformée | 3 / 11 | 73 / 68 |

Les [variantes](spatial.mjs) réutilisent le banc de RS-04F, sans nouveau parcours L1. En bloquant le premier échange à vue initiale identique, le pilote suspend le suffixe et conserve cinq hypothèses. Leur portée et leur cible varient ensemble. La distance seule n’explique pas le refus. Tester une charge à portée égale, puis un acteur à courte portée, permettrait de séparer ces dimensions.

## 2 · Déclenchement et arbitrage avec les acquis

Le [raccordement](native.mjs) utilise la géométrie visible et une scène lisible avec eau ou contour de projection. Une porte sans modèle bloque l’essai initial. La première version laissait le test ouvert après une scène illisible. Sur SS10, au geste 135, le pilote a tenté une sélection au lieu du mouvement initial de L3. Il a plafonné à deux crédits. La correction `1e133b954` ferme cette possibilité à l’émission du premier ticket, y compris après une reprise. Ce verrou porte sur l’historique de la session. Il ne teste aucun identifiant de jeu ni de niveau.

| Parcours | Crédits L → M/N | Gestes des niveaux crédités | Premier écart avec L ou limite |
|---|---:|---|---|
| SS10 | 8 → 8 | 73, 61, 62, 41, 18, 73, 82, 153 | Après correction, même trajectoire et mêmes tickets. Une reprise au L4. |
| SS11 | 7 → 8 | 63, 29, 17, 31, 40, 34, 44, 69 | Action 260. Les six hypothèses sont départagées à l’action 262. |
| SS12 | 0 → 0 | — | Même arrêt au L1. |
| SS13 | 0 → 2 | 68, 82 | Projection dès l’action 1. Plafond atteint au L3. |
| SS14 | 1 → 1 | 188 | Même arrêt au L2. |
| SS15 | 0 → 1 | 47 | Choix d’un acteur dès l’action 1. Plafond atteint au L2. |
| PRSM | 6 → 6 | 4, 4, 4, 4, 7, 5 | Les 28 commandes restent dans `sic_measure_and_match`. |

Les essais démarrent au L1 sans réinitialiser la mémoire entre niveaux. Plafonds de 160 actions pour SS10, 150 pour PRSM et 240 pour les autres. Les coûts des niveaux non crédités restent dans le CSV. PRSM conserve sa [preuve de liaison entre lecteur et champ](../../sic-bca-experiment/BILAN.md). Les empreintes identiques montrent que la trajectoire est préservée. Le nouveau mécanisme ne prend aucun de ses 28 choix.

| Retrait dans le lecteur initial | SS13 | SS15 |
|---|---|---|
| Révision des rôles par Inner Voice | 0 crédit, premier changement au geste 2 | 0 crédit, premier changement au geste 3 |
| Priorités BCA, mêmes rôles et prévisions disponibles | 2 crédits en 150 gestes, mêmes commandes | 1 crédit en 73 gestes, premier changement au geste 2 |
| Réservation C06 seule | Pas de conflit observé justifiant ce contrôle | 1 crédit en 73 gestes, premier changement au geste 8 |

Le retrait des priorités BCA compare au test discriminant le moins coûteux du [lecteur initial](../rs05/voix.mjs). Il laisse intact le reste de SIC. Les deux essais de 73 gestes empruntent des chemins différents. **Ajustement** · Préserver la révision même quand la sélection de l’essai est simple. La BCA apporte ici une économie ciblée sur la seule ressource disponible pour deux passages. Aucune attribution des deux crédits SS13 à cette priorité.

## 3 · Transférer la méthode, comparer avec un concurrent informé

Le [banc](transfer.mjs) restaure sa scène entre deux essais. L’arbre de décision minimise la somme des coûts de toutes les branches pour une loi cachée uniforme. Le choix en jeu de la partie 1 minimise une autre quantité, le coût jusqu’à la première réfutation d’une trajectoire. Une réussite de l’arbre ne valide donc pas à elle seule la politique native.

| Domaine simulé | Lois × scènes | Arbre | Gain par coût | Essai le moins cher |
|---|---:|---:|---:|---:|
| Cible et portée | 6 × 4 | 192 | 192 | 196 |
| Rayon de protection | 7 × 6 | 326 | 336 | 352 |

Toutes les lois sont identifiées. Sur la protection, l’arbre utilise 122 essais contre 134. Il gagne dans 18 cas, égale le rapport gain/coût dans 18 et perd dans six. Les [résultats](transfer.json) comptent les restaurations séparément. Le coût des essais inclut le déplacement et l’interrogation, sans facturer le retour au départ. Les quatre rotations d'une grille ne constituent pas quatre jeux indépendants.

**CGWL, cas de développement.** Le [lecteur préalable à la commande](transport.mjs) projette un dépôt en évaluant les distances des deux charges au protecteur. La première collecte a dépassé les 14 secondes autorisées au L4. La nouvelle collecte, sous le même plafond et avec moins de concurrence locale, finit les six niveaux en 167 gestes avec la trace de référence. Sur 100 commandes avec charge, l’arrivée seule retrouve 84 choix, la règle de L en retrouve 94 et la proximité 92. Quatre désaccords disparaissent et six dépôts anticipés apparaissent. Deux dépôts intermédiaires sur la rive initiale restent inexpliqués. [Détail](proximity.json).

L'accord mesure une correspondance avec les choix exécutés. Il ne mesure pas la sûreté de choix qui n’ont jamais été exécutés. Une lecture rétrospective restreinte au dépôt terminal atteint 96 accords. **Ajustement** · Garder le jugement de L. Pour aller plus loin, distinguer un dépôt permis d’un dépôt utile pour préparer la prochaine prise. Le résultat de 96 reste une hypothèse à confronter à de nouvelles scènes.

## 4 · Apprendre, restituer et répondre

**Généralisation fondée sur l’explication.** Le [lecteur de preuves](../../../../src/sic/inner-voice-proof-transfer.ts) parcourt les parents d’une conclusion, remplace les noms locaux par des rôles et recherche des associations compatibles dans un autre épisode. Sur [SS11 L7](learn.mjs), cinq prémisses portent la conclusion de libération. Dépendance, relais et persistance sont séparés des prévisions de maintien du bénéfice et d’ouverture d’une possibilité. Le retrait de chacune suspend le résultat. Le sol sans lien direct et la réussite future peuvent être masqués. Le graphe explicatif est fourni à partir de l’épisode, la généralisation des rôles est calculée. La physique n’est pas induite automatiquement.

Les [16 cas réservés](learn.json) comprennent une réception ambiguë, un verrou indépendant et des vues finales identiques appelant des choix opposés. À mémoire fraîche, la règle utilise huit essais locaux et coûte 28 unités. L’agent qui teste à chaque fois en utilise seize et coûte 44. La restauration et la règle directe informée coûtent 28. Aucun mauvais choix dans ce banc où l'essai local révèle exactement l'état. Il s’agit d’une simulation contrôlée, sans crédit supplémentaire en jeu.

**Resolution Summary.** Le [lecteur](read.mjs) travaille sur les tickets du pilote. Il recompose les propositions avec la grammaire anglaise commune et vérifie l’existence de leurs sources. [Mesures et exemples](reading.json).

| Champ sur 2 262 commandes | Composé et contrôlé automatiquement | Sans proposition dans ce lecteur |
|---|---:|---:|
| Why | 5 | 2 257 |
| Check | 126 | 2 136 |
| Observed | 2 262 | 0 |

Une prédiction différente possible ne suffit pas à établir que le moteur voulait la départager. Seuls les essais choisis explicitement et la relève étayée alimentent les motifs. Pour beaucoup de retours, le fait disponible se limite à la variation du nombre de pixels entre les deux vues stables. Un crédit officiel et une comparaison d’arrangement ne sont ajoutés que si disponibles. Les reprises hors commande restent dans le CSV. Le nouveau lecteur n’inclut aucun texte fixe ou mixte. Le panneau historique, qui contient encore des explications préécrites, reste hors de ce décompte. Les lectures fermée, silencieuse et affichée laissent les données immuables hors ligne. La parité avec le véritable panneau ouvert et la relecture humaine à l’aveugle restent à établir.

**Dialogue en lecture seule.** Le [lecteur de questions](ask.mjs) accepte un vocabulaire français limité et renvoie les preuves avec le texte anglais. Dans l’archive IV04, T295 atteste le maintien, T301 le transfert et T307 le crédit. La numérotation diffère du parcours courant. Les citations historiques sont exclues du compteur de composition. Les six questions sur le crédit avec paraphrases passent, y compris après retrait de leur source. À T296, la phrase sur la dépendance est retirée si l’appui de T295 manque. Le terme exact de la protection reste indéterminé. La [recette](dialogue.json) teste également une clarification, une correction limitée aux deux demandes dépendantes et un désaccord sur une réservation de salle. Les corrections, les hypothèses et les conditionnelles sont testées comme requêtes structurées. Le prototype ne permet pas encore une conversation libre.

## 5 · Décision de qualification

[Campagne GitHub](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49296268226) sur `a767274b1`, comparée aux 111 reçus K.7 de `c754a3c42`. Les 29 tâches terminent en 13 min 21 s, dont 27 lots de rejeu et 20 lots simultanés au maximum. **720 crédits, 19 632 gestes, aucun écart sur les 111 jeux.** Le [comparateur](catalogue.mjs) vérifie les empreintes cumulées de niveaux, budgets, effets, séries, décisions, familles, lectures de relations et recherches. Les sept cohérences instrumentées par K restent identiques. Par exemple, C13 compte 84 applications et 78 confirmations locales. Ces compteurs existants sont distincts des nouvelles expériences de portée.

Aucune entrée du catalogue ne déclenche la découverte des rôles ni le nouvel arbitrage. La campagne précède le verrou du premier ticket. Ce verrou supprime uniquement une activation tardive. Le relevé ne contient aucune activation à supprimer sur ces 111 parcours, ni sur les six complémentaires conservés. SS10, seul cas touché, a été rejoué avec la correction. Les reçus de `5072c073b` précèdent seulement la modification du lanceur GitHub pour `a767274b1`. Les versions réellement testées figurent dans le CSV. Ces éléments justifient la réutilisation, sans annoncer une nouvelle campagne sur le dernier commit.

**Décision** · Garder SIC par défaut. Conserver le pilote sur sa branche pour la recherche. Les sept parcours ne font pas partie des 111. Les gains ciblés justifient de conserver les deux lecteurs expérimentaux et de mesurer désormais la valeur d’une information qui sera réutilisée. Le catalogue ne fournit aucune preuve de gain général supplémentaire.

### Refaire les contrôles sans rejouer les jeux

Depuis la racine du dépôt avec Node 24, le premier appel vérifie les pièces versionnées et réexécute les simulations et le contrôle physique local de SS11. Il ne relance aucun solveur. Les trois autres appels interrogent les faits.

```powershell
$d = 'docs/diagnostics/sic-raisonnement-symbolique/rs05m'
node "$d/verify.mjs"
node "$d/ask.mjs" IV04 "À T295, avais-tu déjà gagné ?"
node "$d/ask.mjs" SS11 "Pourquoi au geste 262 ?"
node "$d/ask.mjs" SS13 "Que vérifier au geste 1 ?"
```

Pour un nouvel audit complet, [catalogue.mjs](catalogue.mjs) prend les répertoires décompressés de K.7 puis de M, avec les fichiers `run.json` et `jobs.json` des exécutions. [levels.mjs](levels.mjs) prend les reçus locaux de M puis ceux de L. Les reçus bruts incluent les tickets émis et restent distincts des extraits versionnés. TypeScript, 156 tests ciblés et la relecture de 182 niveaux de continuité historiques passent. La dernière vérification porte sur les archives existantes, pas sur 182 niveaux nouveaux.
