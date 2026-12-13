# Ce que les réussites de SIC nous apprennent

[Ouvrir les 111 fiches après téléchargement](lecture.html) · [Lire les hypothèses en texte](lectures.psv) · [Parcours des 720 niveaux](niveaux.csv) · [Interventions lors des relais](relais.csv) · [Reproduire](REPRODUIRE.md)

Le point de départ est [main après RS-05I](https://github.com/yannick-fontan-1981/sra-playground/commit/5bbf04f17d0d2889691533cab76d7e218460b621). L’arbre entier est identique à celui de la tête de la PR 353, 40f93c7e6. La campagne publiée dans cette PR a utilisé le moteur 16918e2f3. Les 27 lots conservés ici contiennent 19 650 commandes, sur 109 jeux historiques, Les Relais et La Réserve. Leurs empreintes chronologiques ont été vérifiées jusqu’aux 720 crédits. Les exécutions indépendantes de SIC pour cette étude sont décrites séparément.

## Question de recherche

La première question était « quelle stratégie a gagné ? ». La réponse laisse souvent échapper ce que le moteur a obtenu en chemin. Une action peut informer, préparer un état, modifier le moment où la suite arrivera ou contraindre la suite à réparer son effet. Un même geste peut remplir plusieurs de ces fonctions.

Les sept thèmes de lecture sont un classement humain. La [bibliothèque de cohérences](../../../src/sic/coherence-library.ts) nomme déjà la dépendance, la temporalité, la compensation et l’équivalence fonctionnelle. L’apport de l’étude réside dans les conditions concrètes ci-dessous et dans les expériences qui permettent de les distinguer. Il serait prématuré de compter chaque thème comme un nouveau principe.

## 1. Trouver ce que l’exploration a déjà accompli

Le [moteur](../../../src/logos-engine/v6-native-runtime.ts) met les programmes en concurrence, puis confie à la prochaine décision un monde que le programme précédent a pu modifier. Le passage d’une stratégie à une autre délimite un endroit utile pour chercher une dépendance. Sur 720 niveaux, 107 présentent au moins un tel passage, répartis sur 49 jeux. Le relevé comprend 119 familles exécutées. Une famille unique peut aussi contenir plusieurs raisonnements.

Nous avons enlevé le premier bloc ininterrompu de commandes sur chacun de ces 107 niveaux. Nous avons conservé exactement le passé jusqu’au niveau étudié, puis les commandes suivantes, y compris les récupérations prévues. Sur 53 niveaux, le reste du parcours ne suffit plus à obtenir le crédit. Sur 54, il suffit. Les 19 blocs qui n’ont jamais fait varier la grille finale appartiennent au second groupe dans cet échantillon. Il existe ailleurs des contre-exemples à la suppression aveugle d’un geste visuellement neutre, notamment SC25.

La question intéressante devient « à quel geste l’essai a-t-il commencé à faire le travail du programme suivant ? ». Sept premiers blocs commencent par des gestes sans changement final avant d’en produire un. [Le banc](position.py) a testé toutes les longueurs de retrait dans ces blocs.

| Situation | Ce que la succession des gestes révèle |
|---|---|
| FITE L1 | Les trois premières directions laissent la grille inchangée. La quatrième déplace déjà le sujet. Retirer les trois premiers essais conserve le crédit. Enlever aussi le quatrième le fait perdre. Le retrait isolé du quatrième échoue lui aussi. |
| UPST L1 | Quatorze essais sont retirables. Dès qu’on retire aussi le quinzième, la suite fixe perd le crédit, jusqu’au retrait des dix-sept gestes du premier bloc. |
| SS04 L3 | Un premier geste est retirable. Le second donne le premier changement visible. L’enlever avec le premier rompt la suite. |
| SS04 L4 et GLOB L6 | Toutes les coupes initiales restent gagnantes. Le premier changement visible n’est donc pas toujours une condition de succès. |

**Capacité visée.** Au moment de changer de stratégie, conserver ce que l’essai a réellement changé et les possibilités qu’il vient d’ouvrir. Le code expérimental situe les frontières de dépendance après coup. La preuve manque encore pour attribuer au seul déplacement visible la cause précise du succès. Un état non affiché peut varier en même temps.

## 2. Quand une condition nécessaire a été créée par le plan lui-même

La recherche d’une explication minimale rencontre une difficulté. Les commandes que l’on peut enlever ne forment pas toujours une suite continue. Un algorithme qui cesse de chercher au premier échec rate des solutions plus courtes.

**AS66 L5.** Après omission du premier geste, isolons A, le geste 2, et B, les gestes 3 à 6. La suite commune commence au geste 7. **CATR L1.** Après omission des 21 premiers gestes, isolons A, le clic 22, et B, le clic 23. La suite commence au clic 24.

| Partie conservée avant la suite | AS66 | CATR |
|---|---|---|
| A puis B | Crédit | Crédit |
| A seule | Échec | Crédit |
| B seule | Échec | Échec |
| Aucune | Crédit | Crédit |

Sur AS66, les deux fragments forment un détour que l’on peut retirer ensemble. Une moitié isolée compromet la suite. Sur CATR, le premier clic permet à la suite de tolérer le second. En l’absence du second, le premier clic est facultatif. Ce sont deux formes différentes de dépendance. Rien ici ne garantit que les états internes se sont annulés exactement.

[Le programme de recherche](compensations.py) détecte un retour au succès après une série de coupes infructueuses, découpe le groupe en deux et exécute le cas manquant. Il a testé cinq divisions sur ces deux jeux. [Preuves supplémentaires](compensations.json). La règle générale proposée consiste à examiner les groupes dont les effets se conditionnent avant de déclarer un geste indispensable. Il reste à faire produire ces groupes par le planificateur avant exécution.

## 3. Utiliser un déplacement comme moyen d’attendre

Sur **SIGN L6**, les commandes globales 262 et 263, haut puis bas, retrouvent la même grille et les mêmes commandes disponibles. Le curseur est revenu au départ. Le premier geste suivant produit pourtant une autre image si l’on omet cet aller-retour. Les huit commandes finales ne terminent alors plus le niveau.

Depuis le même départ chronologique, [l’expérience](contraste.py) examine les commandes disponibles par suites de longueur zéro, un ou deux. Quatre paires reviennent à la vue de départ et donnent les mêmes huit images finales et le même crédit. Le retour horizontal peut donc remplacer le retour vertical dans ce contexte. L’hypothèse est que le trajet fournit une durée utile. Un autre changement interne commun aux quatre paires reste possible.

[Le code de généralisation](substitution.mjs) apprend une classe de séquences de même durée à partir de leurs conséquences sur la suite. Il exige qu’une suppression échoue dans le cas d’apprentissage. Il propose une autre séquence disponible en privilégiant des commandes différentes. Il ne connaît ni les noms de jeux ni leurs coordonnées. [Le banc](epreuve.mjs) cherche dans chacun des 111 parcours la première paire compatible parmi les boucles observées et vérifie la prédiction par exécution.

- Sur 94 jeux, la sonde ne trouve aucune occasion correspondant à cette classe. Cette absence n’exclut aucune capacité.
- SIGN est le cas d’origine. Sur les 16 autres jeux éligibles, 9 substitutions retrouvent la même vue et la même suite visible avec crédit. Sept sont écartées dès la vérification du retour. Sur COLM et TEQU, poursuivre malgré cette contradiction perd même le crédit.
- Sur DC22, RE86, SK48, CN04 et TR87, supprimer la paire change la suite visible et la remplacer la conserve. Ces jeux gardent toutefois le crédit même après suppression de la paire testée. Sur CASC, VOIS, CGWL et TRIA, la suppression suffit déjà.
- RE86, SK48, CN04 et TR87 avaient servi à approfondir l’observation. Les 16 cas ne constituent donc pas un jeu de test aveugle. Toutes les prédictions commencent sur un trajet déjà trouvé.

**Limite utile.** Une commande opposée peut ne pas annuler la précédente si le départ est bloqué, la commande réaffectée ou l’environnement mobile. La classe apprise est une source de propositions. Le banc n’accepte la substitution qu’après vérification. La prochaine capacité à construire serait d’anticiper ce retour depuis les effets locaux observés, avant de risquer la substitution. Aucune action supplémentaire ne doit être jouée en production sur la seule foi de la classe.

## 4. Distinguer l’effet physique d’une action de la connaissance qu’elle laisse

La réussite d’un niveau peut servir d’expérience pour le suivant. Le [code de reconnaissance](../../../src/sic/visible-relations.ts) et la [mémoire](../../../src/sic/functional-memory.ts) formalisent déjà une partie de cette idée. Nous avons vérifié séparément la contribution de l’écriture du fait.

Sur ONDE, conserver exactement les sept commandes et les images du premier niveau et empêcher seulement l’enregistrement du rôle associé au clic gagnant suffit à modifier le quatrième geste du niveau 2. Le clic en (47,1) est remplacé par (45,35). L’empreinte de l’ensemble des six niveaux redevient celle de H. C’est une preuve locale de médiation par la mémoire sur la trajectoire testée. Elle ne suffit pas à conclure que tout parcours plus long procure une connaissance utile.

Sur LP85 L8, les 35 gestes initiaux de recherche peuvent disparaître quand on connaît déjà les commandes à suivre. Dans la [campagne de retrait de RS-05I](../sic-raisonnement-symbolique/rs05i/RESULTATS.md), la perte du partage entre stratégies coûte pourtant 35 gestes supplémentaires. Un geste physiquement dispensable peut parfaitement éviter une nouvelle recherche. Le crédit du jeu ne mesure pas à lui seul ce qui a été appris.

## 5. Repérer les programmes qui partagent une hypothèse cachée

Sur HANO, [la stratégie de transfert](../../../src/sic/support-transfer.ts) et [celle d’apprentissage](../../../src/sic/learn-support-moves.ts) font toutes deux appel à la mesure des supports ordonnés. Sur DICO, [la sélection de sous-ensembles](../../../src/sic/subset-experiment.ts) et [la mesure des effets de groupes](../../../src/sic/learn-scope-effects.ts) partagent la mesure de scène et du retour. Deux stratégies qui se remplacent peuvent donc dépendre du même découpage perceptif.

Les doubles retraits locaux laissent la trajectoire initiale de HANO, DICO et SYME inchangée. Sur FITE et SKBN, ils font perdre le premier crédit dans les conditions du banc. Avant de traiter deux programmes comme deux confirmations indépendantes, il faut chercher leurs dépendances communes. Retirer les fonctions de perception partagées une par une reste une expérience ouverte.

## Ce que l’on peut maintenant réutiliser

Les scripts sont des outils de recherche hors moteur. Ils permettent de délimiter la part d’un essai qui prépare une suite, de rechercher des groupes de gestes dépendants et de proposer des substitutions à partir des conséquences observées. Le [lecteur des 111 jeux](lecture.html) relie chaque hypothèse aux familles réellement exécutées. Les fiches sont des analyses humaines appuyées sur les parcours, indépendantes du Resolution Summary. Un changement de famille ou une hypothèse bien formulée ne prouve pas une cause.

Les [réductions vérifiées](jeux.csv) concernent des commandes déjà connues. La sélection conservatrice retient 922 gestes supprimables dans 49 parcours, avec un second rejeu de contrôle et identité des états visibles conservés. Ce nombre ne représente aucun gain du solveur sur de nouveaux jeux. Le moteur de production et le site sont inchangés.

## Pourquoi une substitution apparente peut masquer un calcul commun

En complément des fiches, [le relevé statique](provenance-familles.csv) rapproche les déclarations des stratégies qui produisent les mêmes commandes et retours après le retrait initial. Dans 12 des 42 cas, les deux identifiants sont exportés par le même fichier. Ce voisinage suggère où lire le code, sans garantir à lui seul que la même fonction a été exécutée.

Dans [SKBN](../../../src/sic/transport-contact.ts#L160-L172), la même fonction construit les deux familles et raccorde les témoins de poussée de chacune à l’autre. [AMZE](../../../src/sic/indicated-jump.ts#L131-L132) choisit son mode à l’intérieur du même constructeur. Sur SKBN, enlever les deux ensemble prive la suite de crédit. Sur AMZE, une autre suite aboutit encore. La relation à examiner est la capacité de produire ou de vérifier un effet, même quand le chemin qui l’a proposé change. Tester deux fois un même lecteur ne constitue qu’une seule source de preuve.

## Ordre de travail proposé pour le moteur

1. Distinguer, dans le retour d’un essai, les faits appris et les conditions du but déjà obtenues. Sur un changement de stratégie, transmettre les deux séparément. FITE et UPST fournissent les cas positifs. GLOB et SS04 L4 empêchent d’attribuer à tout changement visible une utilité physique.
2. Chercher les obligations créées par la solution provisoire. Quand un geste semble indispensable, examiner si éviter le fragment qui a créé cette obligation rend les deux superflus. AS66 et CATR fournissent deux réponses différentes au même test.
3. Produire plusieurs façons de satisfaire une attente temporelle. Une proposition de substitution reste suspendue si les effets locaux ne justifient pas le retour. Les échecs de COLM et TEQU sont des témoins à conserver absolument.
4. Sur de nouveaux jeux, prouver qu’un de ces raisonnements change une décision avant de connaître la suite. Le banc d’aujourd’hui travaille sur des chemins déjà gagnants et ne peut pas prouver ce dernier point.
