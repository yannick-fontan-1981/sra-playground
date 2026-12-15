# Livrer GSR avec les parties du développement

## Vérifier sans jouer

Avec Node 24 à la racine, `node scripts/gsr-delivery.mjs --prepare` vérifie les 34 jeux distincts qui alimentent les contrôles de fusion. La commande écrit seulement les preuves locales à joindre au commit dans `docs/diagnostics/gsr/receipts/`. Elle n’ouvre aucun jeu. Sans `--prepare`, elle signale les fichiers à exporter sans les créer.

- Ajouter `--catalogue` pour vérifier en plus les 111 jeux. Cette option ne lance aucune campagne.
- Ajouter `--from <répertoire>` pour lire aussi des mesures produites par le lanceur avec `GSR_EXPORT_RECEIPTS=1`, par exemple le dossier décompressé des lots GitHub. Chaque résultat conserve la référence du commit de départ et l’empreinte des entrées exécutées. `working-tree` signale une mesure en cours d’édition.
- Un fichier par jeu permet de réunir les mesures de plusieurs fenêtres. Deux trajectoires différentes obtenues à entrées et cible identiques nécessitent un diagnostic.
- Le programme indique les jeux manquants et le chemin des plafonds à utiliser. Une mesure d’un préfixe ne valide jamais tout un jeu. Une défaite au plafond ne vaut aucun crédit supplémentaire.
- Vérifier `git status --short` et inclure les nouveaux fichiers de preuve dans le commit livré. Les données de [RS-10T](../sic-raisonnement-symbolique/rs10t/README.md) restent la référence historique.

## Produire une mesure utile

Le lanceur chronologique en mode actif conserve pendant la même partie les tickets, les prévisions, les retours et les changements visibles nécessaires à la continuité. Le répertoire Git commun partage les résultats entre les copies de travail locales. Les mesures d’ablation ou effectuées avec un autre moteur, un autre budget ou une instrumentation non comparable restent séparées.

Exemple PowerShell pour deux jeux avec les plafonds habituels. Utiliser un nouveau nom de fichier par relevé.

```powershell
$env:SIC_REPLAY_REFERENCES = 'docs/architecture/sic-replay-reference-levels-20261126.json'
node scripts/check-sic-chronological.mjs SIGN,SMLP auto mesures.jsonl 1 sic active
node scripts/gsr-delivery.mjs --prepare
```

Les plafonds de SS10, SS11 et HDLE sont dans [controls.json](controls.json). Ils reproduisent les références de RS-09G et RS-10B. La variable `SIC_REUSE_ONLY=1` interdit tout nouveau départ via le lanceur. Les contrôles du navigateur suivent [leur propre procédure](../sic-raisonnement-symbolique/rs10t/LIVRAISON.md). Les observations PRSM chargées dans le navigateur et les prévisions natives sont deux mesures différentes.

## Ajout de jeux indépendants

L’empreinte native distingue les dossiers de jeux à quatre caractères reliés à leur propre branche du répartiteur. Une branche partagée ou groupée reste prise en compte pour tous les jeux. Les modules communs doivent rester hors du dossier privé d’un jeu. Vérification à l’arrivée de HDL2 en `fd764d3aa` sur le registre RS-10T, les 115 empreintes existantes restent identiques et celle de HDL2 change. Le catalogue de référence conserve son périmètre de 111 jeux. Le nouveau jeu ne reçoit aucun crédit historique. La vérification Chromium porte sur toute l’application servie et peut être nécessaire quand l’interface change.

## Temps constatés sur la livraison du 15 décembre 2026

Avec la compilation prête, la [PR 356](https://github.com/yannick-fontan-1981/sra-playground/pull/356) a été fusionnée en 2 min 06 s après le dernier envoi. Le site était publié en 3 min 13 s et son écran vérifié en 3 min 54 s après actualisation. Les [parcours stricts](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49558145497), la [continuité](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49558145289) et [PRSM](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49558145283) ont réutilisé les parties mesurées. Les deux vérifications sur `main` ont aussi ignoré les tâches de rejeu.

Branche `feat/rs-05k-chantier-commun`, révision locale et poussée `b21db00da779155d7a8c9efb283a350cdbea32a0`. Révision intégrée `f0fa69519cc54690043a16240c91e3926a43f285`. Site 413 à la source `7b1bb55bf6cc7e89438ddc05f723ebb61a4fc365`. Même arbre Git `40142fc7a55f3798a662844e6f570d7e545a2d92`. Les cinq minutes sont une cible sur une version prête. Un coût de test encore nécessaire ou une attente du service externe doit être signalé séparément.
