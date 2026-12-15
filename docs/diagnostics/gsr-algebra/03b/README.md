# Lot 03B · Quelles propriétés séparent deux retours identiques localement ?

**Bilan du 15 décembre 2026.** Conserver la lecture locale et expérimenter un rappel temporel lorsque les observations locales se contredisent. Les quatre variantes initiales ne justifient aucun remplacement global. L’essai complémentaire récupère trois prévisions sur neuf. Il reste hors de l’arbitrage.

[Protocole initial](protocol.json) · [Calcul des propriétés](../../../../src/sic/algebra/context.ts) · [Banc](verify.mjs) · [Résultats et preuves](results.json) · [Lot 03](../03/README.md)

## Comparaison prévue avant la mesure

Le commit `91534fd09` fixe quatre vues de quatre propriétés. Les huit traces PRSM de RS-10L étaient déjà connues au lot 03. Les traces 0 et 2 servent au développement, les six autres à la comparaison. Aucune ne constitue une famille inédite. Le banc vérifie les images et prépare les prévisions avant de lire le retour du clic. Même [calcul de prévision](../03/forecast.mjs), même minimum de deux observations et mêmes plafonds par vue. La cible est l’acquisition d’une valeur, distincte de l’accès et de la victoire.

| Vue | Justes | Fausses | Abstentions | Préfixes sans modèle compatible |
| --- | ---: | ---: | ---: | ---: |
| Quatre voisins du clic | 19 | 5 | 108 | 9 |
| Contexte visible | 9 | 5 | 118 | 0 |
| Historique | 13 | 3 | 116 | 6 |
| Contexte et historique | 3 | 5 | 124 | 0 |

Le [lecteur existant](../../../../src/sic/linked-displays.ts) fournit les liens, la forme du contrôle, l’affichage et les états des champs. Le contexte mesure si la cible est partagée, la signature du contrôle, la présence d’un affichage et le nombre d’états distincts. L’historique indique si le contrôle ou la cible a déjà été rencontré, si les liens viennent de changer et si une valeur a déjà été acquise. La vue combinée conserve partage, signature, changement et acquisition passée.

La [mémoire du lot 02](../../../../src/sic/algebra/episodes.ts) est interrogée sur une seule question et une seule époque. Un témoin positif suffit pour une présence. Une absence demande un préfixe complet et lisible. Un changement repose sur les liens de l’image courante et ceux de l’observation qui précède la dernière transition. Les identifiants locaux servent au rapprochement. L’induction choisit parmi les propriétés proposées par le lecteur. Elle n’invente pas elle-même ces quatre vocabulaires.

## Ce que le contre-exemple révèle

Sur la trace 2, niveau 6, avant les clics des révisions 24 et 26, la même commande vise le même point. Les deux contrôles partagent d’abord une cible, puis leurs liens se séparent. Les résultats divergent. Le contexte rend ces observations distinguables. Il ne garantit pas la prévision suivante. À la révision 27, deux règles fondées sur le partage et le changement de liens divergent.

## Essai exploratoire après lecture des résultats

Reprendre la réponse locale. Uniquement si la recherche locale termine sans modèle compatible, consulter la vue temporelle. Ne pas confondre une contradiction avec une donnée manquante, un budget épuisé ou une valeur encore inconnue.

Sur 132 retours, le décompte passe à **22 justes, 5 fausses, 105 abstentions**. Les gains apparaissent aux couples (trace, révision) (2, 27), (3, 31) et (7, 22). Les six autres contradictions conduisent encore à une abstention. Les deux règles compatibles utilisent le changement récent des liens ou le réemploi du contrôle. Masquer l’une des deux propriétés au moment de prévoir suspend l’accord. Le test synthétique montre comment les départager. Les traces seules ne déterminent pas la cause.

Le second calcul ajoute 21 comparaisons de paires et 39 nœuds sur ces neuf cas. Au maximum par décision évaluée, les deux calculs cumulés atteignent 6 paires et 7 nœuds, sous les plafonds de 28 et 16. Le banc exécute toutes les vues pour les comparer. Ces comptes décrivent les opérations de recherche de la stratégie simulée, sans mesurer sa latence.

**Limite et suite.** Cette stratégie est sélectionnée après comparaison sur les mêmes archives. La figer avant une épreuve indépendante, puis chercher une situation où le contrôle déjà utilisé et les liens modifiés prédisent des valeurs opposées. Aucune partie lancée, aucune action décidée en jeu. PORT reste réservé.

Reproduction avec Node 24 depuis la racine, via `node docs/diagnostics/gsr-algebra/03b/verify.mjs` et `node --test tests/gsr-algebra-context.test.ts`. Les résultats conservés du lot 03 restent identiques.
