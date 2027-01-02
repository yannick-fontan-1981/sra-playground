# U931b · Que pouvait-on savoir avant de recommencer ?

[Mandat PC](GSA-proprioception-cognitive.md) · [Matrice d’enquête](U931-enquete.csv) · [Huit archives et résultats](evidence/U931b-reconstruction.json.gz) · [Calcul](../../scripts/unified/relational/precarious.mjs) · [Situation](U915-circonstances.md) · [Pico](U918-pico.md) · [Interruption](U928-interruption.md) · [Suivi](U932-suivi.md)

**Bilan passif sur les 40 départs de développement, deux versions.** Les propositions, commandes et réponses viennent des archives existantes. L’examinateur rejoue le calcul dans l’ordre des informations, avec deux instants avant le geste. Il connaît d’abord le résultat du geste précédent. Il peut ensuite consulter la proposition courante et son prix, une fois le calcul payé. Il n’attribue au lecteur ni son propre diagnostic ni la décision qu’il aurait pu prendre. Aucun geste changé, aucune économie ou victoire attribuée à PC.

## État disponible, PC1 à PC5

| Unité | U914b | U924b |
|---|---:|---:|
| Choix exécutés | 6 082 | 6 319 |
| Arrêts sans proposition exécutée | 6 | 5 |
| Occasions avec au moins un producteur éligible, arrêts inclus | 6 083 | 6 319 |
| Choix avec plusieurs projets | 623 | 641 |
| Projet déclaré revérifié | 4 928 | 5 160 |
| Choix avec au moins un élément de justification | 6 082 | 6 319 |
| Projet déclarant au moins une information à obtenir | 1 825 | 1 952 |
| Retour comportant une lecture manquante | 250 | 258 |
| Retour avec démenti | 112 | 105 |
| Mention de révision | 845 | 867 |
| Au moins un domaine numérique resserré | 128 | 140 |
| Resserrement sans changement visible ni crédit | 5 | 6 |
| Proposition trop coûteuse pour répéter immédiatement sa dépense sur au moins un poste | 29 | 28 |

Les lignes peuvent concerner la même commande. Le décompte d’une réduction exige un couple numérique avant et après, avec moins de possibilités. Une étiquette de révision peut aussi exprimer un droit, une mesure manquée ou une adaptation sans réduction numérique. Une base de justification n’atteste pas l’indépendance de ses origines. Des projets peuvent prescrire le même geste. Une nouvelle dépense ne sera pas nécessairement égale à la précédente. Pour PC1, l’absence de producteur exige encore de distinguer les services non disponibles, non reconnus, mal liés ou devenus trop coûteux.

## PC6 · Deux répétitions extérieurement semblables

**SS10, U914b.** À la commande 205 le clic en (36, 24) est censé déplacer le contrôle du participant 0 vers le 1. Image inchangée, attente contredite, aucune révision enregistrée. Avant chacun des calculs 206 à 211 inclus, le préfixe suffit pour signaler ce risque de répétition. Une fois la proposition formée, la commande et les prévisions sont exactement celles du démenti précédent. Les six réponses sont à nouveau silencieuses et contredites. Ces six propositions coûtent ensemble 6 recherches, 1 704 développements et 60 354 transitions, hors réception. L’alerte reste présente avant 212. Ce calcul coûte 4 394 transitions et s’arrête sans proposer de geste. Il est donc exclu des six répétitions exécutées. Le contrôle porte sur six répétitions dépendantes dans une seule séquence. Un effet retardé reste possible. Sur U924b la trajectoire diffère dès le geste 200. L’absence de répétition ultérieure ne mesure aucune intervention de PC.

**SC25, les deux versions.** Le premier clic en (30, 50) produit aussi une réponse silencieuse avec démenti. La révision autorise explicitement un unique nouvel essai. Aucune réduction numérique n’est observée à ce moment. Le second clic reprend la même prévision et change l’image. Cette seconde proposition coûte 333 transitions. Le compteur de simples répétitions alerterait également ici. La permission est utilisable avant le nouvel essai, sa nécessité pour la réussite reste inconnue.

**Limite de la règle.** Le calcul conservateur écarte de son alerte toute révision ou réduction numérique. Même une révision sans information utile peut donc lui échapper. Un examen avant offre avertit d’un risque, il ne connaît pas la prochaine proposition. Le test de répétition exacte après offre ne récupère pas le coût de cette offre. Prévoir en C un effet tardif, une mesure sans changement visible et une révision qui ne change aucune suite.

## PC7 · La promesse de terminer dépend du droit de vérifier

Dans le contraste SS18 de [U914b](evidence/U914b-cases.json.gz), les deux parcours observés concordent jusqu’à la commande 390 incluse. Leurs projets initiaux au geste 331 portent chacun sur 80 opérations, avec une première différence prévue à la 79e. La première proposition coûte 239 373 transitions dans le bras interrompu et 130 924 dans le complet, puis 508 de réception dans chaque bras. La dépense future du parcours complet n’est pas disponible au lecteur du premier.

Pour un projet de longueur **m** encore à jouer, sur la même surface indexée sans interruption ni crédit précoce, **n** est une borne inférieure de sa taille, un plus le plus grand indice non négatif observé dans les positions de départ des prévisions de contact. Sous la condition explicite que chaque mouvement non terminal donne lieu au contrôle d’accès complet et que chaque suite est revérifiée, il faut au moins **(m − 1)(n + 1)** transitions de réception et **m(m − 1)/2** de revérification. Le premier terme vient du parcours de surface et d’au moins une projection. Le second additionne les longueurs des suffixes. Avant la proposition courante, si le projet reste inchangé et est aussi revérifié, ajouter m. Sources du calcul [réception](../../src/gsa/knowledge/common/reachable.mjs) et [revérification](../../src/gsa/knowledge/common/surface-search.mjs). Une autre représentation, un contrôle partiel ou l’abandon du projet invalident cette application.

| Instant | Borne ou scénario | Solde | Portée |
|---|---:|---:|---|
| Avant 333 | 75 816 | 59 147 | Extrapolation de la facture précédente, incertaine. La borne ne vaut que 28 568 |
| Avant 382 | 9 759 | 10 624 | Insuffisance encore indémontrée |
| Proposition 382 payée | 9 730 | 7 512 | Premier déficit conditionnel avec n = 332 et m = 29 |
| Avant 383 | 9 397 | 7 047 | Premier déficit avant même de recalculer |
| Avant 391 | 6 537 | 869 | La tentative dépense 210 puis échoue sur le budget de surface, il reste 659 |

La borne à 382 inclut 9 324 transitions de réception et 406 de revérification. Le témoin complet franchit le niveau. Toutes les 79 bornes après proposition avec au moins un retour intermédiaire y sont inférieures ou égales au prix restant observé. Il ne déclenche aucune alerte. Un exemple complet ne prouve pas l’universalité de la formule. Il reste à vérifier que la première alerte permet une meilleure suite, et combien coûte le calcul de l’alerte.

## PC8 et PC9 · À isoler

Les sept préfixes de H avant coupure ont les mêmes commandes et quittances que le témoin continu. [U928b](U928-interruption.md) montre la perte de 28 crédits après redémarrage complet sur ces départs sélectionnés. Les seules commandes et quittances n’identifient pas la composante nécessaire. Les champs d’autorité héritée et de prévision sont laissés inconnus. En C, retirer puis restaurer une seule fonction, distinguer le contenu conservé du droit de s’en servir, intégrer le cas d’un autre soutien suffisant. La régulation sera comparée à l’ordinaire et au calcul privé d’influence, avec le prix du suivi lui-même. Les archives restent hors décision.

## Reproduction

~~~sh
node --test tests/unified/cognitive-baseline.test.mjs
node --max-old-space-size=4096 scripts/unified/relational/cognitive-baseline.mjs
~~~

Six contrôles isolés. Deux recalculs avec les huit empreintes vérifiées. Aucun accès à D ou aux confirmations, aucune modification de H, de K, du témoin ou du défaut.
