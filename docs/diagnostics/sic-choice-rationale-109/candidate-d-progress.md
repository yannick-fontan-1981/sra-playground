# Candidate D — reprise après le rapport final de C

Branche : `codex/sic-choice-rationale-109`.
Tête distante vérifiée à la reprise : `b28ccdecf7faee3082ceaaa727a9eaae7f4742f3`.
Date : 9 décembre 2026. Périmètre figé : **109 jeux / 708 niveaux** ; SS10 L1–L5 reste un témoin supplémentaire.

## Résultat C faisant autorité

Source C : `71ad8b32e1f0f18529e4221438ab02c45392f625`.
Run : [48314867800](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48314867800).
Artefact final : `choice-rationale-report-71ad8b32e1f0f18529e4221438ab02c45392f625-attempt-1` (ID 16296323562).
Le rapport final est postérieur à `candidate-c-progress.md`. Il remplace son état pending.

- 109 reçus candidats vérifiés ; 26 lots ; intégrité sans lacune.
- Continuité SIC réussie sur C.
- 108 jeux avec parcours strictement inchangé ; KA59 seul divergent.
- 706 niveaux terminés / 708 ; 707 atteints.
- 19 610 actions ; 18 638 raisons composées affichées dans le compteur historique ; 972 raisons absentes ; 1 404 raisons qualifiées.
- Cinq récupérations affichées, aucune qualifiée.
- Qualification finale **ouverte**, sans extrapolation aux canaux attente/résultat.
- FT09 : six niveaux, 75 actions, parcours identique. Points de revue prioritaires : actions globales **63 et 64**, niveau 6.
- KA59 : cinq niveaux terminés, 153 actions. Premier écart avant la commande 154, début du niveau 6. Journal : `Native state requires explicit JSON values`.
- Temps C : 7 427,770 secondes cumulées de rejeux ; pic de 19 lots ; 2 967,381 secondes du manifeste au contrôle final. Le run complet a duré environ 69 minutes avec préparation.

## Point vérifié avant le gel D — 9 décembre 2026

- **KA59 corrigé**, commit `086a51a80c6be971daae22907a41e1180c276cb3` : sept niveaux, 311 commandes et tous les retours publics identiques à la référence, budgets figés. L'erreur est un champ `choice: undefined` produit à l'action145 dans le préfixe142–153, puis rejeté par la sauvegarde après153. Ce n'est pas un refus de la commande154. La justification du détour est désormais calculée depuis la projection native retenue ; voir `ka59-first-divergence.md` et `ka59-local-acceptance.json`. Onze raisons de L7 restent à composer et ne sont pas déclarées qualifiées.
- **FT09 rejoué sur source propre `c570fb3a5caaaf46a426182c676dadf97d4abff4`** : six niveaux, 75 commandes, tous les avant/après publics et préfixes identiques à C/référence. Les compteurs de progression sont recalculés dans le préfixe46–61 ; C conservait à tort17→16 aux actions47–61. Le paquet `ft09-next-source-acceptance.json` conserve les75 opérations. Neuf variantes L6, soit13actions, ont une revue séparée raison/attente/résultat. Les autres variantes restent à revoir.
- La preuve FT09 s'ouvre depuis les actions globales **63 et64**. Elle indique que le choix du motif central provient de l'induction avant l'action1 et donne accès à cette origine. Elle ne présente pas le résultat d'une commande comme preuve préalable de sa prédiction.
- Les récupérations conservent maintenant le retour public immédiat, la cible antérieure et la comparaison des pixels. Les cinq récupérations de C restent historiquement non qualifiées ; leur nouvelle attente/résultat doivent être relus sur le rejeu figé suivant.
- **109 notes provisoires publiées** au commit `a7da0facc4a8a9278624e2c70240f6e6b8022d29`. Revue éditoriale de327opérations, corpus durable de517cas, moyenne non pondérée2,0/5. FT09 C3,2/5 et KA59 C1,7/5 ; les corrections D ne modifient pas rétroactivement ces notes. Barème et calcul : `explainability-rubric.md` et `candidate-c-explainability.md`.
- Les trois canaux gardent indépendamment leur ancienne formulation en orange, avec `Prewritten explanation`, tant que leur admission manque. L'interface affiche les comptes qualifié/orange/absent, les récupérations incluses.
- La compilation standard conserve les catalogues réellement présents et signale les deux catalogues planifiés encore absents (`review-root.json`, `review-architecture-b.json`), comme le registre de C. Le contrôle facultatif `--require-all` échoue donc : aucune revue fictive n'a été créée pour le satisfaire. D reste explicitement une candidate à qualification ouverte ; ces absences font partie du travail restant.
- Les runs distants ont été revérifiés avant le gel : C `48314867800` reste le dernier. Aucun second rejeu de C n'a été lancé. Les26archives C ont été téléchargées, vérifiées puis indexées ; elles couvrent109jeux et19 615opérations, récupérations incluses.

## D figée, contrôle UI et priorité éditoriale

D est figée sur **`65c352d3896eb186731cb1045c5e005e05712480`**, run [48361543632](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48361543632), lancé le9décembre à14h25 UTC−3. Les corrections suivantes sont isolées de ce SHA. Le contrôle Actions et la continuité restent en cours à ce point de reprise ; les reçus disponibles sont acquis une seule fois puis vérifiés.

La prévisualisation gérée de D a reproduit FT09 depuisL1 : **VICTORY, six niveaux,75actions**, avec13raisons/13attentes/13résultats qualifiés et62formulations orange dans chaque canal. La preuve63, sa table de correspondances et le retour à l'action1 ont été ouverts. La couleur calculée du libellé et du texte hérité vaut `rgb(232,149,56)`. La note historique C3,2/5 et son calcul restent séparés du compteur de migration.

Le service de prévisualisation est exposé sur `http://127.0.0.1:4173/`. La tentative sur4562 retourne `ERR_CONNECTION_REFUSED`, même si Vite configure4562. **Le port4562 n'est pas validé dans cet environnement** ; ce fait ne doit pas être remplacé par une affirmation de réussite. Le site existant n'est pas encore republié.

### Instruction utilisateur précisée pendant la reprise

La livraison recherchée est le remplacement effectif des phrases préécrites orange par des **phrases dynamiques blanches, composées en anglais grammatical et plus claires que les anciennes**. Le critère principal est qu'un humain suive le raisonnement sans effort et sans questions causales laissées ouvertes. Selon le cas, le texte principal doit expliquer :

1. **Où et sur quoi** SIC agit : objet, zone et repère visuel utile.
2. **Pourquoi** : constat, contrainte ou manque d'information, et raison du choix.
3. **Comment** : mécanisme observé ou hypothèse testée, avec son statut explicite.
4. **Quand** : préalable acquis, condition maintenue, moment de libération ou étape à préparer.
5. **Ce que le retour change** : confirmation, contradiction, poursuite ou révision du plan.

La preuve détaillée étaye un texte déjà compréhensible ; elle ne remplace pas les explications nécessaires à la lecture. Un texte causalement fidèle mais grammaticalement incorrect ou plus opaque que l'ancienne formulation ne constitue pas une livraison blanche satisfaisante. Les comparatifs de phrases utilisent les textes hérités pour juger la qualité, jamais comme preuve de ce que SIC a utilisé.

La revue factuelle FT09 a couvert les75actions sur le rejeu propre. Elle a aussi révélé quatre formulations `and The` aux actions31–34 et des répétitions dans les raisons longues. La promotion des34variantes supplémentaires est donc retenue jusqu'à correction grammaticale et comparaison de clarté ; le lot suivant doit améliorer les textes à la source et être rejoué sur sa propre source figée. Les nouveaux compositeurs d'attentes acteurs et de choix de portée sont également relus selon cette priorité.

## Dépouillement natif D — 9 décembre, 15 h UTC−3

Les26archives de lots sont téléchargées et leur intégrité vérifiée. `candidate-d-native-results.json` relie les109résultats aux reçus et aux empreintes de préfixe : **108jeux terminés,707/708niveaux,19 767actions et cinq récupérations**. Les108parcours complets concordent avec C, sauf KA59 comparé directement à sa référence complète `0fd59fb4`. Tous les préfixes gagnés d'ESCT concordent aussi.

**ESCT est le nouveau blocage** : cinq niveaux terminés, arrêt `level_wall_time_budget` pendantL6 après117actions, contre118dans la référence. Le diagnostic distingue coût du moteur, instrumentation et variabilité d'exécution ; le budget reste figé. Aucun succès global109/708 ne doit être annoncé sur D. La continuité est encore en cours à ce point.

Le champ historique `sourceDirty:true` concerne l'ensemble du checkout ; le workflow écrit `qualification/manifest.json` avant le rejeu. Il reste conservé dans les preuves. L'empreinte mesurée des1722fichiers `src`, `scripts`, `package.json`, `package-lock.json`, recalculée depuis les blobs immuables de D, est exactement celle des109résultats : `f3b5e20e037158e295c9f1b448958584618c12f3b67b3429e45faad4b9c77016`. Le vérificateur rejette une différence de contenu ou un fichier source ajouté, même si la métadonnée globale est simplement attribuée aux sorties générées. Cela atteste les fichiers mesurés ; ce n'est pas une réécriture du drapeau historique.

`candidate-d-recovery-facts.json` vérifie les cinq resets natifs des quatre jeux concernés : décision recomposée depuis les faits antérieurs, attente capturée avantReset, cible initiale retrouvée indépendamment et retour public immédiat identique à C. Les preuves d'opérations restent distinctes de la qualification éditoriale. Les cinq récupérations ne sont pas encore admises en blanc.

La revue sémantique étendue de FT09 est conservée hors catalogue dans `ft09-semantic-review-proposal.json`. Le catalogue actif reste celui de D : neuf variantes et13actionsL6. Les75cas ne sont pas publiés comme qualifiés tant que leurs phrases ne satisfont pas l'amélioration de clarté demandée.

## Travaux en cours

1. Corriger ou caractériser le dépassement ESCT sans modifier les budgets, puis vérifier le parcours complet depuisL1.
2. Améliorer FT09 à la source : reçu réel d'induction transmis entre niveaux, phrases grammaticales et plus faciles à suivre, comparaison héritée/D/E. Rejouer les75actions sur une source propre figée.
3. Intégrer les composeurs isolés d'attentes acteurs et de choix de portée, avec leurs contre-épreuves et comparaisons de clarté. Les nouvelles projections ne deviennent pas automatiquement blanches.
4. Qualifier séparément raison, attente et résultat, y compris les cinq récupérations. Conserver les formulations orange disponibles et les comptes des trois états exclusifs.
5. Conserver les109notes historiques C comme provisoires et séparées de la migration. Publier une nouvelle note seulement à partir de la revue des textes de la nouvelle source.
6. Attendre le verdict de continuité et le rapport D ; réutiliser ses reçus pour cibler la suite. Ne pas relancer C.
7. Vérifier la livraison et le site existant avec les mêmes accès. Le port4562 reste explicitement non validé ici.

## ETA révisé avant le gel D

- KA59 : correction et contrôle ciblé terminés. FT09 : contrôle ciblé terminé.
- Prochain rejeu109/708 : **50–75minutes après lancement**, hors attente des runners ; une seule campagne D sur un SHA figé, référence archivée réutilisée.
- Qualification complète : **12–24heures de travail effectif**, estimation large à réviser après les premiers lots. Le premier budget4–8heures était trop court : C ne conserve que285attentes composées pour19 615opérations. Le taux de présence d'un texte n'est pas une admission sémantique.
- Deux lots E sont travaillés dans des sources isolées, sans modifier D : attentes des903actions `actors.follow_required_route` (dont un essai sans prédiction tranchée) et141raisons manquantes de portée/groupe dans DICO/LP85. Chaque lot demande source, contre-épreuve et retour figé ; leur préparation ne vaut pas qualification.
- Les blocages de livraison finale sont la qualification des variantes, les attentes/résultats manquants et les11raisons KA59 L7. Le verdict de D et la livraison du site restent à vérifier.

## ETA initial conservé pour traçabilité

- Diagnostic/correction KA59 + rejeu ciblé : 30–60 minutes.
- Nouvelle campagne après gel : 50–75 minutes hors attente des runners.
- Qualification complète : première estimation 4–8 heures de travail effectif ; incertaine tant que variantes et lacunes source ne sont pas recensées. Ce n'est pas une promesse de qualification totale dans ce délai.

## Environnement de reprise

Checkout courant : `/workspace/scratch/d9a11c514810/sra-playground`.
Rapport C : `/workspace/scratch/d9a11c514810/rationale-runs/candidate-c/report/`.
26 archives C : `/workspace/scratch/d9a11c514810/rationale-runs/candidate-c/archives/`.
Extractions compactes prévues : `/workspace/scratch/d9a11c514810/rationale-runs/candidate-c/extracted/`.
Référence lot19 : `/workspace/scratch/d9a11c514810/rationale-runs/baseline/parts/lot-19/`.
Ces chemins sont temporaires ; les artefacts Actions et les commits GitHub restent les sources durables.

Site identifié : [SRA Playground](https://sra-playground.yannick-fontan.chatgpt.site).
Projet : `appgprj_6adbc388d79081918581b93b919d7258`.
À la reprise : version379, accès custom propriétaire seul. Aucun accès modifié. Aucune nouvelle publication encore effectuée.
