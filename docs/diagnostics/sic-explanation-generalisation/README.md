# SRA · Généraliser à partir des explications de SIC

**[Reprendre le lot actif](REPRISE.md) · [Première fiche de travail](lots/01-logi/LOT.md) · [Contrôle expérimental](lots/01-logi/PREUVES.md)**

Feuille de route du 10 décembre 2026. Le suivi courant tient dans `REPRISE.md`. Les deux documents du 9 décembre, [CHANTIER.md](CHANTIER.md) et [ANALYSE-01.md](ANALYSE-01.md), restent intacts avec leur [manifeste](MANIFESTE-ANALYSE-01.json). Le calendrier ci-dessous actualise leur ordre de travail. Leurs conditions de preuve restent applicables.

## La question à résoudre

**Comment reconnaître, à partir des observations du SRA, qu’une stratégie déjà comprise convient à un jeu nouveau, et à quel moment faut-il l’abandonner ?**

On part d’une explication anglaise pour retrouver les faits qui ont conduit au choix. On confronte deux épisodes graphiquement différents, on identifie les rôles et leurs relations, puis on fait varier une condition à la fois. La frontière recherchée est celle où une autre composition devient nécessaire. Une bonne phrase donne une hypothèse à éprouver. Les choix, les expériences et les contre-exemples permettent d’en juger.

Le premier problème est la révision en cours de plan. Un geste intermédiaire réussi peut laisser intact l’intérêt du plan, le diminuer ou révéler une meilleure suite. Une contradiction peut aussi laisser l’agent sans solution connue. Il faut alors rechercher une expérience qui départage les possibilités. Ces issues sont des hypothèses de travail. Une preuve manquante doit rester visible.

**Pourquoi commencer par LOGI ?** Nous disposons de décisions antérieures au résultat, d’un témoin où la cible est maintenue et d’un contrôle où le filtrage de la dernière mesure fait basculer la cible. La [préparation du lot 01](lots/01-logi/PREUVES.md) est vérifiée. La qualification de la relation et du transfert reste ouverte. Les chantiers de formulation peuvent avancer en parallèle. Conserver une rédaction anglaise souple, en séparant les faits dont SIC disposait, les phrases émises et les propositions de l’analyste.

## Une conversation par unité de travail

Viser une question, un petit groupe d’actions et un bilan court. Lorsqu’une ligne comporte plusieurs suffixes, **chaque suffixe a sa conversation**. Pour les jeux et les campagnes, une unité correspond à une version jouable, un contrôle ou une exécution identifiée. Scinder à nouveau dès que le travail devient plus large. Les phases A à E reprennent le [cadre initial](CHANTIER.md#10-plan-dexécution-et-livrables-limités).

### A · Comprendre les décisions

| Lot | Périmètre | Résultat qui clôt le lot |
|---|---|---|
| [01 · LOGI](lots/01-logi/LOT.md) | L4 A14–16 et L5 A20–21 | Expliquer la poursuite et la révision. Distinguer réussite du geste, choix de la cible et atteinte du but. Proposer une prédiction réfutable. |
| [02 · LP85][lp] | A181–185 uniquement | Identifier la prédiction contredite, les faits conservés, le premier essai utile et la reprise du plan. Dire si l’ancienne route reste défendable et pourquoi. |
| [03 · SS05][ss] | A139–140, si la reprise après expérience mérite d’être distinguée | Séparer l’effet inconnu avant le contact de la route calculée après le retour. Dire ce qui établit ou laisse ouverte la nécessité du contact. |

**Décision de passage.** Un épisode utilisable distingue connaissance antérieure, objectif, dépendance, prévision, retour, effet sur le choix suivant et inconnues. Si une phrase perd une condition, transmettre le manque au lot d’explicabilité concerné. Si la preuve elle-même manque, ouvrir une seule recherche ciblée ou clore par une limite. On peut sauter 03 si la question est déjà tranchée, en le motivant.

### B · Trouver une frontière entre principe et cas particulier

| Lot | Périmètre | Résultat qui clôt le lot |
|---|---|---|
| 04 · Une paire | Une paire candidate par conversation. Commencer par les bilans 01 et 02. | Comparer deux images et les dépendances réelles. Vérifier les différences graphiques, le rôle de la mesure, le plan restant et le moment de la décision. Classer en correspondance, contraste ou rejet. |
| 05 · Une condition | Une relation commune de la paire retenue | Nommer rôles, prérequis, effet attendu, portée et expiration. Faire varier une prémisse. Prédire le premier choix qui devrait changer et le cas où il devrait rester stable. |
| 06 · Reconnaissance | L’endroit où un fait est produit puis utilisé | Retrouver le mécanisme existant dans le code commun. Décrire une observation qui l’autorise, une ambiguïté, un démenti et un essai qui les distingue. Préciser comment SIC détecterait le cas sans identifiant de jeu. |

**Point d’arrêt.** LOGI et LP85 peuvent illustrer deux stratégies différentes. Si la paire échoue, garder le contraste et tester un seul autre candidat en 04b. Si le mécanisme commun reste introuvable, enregistrer cette limite. Différer la création de jeux destinés à le qualifier jusqu’à disposer de deux épisodes convaincants et d’une condition observable.

### C · Construire des jeux ARC-3 qui mettent le principe à l’épreuve

| Lot | Périmètre | Résultat qui clôt le lot |
|---|---|---|
| 07 · Protocole | Une décision critique et ses variantes | Définir avant tout réglage les observations, commandes, budget, réussite, oracle indépendant et réponses attendues. Prévoir la même apparence avec une relation différente et la même relation sous deux apparences. |
| 08a et 08b · Jeux | Un jeu interactif original par conversation | Produire une version jouable avec évolution d’état, retour visuel, conditions de fin et limites d’actions. Montrer une solution depuis L1 fondée sur ce que le joueur voit. Changer la représentation et les commandes entre les deux jeux. |
| 09a et 09b · Raccourcis | Un jeu par conversation | Essayer répétition, route mémorisée, indices graphiques, poursuite ou changement systématique et exploration aveugle. Sur petites instances, borner la recherche exhaustive. Corriger ou exclure toute variante contournable. |
| 10a · Recomposition | Une obligation changée | Varier l’ordre, le nombre de dépendances ou le moment où l’information devient accessible. Inclure ambiguïté et contradiction. Vérifier qu’un essai discriminant reste possible dans le budget. |
| 10b · Réserve | Un lot indépendant tenu à l’écart du développement | Figer générateur, critères, seuils, coûts, empreintes et règles d’ouverture avant évaluation. Garder les instances secrètes hors de la branche de développement. |

**Épreuve clé.** Sur deux variantes, faire réussir le même geste préparatoire. Le retour suivant doit rendre utile de poursuivre dans l’une et de réviser dans l’autre. Contrôler qu’attendre, répéter ou essayer toutes les options ne permet pas de contourner cette distinction dans le budget. Rapporter la portée des contrôles effectués.

### D · Mesurer la contribution du moteur

| Lot | Périmètre | Résultat qui clôt le lot |
|---|---|---|
| 11 · Référence | Un cas de développement depuis L1 | Figer le SHA et isoler le premier écart avec les seules commandes et observations publiques. Vérifier si le mécanisme existe déjà. |
| 12 · Modification ciblée | Un écart justifié | Tester une correction dans le moteur commun si nécessaire. Préserver les connaissances encore valides. Exclure les sélections par jeu, niveau, couleur absolue, coordonnées fixes ou parcours témoin. |
| 13a et 13b · Comparaisons | Une famille par conversation | Comparer référence, candidate et candidate privée du seul mécanisme étudié. Garder mêmes variantes et budgets. Relever le premier geste divergent, les tickets, le succès, les coûts et l’explication. |
| 14 · Diagnostic | Le premier échec ou le premier gain attribuable | Distinguer perception, représentation, accès, choix de l’expérience, exécution, exploitation du retour, composition, révision, explication et budget. Décider de conserver, restreindre, scinder ou rejeter la relation. |

### E · Qualifier et décider

| Lot | Périmètre | Résultat qui clôt le lot |
|---|---|---|
| 15a et 15b · Transferts | Un transfert indépendant par conversation, sur la même candidate figée | Rejouer en natif depuis L1. Vérifier la réutilisation au premier geste utile, les rôles conservés, l’ambiguïté, la contradiction et la recomposition. Consigner les échecs. Toute retouche impose une nouvelle réserve pour une nouvelle qualification. |
| 16a · Continuité | Contrats du dépôt | Examiner les tickets réellement exécutés, les effets physiques et `npm run test:sic-continuity` avant intégration. |
| 16b · Régression | Une campagne identifiée sur un SHA | Pour la campagne complète, utiliser GitHub Actions, conserver les identifiants et reprendre les résultats sans relancer les lots validés. Séparer lancement et lecture si besoin. |
| 17 · Verdict | Un principe et son domaine | Rapporter les acquis, échecs, coûts, limites et lacunes de langage. Décider si l’intégration est justifiée. Traiter intégration et publication dans des conversations dédiées selon les [règles du dépôt](../../../AGENTS.md). |

La qualification suppose le scénario réel depuis L1 et au moins deux transferts distincts. Une victoire isolée, un nombre de phrases validées ou une simple variation graphique ne suffisent pas. Si l’agent obtient le même résultat sans la capacité étudiée, examiner le raccourci ou la redondance avant de lui attribuer un gain.

## Pistes conservées pour un autre cycle

- **ESCT A81–86** permet d’étudier une confirmation locale qui laisse une autre condition incertaine. **M0R0 A198–210** permet d’examiner jusqu’à quand un passage doit rester ouvert.
- **DICO A28–30** et les répétitions de **LP85** aident à distinguer changement de vue, essai informatif et répétition sans information.
- **FT09–LOGI** reste une comparaison entre modèle confirmé et modèle révisable. **FT09–KA59** reste écartée. Les réserves SS10–SS25 ne servent pas à construire le principe.

Ces pistes ne sont pas des prérequis pour commencer 01. Les détails historiques et les motifs de rejet sont conservés dans [l’analyse 01](ANALYSE-01.md).

[lp]: https://github.com/yannick-fontan-1981/sra-playground/blob/1e48ce6c03513fe87ef14be3f751fe5031a7fd01/docs/diagnostics/sic-clarity-lot-3/lp85-native-review-26a616.json
[ss]: https://github.com/yannick-fontan-1981/sra-playground/blob/1e48ce6c03513fe87ef14be3f751fe5031a7fd01/docs/diagnostics/sic-clarity-lot-3/series-17.md
