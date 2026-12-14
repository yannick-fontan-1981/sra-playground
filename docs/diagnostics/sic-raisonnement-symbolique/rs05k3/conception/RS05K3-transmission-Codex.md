# RS-05K.3 — Transmission à Codex

## 1. Objet et statut de la remise

Le chantier vise à distinguer une correspondance, une structure supposée complète et une lacune fonctionnelle. Une régularité visible peut justifier une question sans prouver qu'une pièce manque ni qu'une action de remplissage est utile.

Cette remise est une **proposition scientifique et algorithmique**. Elle ne constitue ni une implémentation du moteur, ni une qualification expérimentale de RS-05K.3. Aucun nouveau choix de CGWL ou ESCT n'a été examiné. Les contrats et scénarios proposés restent des candidats à intégrer et à exécuter dans le dépôt.

Lire ensemble :

- [RS05K3-proposition-scientifique.md](RS05K3-proposition-scientifique.md), diagnostic, formalisme, mécanismes et protocole ;
- [RS05K3-contracts.ts](RS05K3-contracts.ts), contrats de conception autonomes, sans implémentation du solveur ;
- [RS05K3-tests.json](RS05K3-tests.json), spécifications de cas et d'invariants, à convertir en tests du dépôt.

Le document courant organise la première étape d'implémentation. Il ne remplace pas les critères scientifiques du rapport.

## 2. Référence vérifiée et reprise

Dépôt : [yannick-fontan-1981/sra-playground](https://github.com/yannick-fontan-1981/sra-playground).

Branche examinée : `feat/rs-05k-chantier-commun`.

SHA complet vérifié : `24be9c9fdfbda6947859f8293d4049f7af2e0e2f`, annoncé sous la forme courte `24be9c9fd`. Lors de l'étude, la référence distante de cette branche pointait sur ce commit. L'état doit être revérifié au début de la prochaine session ; il ne faut pas traiter cette constatation comme une garantie sur une branche mouvante.

Lire d'abord `AGENTS.md`. Préserver les changements préexistants. Si la branche a avancé, comparer les fichiers concernés et documenter l'écart avant toute adaptation. Employer un checkout isolé et une branche expérimentale pour l'implémentation autorisée dans la prochaine conversation. Ne pas déplacer une référence distante avec force.

### Sources prioritaires

Dans `docs/diagnostics/sic-raisonnement-symbolique/` :

- `CHANTIER-COMMUN.md` ;
- `rs05k/README.md`, `rs05k/RESULTATS.md` ;
- `rs05k2/README.md` ;
- `rs04/catalogue.json`.

Dans `docs/diagnostics/sic-causal-111/architecture/` : `README.md`, `fiches.md`, `raccordement.md`.

Dans `src/sic/` : `relation-engine.ts`, `relation-hypotheses.ts`, `inner-voice-common.ts`, `inner-voice-proofs.ts`, `inner-voice.ts`, `coherence-library.ts`, `selective-dependence.ts`. Pour les raccordements, lire ensuite `functional-memory.ts`, `coherence-transfer.ts`, `coherence-probe.ts`, `inner-voice-information.ts`, `learn-scope-effects.ts`.

Les premiers tests concernés existent dans `tests/sic-relation-engine.test.ts` et `tests/inner-voice-proofs.test.ts`.

## 3. Diagnostic de départ à conserver

**Le couplage observé n'est pas une implication logique générale.** `inferRelations` distingue déjà un booléen de correspondance et un booléen d'incomplétude. Mais le chemin géométrique de `RelationEngine.prepare` fournit simultanément `correspondence: true` et `incomplete: true` quand `visibleGap` détecte son motif. Le lecteur reconnaît une succession de rectangles semblables avec un intervalle double ; il ne démontre aucune obligation fonctionnelle.

**Les sept conditions de l'expérience sélective forment un contrat particulier.** `selectiveEdit` est une liste explicite destinée à préserver le contrat historique. Ajouter une cohérence au registre ne doit pas la rendre obligatoire pour toutes les anciennes expériences. L'évolution de C01/C02 dans le nouveau modèle ne doit pas altérer silencieusement les comportements COMB/TEQU déjà mesurés.

**Inner Voice n'est pas une classe unique exerçant toute la métacognition.** `review` et les fonctions de jugement participent aux calculs ; `InnerVoice.prepare/acquire` suivent un ticket déjà autorisé. Le premier adaptateur applicable conserve la priorité. L'enrichissement des faits ne doit pas masquer une lecture existante.

**K.2 apporte une base de filiation concrète.** Le retrait simultané de la transition et de sa copie permet un calcul contrefactuel à plateau identique. Il n'existe pas encore, dans cette voie, de maintien général des preuves avec justifications alternatives et révision transitive.

**La généralisation existe sous des formes spécialisées.** `coherence-transfer.ts` extrait trois motifs prédéfinis et les réassocie avant envoi. `FunctionalMemory` partage tests, séries et rôles et peut conserver deux associations concurrentes. K.3 étend ces capacités ; il ne part pas d'une absence de mémoire ou d'EBG.

**P01 et P32 ont des noyaux réutilisables.** `discriminatingTests` repère un contraste de résultats. `valueInformation` compare politiques commune et conditionnelle à horizon comparable. Le nouveau travail doit construire correctement leurs entrées, surtout les mondes compatibles et les coûts de retour.

**Un premier geste commun ne prouve pas une politique réalisable commune.** P02 peut établir que chaque modèle admet une suite après le même geste ; ces suites peuvent ensuite exiger des choix opposés alors qu'aucune observation publique ne distingue les modèles. Il faut conserver cette limite et, pour annoncer une réussite garantie dans tous les modèles considérés, fournir une seule politique non anticipatrice : mêmes décisions pour les mêmes historiques publics, bifurcations seulement après des retours publiquement distinguables. L'absence d'une telle preuve reste indéterminée. Le contrat de politique doit préciser sa portée, les modèles couverts et ce qui demeure inconnu.

Pour P32, les branches de résultats doivent référencer des politiques réellement exécutables, sans sélectionner après coup une suite propre au monde réel. Définir la classe de comparaison `Pi_now`, qui exclut le test initial dont on évalue la valeur, et compter une seule fois tout le préfixe expérimental : gestes, retours, effets physiques, crédits éventuels et restauration. Un crédit obtenu pendant le test appartient à son utilité totale. Un certificat de non-anticipation et une portée de couverture explicites précèdent toute revendication de valeur garantie.

**Les résultats historiques ont une portée bornée.** K fournit la référence 111 jeux, 720 crédits, 19 632 gestes. K.2 documente les retraits LP85 et quatre parcours complets ; il ne rejoue pas les 111 jeux sur le commit de reprise. Aucun de ces chiffres n'est un résultat de K.3.

## 4. Premier sous-lot : K3a, dissocier C01 et C02

### Question à résoudre

Le nouveau chemin peut-il représenter une correspondance sans supposer une lacune, et une absence visible sans conclure qu'elle doit être remplie ?

Ce sous-lot est volontairement restreint : **représentation, génération initiale et observation**. Il ne vise pas encore l'arbitrage actif des six cohérences, le transfert réel ni la généralisation complète.

### Travaux attendus

1. Écrire un petit contrat distinguant observation, hypothèse et conclusion. Représenter le domaine de la correspondance, la portée du schéma de complétude, le témoin de couverture et l'origine d'une éventuelle obligation. Les interfaces de la remise sont une cible conceptuelle ; n'introduire que les types effectivement nécessaires à K3a.

2. Séparer les candidats de correspondance des candidats de complétude. Un lecteur peut proposer C01 sur des ensembles appariables sans invoquer un trou. C02 exige une structure et une propriété de clôture définies ; son ouverture ne prouve pas encore qu'une obligation est réelle. La complétude peut être satisfaite.

3. Traiter `visibleGap` comme un lecteur d'indice géométrique. Conserver son observation sourcée ; supprimer l'interprétation implicite selon laquelle sa détection démontre un manque fonctionnel. Une région vide, une place attendue et un rôle requis sont trois objets différents.

4. Conserver les interprétations alternatives recevables : structure complète, espacement intentionnel, fonction du vide, régularité accidentelle, asymétrie informative, état intermédiaire. Ne générer une prédiction particulière que si ses variables peuvent être reliées à des observations publiques. Garder explicitement le cas « mécanisme encore inconnu ».

5. Raccorder le nouveau résultat en observation, avec compteurs séparés : indices lus, hypothèses ouvertes, obligations justifiées, lacunes supposées, prédictions testables. Identifier le producteur et le contexte. Ne pas ajouter un deuxième vote quand plusieurs C utilisent le même fait.

6. Préserver le contrat d'expérience sélective historique et les règles de ticket K.2. Ajouter un adaptateur explicite si les nouveaux types diffèrent de `Reading`. Documenter toute migration sémantique des compteurs ; conserver une colonne historique lorsque leur comparaison directe serait trompeuse.

7. Fournir les exemples structurés nécessaires à une restitution ultérieure. Le décideur doit fonctionner sans texte, sans LLM et sans lire les anciennes explications.

### Tests de sortie mesurables

Au minimum, exercer les cas suivants avec observations synthétiques indépendantes des jeux réservés :

| Cas | Résultat exigé |
|---|---|
| Correspondance complète sans prémisse de clôture supplémentaire | C01 peut s'ouvrir ; aucun manque fonctionnel déduit |
| Structure bornée avec clôture satisfaite | Complétude possible et satisfaite ; aucune lacune |
| Espacement régulier comportant un intervalle double | Indice géométrique ; obligation non établie par cet indice seul |
| Vide nécessaire à un passage | Hypothèse de fonction du vide conservée ; aucun remplissage automatique |
| Objet masqué ou lecture partielle | Absence inconnue ou occultée ; pas de négation certaine |
| Régularité accidentelle ou asymétrie informative | Alternatives conservées jusqu'à un test pertinent |
| Préparation transitoire | Incomplétude datée et conditionnelle, sans réparation immédiate imposée |
| Source dupliquée ou retirée | Aucun double comptage ; toutes copies retirées, témoins étrangers préservés |
| Texte désactivé | Mêmes faits, mémoire et décisions |
| Anciens témoins sélectifs | Même recevabilité, mêmes prédictions et mêmes commandes |

Les changements attendus de compteurs C01/C02 doivent être expliqués. Les modifications involontaires des commandes, tickets ou retours sont des régressions.

## 5. Vérifications et commandes existantes

Le dépôt déclare Node `>=22.18.0` ; les reproductions K.2 sont documentées avec Node 24. Employer le runtime compatible disponible et enregistrer sa version. Les commandes suivantes sont attestées par le dépôt :

```sh
node --test tests/sic-relation-engine.test.ts
node --test tests/inner-voice-proofs.test.ts
npm run typecheck
npm run test:sic-continuity
```

Les nouveaux tests peuvent être ajoutés aux fichiers existants ou à un fichier clairement présenté comme nouveau. Ne pas prétendre qu'un script `test:rs05k3` existe déjà. Lire le fonctionnement du contrôle de continuité avant de le lancer ; réutiliser uniquement des reçus réellement compatibles avec le code et les entrées vérifiés.

Pour K3a, commencer par ces contrôles ciblés. Un rejeu natif limité de CWSE est nécessaire dès qu'une nouvelle politique ou un lecteur raccordé peut affecter le parcours ; prévoir son coût et ses sorties. Aucune campagne complète des 111 jeux n'est demandée dans ce premier sous-lot. Les grandes campagnes ultérieures respectent le dispositif GitHub Actions imposé par `AGENTS.md`.

## 6. Étapes suivantes et dépendances

**K3b — Preuves et hypothèses.** Introduire les justifications AND/OR, supports alternatifs, racines communes, contexte et invalidation ciblée. Sortie : retirer un appui n'efface pas un appui alternatif ; retirer une racine retire ses copies ; un cycle sans preuve externe n'établit rien.

**K3c — Expériences sur CWSE.** Produire et sceller les prédictions avant le ticket. Séparer action réalisée, mesure lisible, conformité, progrès et crédit. Sortie : une expérience discrimine des interprétations préexistantes, avec contrôle étranger et coût mesuré.

**K3d — Arbitrage et EBG.** Comparer règle directe, BCA sans arbitrage et BCA avec arbitrage à mêmes faits. Conserver P30 et la provenance dans tous les bras. Généraliser une explication en gardant ses hypothèses et gardes. Sortie : le retrait de la preuve ou de la règle apprise prédit le premier changement de décision.

Pour isoler l'arbitrage C/D, fournir les mêmes candidats au stade de recevabilité P30. Pour B/D, égaliser observations et pouvoir d'action ; les déductions et candidats peuvent différer. Pour les retraits de preuve F/G, conserver le plateau et l'univers des actions publiques, puis recalculer les candidats : le retrait pertinent peut précisément rouvrir un geste auparavant rejeté. Exiger des candidats identiques dans cette dernière comparaison empêcherait de mesurer l'effet recherché.

**K3e — Gel puis transfert.** Figer SHA, paramètres, lecteurs, générateurs de variantes, budgets, critères et mémoire initiale avant toute nouvelle décision étudiée sur CGWL/ESCT. Mesurer transfert et contre-exemples sans ajustement. Un ajustement après observation crée une nouvelle version de développement ; il invalide la revendication de transfert réservé pour ces données.

**K3f — Qualification élargie.** Exécuter les comparaisons A–H, puis la campagne générale sur SHA figé si les contrôles précédents justifient ce coût. Conserver les crédits protégés et rapporter les pertes aussi bien que les gains.

## 7. Règles de recherche et conditions d'arrêt

L'agent ne consulte ni règles cachées, ni solutions, ni parcours enregistrés pour piloter la décision. Le banc peut utiliser les informations autorisées pour mesurer le résultat, sous une frontière vérifiable avec le raisonneur. Aucun nom de jeu, numéro de niveau, couleur absolue ou coordonnée particulière ne commande la logique de production. Les positions et valeurs observées restent utilisables pour instancier une action publique.

Une recherche interrompue reste indéterminée. Une mesure absente ne réfute rien. Un crédit ne confirme pas automatiquement chaque hypothèse. Une amélioration sur une variante de palette ne démontre pas à elle seule un transfert de mécanisme. Les propositions compatibles ne deviennent pas une distribution probabiliste par simple normalisation.

Les seuils de passage portent sur les preuves : aucune fausse attribution de ticket, aucun double comptage, aucune obligation créée par son propre diagnostic de vide, aucun support sans source, aucun changement de commande en observation. À défaut, corriger le premier maillon défaillant dans le sous-lot courant. Ne pas étendre la campagne pour masquer un défaut conceptuel.

Si une dépendance, un accès ou une mesure manque, poursuivre les travaux indépendants autorisés, puis expliquer exactement ce qui reste bloqué. Ne pas demander une confirmation de routine pour lire, tester ou corriger ce qui a déjà été autorisé. En revanche, cette remise n'accorde pas d'autorisation nouvelle de fusion ou de publication.

## 8. Rapport de fin de K3a

Donner la branche, le SHA de base et le SHA final ; préciser ce qui est poussé. Décrire les changements observés dans les compteurs et la première divergence éventuelle. Séparer tests réellement exécutés, scénarios spécifiés et hypothèses non vérifiées. Fournir les coûts mesurés, les limites et le plus petit sous-lot suivant.

Ne pas annoncer une capacité générale, un gain sur CWSE ou un transfert avant leurs preuves. Le rapport doit pouvoir conclure honnêtement : « dissociation représentée et testée en observation ; utilité de politique encore ouverte ».

## 9. Prompt prêt à copier pour commencer l'implémentation

Le texte ci-dessous est une **proposition d'autorisation pour une prochaine demande**. Il n'étend pas l'autorisation de la demande de conception actuelle.

```text
# SRA — RS-05K.3a — Dissocier correspondance, complétude et lacune

Commence l'implémentation du premier sous-lot K3a dans
yannick-fontan-1981/sra-playground.

Base examinée :
feat/rs-05k-chantier-commun
24be9c9fdfbda6947859f8293d4049f7af2e0e2f

Vérifie la référence distante, lis AGENTS.md et la remise :
RS05K3-proposition-scientifique.md
RS05K3-contracts.ts
RS05K3-tests.json
RS05K3-transmission-Codex.md

Je t'autorise à créer un checkout isolé, une branche
expérimentale, à implémenter et tester K3a, puis à committer
et pousser ce sous-lot sur GitHub. Cette autorisation ne
comprend ni fusion sur main ni publication du site.

Limite le travail à la dissociation C01/C02 en observation :
correspondance, schéma de clôture, couverture de lecture,
absence visible, rôle requis et obligation conditionnelle.
Une régularité avec un vide ne doit pas suffire à établir
une lacune fonctionnelle. Préserve les interprétations
concurrentes recevables et le cas de mécanisme inconnu.

Conserve le contrat sélectif historique et les preuves K.2.
N'étends pas la liste des prémisses de toutes les expériences.
Ne transforme pas InnerVoice.prepare en décideur.

Commence par les tests relation/proofs existants, le
typecheck et le contrôle de continuité. Ajoute les tests
nécessaires à K3a et identifie-les comme nouveaux.
N'annonce aucun résultat qui n'a pas été exécuté.

Utilise CWSE pour le développement lorsque le raccordement
nécessite un rejeu natif. Ne consulte aucune nouvelle décision
de CGWL ou ESCT avant le gel du mécanisme et du protocole.
Ne lance pas la campagne des 111 jeux dans ce premier lot.

Applique les contraintes : aucune règle cachée, aucune
solution, aucun nom de jeu ou niveau dans la logique,
aucun double comptage, aucune impossibilité déduite d'un
budget épuisé. Le raisonnement fonctionne sans texte ni LLM.

Va jusqu'à un sous-lot cohérent, testé et sauvegardé sans
redemander les autorisations déjà données. Si un obstacle
réel demeure, explique sa nature et les travaux accomplis.

À la fin, donne les modifications, les tests exécutés,
les résultats nouveaux, les coûts, les limites, la branche
et le SHA poussé. Fournis le prompt du plus petit sous-lot
suivant, sans étendre implicitement le périmètre.
```

