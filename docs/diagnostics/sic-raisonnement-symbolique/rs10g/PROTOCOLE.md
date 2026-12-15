# RS-10G · Les 28 questions et les 32 principes sur un même moteur

Conserver l’état du moteur de [10F](../rs10f/README.md) pour toute la mesure. Un seul passage GitHub Actions, depuis L1 en mémoire continue, 27 lots historiques, un travailleur par jeu, au plus 20 lots en parallèle. Les mêmes 111 jeux et plafonds que [06M](../rs06m/README.md). Réutiliser les 720 niveaux de référence en 19 568 commandes. Les changements incluent le retrait du pilote expérimental O. Les attribuer à une seule opération exigerait une comparaison supplémentaire à conditions égales.

## Prédictions avant mesure

1. Les gestes déjà justifiés et les effets de MOTO, WEAV, SIGN et SMLP devraient correspondre au catalogue précédent. Attendre des engagements de C12 et de C24. Sur deux jeux au moins, le registre des commandes liées devrait couvrir une cohérence de plus que les huit mesurées en 06M.
2. Dans les parties ordinaires plusieurs règles devraient ouvrir une question sans avoir de différence de commande établie par retrait. L’absence de comparaison ne mesure pas l’indépendance du choix.
3. Les 32 calculs partagés devraient avoir des usages inégaux. Certains reposent sur des circonstances rares comme le retour après une expérience. Une fonction générale appelée systématiquement doit être distinguée de son cas particulier.
4. Garder le niveau du premier écart et l’éventuel coût d’exploration. Si la même connaissance permet de garder le résultat avec un calcul commun, préférer la voie partageable. Conserver le témoin direct hors de la voie de décision.

## Où mesurer

Le [registre](calculs.json) indique les fonctions suivies pour chaque principe. [points.mjs](points.mjs) en vérifie les corps avec l’arbre syntaxique TypeScript et enregistre leurs empreintes avant la campagne. L’[observateur](observer.mjs) ne donne ni ordre ni préférence au moteur. Il recueille les ouvertures du catalogue commun et les fonctions appelées pendant la préparation d’une commande ou le traitement du retour. Une ouverture ciblée et une ouverture obtenue en parcourant les relations sont identifiées séparément. Une réouverture de la même question sur la même source et dans la même phase a un seul témoin par mode.

Les questions trouvées avec une référence ancienne pendant une réconciliation restent rétrospectives. Une coïncidence avec la source d’un geste ne prouve pas l’emploi de la question. Compter en plus les commandes liées par le registre natif, les choix comparés après retrait local et les différences constatées. Ne pas convertir une différence locale en crédit supplémentaire.

Les appels mesurent l’entrée dans des fonctions circonscrites. Ils ne prouvent ni un résultat non vide ni une influence. Pour P19 retenir les transactions, pour P25 les demandes ou jugements munis d’une question. Pour P28, distinguer l’arrêt d’un plan avec une suite des fins de plan ordinaires. Les calculs présents dans d’autres lecteurs peuvent échapper au périmètre. Une mesure de verbalisation exigerait le contrôle du contenu composé à partir des faits du moteur.

Le [contrôle](controle.mjs) vérifie les images publiques et le chaînage des tickets avec les commandes et retours natifs. Les observations et les essais restent disponibles dans les artefacts pour les vérifications locales, sans répétition systématique des parties. Conserver aussi les échecs, les résultats incomplets et les temps réels. Le contrôle de continuité protégé et les parcours hors catalogue sont distincts.
