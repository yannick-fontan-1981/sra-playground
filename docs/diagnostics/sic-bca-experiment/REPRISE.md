# BCA · Effet réel d’une attente sur la décision

Branche expérimentale `experiment/sic-bca-prsm-20261211` depuis `e11361eafc109901e2beeaf1a0eb017d51dd500e`. [Pilote documentaire](https://github.com/yannick-fontan-1981/sra-playground/tree/f3ea22ce8a93cece31b43d226680d86434e62d1d/docs/diagnostics/sic-coherences-attendues). Aucun changement du jeu, des seuils, du site, des évaluations G01–G03 ou d’EBG.

## Prédictions de développement avant codage

Le contrôle `node docs/diagnostics/prismes-playground/replay.mjs` retrouve le premier écart. Au L1 avant A25, seul le lecteur opposé ouvre les réponses. Au L2 avant A59, seule la répétition les ouvre. Après A123 le choix de vitesse n’utilise pas l’ouverture. La référence native depuis L1 a été relancée séparément. Le pilote, les six tableaux et la solution manuelle sont publics et connus de l’analyste. Aucun transfert aveugle ne peut en être déduit.

- **Rôle de lecture.** Des commandes différenciées par leur bord peuvent viser la même source. Une marque de même apparence sur le bord d’une source propose une liaison. Tester le changement de l’état de cette source et l’apparition d’un motif de mesure. Une absence de validation ne crée aucune mesure. Un autre destinataire observé impose de revoir la liaison. Conserver la source et la valeur séparément.
- **Choix.** Classer les essais par couverture encore manquante à liaison courante. En cas d’équivalence essayer un représentant sans attribuer la décision à une information absente. Après changement de disposition, réassocier par l’interface et contrôler le premier retour, même à commande répétée.
- **Réponse.** Si des commandes auparavant semblables se différencient après les mesures et qu’un exemplaire correspond à la valeur d’une source visuellement sollicitée, tester cette correspondance. Vérifier le changement de source sollicitée ou le crédit officiel. Deux sources peuvent avoir la même valeur. Une commande qui reste sans effet, une ouverture ambiguë ou une correspondance absente ne valent pas validation.
- **Existant à comparer.** Les classifications par changement d’état de public-input-exploration, les expériences préparées, test-observed-compositions et les couvertures de joint-catalogue-views ne suffisent pas à déclencher ces deux décisions sur la référence. Ne pas fournir de rôle au décideur depuis le banc.

Mesurer d’abord le passage réel du L2 puis poursuivre jusqu’à la fin du jeu ou au premier blocage. Même protocole, une session native depuis L1, entrées publiques uniquement. Le candidat devrait privilégier une nouvelle source, puis répondre d’après sa valeur. Retirer uniquement la préférence pour la source absente devrait pouvoir provoquer une relecture. Retirer la liaison valeur–réponse devrait faire perdre la justification du choix. Comparer les tickets et les retours, pas seulement le compteur. Prévoir des interfaces permutées et des contre-exemples. Le résultat reste expérimental.

## Série 1 · Première exécution native

Le témoin relancé depuis L1 termine L1 en 34 actions et consomme le temps actif du L2 en 459 actions supplémentaires. Première exécution de la famille de mesure avec les mêmes plafonds et les seules observations publiques, six crédits en 4, 4, 4, 4, 7, 6 gestes. Ce résultat de développement doit être reproduit avec les prédictions capturées avant la commande et dans Chromium. Vérifier à part les retraits de preuve, le transfert et la continuité avant toute intégration. Aucune publication demandée.

## Série 2 · Inventaire du fonctionnement existant

Moteur expérimental et capture avant action poussés à `ab67241cff6c56694de7fb349784c77b77954845`. [Contrôle natif et Chromium](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48904779940) lancé. Retraits séparés de la priorité de couverture et de la correspondance de valeur en cours depuis L1.

[Carte des mécanismes](MECANISMES.md) sur la base main et [inventaire historique](inventaire/README.md) sur F. Contrôle `python3 -B inventaire/inventaire.py` réussi, 109 jeux, 119 familles de choix, 609 critères, 113 lectures dont 89 citées, 11 implicites, 5 non couvertes localement et 8 inconnues. Les nouvelles mesures de PRSM restent séparées. Prochaine série, tests de transfert et de réfutation puis continuité protégée sur la source retenue.
