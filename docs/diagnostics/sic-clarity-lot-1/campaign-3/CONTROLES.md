# Contrôles du lot 1 · Campagne 3

## Sources et portée

Le [premier contrôle](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48656647822) sur `ef61a589714b6446ec59e583307cb57c209cd317` a validé les sept lectures Chromium, les preuves, le rapprochement exact et la continuité. Son verdict global était négatif, car l’unité numérique `layout` modifie l’empreinte de la grammaire. Le [contrôle corrigé](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48658462259) porte sur `e138d37cb44a833bdb865c0600b03ded2bb482df`. Les huit jobs ont réussi le 10 décembre 2026 à 22 h 11 UTC, avec huit artefacts vérifiables. Le [rapport machine](controle-final.json) identifie les jobs et leurs artefacts.

Les [sessions de campagne 2](../campaign-2/CONTROLES.md) servent de source chronologique. Chaque partie a commencé au premier niveau, avec un seul worker. Aucun changement de planification, de coût, de budget ou de trajectoire n’était nécessaire à la reformulation. La troisième campagne ne relance pas la résolution. Le contrôle repart des fichiers originaux, vérifie leurs empreintes, le niveau, la commande, les images avant et après, puis reconstruit les deux lectures depuis ces preuves. La projection de texte est un travail hors moteur. Les durées des rejeux d’origine restent celles du bilan antérieur.

Les journaux exhaustifs et les paires de textes se trouvent dans l’artefact d’audit. Les preuves natives, les anciens textes et les [décisions par canal](decisions.json) suffisent à reproduire ces paires. Chaque entrée de [counts.json](counts.json) fournit le condensat des comparaisons ordonnées, refus compris. Le lecteur vérifie le condensat du correctif et celui de la session de départ. Aucune admission en bloc par type de phrase.

## Synchronisation avec main

La branche contient déjà le dernier main `1e48ce6c03513fe87ef14be3f751fe5031a7fd01`. La fusion de main vers le lot 1 a confirmé que la branche était à jour. La comparaison GitHub sur le code testé indique **0 commit de retard et 60 d’avance** avant le commit documentaire. Les quatre autres têtes ont été relevées séparément dans le rapport machine. Leurs travaux restent sur leurs branches. Aucun changement sur main, aucune publication.

## Catalogues et continuité

Le typage TypeScript et les **336 tests** passent. La nouvelle empreinte de `src/sic/reasoning-english.ts` est `368181f8d65bdc88e033b7a8d85dcddd3677eab0d3712fb5812d35693643e8b0`. Restituer l’empreinte antérieure dans les quatre catalogues permet de retrouver les fichiers initiaux. Le registre généré côté scripts change pour les références à cette source et les quatre condensats. Le registre d’interface est inchangé. Les deux absences historiques du générateur, `review-root.json` et `review-architecture-b.json`, restent explicites.

Les 1 143 correspondances communes sont toutes retrouvées, dont 268 Why, 865 Check et 10 Observed. Les 217 revalidations portent sur un Why et 216 Check. Les trois témoins FT09, SPOR et ESCT conservent 0, 59 et 125 champs orange. Les cinq récupérations de référence conservent 11 blancs sur 15.

`npm run test:sic-continuity` a contrôlé les 26 fichiers de témoins du [run natif 48634467558](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634467558), après vérification des condensats du paquet, des tickets et de sa synthèse. Les 27 jeux protégés couvrent 175 niveaux, 8 551 commandes, 3 606 décisions et 4 945 prolongements. La série maximale compte 16 commandes. Les compteurs distincts de SS01 conservent 10 séries de poussées de caisse, 8 de miroir et 15 de positionnement avant transfert.

| Témoin du lot | Commandes | Prolongements | Séries | Reset |
|---|---:|---:|---:|---|
| SS04 | 443 | 374 | 32 | Après A130 |
| SS03 | 491 | 424 | 44 | Aucun |
| DC22 | 630 | 131 | 49 | Aucun |
| ETAG | 274 | 223 | 37 | Aucun |

## Lecture dans Playground

Les sept groupes parcourent dans l’ordre **Before / candidate** et **Read reviewed text**. Chaque mode couvre 11 661 champs et 7 774 images, avec 3 751 raccords entre commandes du même niveau et 115 changements de niveau. Le reset après SS04 A130 est l’opération 131. A131 est la commande suivante. Ses deux raccords passent par les images de cette opération indépendante.

Les contrôles ciblés examinent les couleurs, les images avant et après, le lien vers la commande sélectionnée, la navigation, l’identité des champs et l’ouverture du résumé ordinaire, dont SS04 A129–132. Les 105 liens d’artefacts correspondent à cinq ressources par jeu, vérifiées par empreinte. Les 78 sélections ciblées représentent 237 champs, reset inclus, et 158 images. Ces contrôles sont inclus dans les totaux chronologiques.

## Reproduction sur la branche

Depuis la racine avec Node 24 et les dépendances du dépôt, le contrôle local de la lecture existante utilise les commandes suivantes.

```bash
node scripts/verify-sic-integration-retained.mjs
node scripts/build-sic-choice-rationale-registry.mjs
git diff --exit-code -- scripts/sic-choice-rationale-reviewed.json src/sic/choice-rationale-reviewed.json
node scripts/verify-sic-lot1-campaign.mjs
node scripts/sic-lot1-third.mjs verify /tmp/sic-third
node docs/diagnostics/sic-clarity-lot-1/campaign-3/verifier-notes.mjs
```

Pour isoler de nouvelles formulations, exécuter par exemple `node scripts/sic-lot1-third.mjs compare /tmp/sic-next REGN DC22`. Relire les propositions en regard de l’hérité à commande constante. La commande `build` reconstruit un jeu complet de correctifs à partir du registre de décisions, uniquement après revue. Une modification invalide l’empreinte antérieure et impose de revoir les formulations touchées avant tout nouveau scellement. Le [workflow](../../../../.github/workflows/sic-lot1-final.yml) contient les commandes Chromium et la vérification des tickets.

Le contrôle des notes relit les 21 sessions et les correctifs, vérifie les champs et les triplets, puis recalcule l’empreinte des textes effectivement affichés aux 102 ancrages. Les scores éditoriaux des quatre premiers axes sont des jugements de lecture. Seuls le dernier axe et la formule de moyenne sont calculés à partir des preuves et des appréciations.
