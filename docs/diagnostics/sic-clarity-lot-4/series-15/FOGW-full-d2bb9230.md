# FOGW • Du premier essai aux deux badges

Source `d2bb9230ca263f06a019e71bf52acae5dee4c097`, [reçu 48481898597](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48481898597), artefact `16370568883`. SHA-256 du ZIP vérifié `9321dd90b47bfc7819ac9b1a42384d5c4abc09a29ef0eca0faec6c68c366147a`. Relecture du reçu de la [série 03](../series-03/d2bb9230/review-d2bb9230.md), sans nouvelle exécution pour cette source.

La [matrice des 173 gestes](FOGW-full-d2bb9230.json.gz) conserve les deux textes de chaque champ, les faits de choix et leurs références, les empreintes des textes et des états, l’emplacement dans le journal, les couleurs relevées sur les cases et les demandes, ainsi que les trois verdicts distincts. Les 47 gestes déjà lus aux niveaux 1 et 4 correspondent exactement aux textes précédents et gardent leurs 141 verdicts. Les 126 autres ont été lus dans l’ordre avec les trames publiques. Les repères en pixel suivent le texte de FOGW, avec x puis y à partir de zéro. L’héritage en ligne puis colonne commence à 1.

## Résultat sur le parcours entier

Les six niveaux sont gagnés en 173 actions depuis L1, sans récupération. La trace, les effets, les budgets et les préfixes correspondent à F. Les 173 lignes du journal et la continuité de tous les états publics sont vérifiées. Le reçu constate 36 moments décisifs couverts sur 36. Il compte encore zéro admission publique.

| Champ | Blanc proposé | Héritage orange |
| --- | ---: | ---: |
| Why | 59 | 114 |
| Check | 136 | 37 |
| Observed | 0 | 173 |

**3,6/5 sur 173 actions.** Clarté 3, fidélité 3, enchaînement 3, preuves 4 et couverture mécanique 5. La note antérieure sur 47 actions utilisait une couverture éditoriale différente. L’égalité numérique est fortuite.

## Où le lecteur perd le fil

- **L1, A1–3 puis A8–11.** La première perte de repère rend nécessaire le motif des quatre coins. À A2, « The nominal direction of Down reverses the nominal direction of Up » distingue clairement l’essai inverse. « The unique piece » ne donne cependant aucun moyen de la reconnaître. L’héritage mentionne « corner pattern ». Garder Why et Check orange aux six essais A1, A2, A3, A8, A9 et A11. Les déplacements mesurés, la préparation de l’accès et le maintien sur le support sont compréhensibles aux autres gestes.
- **L2, A19 puis A24–25, locales 1 puis 6–7.** Le trajet de sept commandes est préparé en A19. L’héritage de A24 prévoit « The controlled piece should reach (46, 26). » Le Check composé précise « the cyan controlled piece at pixel (42, 26) ». Les quatre coins en (42, 26) sont blancs à la décision `ec90012cb273eed8`, de même en (46, 26) avant A25. La couleur préparée à A19 n’est plus valable. La longueur restante et le but du Why sont justes.
- **L3, A26–43, locales 1–18.** Après les onze pas vers (50, 10), le motif aux coins blancs reste sur le support. Le déplacement mesuré de Right pointe vers l’extérieur du terrain. Le maintenir permet de surveiller la demande en (24, 57). La trame 2 du retour de A43 la montre éclairée, puis le niveau change.
- **L4, A45–48, locales 2–5.** L’héritage précise « one move away », perdu dans « The contact of the enclosed mark ». En A45 le vecteur de Right est [4, 0] et l’origine [38, 42]. A46 vise la nouvelle position [46, 42]. Le retour `81b7ce9d8168a0d6` établit le bleu en (50, 10). À A47 « Reaching it tests whether it can receive the moving piece » devient une question sans l’étape nécessaire pour la tester. Les réessais après A48 et A54 apportent ensuite une raison supplémentaire. A58 reste en (46, 42) pour décaler le franchissement.
- **L5, A73–93, locales 1–21.** « Reaching that support lets SIC test which badge changes there » disparaît derrière « minimizes the count of the commands among the unserved supports ». À A86 « the visible request » laisse encore deux badges possibles. Le premier, en (24, 57), change au retour de A92 et conserve sa couleur à A93. Le prochain support est (10, 34). C’est le deuxième badge, en (31, 57), qu’il reste à tester.
- **L5, A101–106 et L6, A164–169.** Les retours de A101–105 et A164–168 ne confirment pas la position. Les coins de la zone projetée sont tous violets. Le Check suivant traite à tort l’origine comme acquise. Seuls les retours de A106 et A169 rétablissent la position.
- **L6, A117–121 puis A135–141, locales 7–11 puis 25–31.** Le plateau revient deux fois à l’état initial `e8781e48f2e7f44f`. À A137 la première demande éclairée à A135 redevient sombre à la trame 7. L’approche de la marque à A138 ne dit plus pourquoi elle doit recommencer. L’exclusion du point (50, 18) au tour 17 explique ensuite le changement de direction à A157.

Le bilan de pixels ou le seul niveau gagné efface la signification du retour. À A92, « One request badge changed while the controlled piece occupied the support » devient « 61 pixels changed. The return supported the prediction after Right. » Conserver l’héritage sur les 173 retours. Même l’héritage ne signale pas toujours une position incertaine.

**Suite exacte.** Corriger le producteur privé de réception pour conserver le test de contact, les badges à surveiller, les preuves des reprises et les limites d’une projection. Retirer la couleur initiale des étapes préparées. Rejouer depuis L1 et comparer ces mêmes 173 décisions. Réserver les coins et les retours à l’intégration commune.
