# BCA · Des attentes locales à une bibliothèque commune

**[Feuille de route commune · RS-05K.1 à RS-06H](../sic-raisonnement-symbolique/CHANTIER-COMMUN.md)** · [RS-05K.2 · Trois retraits sur LP85 et deux transferts en laboratoire](../sic-raisonnement-symbolique/rs05k2/README.md). [K.3 · Résultats, SS10 à SS15 et PRSM](../sic-raisonnement-symbolique/rs05k3/RESULTATS.md) · [Suivi des 57 scénarios](../sic-raisonnement-symbolique/rs05k3/SUIVI.md). [K.4 · 21 crédits sur les sept parcours](../sic-raisonnement-symbolique/rs05k4/README.md) · [K.5 · Coût de l’expérience](../sic-raisonnement-symbolique/rs05k5/README.md) · [K.6 · Transfert sur SNAR](../sic-raisonnement-symbolique/rs05k6/README.md) · [K.7 · 111 jeux](../sic-raisonnement-symbolique/rs05k7/README.md) · [RS-05L · SS11 L7 et transfert sur CGWL](../sic-raisonnement-symbolique/rs05l/README.md) · [RS-05M et N · 26 crédits, preuves et dialogue](../sic-raisonnement-symbolique/rs05m/README.md) · [RS-05O · 28 crédits et réemploi](../sic-raisonnement-symbolique/rs05o/README.md) · [RS-05P · Comparatif des 111 jeux](../sic-raisonnement-symbolique/rs05p/README.md) · [RS-05Q · Relève temporaire](../sic-raisonnement-symbolique/rs05q/README.md) · [RS-05R · Suivre les usages](../sic-raisonnement-symbolique/rs05r/README.md) · [RS-05S à U · HOLE en 75 gestes](../sic-raisonnement-symbolique/rs05u/README.md) · [RS-05V · 30 crédits dont SS13 L4 et SS15 L3](../sic-raisonnement-symbolique/rs05v/README.md) · [RS-05W · Raccordement et diagnostic](../sic-raisonnement-symbolique/rs05w/README.md) · [RS-05X · Relations à plusieurs entrées](../sic-raisonnement-symbolique/rs05x/README.md) · [RS-05Y · SS13 L5](../sic-raisonnement-symbolique/rs05y/README.md) · [RS-05Z et 06A · Comparaison sur 111 jeux](../sic-raisonnement-symbolique/rs06a/README.md) · [RS-06B et C · Du réglage au crédit](../sic-raisonnement-symbolique/rs06c/README.md) · [RS-06D · Mémoriser le groupe testé](../sic-raisonnement-symbolique/rs06d/README.md) · [RS-06E · Coût de la navigation](../sic-raisonnement-symbolique/rs06e/README.md) · [RS-06F · Départager par le retour visible](../sic-raisonnement-symbolique/rs06f/README.md) · [RS-06G · Priorité fondée sur le crédit](../sic-raisonnement-symbolique/rs06g/README.md) · [RS-06H · Choix spatial du premier essai](../sic-raisonnement-symbolique/rs06h/README.md) · [Bilan des 28 cohérences et 32 principes](../sic-raisonnement-symbolique/BILAN-COHERENCES-PRINCIPES.md).

**Chantier commun du 12 décembre 2026** · [RS-04 · Formuler une supposition avant la recherche](../sic-raisonnement-symbolique/RS-04.md) · [Les 28 conditions de départ](../sic-raisonnement-symbolique/rs04/README.md). Les lots ci-dessous gardent leur valeur historique.

**Question directrice.** Lorsqu’une commande change de destinataire, SIC peut-il retrouver de lui-même ce qui lui manque, choisir l’expérience qui l’informe et utiliser le résultat ailleurs que dans l’interface où nous avons conçu la règle ?

Au L2 de Prismes, A5 lit la source droite. A6 répète le même geste parce qu’il vise maintenant la gauche. A7 exploite cette seconde mesure. Au L1, la même attente imposait au contraire de **changer** de lecteur. Une règle commune doit savoir justifier les deux décisions.

[Résultat expérimental](BILAN.md) · [29 décisions](PARCOURS.md) · [119 automatismes](inventaire/AUTOMATISMES.md) · [Attentes ouvertes](LACUNES.md) · [État de la livraison et reprise](REPRISE.md)

## Ce que nous savons déjà

Le [pilote BCA-01](https://github.com/yannick-fontan-1981/sra-playground/tree/f3ea22ce8a93cece31b43d226680d86434e62d1d/docs/diagnostics/sic-coherences-attendues) couvre 23 situations. Le premier inventaire de F indexe 109 jeux, 708 niveaux, 19 768 gestes et 609 critères. Les 113 lectures approfondies portent sur une sélection de décisions. Les 14 familles de cohérence restent ouvertes. PRSM est extérieur à F.

Sur [4f77fab4](https://github.com/yannick-fontan-1981/sra-playground/commit/4f77fab42b9dcc02ee7f7533954dfdd91181dbad), SIC termine PRSM en 29 gestes. Sans priorité de couverture il en faut 31, sans rappel entre niveaux 33. Sans rétention locale ou sans comparaison de valeur, SIC termine deux niveaux puis atteint le budget du troisième. Dans le [test de mémoire](memoire.mjs), remplacer le premier symbole inverse la réponse proposée à écran final identique. Ce dernier contrôle utilise un historique construit et s’arrête avant la réponse.

Le rôle d’une commande qui sépare deux liaisons est appris pendant la session. La lecture des bordures et la règle de couverture ont été conçues après étude du jeu. Deux transferts synthétiques conservent une organisation apparentée. **L’acquisition spontanée sous une autre représentation reste à établir.** Les qualifications [G01 à G03](https://github.com/yannick-fontan-1981/sra-playground/blob/d464a323f17021ce858ffd580c3ac81c97369859/docs/diagnostics/sic-generalisation/README.md) et les [travaux EBG](https://github.com/yannick-fontan-1981/sra-playground/blob/d464a323f17021ce858ffd580c3ac81c97369859/docs/diagnostics/sic-explanation-generalisation/CHANTIER.md) gardent leurs périmètres.

## Essai indépendant sur la provenance · terminé le 12 décembre 2026

Le [verdict sur Les deux conduites](BCA-02/README.md) est négatif. Le premier obstacle est la construction des rôles à partir de l’écran. La correspondance valeur–réponse n’a pas été sollicitée. Cette paire est désormais réservée au développement. Le [prochain travail proposé](BCA-02/PROMPT-BCA-02b.md) sépare la reconnaissance de la liaison et la persistance d’une mesure entre deux vues. L’inventaire BCA-02 reste ouvert. Le protocole historique de cet essai anticipant BCA-05 suit.

1. **Figer le protocole avant de découvrir la cible.** Inscrire le SHA exact de SIC, le pack, les budgets, les conditions d’arrêt, les prédictions et le retrait de preuve. Conserver la référence PRSM et ses reçus. À la lecture du détecteur, on prévoit que la disparition des marques de bord risque d’empêcher la première attribution de source.
2. **Confier la cible à un évaluateur indépendant.** Préparer une interface jouable depuis L1 avec des connexions visibles d’une autre forme, des commandes permutées et deux variantes appariées. Dans chacune, une mesure payée de la source demandée est nécessaire. Sa valeur diffère entre les variantes. L’écran et les commandes disponibles au moment de répondre doivent être identiques, avec deux bonnes réponses opposées. L’évaluateur vérifie la solvabilité, les plafonds et l’absence d’indice parasite, puis dépose les empreintes avant de révéler les cas.
3. **Exécuter quatre sessions autonomes.** Sur chaque variante, comparer SIC complet et le même moteur privé de la seule correspondance valeur–réponse. Réinitialiser la mémoire entre sessions. Conserver les mêmes plafonds et ne transmettre que les observations et actions publiques. Aucun rôle annoté, aucune solution, aucun préfixe de gestes. Aucune correction entre les sessions.
4. **Lire les décisions dans l’ordre.** Conserver le premier lien proposé, les concurrents, la prédiction avant commande, le retour localisé, le fait mémorisé avec sa provenance, le premier ticket de réponse et le crédit officiel. Identifier la famille ayant réellement agi et toute reprise par une autre stratégie. Vérifier les empreintes des observations comparées. Si les parcours ne rejoignent pas la même vue, le contraste de réponse reste indéterminé.
5. **Rendre un verdict avant toute adaptation.** Deux réponses justes et opposées sur les vues identiques, justifiées par les deux mesures antérieures, avec disparition du contraste après retrait, feraient réviser le diagnostic de dépendance aux bordures. Relever séparément la réussite des jeux. Si le retrait conserve la distinction, rechercher une autre preuve utilisée ou un raccourci. Une victoire obtenue par un autre programme ne qualifie pas la règle examinée.

| Premier écart documenté | Diagnostic à instruire |
| --- | --- |
| Les sources ou les connexions ne sont jamais reconnues. | Perception des objets ou des relations. Distinguer détection absente, stratégie écartée et trace insuffisante. |
| La relation est visible dans la trace, mais aucune obligation de compléter ou de vérifier ne naît. | Formulation de l’attente. |
| Une mesure est confirmée, puis la valeur ou sa provenance devient introuvable. | Mémorisation, portée temporelle ou changement d’identité. |
| L’information manquante est identifiée, mais une relecture stérile l’emporte. | Choix de l’expérience, priorité ou obstacle à l’exécution. |
| La valeur est disponible et la réponse est ouverte, mais le choix ne suit pas la mesure. | Exploitation du résultat ou mauvaise attribution de la demande. |

Déposer le protocole, les empreintes, les quatre reçus, le premier écart et le verdict. Une cible révélée rejoint ensuite le matériel de développement. Toute nouvelle mesure en aveugle demandera une cible indépendante neuve.

## Étapes et critères de passage

Les étapes 02 à 05 prolongent le [plan initial](https://github.com/yannick-fontan-1981/sra-playground/blob/f3ea22ce8a93cece31b43d226680d86434e62d1d/docs/diagnostics/sic-coherences-attendues/README.md). Les étapes 06 à 10 sont proposées. La verbalisation peut avancer dès qu’une décision est attestée.

| Étape | État et travail | Preuve attendue |
| --- | --- | --- |
| BCA-02 · Inventorier | Première carte disponible. Approfondir par séries les 35 jeux les moins documentés, d’abord AMZE, GORI et MOTO. Réutiliser les [archives F](inventaire/README.md) et l’[ordre des jeux](https://github.com/yannick-fontan-1981/sra-playground/blob/f3ea22ce8a93cece31b43d226680d86434e62d1d/docs/diagnostics/sic-coherences-attendues/lot-02/ordre-109.csv). | Pour chaque jeu, dénombrer les occasions examinées, les indices disponibles et les preuves absentes. Inclure échecs, abstentions et récupérations. Conserver les inconnues. |
| BCA-03 · Comparer | Première carte des [mécanismes](MECANISMES.md). Rapprocher les obligations, les règles rivales, la mémoire et les actions qui consomment chaque fait. | Par relation, un exemple positif, un cas où la même apparence exige un autre geste et un retour qui invalide l’attente. |
| BCA-04 · Éprouver | Premiers retraits réalisés sur PRSM. Étendre à une relation à la fois. | Comparer référence, candidat et retrait ciblé. Lier le premier ticket différent à son effet en aval. Rapporter aussi coûts et pertes. |
| BCA-05 · Transférer | Deux transferts de développement réalisés. Le premier essai indépendant a échoué. Prévoir une nouvelle cible après les travaux de développement. | Faire varier l’apparence à relation constante et la relation à apparence comparable. Conserver des cas ambigus et contradictoires. Mesurer sans correction sur les cas réservés. |
| BCA-06 · Déclarer les attentes | Extraire un premier contrat commun utilisable par plusieurs familles de décision. | Deux programmes exposent les mêmes rôles et réutilisent la même règle. Vérifier que changer la perception laisse intact le calcul sur des faits équivalents. |
| BCA-07 · Proposer des hypothèses | Produire des interprétations concurrentes à partir des observations. Exemple, une place vide à remplir ou un séparateur intentionnel. | La bonne hypothèse figure parmi les candidates avant l’action. Mesurer les faux déclenchements, le coût et les abstentions justifiées. |
| BCA-08 · Concevoir des expériences | Comparer les prédictions des rivales et chercher un geste réalisable qui les sépare tout en préservant les acquis. | Le moteur précise les issues attendues pour chaque rivale et la décision qui différerait. Si toutes prescrivent la même réponse, justifier le coût de toute observation supplémentaire. |
| BCA-09 · Apprendre par explication | À partir d’un épisode causalement établi, extraire les prémisses de réussite et les conditions d’abandon. | Prédire avant essai où la règle devrait s’appliquer, échouer ou s’abstenir. Éprouver ces limites sur de nouveaux cas et vérifier l’effet du retrait de la prémisse apprise. |
| BCA-10 · Expliquer et comparer aux spécialistes | Étendre les explications vérifiables à plusieurs mécanismes. Observer d’abord les propositions générales en parallèle, puis mesurer le recours aux spécialistes. | Contrôler fidélité des phrases, gestes, temps, effets physiques et continuité. Évaluer séparément l’activation par défaut et le retrait d’un spécialiste selon G06. |

## Ce que devra contenir une entrée réutilisable

Pour chaque relation, décrire les rôles observables et leur identité, les preuves requises, la portée de validité, l’attente, une rivale, l’expérience possible et ses coûts, le retour qui départage, les faits à réviser et le prochain choix qui les utilisera. Garder distincts le calcul commun, l’interprétation des pixels et l’historique de preuves.

**Exemple de règle à extraire.** Une commande actuellement reliée à une source inconnue peut fournir un fait utile. Une commande déjà utilisée reste candidate si sa liaison vient de changer. Deux sources donnant la même valeur gardent deux provenances. Si la demande devient résoluble plus tôt, la nécessité de collecter toutes les valeurs reste à tester. La règle de PRSM impose encore cette collecte complète.

## Verbaliser le raisonnement sans le réécrire après coup

Les exemples suivants ont été contrôlés dans le résumé ordinaire de la [version 388](LIVRAISON.md). Les champs restent préécrits. La suite devra mesurer l’admission éditoriale séparément.

| Moment | Information à montrer | Contrôle de fidélité |
| --- | --- | --- |
| Avant A6 | La mesure d’A5 concerne la droite. Le lecteur gauche vise maintenant la source manquante. L’autre lecteur relirait la droite. | Vérifier les deux liaisons et les scores avant le geste. Une égalité doit rester présentée comme telle. |
| Avant A7 | La demande désigne la gauche et une seule réponse correspond à la lecture d’A6. | Relier le choix au fait antérieur. Expliquer ce qui devrait changer si la réponse convient. |
| Après A20 puis avant A21 | La tentative n’a pas validé la source attendue. La mesure droite d’A19 reste disponible. | Comparer le retour d’A20 et la mémoire effectivement relue à A21. Une preuve conservée ne suffit pas à démontrer sa consommation. |
| Après A24 | Le changement de pixels n’établit pas la provenance d’une valeur. | Distinguer changement observé, prédiction démentie et observation illisible. |

La raison et le contrôle attendu doivent rester identiques si seul le retour futur change. L’observation et la révision doivent au contraire suivre ce retour. Conserver la distinction entre texte de secours, justification structurée et formulation admise après revue. Signaler les éléments indéterminés au lieu d’ajouter une intention plausible.
