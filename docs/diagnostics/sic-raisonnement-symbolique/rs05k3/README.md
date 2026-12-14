# RS-05K.3 · Quand une absence compte-t-elle comme un manque ?

**14 décembre 2026 · [Résultats K.3a à K.3f](RESULTATS.md)** · [Suivi de SS10 à SS15 et PRSM](niveaux.csv). La nouvelle lecture conserve les trajectoires en observation. CWSE départage cinq prédictions. Aucun réemploi sur CGWL et ESCT. SIC reste le moteur par défaut.

[Chantier commun](../CHANTIER-COMMUN.md) · [Suivi des 57 scénarios](SUIVI.md) · [Bilan K.2](../rs05k2/README.md) · [Proposition scientifique](conception/RS05K3-proposition-scientifique.md)

## Ce que le moteur doit pouvoir distinguer

Un espace entre deux éléments peut être une place à remplir, un passage à préserver ou une zone encore mal observée. Pour justifier une intervention, Inner Voice doit pouvoir répondre à trois questions. Quelle exigence s’applique ici et maintenant ? Quelle observation prouve qu’elle reste insatisfaite ? Qu’est-ce qui serait possible ensuite si elle était satisfaite ?

| État de connaissance | Condition à vérifier | Conséquence autorisée |
|---|---|---|
| Témoin non détecté | Le lecteur ne trouve rien, sa couverture reste incertaine | Garder l’hypothèse ouverte. |
| Absence observée | Le domaine, la propriété et l’instant ou la fenêtre sont effectivement couverts | Conclure uniquement dans cette portée. |
| Manque sous un modèle | Un rôle est attendu et exigible dans ce modèle. Aucun réalisateur n’est observé dans le domaine couvert | Conserver l’origine et les suppositions du modèle. Une lacune peut concerner une relation entre objets présents. |
| Manque fonctionnel étayé | Une preuve supplémentaire relie l’exigence à une capacité ou à un objectif | Comparer réparation, substitution, attente et maintien du vide. Préciser si la nécessité porte sur un plan ou sur un ensemble fermé de possibilités. |

**Règle de décision.** Une régularité peut suggérer un modèle. La lacune déduite de ce modèle ne peut pas lui servir de confirmation. Toujours conserver les explications compatibles et la possibilité d’un mécanisme inconnu.

## Six étapes et leurs critères de sortie

| Lot | Travail retenu | Preuve de sortie |
|---|---|---|
| **K.3a · Observation** | Dissocier C01, C02, couverture et obligation. Maintenir le contrat historique de l’expérience sélective. | Les dix contrôles ci-dessous passent. Expliquer chaque changement de compteur, sans altérer les commandes. |
| **K.3b · Révision** | Relier les prémisses conjointes et les justifications alternatives aux sources de K.2. Distinguer prémisse, liaison, contexte et mesure. | Retirer toutes les copies d’une preuve, préserver l’autre justification et refuser un cycle sans racine. Une conclusion privée de son dernier support redevient inconnue. Vérifier les retours tardifs et les contrôles T43 et T44. |
| **K.3c · CWSE** | Formuler avant l’action des prédictions rivales, dont l’hypothèse d’une fenêtre temporelle P22. Éprouver C03, C07, C09 et C16 seulement si leurs minima sont réunis. | Viser un premier choix utile. Montrer ce qu’un retour a départagé et à quel coût. Si aucun test ne départage les modèles, documenter les observations et le budget sans revendiquer de gain. |
| **K.3d · Arbitrage et EBG** | Comparer les politiques A à D. Extraire une règle conditionnelle avec rôles, gardes et contre-exemples. Tester les retraits E à G. | Prédire le premier écart à la suppression de la règle ou de sa preuve. Prouver la faisabilité de la suite dans les mondes considérés et publier les cas de parité. |
| **K.3e · Transfert** | Figer la version puis mesurer CGWL et ESCT depuis L1 sans réglage entre les deux. Exécuter les variantes réservées H. | Publier les deux résultats. Un transfert exige au moins un réemploi causal hors CWSE, confirmé par retrait. Évaluer séparément le gain en crédits ou en gestes. |
| **K.3f · Qualification** | Consolider les 57 scénarios traduits et exercés, les contrôles natifs, la continuité et les coûts. | Avant adoption, comparer le catalogue sur la version figée avec les reçus compatibles. Préserver les crédits protégés et signaler chaque régression. Le choix du moteur par défaut reste en K.7. |

La règle EBG de K.3d concerne le rétablissement d’une précondition. K.4 approfondit les suites viables, K.5 les coûts d’engagement et de retour, K.6 la durée de vie et le transfert des règles. K.3 aborde ces questions à la mesure du cas étudié.

## K.3a · Lecture parallèle en observation

Dans [RelationEngine.prepare](../../../../src/sic/relation-engine.ts), le lecteur géométrique historique fournit les deux indicateurs ensemble. Dans [relation-hypotheses.ts](../../../../src/sic/relation-hypotheses.ts), C02 dépend de C01 et le contrat `selectiveEdit` requiert sept conditions. Conserver ce contrat pour COMB et TEQU pendant la migration. Le [lecteur indépendant](../../../../src/sic/coverage-reasoning.ts) sépare ces deux questions en observation.

- **C01** s’ouvre sur deux sujets distincts et un indice d’appariement. Accepter l’ambiguïté et les associations plusieurs-à-un. Ne présumer ni totalité ni fonction commune.
- **C02** examine si les exigences d’un schéma explicite sont satisfaites, même sans C01. Distinguer satisfaction, manque conditionnel et information insuffisante. Ajouter un cas sans aucune paire morphologique, par exemple une précondition apprise qui exige un signal avant une opération.
- **Télémétrie** · Conserver les compteurs historiques séparément. Compter les indices, questions ouvertes, exigences étayées, lacunes supposées et prédictions testables. Un fait partagé conserve une seule racine de preuve. La restitution peut lire ces faits, sans effet sur la sélection ou la mémoire.

### Dix contrôles de sortie

Les identifiants renvoient aux [scénarios fournis](conception/RS05K3-tests.json). Les exemples complémentaires couvrent les écarts entre la transmission et le catalogue. Seules les assertions réellement exercées comptent. T02 demande une clôture temporelle en K.3b, même si sa partie descriptive sert dès K.3a.

| Contrôle | Observation attendue | Cas à mobiliser |
|---|---|---|
| 1 | Une correspondance peut exister sans obligation de clôture. | T01, T03, T04 et variante sans schéma |
| 2 | Un schéma borné peut être satisfait. C02 peut aussi s’ouvrir sans C01. | T01, T05, T10 et variante du signal |
| 3 | Un intervalle double isolé reste un indice géométrique. | T05 et T06 avec puis sans source d’exigence indépendante |
| 4 | Un passage utile reste libre. | T07 |
| 5 | Un objet masqué ou hors champ laisse la présence inconnue. | T08 |
| 6 | Une régularité accidentelle et une asymétrie informative restent envisageables. | T04 et lecture descriptive de T12 et T13 |
| 7 | Une préparation en cours ne déclenche aucune réparation prématurée. | T09 |
| 8 | Copier ou retirer une source conserve le bon nombre de preuves et les faits indépendants. | Contrôles K.2, puis T23, T24, T43 et T44 complets en K.3b |
| 9 | Les faits et décisions sont stables avec restitution coupée et aperçus répétés. | T53 et T54 |
| 10 | La recevabilité, les prévisions et les commandes des expériences sélectives antérieures sont conservées. | [Tests du moteur](../../../../tests/sic-relation-engine.test.ts), [preuves](../../../../tests/inner-voice-proofs.test.ts), COMB et TEQU |

Comparer SIC, observation avec restitution et observation sans restitution à budgets identiques. Vérifier les empreintes des commandes, plans autorisés et retours, la mémoire décisionnelle partagée et la mémoire de l’observateur avec et sans rendu. Mesurer temps mural, calcul et pic mémoire. Un parcours interrompu ne valide pas la non-interférence.

## De CWSE au transfert

La [matrice historique](../rs05k/matrix.csv) donne six crédits en 195 gestes sur CWSE. Les 72 détections sur 194 examens n’ont conduit à aucune proposition appliquée. Les [lectures antérieures](../../sic-causal-111/architecture/lectures.csv) évoquent aussi le placement, l’orientation et le moment de réception. Comparer ces explications à celle d’un manque spatial. Le gain visé sur ce préfixe est une économie à six crédits constants.

- **C03 · Symétrie**. Fixer une transformation et un invariant, puis prédire sur une partie indépendante. Une asymétrie peut renseigner sur un rôle.
- **C07 · Complémentarité**. Comparer A, B et leur combinaison à échéance comparable. Vérifier l’ordre et la redondance.
- **C09 · Utilité**. Comparer les possibilités futures avec et sans l’effet, coût complet inclus. P31 sépare effet, progrès et crédit.
- **C16 · Réciprocité**. Inverser les rôles et tester un retour observable. Contrôler la phase et une éventuelle cause commune.

**P02 et P32.** Un même premier geste ne garantit aucune suite commune. Dans T57, si les observations restent identiques et les suites imposent des choix opposés, aucune garantie n’est établie. N’autoriser une bifurcation qu’après une distinction publique. Compter une seule fois la préparation, l’expérience, le retour, la restauration et la suite. En l’absence de probabilités justifiées, publier des bornes ou signaler l’incertitude.

| Comparaison | Ce qu’elle isole |
|---|---|
| A · SIC historique | Référence qui inclut déjà des mécanismes BCA. |
| B · Règle directe informée | Même mémoire initiale, règles disponibles, actions, budget et faits de départ. Chaque trajectoire paie ensuite ses acquisitions. |
| C · BCA à classement direct | Conserve la provenance, les gardes et la qualification des retours. |
| D · BCA et arbitrage Inner Voice | L’effet du nouveau jugement avant la sélection se mesure face à C. Désactiver la classe de restitution ne réalise pas ce retrait. |
| E, F, G · Retraits indépendants | Retirer une cohérence, puis une racine et ses copies, puis une preuve étrangère présente. Vérifier le choix complet, le premier écart et le préfixe commun. |
| H · Variantes | Distinguer changement d’apparence, réassociation d’un rôle et transfert du mécanisme. Essayer aussi la même forme avec une autre loi. |

**Correction du contrôle négatif de K.2.** La paire inversée du [banc de transfert](../rs05k2/transfer.mjs) représente une référence absente, cas T44. Pour T43, prouver qu’une autre racine est présente avant le retrait et qu’elle a bien été supprimée. Vérifier que les supports pertinents et la commande survivent. Le [test unitaire précédent](../../../../tests/inner-voice-proofs.test.ts) fournit un exemple local à étendre au choix natif.

**Gel avant les nouvelles décisions de CGWL et ESCT.** Enregistrer le SHA, les lecteurs, les règles, les paramètres, les politiques, l’état initial de la mémoire, les générateurs, les plafonds et les critères. Fixer les seuils numériques de temps, mémoire et gestes à partir de CWSE avant le gel. Les nombres de détections historiques sont connus. Chaque jeu repart de la même mémoire initiale. Un ajustement motivé par un résultat fait de ce jeu un cas de développement pour la version suivante.

Rapporter séparément la capacité de transfert, l’avantage face à A et B et la décision d’adoption. Un petit surcoût de gestes reste acceptable pour une capacité généralisée s’il respecte la borne fixée avant transfert. Une parité avec B reste une parité. Réutiliser les reçus compatibles selon [le protocole commun](../CHANTIER-COMMUN.md).

## Dossier de conception conservé

La [proposition](conception/RS05K3-proposition-scientifique.md), les [interfaces](conception/RS05K3-contracts.ts), les [scénarios](conception/RS05K3-tests.json) et la [transmission](conception/RS05K3-transmission-Codex.md) sont archivés à l’identique. La transmission contient une proposition de consignes pour une future session. Cette feuille de route fixe le périmètre retenu.

Les 26 sources du [manifeste](conception/RS05K3-source-manifest.json) correspondent à la révision de départ `24be9c9fd`. Les cinq empreintes du [relevé fourni](conception/RS05K3-validation.json) concordent. Contrôle local supplémentaire du 14 décembre 2026 avec TypeScript 5.9.3 en mode strict sur les interfaces seules. La compatibilité avec les appels du moteur reste à établir pendant leur intégration.
