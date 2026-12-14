# État des principes de raisonnement dans SIC

[Ouvrir la carte interactive](audit.html) · [Table des principes](principes.csv) · [Index des jeux](jeux.csv) · [Premier inventaire](../inventaire/README.md) · [Reproduire](METHODE.md)

**Sur les 25 principes initiaux**, 3 disposent d’un calcul général pour l’opération délimitée, 17 sont partiellement formalisés, 2 apparaissent comme des comportements implicites et 3 fonctions précises n’ont pas été retrouvées. Les sept propositions suivantes sont séparées pour garder le dénominateur de départ. Elles comptent trois calculs communs et quatre mécanismes partiels, dont une fonction isolée.

L’audit vise le moteur de [RS-05I fusionnée](https://github.com/yannick-fontan-1981/sra-playground/tree/5bbf04f17). La branche expérimentale des jonctions est extérieure à cette base. Le contrôle de main à la révision 084843f4e relève des changements de restitution dans quatre fichiers sous src. Les verdicts et les tests sont fixés à RS-05I.

## Comment interpréter la liste

- **Général** signifie qu’un calcul commun agit dans des usages distincts ou dans l’exécution partagée. Une sonde en vérifie le comportement. La qualification porte sur le calcul décrit et sa représentation d’entrée. Elle ne garantit pas un transfert à tout jeu inédit.
- **Partiel** indique une règle explicite limitée à un domaine ou une partie du problème. P29 est un cas particulier. La fonction existe mais son emploi dans la partie reste à démontrer.
- **Implicite** désigne un résultat que la structure actuelle permet d’obtenir sans représenter séparément l’opération visée.
- **Non retrouvé** désigne une absence probable dans le périmètre recherché. Les mécanismes voisins et les limites de cette conclusion figurent dans chaque fiche.

La liste traite de la présence des capacités dans le code. Le degré de preuve causale est une autre question. Une intervention réussie dans un jeu n’atteste pas une capacité commune. Inversement, une fonction générale peut exister sans avoir déterminé la réussite d’un jeu particulier. Les identifiants P sont ceux de cet audit. Les identifiants C rapprochent les observations de la [bibliothèque de cohérences](https://github.com/yannick-fontan-1981/sra-playground/blob/5bbf04f17/src/sic/coherence-library.ts). La correspondance proposée est analytique.

## Ce que la structure du code laisse apparaître

1. **Le passage de témoin crée une préparation physique** (P06). Une stratégie hérite du monde modifié par une autre. La fonction à isoler serait d’attribuer une possibilité nouvelle au geste qui l’a ouverte. FITE donne une piste et GLOB une limite.
2. **La recherche dans l’espace et le temps peut produire une attente** (P21). Quand le même lieu à deux phases est traité comme deux états, la recherche peut utiliser un détour. Le rôle temporel du détour et son remplacement par une autre boucle restent à expliciter. SIGN fournit des interventions précises.
3. **Les trois fonctions encore introuvables sont différentes.** P05 exige de retracer une dépendance entre preuves. P10 demande d’expliquer pourquoi une obligation est apparue. P20 distingue les effets physiques substituables et les connaissances obtenues. Les preuves actuelles permettent de formuler les tests, sans établir l’absence absolue de tout mécanisme équivalent.

## Les 25 entrées d’origine
