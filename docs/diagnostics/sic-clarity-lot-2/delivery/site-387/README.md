# Preuves du site privé SRA Playground · version 387

La [PR 324](https://github.com/yannick-fontan-1981/sra-playground/pull/324) a été intégrée à main dans `1aca148b794b27b4e699af46651722af6b4e7bb0`. Le contrôle du site part de ce commit. [Les 22 relevés](counts.json) viennent des parcours Chromium ordinaires du [run 48911794720](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48911794720). Le [build du commit intégré](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48914331162) et celui publié ont les mêmes 512 empreintes. Les valeurs `scoreC13` correspondent au barème de la campagne.

## Reproduction sur le site

Ouvrir les liens avec le compte propriétaire. Attendre la fin du parcours en SIC, puis sélectionner Resolution Summary et la liste complète des actions. Les liens de preuve changent le niveau affiché dans le résumé sans rejouer la partie.

|Parcours ordinaire depuis L1|Geste à ouvrir|Preuves à ouvrir|
|---|---|---|
|[COLM](https://sra-playground.yannick-fontan.chatgpt.site/?game=COLM&runThrough=6#playground) · [reçu](COLM.json)|[L4 A56](COLM-A56.png)|[A55](COLM-A55.png)|
|[BP35](https://sra-playground.yannick-fontan.chatgpt.site/?game=BP35&runThrough=9#playground) · [reçu](BP35.json)|[L9 A311](BP35-A311.png)|[A310](BP35-A310.png), [A309](BP35-A309.png), [A308](BP35-A308.png), [A307](BP35-A307.png), [A306](BP35-A306.png), [A305](BP35-A305.png), puis L8 [A272](BP35-A272.png) et [A237](BP35-A237.png)|

Un premier relevé de BP35 avait atteint WIN en 397 gestes et affiché les compteurs définitifs avant une fermeture du processus Chromium au passage de la ligne 190. Le contrôle a été repris à L1 après avoir libéré la mémoire occupée par le dépôt temporaire de publication. Le [changement d’ordre des lectures](links-first.patch) ouvre les huit liens avant de parcourir les 397 lignes et demande au navigateur une collecte mémoire entre niveaux pendant la lecture. Les règles de jeu, les délais et les assertions restent ceux du contrôle ordinaire. Ce changement concerne exclusivement le vérificateur local.

Les images sont des captures de la ligne dans le panneau ordinaire déployé. Le contrôle compare les textes et couleurs des champs, les références des liens, le focus après chaque clic et les octets RGBA des plateaux et des cadrages avant et après action. Les empreintes PNG servent à conserver les captures. Une police système différente peut modifier le fichier PNG sans modifier les pixels du plateau.

## Reçus et rapprochement

[Le script de contrôle](../ordinary.mjs) lance les parties sur le domaine publié sans mode campagne. Les deux journaux complets sont [COLM](COLM-ordinary.json.gz) et [BP35](BP35-ordinary.json.gz). Le champ `reference` du journal contient les budgets et mesures historiques de F. Les mesures strictes du moteur proviennent du fichier `strict-summary.json` de [l’archive de qualification](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48911794720/artifacts/16589687240). Le site donne le verdict, les commandes et les actions par niveau.

[Les réponses HTTP](responses.json) recensent les ressources de l’application. L’hébergeur ajoute une requête annexe sous `/cdn-cgi/`. Celle-ci a échoué dans les deux contextes du navigateur de contrôle. Les ressources de l’application ont été comparées séparément au manifeste. Pour le worker dont le corps est inaccessible au journal Chromium, une seconde lecture de la même URL privée permet de vérifier l’empreinte. Aucun en-tête d’accès n’est conservé.

Pour refaire le rapprochement, extraire dans trois répertoires les archives 16589687240, 16539490157 et 16589342719. Décompresser les deux journaux de site dans un dossier avec les onze PNG et `http.jsonl`. Depuis la racine du dépôt, passer les répertoires au [vérificateur](verify.py). Il écrit dans un dossier distinct.

```sh
python3 docs/diagnostics/sic-clarity-lot-2/delivery/site-387/verify.py \
  "$ORDINARY" "$C13" "$LIVE" "$BUILD/files.sha256" \
  "docs/diagnostics/sic-clarity-lot-2/delivery/site-387/worker-digest.json" "$OUT"
```
