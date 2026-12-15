# RS-06D · La même commande peut viser un autre groupe

**DICO gagne 15 gestes sur six niveaux.** Dans le [parcours natif](active.json) démarré à L1, la mémoire des essais distingue désormais le groupe relié au contrôle. Deux groupes disjoints de même taille restent distincts. Un essai déjà effectué sur le même groupe dans la même vue reste fermé. Un ancien souvenir sans groupe garde son sens prudent. Les essais individuels gardent leur identité.

| Niveau | P | D | Premier geste différent | Choix changés en masquant le groupe passé |
|---|---:|---:|---:|---:|
| L1 | 5 | 5 | — | 0 |
| L2 | 6 | 6 | 3 | 1 |
| L3 | 8 | 8 | 7 | 1 |
| L4 | 8 | 10 | 3 | 3 |
| L5 | 7 | 12 | 5 | 6 |
| L6 | 37 | 15 | 5 | 8 |

À L6, la commande du geste 4 visait 90 sites. Au geste 6, les 342 sites de la vue sont restés les mêmes et la commande en vise 45. Le refus historique de réessayer cette commande bloquait l’accès à une nouvelle subdivision. La première différence se produit déjà au geste 5 entre deux tests de groupe équivalents. Les 14 clics sans changement visible de l’ancien parcours disparaissent. Sur L4 et L5 les subdivisions coûtent davantage qu’une recherche individuelle qui trouve tôt la réponse.

Le [retrait](withdrawal.json) masque seulement la portée passée avant chaque décision de D. Sur 19 écarts, 13 concernent le choix entre deux tests et six remplacent un essai individuel par un accès. Ces retraits locaux ne donnent pas 19 gains indépendants. Le [contrôle physique](verify.mjs) rejoue les décisions de la famille, vérifie les candidats, le crédit et l’empreinte cumulée des commandes, images et animations de chaque niveau. Seul le premier préfixe est identique à P.

Le [comparateur](compare.mjs) reprend les 111 reçus P. Les deux jeux où cette famille a agi sont contrôlés en chronologie native avec les mêmes plafonds. LP85 garde ses huit crédits, ses séries et ses 154 gestes à empreinte identique. Aucun de ses 35 essais de cette famille ne rouvre une question. Il reste à montrer un bénéfice dans un autre jeu. Les [tests](../../../../tests/sic-scope-choice-rationale.test.ts) transforment aussi la couleur, la position et la forme en fournissant le rôle compatible. Ils ne démontrent pas son apprentissage autonome.

Le calcul commun remplace le classement local et son double dans la justification. Les 65 340 partitions binaires de 1 à 360 candidats donnent les mêmes bornes et égalités. Le gain expérimental est attribuable à l’identité de la question mémorisée. Une règle directe munie de cette identité dispose du même avantage. Aucune activation autonome supplémentaire de C13 ou de C24 n’est établie.

Pour reproduire, depuis la racine, définir `D=docs/diagnostics/sic-raisonnement-symbolique/rs06d`. La commande `node $D/verify.mjs` vérifie les reçus inclus. Le mode de collecte utilise `RS_REUSE=complete`, les références de campagne de 20261126 et `node --import ./$D/native.mjs scripts/check-sic-chronological.mjs DICO,LP85 auto active.jsonl 1 sic active`. Comparer avec `node $D/compare.mjs dossier-des-lots-P active.jsonl`. Le [protocole](PROTOCOLE.md) distingue la vérification du calcul, l’essai actif et les retraits.
