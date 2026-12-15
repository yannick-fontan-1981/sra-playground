# RS-10Y · Réviser la participation sans effacer les réussites

[Parcours](../../gsr/receipts/HDLE.json.gz) · [Observations](HDLE.observations.gz) · [Vérification sur les tickets](verification.json) · [Comparaison précédente](../rs10x/README.md)

GSR atteint le L6 de HDLE au geste **404** depuis le L1, sans remise à zéro ni annulation. Exécution native active à un travailleur sur `17974cb86e33683f33ea876b0eb216378cc9ce1a`. L’interface locale « Solve All » confirme les cinq crédits. Les premières 208 commandes et images sont identiques à RS-10W.

| Niveau | RS-10W | RS-10Y | Plans | Retours conformes |
|---|---:|---:|---:|---:|
| 1 | 82 | 82 | 27 | 80 |
| 2 | 56 | 56 | 27 | 56 |
| 3 | 70 | 70 | 34 | 69 |
| 4 | 64 | 65 | 10 | 65 |
| 5 | Échec à 240 | 131 | 30 | 130 |
| 6 | Non atteint | Échec à 240 | | |

Le L4 coûte un geste de plus. Le choix de l'équipe exige désormais que deux prises simultanées soient attribuées à deux acteurs distincts. L'ancien calcul de distance pouvait choisir deux fois le même.

## Ce qui change la décision

1. **Concurrence et réfutation**. [P08, C01 et C24](../../../../src/sic/handle-participation.ts) rattachent l'effet connu à chaque prise selon la marque et la direction relative. Au sixième geste du L5, le geste 165 du L3 justifie l'hypothèse de mouvement latéral du premier rôle. Le second rôle manque d'appui. [C13, P18 et P26](../../../../src/sic/inner-voice-participation.ts) limitent l'engagement à une commande et comparent six répartitions possibles sur le plateau. Une seule explique le résultat. L'acteur sélectionné est parti sans la caisse ni son partenaire. La preuve précédente est conservée et le plan qui suit cite le retour contradictoire. Au L1, un autre essai du même calcul confirme l'entraînement collectif.
2. **Transformations**. Le [planificateur de prises](../../../../src/sic/handle-joint.ts) privilégie un trajet connu puis envisage une expérience accessible si aucune arrivée n'est expliquée. Au geste 88 du L5, une marque change de forme sur la même interface. C20 permet d'envisager le rôle associé à la nouvelle forme. Au geste 97, les pixels distinctifs d'une prise sont masqués. Une autre modification visible, l'empreinte du support et les pixels exposés sont nécessaires pour accepter la rotation. Au geste 104 une prise est ajoutée.
3. **Équipe suffisante**. Deux acteurs avaient déplacé la même caisse au geste 87. Cette observation fournit une borne supérieure sur l'effectif à essayer, sans démontrer le minimum nécessaire. Au geste 128, retirer uniquement cette preuve fait disparaître le plan du lecteur. Avec elle, le moteur prévoit de laisser une prise libre, sélectionne et dégage l'acteur concerné puis termine le L5 à deux au geste 131. La frontière officielle confirme le crédit. Elle ne fournit pas une image indépendante de la position finale de chaque acteur.

Le [premier raccordement](https://github.com/yannick-fontan-1981/sra-playground/commit/d76a9ab7367064c9d89d6d4f3a6f0a72a4234f91) seul avait récupéré le suivi au geste 278 et placé trois caisses, puis épuisé les 240 gestes du L5. Une tentative antérieure mal paramétrée s'était arrêtée au plafond par défaut de 80 gestes du L1. Les deux mesures comparables utilisent les [plafonds historiques](../../gsr/controls.json) de 240 gestes. Les essais ciblés en mode entraînement n'entrent pas dans le crédit.

## Transfert et limites

[PRSM](../../../../src/sic/measure-and-match.ts) applique le même calcul de participation aux champs modifiés par une commande. Le contrôle reconstruit les 25 premières propositions à partir des images, sans le dernier retour non disponible. Sur les 14 mesures ou reconfigurations, la suppression des hypothèses rend le résultat indéterminé. Avec elles, douze confirmations et deux contradictions sont retrouvées. Le contrôle direct précédent garde les mêmes six crédits en 26 gestes. Ce retrait vérifie le raccordement, sans prouver un avantage sur le calcul direct. Le masquage des champs déjà lus reste traité par le lecteur. La résolution des conflits géométriques de places attend encore une seconde famille active.

Relecture avec Node 24 depuis la racine sur cette révision, `node docs/diagnostics/sic-raisonnement-symbolique/rs10y/verify.mjs`. Le vérificateur confronte les commandes, clics, empreintes et observations de la partie réelle aux plans reconstruits. Il ajoute des contrôles de lecture manquante, de réponse ambiguë et de changement de commande. Ce ne sont pas des crédits. Le lecteur de prises reste spécialisé. La généralité sur des familles inédites et la verbalisation dynamique dans le Resolution Summary restent à établir.

## Contrôles et suite

[Campagne de développement](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49580613750) entièrement verte sur le même moteur. Les 34 jeux protégés et PRSM conservent 244 crédits, 11 162 gestes et 35 empreintes de parcours identiques. SS10 et SS11 gardent huit niveaux en 562 et 325 gestes respectivement. Les vingt lots disjoints ont pris 8 min 53 s du premier départ à la dernière arrivée, pic de vingt travaux simultanés et 87 min 36 s cumulées, installation incluse. Durée totale du workflow 11 min 34 s. Contrôles stricts 10 et continuité 33 vérifiés sur preuves. `SIC_REUSE_ONLY=1 npm run test:sic-continuity` relit 31 jeux sans démarrer de partie. Ce périmètre ne couvre pas tous les jeux.

La première vérification GitHub de PRSM dans Chromium confirme les six niveaux et les 78 champs affichés. Le contrôle natif du même lot omettait les références de budget dans sa copie partielle du dépôt. La correction inclut le dossier nécessaire et [conserve le résultat du navigateur](../../gsr/receipts/prismes-browser.json.gz) avec son identité d'exécution originale.

Au L6, le premier retour contredit le déplacement prévu dès le geste 405. La première image et la suivante ont la même empreinte. Le lecteur reconnaît cinq corps, quatre objectifs et un support à la destination de l'acteur. Tester si un corps encore non reconnu se superpose au support avant de remettre en cause la commande. Mesurer les décisions modifiées et le maintien des cinq crédits.
