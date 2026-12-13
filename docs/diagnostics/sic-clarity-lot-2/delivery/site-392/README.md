# C14 · Livraison v392

[CGWL depuis L1](https://sra-playground.yannick-fontan.chatgpt.site/?game=CGWL&runThrough=6#playground) · [UPST depuis L1](https://sra-playground.yannick-fontan.chatgpt.site/?game=UPST&runThrough=6#playground)

## Ce qui a été vérifié en production

Le déploiement privé `appgdep_6b1da88a46888191beddeb6d68da05e9` a réussi sur l'adresse existante. La politique d’accès reste limitée au propriétaire. Le [commit intégré](https://github.com/yannick-fontan-1981/sra-playground/commit/a22b9f0d2ca7e84a5db92985772c2870cb44f06c) et le commit source Sites `b851339fed51b759bf68bcca80f0289c1e2dfdf7` partagent l’arbre `6b7f0c2e39a42d4c67610430359a8517d85fe433`. Le [build de main](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49019507518) a produit l’archive 16635368526, SHA-256 `37ed216029b1c34292601c11dd572aa099f2a35d7a3f6fb211358f0bb931bbe5`. Les 512 fichiers déployés correspondent au manifeste reconstruit après fusion. Les empreintes du paquet de qualification 16634014232 sont identiques.

Le [relevé HTTP authentifié](responses.json) couvre la page de CGWL, la racine et les 40 fichiers sous assets, python et vendor. La racine et la requête CGWL renvoient HTTP 200. L'hébergeur ajoute un script sous /cdn-cgi/ au HTML. Après extraction de cette seule insertion le document correspond au build. La réponse 307 de /index.html indique la racine. Les empreintes brutes des 40 fichiers concordent toutes. Aucune information d’authentification n’est conservée.

## Ce qui a été vérifié avec Chromium

Le navigateur géré n'était pas disponible sur le domaine privé. Le [contrôle après publication](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49020298049) rejoue le paquet déjà construit à partir de l’archive intégrée, après vérification des 512 fichiers et comparaison avec les 40 ressources téléchargées. Il utilise le résumé ordinaire depuis L1 en Chromium 141.0.7390.37 sur le serveur local du job. Le reçu conserve `site: false`. Les captures montrent le rendu obtenu pendant ce contrôle. Une interaction directe sur la page privée reste à confirmer.

CGWL gagne six niveaux en 167 actions, UPST six en 72. Les 717 champs, leurs couleurs et leurs références correspondent au panel qualifié 16636106339, ainsi que les cinq captures. [Textes, couleurs, empreintes d'images et destinations ciblées](controls.json). Le blanc mesuré est RVB (227, 225, 223) et l'orange RVB (232, 149, 56).

| Action de CGWL | Why | Check | Observed | Images | Liens ouverts | Lecture |
|---|---|---|---|---:|---:|---|
| [A21](CGWL-A21.png) | blanc | blanc | blanc | 3 | 5 | Il reste quatre pixels pour atteindre la ligne de traversée. |
| [A25](CGWL-A25.png) | blanc | blanc | blanc | 3 | 6 | Le débord disparaît, la forme entre entièrement dans le cadre et le porteur reste en place. |
| [A26](CGWL-A26.png) | blanc | blanc | orange | 3 | 6 | Le retour à vide conserve la mention Prewritten explanation. |
| [A29](CGWL-A29.png) | blanc | blanc | blanc | 3 | 6 | La forme verte se déplace avec le porteur jusqu'au départ de la traversée. |
| [A55](CGWL-A55.png) | blanc | blanc | blanc | 3 | 6 | Avec une autre couleur, le porteur atteint la ligne 38. |

L’archive 16636232812 a pour SHA-256 `ccf6bae09cf8bbba03952882434377b310f5315439335798843e65fc90a03b8b`. Les 15 images des preuves sont visibles et non uniformes. Les 29 liens amènent le focus sur le bon retour. À UPST A26 et A43, Why est composé, Check et Observed restent préécrits.

## Reproduction

[Qualification des 22 jeux](../../campaign-14/qualification.json) et [analyse des formulations](../../campaign-14/BILAN.md). L’entrée de la version 392 est `/assets/index-BHJlSv6m.js`. Avant de refaire un contrôle direct, vérifier que le site sert toujours cette version. Le script `delivery/ordinary.mjs` prend en charge `run OUT CGWL,UPST --site --auth-stdin` depuis la racine du dépôt. Utiliser la session autorisée du propriétaire en entrée masquée, sans l'inclure dans un fichier ou un journal. La comparaison C13 requiert `C13_DIR` contenant les deux reçus extraits de l’archive 16539490157.

Le panel C14 a compté six groupes simultanés au maximum, dont trois en phase de calcul natif au même instant et quatre en phase Chromium au même instant. Les dix rejeux stricts sur main ont gagné 69 niveaux en 3 308 actions. Run 49019507436, archive 16636741663. Durée murale 580,622 s, pic de cinq groupes, durée cumulée de rejeu 1 476,715 s.
