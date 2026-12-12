# Journal C6 · Lot 1

## Ouverture et premier contrôle

La tête publiée au départ était `aab4d03b`. GitHub indiquait 76 commits d’avance et aucun retard sur `main` à `1e48ce6c`. Les lots 2, 3, 4 et 5 étaient respectivement à `b31b487c`, `215cb2d2`, `aa6ff4d0`, `f59dbead`. Aucun nouveau lot intégré à main. Les comparaisons de l’archive C5 16477732499 et les lectures signées donnent le témoin.

À G50T A29, un seul des deux contacts est accessible. A30 atteint ce contact et 23 pixels de la zone reliée changent. A31 sauvegarde le trajet. À A32, Down déplace la pièce commandée, tandis que le trajet enregistré prévoit Left. Les deux empreintes sont distinctes. A33 teste ensuite le maintien au contact et le sol nécessaire au pas 6. La dépendance du pas 11 à A280 est conservée.

Les choix absents de REGN A83–84 viennent de la comparaison directionnelle déjà réalisée avant émission. La capture de cette comparaison sur `c6df899ce9bd9deaae1aee851dd2b9644029526e` a été rejouée seule depuis L1 par [Actions 48697500425](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48697500425). Le rapprochement doit comparer l’intégralité des commandes et des observations avant emploi des nouveaux choix.

## Série 1

Les 132 commandes et les plateaux de REGN sont identiques sur les deux captures. Seuls les deux choix absents sont joints au témoin via une comparaison complète. À A83, les directions encore sans retour sont départagées par l’ordre des essais. A84 teste la dernière direction. Le premier retour est transitoire. Aucun résultat n’entre dans le choix. Archive 16479318014. Le comparateur retrouve 105 champs à examiner sur G50T, 103 sur SS03, 91 sur DC22 et 81 sur REGN. Les variantes retenues préservent les contacts, les contrôles maintenus et les transitions vers le panneau. Le contrôle global et les signatures restent à vérifier.

## Série 2

Les 51 propositions sur fond orange ont été confrontées aux champs C5. Les deux lectures concurrentes du suivi de silhouettes sont départagées par les masques restés en place. FITE A64 distingue l’arrivée visible dès l’image 5 du marqueur final à l’image 64. Les deux opérations voisines du reset de SS04 restent séparées. La comparaison de GORI A13 reste inchangée.

## Série 3

Les douze parcours déjà blancs ont été relus à leurs moments décisifs. THER A10–13 sépare taille et ordre de test après un changement de tableau. À EVAS A48–49, le registre d’observations s’allonge sans période confirmée. SB26 A14–15 exige encore un placement après la sélection. La déviation de SP80 A69 reste conditionnée au lancement. CD82 A13–14 reprend la réduction du nombre d’hypothèses avant la prédiction du trait. FUIT A159 utilise le même repère visuel au lâcher et au retour. KLOT A14 conserve la justification liée au geste précédent. Les ancrages de GIGO, HOLE, ISOS, KEYD et SWCH ont été maintenus après relecture. Les changements des explications ne touchent aucune commande, règle de mouvement ou limite du solveur.

Les 28 tests ciblés passent localement. Le rapprochement ajoute A84 aux 37 moments décisifs historiques de REGN sans en retirer aucun. Les deux captures sont accessibles séparément depuis la revue.

## Série 4 · gel des 21 parcours

La reconstruction locale compare chaque champ au texte C5 affiché sur la même commande. Les 11 230 champs admis le restent, dont 168 révisions et 11 062 textes conservés. Les 431 nouvelles admissions portent le total à 11 661. Le registre garde les 917 variantes écartées. Les comparaisons exhaustives sont confiées à l’archive du workflow.

Le résumé ordinaire contient 1 146 champs composés sans conflit. Les 413 ancrages de commande et le reset correspondent à 108 compositions et 1 134 formulations préécrites. L’égalité de texte sans signature passe de 2 787 à 2 774, avec une différence sur un champ de SS03 et douze de THER. Le contrôle de rendu et le contrôle de continuité doivent valider le gel.

## Contrôles de la série 4

Le gel `ebb7990d9a434558da051afc0319f4d99c31ac41` a passé les 424 tests du job d’audit de [48700033343](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48700033343). Les 21 fichiers de comparaison de l’archive 16479879927 sont identiques octet par octet aux fichiers locaux. Les 81 champs témoins protégés ont le même texte qu’en C5, récupération comprise. La vérification de continuité sur 26 fichiers sources conserve les 27 jeux du contrat, 175 niveaux et 8 551 commandes.

Le comparatif sur 126 lignes et les cinq sous-notes de chaque campagne sont disponibles dans [comparaison-C1-C6.csv](comparaison-C1-C6.csv). Le [bilan](BILAN-21.md) détaille les 21 lectures. Le [rapprochement du résumé](../../sic-clarity-integration/lot-1-campaign-6.md) isole les treize textes sans signature dont la nouvelle rédaction diffère désormais des clauses communes.

## Clôture après les huit jobs

Les sept groupes Chromium ont vérifié 413 ouvertures du panneau, les deux chronologies et la récupération. Les contrôles totalisent 839,807 secondes murales, avec un pic de 6 jobs. Les [contrôles détaillés](CONTROLES.md) séparent cette mesure du coût de la capture REGN. La synchronisation vers le lot retrouve main à `1e48ce6c03513fe87ef14be3f751fe5031a7fd01`, déjà ancêtre du lot. Les changements postérieurs au gel sont documentaires. [Fiche de reprise C7](REPRISE.md).
