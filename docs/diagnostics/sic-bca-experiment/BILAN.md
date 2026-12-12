# PRSM · Pourquoi une deuxième lecture peut exiger le même geste

**SIC termine les six niveaux de Prismes en 29 clics**, dans une session depuis L1. La référence locale s’arrête au budget du L2 avec un seul crédit. Le parcours expérimental est reproduit dans le Playground construit depuis [4f77fab4](https://github.com/yannick-fontan-1981/sra-playground/commit/4f77fab42b9dcc02ee7f7533954dfdd91181dbad), bouton **Solve All**, mode SIC par défaut. Aucun préfixe fourni, aucun changement du jeu, des budgets ou des seuils. Ce bilan décrit la phase expérimentale. Le [rapport de livraison](LIVRAISON.md) documente ensuite la fusion et la reproduction sur le Site en version 388.

Le résultat le plus instructif est une différence **sur le même écran de réponse**. Le moteur précédent actionnait la vitesse. Le candidat répond avec la valeur conservée pour la source demandée. Une intervention qui modifie seulement une lecture antérieure inverse la réponse proposée. Si on empêche la comparaison de valeur, la première réponse justifiée disparaît et la session ordinaire finit par s’arrêter au L3.

## Où consulter la bibliothèque

| Question | Entrée |
| --- | --- |
| Quels automatismes détectent et testent déjà une relation ? | [119 fiches avec liens vers le code](inventaire/AUTOMATISMES.md) et [CSV](inventaire/automatismes.csv) |
| Dans quels jeux ont-ils été sélectionnés ? | [109 jeux](inventaire/jeux.csv), [211 associations jeu–famille](inventaire/familles.csv) et [609 critères de choix](inventaire/criteres.csv) |
| Quels raisonnements peut-on effectivement attribuer à SIC ? | [113 lectures ciblées](inventaire/lectures.csv), [faits et preuves](inventaire/preuves.csv), [limites des archives](inventaire/README.md) |
| Qu’est-ce qui se généralise au-delà d’une seule famille ? | [Carte des 14 pistes](MECANISMES.md) et [mécanisme exécutable](../../../src/sic/expected-coherence.ts) |
| Quelles attentes restent ouvertes ? | [Cinq lacunes locales et douze attentes transversales](LACUNES.md) |

Le comptage vient de F, 708 niveaux et 19 768 gestes historiques. **Les 119 familles sont des programmes de décision**, plusieurs peuvent implémenter la même attente. Les 609 critères sont des branches de choix. Les tags C sont des interprétations. Aucun de ces nombres ne compte des compétences générales. Parmi les 113 lectures, 89 citent la relation locale dans les faits ou la raison, 11 demandent une inférence, 5 ne la couvrent pas dans le critère étudié et 8 restent indéterminées. Le code relu est celui de la base main, postérieur à F. PRSM est séparé de ces 109 jeux.

## Ce qui était déjà là

DICO A35 peut diviser 360 candidats en deux groupes égaux. MIND A70 prépare un essai en comparant la taille du pire ensemble restant. Le [comparateur de catalogue](../../../src/sic/catalogue-comparison.ts) réexamine une vue après dévoilement. La [réparation de champ](../../../src/sic/field-repair.ts) sait exploiter l’accord entre modèles. La [lecture de cartes](../../../src/sic/chart-route.ts) peut conserver plusieurs positions compatibles. Ces automatismes traitent déjà l’incertitude, la couverture et les hypothèses concurrentes dans des représentations locales.

En revanche, dans l’ancien parcours PRSM, la famille d’exploration trie des entrées et la composition essaie des effets. La trajectoire ne démontre pas un transfert de la relation **commande actuelle → source → valeur mesurée → réponse utilisable** entre ces décisions. Ce diagnostic concerne l’articulation de ces capacités. Il ne postule aucune absence générale du raisonnement.

## Ce qui a été ajouté au moteur

1. **Percevoir.** Le [détecteur visuel](../../../src/sic/linked-displays.ts) extrait des cadres et leurs bords depuis la vue stable. Il recherche une répartition unique en lecteurs, fenêtre, champs et réponses, dans les deux orientations. Le pigment du bord d’un lecteur sert à rechercher sa marque sur le bord d’un champ. La marque est une hypothèse d’adressage. Les commandes qui n’ont pas de destinataire unique sont écartées de la comparaison. Aucun nom de jeu, numéro de niveau, chemin, pigment ou point absolu ne choisit le geste.
2. **Formuler une attente.** Soit S l’ensemble des sources, M la mémoire des mesures confirmées et L la relation de liaison actuellement observée. Les obligations restantes sont les sources de S absentes du domaine de M. Les compter par valeurs distinctes confondrait deux sources donnant le même résultat. Les compter par clics différents confondrait deux commandes visant la même source.
3. **Choisir un test.** Le [comparateur](../../../src/sic/expected-coherence.ts) donne 1 à une liaison univoque vers une source manquante, 0 à une source déjà connue. C’est un indicateur de couverture sous hypothèse de liaison, sans probabilités. Si aucun essai admis n’apporte de mesure nouvelle, il peut chercher à rendre une autre source accessible. Un accès exige une possibilité nouvelle. Une simple relecture ne suffit pas. En cas d’égalité, l’ordre des candidats tranche, avec une préférence conditionnelle pour le rôle transféré lorsque les deux lecteurs visent la même source.
4. **Tester et mémoriser.** La [famille native](../../../src/sic/measure-and-match.ts) prédit un changement du champ adressé et un motif dans la fenêtre. Elle lie la valeur au champ avec les deux observations. Une animation seule ne crée aucun fait. À l’ouverture, le changement d’accent sur un champ déjà connu est exclu de la nouvelle attribution. Deux destinataires plausibles, une valeur absente ou une contradiction empêchent la confirmation. Un essai démenti est écarté dans ce contexte. Un conflit localisé avec une mesure antérieure retire cette liaison et suspend la famille.
5. **Exploiter.** Lorsque les réponses s’ouvrent, le bord commun désigne un champ. Il faut une demande unique, une couverture complète et une seule réponse dont le motif correspond à la mesure de ce champ. L’attente suivante est le déplacement de la demande ou un crédit officiel. Le jeu reste arbitre. En cas d’ambiguïté la famille s’abstient, d’autres stratégies peuvent encore agir.
6. **Transférer.** Si un contrôle a séparé deux liaisons initialement confondues, retenir sa silhouette relative et les références avant et après. Au niveau suivant, oublier les valeurs locales. Pour départager les lecteurs qui visent la même source, préférer l’unique silhouette compatible. Réexaminer le destinataire et le résultat. La mémoire ne contient aucune suite gagnante.

Le [groupe de planification](../../../src/sic/standalone-families.ts) essaie cette famille avant l’exploration libre, dans le groupe des entrées disponibles. Le [moteur natif](../../../src/logos-engine/v6-native-runtime.ts) délivre les tickets ordinaires. La famille peut aussi examiner une commande publique d’une autre famille lorsque l’observation est active. Ce chemin n’est pas nécessaire au parcours gagnant. Chaque lecture attend un résultat et chaque réponse peut changer la demande. Les 29 plans sont donc unitaires. Aucune qualification de série multi-gestes sur PRSM.

## Ce qui s’est réellement passé

Le [journal des 29 gestes](PARCOURS.md) affiche côte à côte les deux commandes, leurs scores, la mémoire disponible et le retour. Les numéros A ci-dessous sont globaux dans leur propre session. Les coordonnées des reçus partent de zéro, celles que le résumé affiche partent de un.

| Niveau | Gestes | Preuve obtenue puis utilisée |
| --- | ---: | --- |
| L1 | 4 | A1 gagne un départage entre deux lecteurs visant la gauche. La source gauche confirme sa mesure et les liaisons se séparent. A2 lit à droite. A3 puis A4 répondent à droite puis à gauche. |
| L2 | 4 | A5 réemploie le rôle d’A1 et mesure la droite. Le même lecteur vise désormais la gauche. A6 le répète. A7 répond à gauche, A8 à droite. |
| L3 | 4 | Le contrôle qui séparait les liaisons a changé de côté. A9 le retrouve à droite grâce au L2. A10 répète. Deux mesures égales entraînent deux réponses à droite. |
| L4 | 4 | A13 réemploie le rôle du L3. Cette fois, A14 doit changer de lecteur. Les deux réponses sont différentes. |
| L5 | 7 | A17 réemploie le rôle du L4 mais la source ne confirme pas la lecture. Le rappel est révoqué. A18 laisse la vue stable inchangée. A19 est confirmé. A20 échoue sans effacer A19. A21 complète la paire. Deux réponses à gauche. |
| L6 | 6 | A24 et A25 changent 58 et 87 pixels sans valider la mesure attendue. A26 et A27 fournissent deux mesures de même valeur. A28 puis A29 donnent la même réponse à droite. WIN. |

Au total, **12 mesures confirmées, 5 prédictions contredites et 12 réponses**, dont 6 changements de demande et 6 crédits. Une seule vue stable inchangée, 28 images dans le retour d’A18. Aucun reset. Les premières décisions des niveaux 2 à 5 citent le niveau précédent. Une citation de l’expérience antérieure ne garantit pas une différence de geste. Seul le retrait comparé permet de la situer.

### Retrouver le problème initial

| Vues avant décision | Écart en pixels stables | Interprétation |
| --- | ---: | --- |
| Référence A23 et candidat A2 | 0 | Première mesure acquise au L1. |
| Référence A25 et candidat A2 | 35 | Même projection des liaisons, champs et mesure. Changer de lecteur est utile. |
| Référence A57 et candidat A6 | 0 | Première mesure acquise au L2. |
| Référence A59 et candidat A6 | 55 | Même projection, malgré la différence d’image. La gauche est devenue informative. L’ancienne exploration essaie la droite. |
| Référence A124 et candidat A7 | 0 | Après ouverture, l’ancienne commande vise la vitesse en (58,3). Le candidat choisit (22,54) pour la source en (15,14). La sollicitation change. |

Ces écarts concernent la vue stabilisée. Un écran identique n’implique pas un historique ni une animation identiques. Les trajectoires sont autonomes depuis L1. Aucun arrêt sur A59 ou A124 n’a servi de préfixe au candidat.

## Retirer une preuve à la fois

| Session native locale | L1 | L2 | L3 | L4 | L5 | L6 | Total | Crédits | Première divergence avec l’actif |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| [Référence main](preuves/reference.json) | 34 | 459* | — | — | — | — | 493 | 1 | A1, exploration libre |
| [Toutes les preuves](preuves/all.json) | 4 | 4 | 4 | 4 | 7 | 6 | 29 | 6 | — |
| [Sans gain de couverture](preuves/without-gain.json) | 5 | 4 | 5 | 4 | 7 | 6 | 31 | 6 | A2, relecture de la gauche |
| [Sans rappel inter-niveaux](preuves/without-transfer.json) | 4 | 4 | 6 | 6 | 7 | 6 | 33 | 6 | A9, gauche au lieu de droite |
| [Sans rétention locale](preuves/without-retention.json) | 11 | 125 | 388* | — | — | — | 524 | 2 | A2, la première mesure est oubliée |
| [Sans correspondance de valeur](preuves/without-value.json) | 10 | 20 | 421* | — | — | — | 451 | 2 | A3, exploration en (23,45) |

L’astérisque signale un niveau interrompu par le budget de temps actif. Les nombres de clics avant expiration varient avec la machine. Les sessions utilisent les mêmes plafonds, 600 gestes par niveau et le même pack SIC. Les variantes ont été lancées dans des processus séparés et concurrents. Comparer de préférence les premiers tickets divergents et les crédits. Le témoin local a été lancé depuis le code initial avant modification. Son champ de CI `sha` est nul. Son empreinte moteur et les observations sont archivées. Le [témoin historique distinct](https://github.com/yannick-fontan-1981/sra-playground/blob/3566c780b87ca124dc45dcc6c3d876d4cff6672d/docs/diagnostics/prismes-playground/sic-integration.json) donne aussi un crédit.

Le retrait du gain conserve la connaissance des sources. Il neutralise leur préférence dans le classement. Le retrait du transfert laisse la mémoire intra-niveau intacte. Le retrait de rétention jette les mesures locales après leur examen, ce qui affecte aussi les réponses en aval. Le retrait de valeur conserve les mesures et interdit de départager les réponses par leur motif. Dans ces deux derniers cas, les autres familles peuvent gagner les deux premiers niveaux. **La perte des niveaux suivants identifie une dépendance dans ce candidat et ces budgets.** Elle ne prouve ni qu’aucune autre stratégie ne réussirait, ni que les gains de chaque retrait s’additionnent.

### Une réponse qui dépend réellement du passé

Dans le [test apparié](memoire.mjs), les deux premières commandes sont autorisées par SIC. Le premier flux vient de l’ouverture réelle. Dans le second, on remplace uniquement le motif affiché après A1 par celui que produira A2. Les deux flux emploient les seules vues stables pour qu’une animation ne révèle pas le motif d’origine. Les paquets publics initiaux et ceux précédant A3 sont identiques par empreinte. Les deux tickets déjà exécutés ont les mêmes commandes.

| Historique | Avec comparaison | Sans comparaison |
| --- | --- | --- |
| Deux valeurs différentes | (41,54) | (23,45) |
| Première mesure remplacée, valeurs identiques | (22,54) | (23,45) |

Il s’agit de [quatre tickets de décision](preuves/memoire.json). Aucun troisième clic n’est envoyé au jeu dans ce diagnostic. Le second historique est construit. L’expérience montre l’influence causale de la valeur antérieure sur le choix, sans prétendre que le jeu produirait spontanément cette histoire. Elle n’attribue aucune nouvelle qualification à G01–G03 ou EBG.

## Contrôles et portée

- [Natif et neuf tests](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48905292694/job/150406519024) et [archive native](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48905292694/artifacts/16585833408). Deux [transferts synthétiques](../../../tests/sic-linked-displays-transfer.test.ts) exécutent chacun deux niveaux en 4 + 4 tickets. Couleurs, emplacements, motifs de réponse, taille des cadres et affectations des clics changent. Une variante transpose les rangées. La commande apprise à gauche passe à droite. À froid sur le même écran, SIC choisit la gauche. Deux réponses compatibles entraînent l’abstention de cette famille. Un second champ immobile ne crée pas de mesure et le premier fait est conservé. Le [calcul abstrait](../../../tests/sic-expected-coherence.test.ts) est aussi éprouvé avec trois sources.
- [Chromium et TypeScript](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48905292694/job/150406518764) et [captures](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48905292694/artifacts/16585502376). Build Vite de la branche, contexte agent neuf et distinct de l’essai manuel. WIN en 29 clics et 29 plans, 65,148 s entre le bouton et l’arrêt. Le parcours manuel de contrôle utilise 26 clics. L’écart de trois gestes subsiste en fin de partie. Le résumé d’A24 montre le motif et le contrôle de secours produits avant action. Le libellé reste « Prewritten explanation ». Aucune admission éditoriale n’a été modifiée.
- Le [vérificateur](verifier.mjs) resoumet au jeu les 1 561 commandes archivées des six sessions, recompose l’empreinte de la séquence publique incluant les animations, examine les prédictions, les références antérieures de l’actif, les mesures et les divergences. Il refuse une référence future, une réponse altérée et un score de couverture inversé dans trois essais de mutation locaux. Il ne recrée pas la délibération à partir de la seule réussite. Le [banc](../../../scripts/probe-prismes.mjs) a capturé la prévision du plan avant l’envoi et rattaché le retour au même identifiant.
- La [continuité protégée](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48905292694) a réussi, y compris les contrats, les 26 cohortes, SS08, SS09 et la réconciliation finale avec `npm run test:sic-continuity`. Les [30 archives déclarées par GitHub](preuves/github.json) correspondent aux 28 contrôles de parcours et aux deux essais PRSM. Aucun rejeu complet des 109 jeux.

## Ce que cette victoire permet de conclure

Le parcours rend visibles cinq opérations distinctes. Le détecteur extrait un destinataire, la mémoire sépare les faits, le comparateur formule un manque, le choix privilégie l’essai utile et la réponse consomme le résultat. Le candidat change ces cinq opérations **et** la priorité dans l’exploration. Les retraits isolent des contributions internes. Ils ne mesurent pas séparément tout ce que la perception ou la priorité ont apporté par rapport à main.

Le rôle de séparation s’apprend par un retour. La signification possible des bordures, la notion de couverture et le test de réponse ont été écrits par l’analyste après étude de PRSM. La famille ne les a pas découverts spontanément. Les tests de transfert changent l’interface à l’intérieur de la même organisation. Ils conservent ACTION6 et une silhouette reconnaissable. La [liste des lacunes](LACUNES.md) précise les hypothèses encore fragiles.

**Prochain essai discriminant unique.** Figer ce moteur avant de révéler une interface inédite conçue indépendamment. Conserver la relation source–mesure–demande, remplacer les marques de bord par des connexions visibles, et permuter l’identité des commandes. Dans deux variantes appariées, rendre identique la vue de réponse et inverser uniquement la valeur antérieure de la source demandée. Évaluer en aveugle le premier ticket qui distingue les deux sources puis les deux premières réponses, avec preuves et crédit. Si le candidat choisit spontanément les deux réponses opposées et justes, et que retirer la correspondance supprime ce contraste, le diagnostic de dépendance aux bordures devra être révisé. Si aucune liaison n’est proposée, la priorité reste la perception des relations. Si la liaison est bonne et que la commande ne suit pas la valeur, l’échec se situe après perception. Ne pas adapter le détecteur avant de recueillir ce résultat.
