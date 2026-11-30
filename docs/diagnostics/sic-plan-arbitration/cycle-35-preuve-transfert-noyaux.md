# Cycle 35 — Règles physiques et transfert de politique

Le cycle 34 utilisait un noyau de laboratoire dérivé de SS25 avec le rôle du Marchand. Le cercle des essais s’étend maintenant aux **16 fichiers de règles d’origine**, sans les modifier. Le banc importe les fichiers de règles et instancie exclusivement des grilles synthétiques. Les niveaux publiés et leurs commandes ne sont pas chargés par le banc. Un audit distinct rapproche les empreintes des 128 définitions et dossiers auteur en lecture statique.

## Ce qui résiste au changement de règles

Douze circuits inédits sont construits pour chaque noyau. Leur géométrie provient du générateur. Leurs rôles correspondent au noyau testé. Dans les groupes de trois et quatre acteurs, le dernier étage commande aussi l’arrivée des acteurs supplémentaires. Deux versions à pixels initiaux identiques changent la plaque qui commande la cascade. Les comparaisons physiques vérifient les indices des relais déclenchés, les objets déplacés et l’arrivée du destinataire. La politique du banc décide après lecture du retour et dispose d’undo et de reset.

| Mesure sur les noyaux réels avec les grilles synthétiques | Résultat |
| --- | ---: |
| Noyaux ayant passé leurs douze cas | 16/16 |
| Couples noyau–circuit conformes | 192/192 |
| Parties gagnées par la politique du banc | 768/768 |
| Impulsions normales conformes au modèle factorisé | 768/768 |
| Coupures de relais conformes au modèle factorisé | 4 608/4 608 |

[Reçu des 16 noyaux](cycle-35-recu-noyaux.json)

## Une politique calculée à partir de deux hypothèses

Sur deux circuits, deux géométries et chacun des 16 noyaux, le banc reçoit les deux modèles possibles dans le briefing. La valeur réelle du branchement lui est cachée. Le compilateur cherche un préfixe commun et une commande qui sépare les hypothèses par le retour public. Il accepte ce choix seulement quand chaque branche possède une continuation gagnante dans le budget. Aucun ordre de gestes n’est fourni à ce compilateur. Les actions admises et les images attendues sont comparées pendant le rejeu.

Il synthétise **64 politiques sur 64**. Chaque politique gagne les deux mondes de sa paire, soit **128/128 parties**. Les coûts sont de six ou huit gestes. Le contraste négatif change un fil caché supplémentaire et conserve les pixels du départ. Les 64 exécutions correspondantes détectent le retour hors hypothèses au deuxième geste. Ce contrôle montre pourquoi la complétude du briefing compte autant que la réussite du raisonnement à l’intérieur de celui-ci. [Synthèse et variantes rejetées](cycle-35-recu-politiques-cachees.json)

Le compilateur reste un outil du banc. Il manipule des hypothèses physiques complètes et compare les empreintes des retours. Le moteur SIC courant n’a pas reçu ces hypothèses. La mesure du cycle 34 sur SIC reste donc la référence pour ses 16 cascades. Pour apprendre sur une observation hors hypothèses, SIC devra construire ou réviser sa représentation à partir de ce retour.

## Ce qu’il reste à prouver sur les 128 départs

Les 128 définitions et leurs jalons concordent avec l’inventaire publié. Le résultat des synthèses porte sur le même code de règles, pour les cascades et leurs alternatives contrôlées. La relation de transfert vers chaque état initial officiel reste ouverte. Il faut établir que le briefing public couvre les hypothèses réelles, et que chaque décision calculée conserve les observations pertinentes, ses conditions d’exécution, le budget et la victoire lorsqu’elle est transposée. Pour les jeux complets depuis le niveau 1, il faut aussi suivre la mémoire sur les 112 passages entre niveaux.

Le registre conserve séparément ces obligations et le score natif antérieur. Il recense **0/128 résolutions officielles certifiées**. Aucun niveau officiel de SS10–SS25 n’a été exécuté. [Registre par niveau](cycle-35-registre-transfert.json)

## Reproduction

```sh
node scripts/audit-sic-source-kernel-transfer.mjs noyaux.json
node scripts/audit-sic-source-kernel-transfer.mjs politiques.json --infer
node scripts/audit-sic-official-obligations.mjs source.json docs/diagnostics/sic-plan-arbitration/cycle-33-registre-marqueurs.json
node scripts/audit-sic-transfer-obligations.mjs transfert.json source.json
```

Node 24 charge les types TypeScript des modules de règles. Le dernier audit consomme les deux reçus du cycle publiés dans ce dossier.
