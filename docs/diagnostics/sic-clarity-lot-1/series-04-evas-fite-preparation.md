# Préparation EVAS / FITE — producteurs propres

Cette sauvegarde contient les corrections de source, pas leur nouvelle preuve native. Les reçus F ont été lus avant préparation : EVAS 6 niveaux / 86 actions ; FITE 6 niveaux / 64 actions. Les notes F 1,8 et 2,0 sur échantillons restent inchangées. FUIT appartient à la même petite série ; son producteur `reactiveApproachChoice` est réellement commun à quatre branches et son cas pickup/capture est conservé dans le dossier d'intégration commune.

## Défauts et faits

- EVAS A1 : l'ordre est exposition, puis distance à la sortie ; le candidat F ne disait que « minimizes the distance ». La nouvelle raison conserve cette priorité, localise l'arrêt et indique les six cases restantes vers la sortie.
- EVAS A86 : les 160 frames mesurent la période de répétition, pas le trajet. La route retenue comporte quatre déplacements de quatre pixels, soit 16 frames dans le modèle réellement utilisé par `searchLightTiming`. La nouvelle phrase distingue répétition / traversée, nomme l'arrivée et situe le contrôle. Une attente utilise séparément `waitTicks`. La proposition capture origin/target/goal et les deux durées avant la commande ; la sélection et ses gardes restent inchangés.
- FITE A64 : le score brut est remplacé par le fait physique utilisé dans son calcul : Right laisse deux cases de distance au rival le plus proche dans la comparaison des positions courantes, Down une. L'hypothèse de positions fixes reste explicite ; aucune trajectoire future des rivaux n'est inventée. Check localise le départ/l'arrivée et demande de vérifier la dernière marque du compteur. Les autres tours vérifient le nombre restant ; la branche de couloir garde les deux arrivées séparées.

Les textes hérités, anciens candidats F, recompositions préparatoires et empreintes des preuves F sont dans `series-04-evas-fite-source-examples.json`. Les phrases nouvelles n'obtiennent aucune admission avant leur rejeu et leur lecture sur le SHA exécuté.

## Vérification disponible

46 tests ciblés réussis : `sic-choice-lot1-spatial-progress`, `sic-choice-spatial-rationales`, `sic-choice-progress-rationales`. Les contre-exemples séparent 160 frames de période /16 de trajet /20 d'attente, exposition et distance, distance physique et score, résultat officiel et contrôle prédit. Le premier typecheck local manquait des sources experiments du checkout partiel ; après récupération, le processus a été tué par la limite mémoire du runtime. Le typecheck complet reste donc à confirmer sur CI avant le rejeu. Aucune preuve TypeScript positive n'est attribuée à cette préparation.

## Prochaine action

Après CD82/DC22/ETAG, figer la série EVAS/FITE/FUIT avec les tests ci-dessus, rejouer depuis L1 et vérifier tous les préfixes publics contre F. Relire les actions successives des niveaux qui portent les choix temporels et la survie. Les Observed génériques qui perdent les positions/stries/marqueurs restent orange et relèvent du producteur commun.
