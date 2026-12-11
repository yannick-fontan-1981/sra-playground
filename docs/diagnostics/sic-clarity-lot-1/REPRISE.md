# Lot 1 · Résumé ordinaire

[PR 321](https://github.com/yannick-fontan-1981/sra-playground/pull/321), branche `codex/sic-clarity-lot-1`. C10 896fcb059a5b87857af369eb8b44da7099c21717, [revue](campaign-10/BILAN-21.md) sur 2a34ae3d8807745c662b56210017210ca002c83f, run 48788148139 avec 8 succès. Main initial 1e48ce6c03513fe87ef14be3f751fe5031a7fd01 à [929 blancs](main-1e48ce6c.json), C10 à 1 146. Les 47 révisions ne valent pas admission.

Pilote DC22 48818700931, archive 16542980154, trois liens et deux comparaisons. Première qualification fee5da3b, run 48820703949, 278 tests et 26 témoins. SS04 en budget ordinaire, reset A130, trois champs et retour à A120 validés par 48824648955 (16543359239). Les [45 rapprochements](ordinary-pairs.json) complètent 5 428 signatures. [6 619 composés](ordinary-admissions.json), [5 042 replis](ordinary-unresolved.json) à contrôler sur les 21 parties.

Production combinée 6155eb0f8cbd2594f2061506d619496a7efa76b4 avec main a892ea9f7bde40ee8f3b8d13615660591a5d0441 (#322). Site v383, source 2479a83d248be1dd76cfdb5ea41ec118a3efef4d identique à ce main avant livraison. [Chromium](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48825689651) en cours. Contrôles 16546340173, 957 champs protégés identiques, seul le test historique ESCT attend encore l’empreinte de choice-rationale.ts avant #322. Le test corrigé exige les empreintes des fichiers réels et le catalogue G complet. Les 118 gestes dont 20 escortes et les contrôles négatifs passent en local. Ce changement ne touche aucun fichier livré.

Comparer les 21 rapports au SHA de production, vérifier les contrôles de PR et le contrôle corrigé, fusionner puis publier. Contrôle local utile avec `node scripts/verify-sic-integration-retained.mjs && node --test tests/sic-esct-g-escort-admission.test.mjs`.

## Livraison #321 · 11 décembre 2026

Têtes relues avant intervention, `e96c3b360b742037a0c8cc9ae4d1cbabbbb4273d` et `a892ea9f7bde40ee8f3b8d13615660591a5d0441`. Fusion de contrôle `cfa0d0d1e8f73ce9179dea589a31ff66e2f43d87`. [Continuité 30/30](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48826954917) et [ESCT corrigé](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48826944809) réussis.

[Strict 48826954902](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48826954902), archive 16548111051. Seul WA30 s’arrête au L9 après A608 (P02, 50 497 ms), 61 gestes sur 80, à 51 001 ms pour 51 000. Huit préfixes publics identiques à 48820710078 et 48815814852, 547 gestes. L8 coûte 83 730 ms contre 63 743 sur le lot 2 (48825834019). Le L9 réussi de 48820710078 coûte 44 990 ms pour 66 gestes. Vérifier le coût du même trajet sans modifier les limites, le chronomètre ou les conditions d’arrivée. Ne pas relancer seulement l’agrégateur.

Les neuf groupes Chromium 48825689651 sur 6155eb0f ont réussi. Agrégation initiale ignorée après le contrôle ESCT depuis corrigé. Rapprochement indépendant des 63 canaux des 21 rapports, 136 niveaux, 3 886 gestes et un reset, 6 619 composés et 5 042 orange RGB(232,149,56), aucun absent. Les 597 variations de texte par rapport à C10 interdisent de recopier sa note. Empreinte SHA-256 de la liste index et JS `18fdfade0b9ce56932378d9ca05fa6b7d32d46dc68b0dca9012d93d5ef2371ff`. Conserver le lien A130→A120 de SS04 et les deux sens A195↔196 de DC22. À faire ensuite, vérifier les contrôles sur le dernier candidat, fusionner, comparer l’arbre et le build à livrer, puis contrôler le site privé en partant du L1.

## Qualification du candidat df430b7a

Branche de livraison `codex/sic-clarity-lot-1-delivery-321`, séparée de la PR pour ne pas interrompre les contrôles de la tête `df430b7a2d4efab07e846cc1728a352e199c8108`. Le commit documentaire du candidat ne modifie aucun octet de production, aucune limite et aucun garde. La fusion de test sur a892ea9f est `fc064febf68d19410e834e5764d9ef8ee1835947`. Le [strict 48864629611](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48864629611) reproduit le trajet complet de WA30 depuis le L1 sur un nouveau runner, 26, 59, 76, 48, 113, 48, 42, 135 puis 66 commandes, soit 613. Reçu 16564852930 à comparer à 16545623659. La variabilité du temps d’exécution est l’hypothèse la mieux étayée. Aucune accélération durable du moteur n’est revendiquée. [Continuité 48864629603](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48864629603).

[Reconstruction et agrégation 48865290503](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48865290503) sur la branche de livraison à `88db5268f97e3addb6579346ca87dbdd019b743d`. Les 9 archives originales sont authentifiées par SHA-256. L’audit existant sur leur SHA d’origine donne exactement les 63 compteurs des reçus, 0 absent. Durée murale des groupes Chromium 1 682,242 s, somme des rejeux 2 705,906 s, pic de 6. [Agrégat 16565506416](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48865290503/artifacts/16565506416). [Build 16564518145](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48865290503/artifacts/16564518145) depuis df430b7a, arbre `8692a0714823da805a7aac17c886c6ed7242fb37`, liste d’empreintes identique aux neuf groupes.

### Témoins du résumé ordinaire sur le build qualifié

- DC22 L5, six champs composés. À A195, la pince change de forme, la pièce et le curseur restent immobiles. La prise reste à prouver. À A196, la pièce et l’outil glissent ensemble de quatre pixels vers la gauche et le curseur reste en (33,35). Liens 197→196, 196→195 et 195→196, double comparaison des plateaux. L’après A195 et l’avant A196 ont l’empreinte `7d116d03fffe8300435d2c930a4499ca802eec80a0193c6f41e8e7afccf3d5f0`.
- SS04 L4, le geste Right perdu à A130 garde deux champs orange et un résultat composé. Le reset autonome qui suit a ses trois champs composés, 589 actions restantes et aucun undo possible. Le retour et l’état initial avant A120 ont l’empreinte `32e94c3ea8519595a936b9de0bc2a8cbecade5b21c2dce8f387c74c2f1343053`. A131 reste distincte.
- Les chiffres du tableau concernent le rendu Chromium du build. Seule C10 a été notée.

| Jeu | C10 / 5 | Composés | Orange |
|---|---:|---:|---:|
| CD82 | 4,7 | 151 | 182 |
| DC22 | 4,8 | 1509 | 381 |
| ETAG | 4,7 | 690 | 132 |
| EVAS | 4,8 | 40 | 218 |
| FITE | 4,7 | 71 | 121 |
| FUIT | 4,7 | 294 | 276 |
| G50T | 4,8 | 284 | 619 |
| GIGO | 4,7 | 27 | 183 |
| GORI | 4,7 | 99 | 39 |
| HOLE | 4,7 | 182 | 52 |
| ISOS | 4,7 | 11 | 88 |
| KEYD | 4,8 | 209 | 250 |
| KLOT | 4,7 | 262 | 38 |
| REGN | 4,8 | 35 | 361 |
| SB26 | 4,8 | 223 | 149 |
| SP80 | 4,7 | 234 | 96 |
| SS03 | 4,8 | 1285 | 188 |
| SS04 | 4,7 | 466 | 866 |
| SWCH | 4,7 | 214 | 380 |
| THER | 4,8 | 82 | 59 |
| TU93 | 4,8 | 251 | 364 |
| **Total** | | **6 619** | **5 042** |

Attendre les deux agrégats verts, revérifier les deux têtes et fusionner. Reconstruire sur le SHA d’intégration. V383 privée, source `2479a83d248be1dd76cfdb5ea41ec118a3efef4d`, arbre local vérifié `c383b867b24c9718ffa47d3c49a5418613d0c203`. L’environnement local a perdu sa connexion après l’ouverture du Site. La publication et les vérifications en ligne restent distinctes des contrôles de build.

## Fusion vérifiée, publication à suivre

[PR #321 fusionnée](https://github.com/yannick-fontan-1981/sra-playground/pull/321) sur [main a1be1762](https://github.com/yannick-fontan-1981/sra-playground/commit/a1be176212b7fc47d7d425cd2539c24f53f5b798) à `a1be176212b7fc47d7d425cd2539c24f53f5b798`. Parents attendus a892ea9f et df430b7a. Les 30 tâches de continuité 48864629603 et les 11 tâches strictes 48864629611 (archive 16565745728) sont vertes. La comparaison des reçus 16545623659 et 16564852930 vérifie les huit mêmes préfixes, deltas, nœuds, nombres d’appels et les mêmes commandes et familles pour A601–608. Les 16 coûts de reprise et d’avancement sur L1–8 étaient tous plus élevés dans le premier run. L8 passe de 83 730 à 64 741 ms, L9 atteint le score en 44 074 ms sur 51 000, marge de 6 926 ms. Aucun budget ni test de victoire modifié.

L’accès au dépôt du site a été rétabli. Son HEAD local et distant est bien 2479a83d, v383. Prochain contrôle sur la branche de livraison, reconstruction de l’arbre intégré, empreintes JS et transfert du différentiel depuis l’arbre de la v383. Publier avec les accès privés existants et vérifier sur [DC22](https://sra-playground.yannick-fontan.chatgpt.site/?game=DC22&runThrough=6#playground) et [SS04](https://sra-playground.yannick-fontan.chatgpt.site/?game=SS04&runThrough=8#playground) depuis le niveau 1.

## V384 publiée · contrôles en ligne à réaliser

[Construction 48869616553](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48869616553) sur `a1be176212b7fc47d7d425cd2539c24f53f5b798`, branche de livraison `077d09034021b2bce9c390be485c0e868d1e94ba`. Les deux parents sont ceux attendus. Le différentiel Git [16566649511](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48869616553/artifacts/16566649511) part exactement de l’arbre c383b867 de la v383. [Build intégré 16566777467](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48869616553/artifacts/16566777467) avec 512 fichiers vérifiés octet par octet dans l’archive avant envoi. SHA-256 de dist.sha256 `6671da1fe3574119bc94ac19753ef4d33c1c43cc18dfb817e05967905897ee18`. La liste des empreintes de l’index et des JS est identique à celle des 9 groupes Chromium. Limite de transfert Git résolue en recompressant les mêmes objets, sans retrancher de fichier.

[SRA Playground](https://sra-playground.yannick-fontan.chatgpt.site) v384, déploiement `appgdep_6b1c5ecbdd6c81918a31cabbabcc0c58` réussi. Source du Site locale puis distante `d0620526b675c305a87b4e9e7aef1ea3b2529738`, même arbre `8692a0714823da805a7aac17c886c6ed7242fb37` que le candidat et le main intégré. URL et politique d’accès identiques à la v383, propriétaire seul. Étape suivante, ouvrir les parties ordinaires en SIC depuis L1, contrôler les témoins et comparer les compteurs visibles aux reçus et aux rapports Chromium. Conserver les écarts éventuels sans changer les notes C10.
