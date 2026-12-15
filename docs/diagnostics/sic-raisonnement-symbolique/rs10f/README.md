# RS-10F · Une conséquence plusieurs gestes plus tard

[Critères avant modification](PROTOCOLE.md) · [Contre-exemples](avant.json) · [Parcours comparés](parcours.json) · [Mesures](mesures.json) · [Témoins stricts](temoins.json) · [Diagnostic en gestes](gestes.json)

**P25** raccorde maintenant deux lecteurs au [même calcul de provenance](../../../../src/sic/inner-voice-delayed-effect.ts). Les 32 principes possèdent ainsi chacun un calcul partagé au sens de la [revue](../rs05k7/operations.md). Ce classement ne dit pas combien de fois un calcul a été décisif ni quelles stratégies restent spécialisées.

## Résultat

Version `b8f30afb339b0c7544a83ea64202c8d784ee0a10` en mode actif, depuis L1, un seul traitement à la fois. Les 256 commandes, les effets physiques et les douze empreintes de niveau correspondent à la référence 06M. Aucun crédit supplémentaire sur ces deux parcours.

| Jeu | Avec les preuves | Avec la première origine de chaque test retirée | Premier changement |
|---|---|---|---|
| MOTO | 6 niveaux, 57 gestes | 6 niveaux, 62 gestes | L2 geste 1, un nouvel essai de mouvement précède la sélection. L’essai se répète de L3 à L6. |
| WEAV | 6 niveaux, 199 gestes | 1 niveau, 60 gestes. Plafond de temps du L2 à 33 gestes sur 34. | Le diagnostic à plafond de gestes identique constate la première commande différente en L2 au geste 2. |

Le [témoin](sans-origine.mjs) conserve la commande, la prédiction, les observations et les replis. Au moment du jugement, il retire une seule origine citée, pour chaque test P25. Il ne retire pas tous les usages de C24. L’effet se mesure en comparant les trajectoires. Les compteurs ordinaires d’arbitrage local ont zéro décision attribuée à C24 sur ces deux traces, car l’apprentissage agit sur une décision ultérieure.

Sur WEAV, la limite stricte de 18 secondes coupe le journal et ne laisse que huit commandes récentes pour la fin. Pour lever le doute sur le dernier geste, un **diagnostic distinct** depuis L1 conserve les 34 gestes du L2 et relève uniquement son temps autorisé à 81 secondes. Il s’arrête à 34 gestes sans crédit en environ 19 secondes. Les empreintes L1 et les huit couples commande et famille disponibles à la fin du témoin strict correspondent. La première divergence précise est établie dans le diagnostic. Les chiffres des deux essais restent séparés.

## Comment distinguer préparation, intervention et cause

1. P09 rattache les étapes à la commande réellement reçue, à son rang et à ses observations. C11 fait envisager un lien quand l’intervention et le changement ont le même intervalle. Une sélection et un geste sans résultat occupent leur place dans la chronologie.
2. Une préparation mesurée ouvre une attente. L’événement qui permettra la lecture fixe son échéance. C24 demande une origine pour chaque contribution à utiliser. Une lacune, un remplacement ou un mélange de scènes suspend cette utilisation. Le moteur garde au plus 96 intervalles. Les réemplois après un changement de niveau s’appuient sur le résultat déjà vérifié.
3. Avant de jouer, Inner Voice formule les prévisions concurrentes. Chaque question d’une même série conserve ses sources propres. La phase a une origine commune au plan. La comparaison des prévisions et du résultat utilise P26. La qualification P30 garde le crédit distinct d’une lecture locale. L’accord de plusieurs hypothèses ne permet pas de privilégier la première.

## Ce que montrent les parties

**MOTO** · Les six départs citent 2, 3, 4, 5, 5 puis 6 déplacements de plots. Ils ont six retours où l’entrée dans la sortie est visible. Le modèle compare le trajet prévu aux variantes qui omettent tour à tour un plot déplacé dans le même ordre de virages. Sur le L1 les retraits physiques du premier placement, du second ou des deux empêchent chacun le crédit. Les essais d’omission des niveaux suivants sont des projections. L’entrée visible ne confirme pas la trajectoire exacte à chaque virage. Au premier geste de chaque niveau suivant, le lecteur vérifie la forme du mobile et le pas de la grille, puis réemploie le lancement avec ses origines. Sans image d’entrée ou avec une autre commande, le modèle de réussite ne passe pas le niveau. Le mouvement observé auparavant conserve sa preuve locale.

**WEAV** · Sur 76 commandes qui portent une question, 69 ont un croisement mesuré, un essai ne produit aucun progrès et six clôturent leur niveau. Le lecteur ne crée pas d’attribution supplémentaire sur la seule clôture. Les 69 centres sont masqués ou hors des deux couleurs attendues juste avant le retour. La couleur mesurée distingue 29 contributions antérieures et 22 contributions entrantes. Dans 18 cas elle ne tranche pas. Les couples nouveaux sont appris aux gestes cumulés 5 et 45, avec les gestes 2 et 29 comme origines. Au L2, la première couleur à reproduire rend le premier couple inadéquat. Après la sélection commune, le moteur écarte ACTION1 et essaie ACTION2. Aux L3 à L6 la première commande de tracé reprend le couple compatible avec le modèle observé et cite ses preuves. Les déplacements, palettes et commandes transformés, les cas ambigus et contradictoires sont aussi contrôlés par les [tests de transfert](../../../../tests/sic-crossing-row-transfer.test.ts).

La suppression physique du geste 2 de WEAV change le centre final. Celle du geste 4 laisse l’image du geste 5 inchangée. Dans le moteur précédent, altérer la commande mémorisée pouvait créer un faux couple. La modification empêche cette acquisition. **L’équivalence avec le trajet antérieur est conservée.** Il s’agit d’une meilleure qualification de la preuve. Les prévisions de chaque domaine restent produites par leurs lecteurs respectifs.

## Contrôle sans partie supplémentaire

Depuis ce dossier, `node verify.mjs` rouvre les [retours MOTO](MOTO.json.gz) et [WEAV](WEAV.json.gz). Il vérifie les 256 tickets et leurs images, les changements d’état, les 75 lectures qualifiées, les 94 retraits de sources individuelles et les 10 premiers réemplois de L2 à L6. Le retrait du geste réel et le retrait d’une preuve sont deux expériences distinctes. [archive.mjs](archive.mjs) reconstitue les archives depuis les fichiers locaux. Typage, 1 031 tests ciblés et continuité des 202 niveaux protégés réussis.

La suite reprend les 28 cohérences une à une. Mesurer la condition minimale, la proposition, le choix émis, l’effet physique et les différences après retrait. L’inventaire historique des 111 jeux reste daté de sa version.
