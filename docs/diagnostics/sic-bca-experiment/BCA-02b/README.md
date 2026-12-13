# BCA-02b · Reconnaître le sujet d’une mesure qui disparaît

**Le même écran final appelle deux choix opposés.** En A, la goutte a montré deux disques verticaux avant de disparaître. En B, elle a montré deux disques horizontaux. En suivant les commandes archivées, un observateur hors ligne retrouve la goutte, conserve son motif et propose respectivement la gauche et la droite. Les deux clics donnent WIN sur des copies du jeu. La sélection de l’expérience et la réponse deviennent possibles avec le comparateur de SIC existant.

**Le transfert spontané de BCA-02 reste en échec.** Ces nouvelles propositions utilisent un interpréteur visuel conçu après l’ouverture de la cible. Le moteur gelé garde ses 55 commandes dans les quatre sessions. L’observateur n’exécute rien, ne choisit ni le retour ni l’ouverture et fait deux fausses propositions sur Prismes. Aucun branchement sur le moteur, aucune nouvelle qualification ni livraison.

[Hypothèses avant code](PROTOCOLE.md) · [Journal des quatre archives](archives.json) · [Verdicts](verdict.json) · [Prismes et A24](prismes.md) · [Étape suivante](PROMPT-BCA-02c.md)

## Un raisonnement que l’on peut contredire

| Quand | Indice et inférence dans le banc | Ce qui aurait changé la décision |
| --- | --- | --- |
| Avant A1 | Deux contrôles promettent une source inconnue chacun. L’ordre de détection départage l’égalité. La teinte qui entoure l’œil gauche se retrouve sur l’emblème du cadre droit. Prévision, une nouvelle copie de cet emblème devrait accompagner un échantillon. | Un autre emblème réfute la liaison. Deux liaisons concurrentes rendent cette attribution indécidable. |
| Après A1 | La nouvelle copie de la goutte et l’échantillon partagent un panneau. La goutte du bandeau existait déjà, elle n’est pas un témoin de la lecture. Le banc enregistre le sujet, le clic réellement envoyé et les deux empreintes d’image. | Une marque isolée ne fournit pas de valeur. Une nouvelle mesure incompatible met en doute le seul fait concerné. |
| Avant A6 | Le retour A5 a effacé le premier motif. La goutte reste connue. Le gain de l’œil gauche passe à zéro, celui de droite reste à un. Le banc propose le lecteur du soleil. | Sans mémoire, la gauche gagne l’égalité et redonne le premier écran. Sans gain, le comparateur classe la gauche en reconfiguration. L’observateur s’abstient d’en faire une commande. |
| A28 | Le banc a déjà enregistré la mesure à A1. La relecture à A27 la corrobore. La fermeture à A28 préserve les deux provenances, y compris lorsque les deux motifs sont identiques en B. | Une absence de mesure lors d’une nouvelle tentative ne détruit pas la valeur de l’autre sujet. Le banc ne décide pas lui-même de fermer la page. |
| Dès A53 | Le bandeau désigne la goutte depuis le début. Ce sont les réponses qui viennent d’apparaître après A52. Le banc retrouve l’échantillon d’A1 parmi les deux options. Il propose (16,39) en A et (47,39) en B. | Sans rétention ou sans correspondance de valeur, aucune proposition. Le retrait de la seule priorité de couverture conserve la réponse sur l’historique imposé. |

Les clics historiques A53 et A54 tombent hors des choix. La soumission d’A55 était en (16,29) dans les deux cas, pour préparer une autre expérience. Le [contrôle isolé](depouiller.mjs) rejoue les 52 gestes du préfixe, vérifie l’image et envoie à la place d’A53 le centre proposé. Les deux WIN mesurent l’effet de cette seule commande. Ils n’établissent aucun coût autonome.

Sur chaque historique de 55 gestes, le banc appelle 35 fois [compareExpectations](../../../../src/sic/expected-coherence.ts). Il conseille deux lectures et une même réponse sur trois vues successives. Il s’abstient 50 fois. Indépendamment de ses conseils, il prédit le sujet des dix lectures effectivement envoyées, deux premières acquisitions et huit corroborations. Aucun déclenchement de lecture sur les 33 gestes inactifs, dix retours, une ouverture et une soumission. Les quatre archives donnent deux historiques visuels distincts. Les masques hors ligne sont réappliqués à chacun, sans confondre ces retraits avec les deux sessions natives déjà privées de comparaison.

## Ce que la paire seule ne peut pas démontrer

La navigation et la lecture peuvent se produire ensemble. Une règle qui ne considère que la vue courante ne peut résoudre les deux variantes à l’ouverture. La réponse change avec le motif disparu, mais la goutte avait toujours été lue en premier. Le raccourci du premier motif reste donc viable sur les archives.

**Permutation sur le jeu connu.** Le [banc à préfixes imposés](prefixes.json) reprend les deux paires lecture-retour dans les deux ordres, puis la commande d’ouverture. Même grille de réponse dans les quatre cas. La mesure utilisée passe du rang 1 au rang 2. Le sixième clic, proposé hors ligne et testé séparément, donne WIN dans les quatre cas. La demande du jeu reste la goutte. Pour changer cette demande, il faut d’autres scènes.

**Permutations sur grilles construites.** Les [256 cas](permutations.json) croisent indice au bord ou sur badge, affichage local ou nouvelle page, liaisons directes ou croisées, ordre des commandes, demande à l’ouverture, deux valeurs par sujet et ordre des réponses. Chaque combinaison liaison × affichage × destinataire compte 32 cas. Les deux valeurs ont la même encre, les mêmes dimensions et le même nombre de composantes. Seule la disposition des deux signes change.

| Règle de récupération | 128 cas à valeurs distinctes | 128 cas à valeurs égales |
| --- | ---: | ---: |
| Sujet prédit puis vérifié | 128 | 128 |
| Premier motif | 64 | 128 |
| Dernier motif | 64 | 128 |
| Commande du même côté que le sujet demandé | 64 | 128 |
| Répondre toujours à gauche | 64 | 64 |

Les raccourcis disposent des mêmes échantillons et des mêmes choix. Les 512 prédictions de sujet concordent avec l’étiquette du générateur. La première lecture imposée peut différer du premier conseil en cas d’égalité. Dans les 256 cas, le deuxième conseil vise le sujet manquant. Pour 64 paires à valeurs distinctes, changer la seule demande finale inverse le choix. Même provenance des deux faits avant la demande. Les 192 comparaisons de préfixes déjà vus restent identiques quelle que soit la suite. Les 256 copies tournées de 180° et recolorées passent aussi. Ces effectifs mesurent la couverture d’un plan factoriel déterministe, sans portée statistique hors de ces constructions.

## Où se trompe l’observateur

- [Écran entier](surface.json). Sur les sept grilles distinctes avant geste, 28 672 couples grille-point ont été confrontés au modèle de contrôle de BCA-02. Sur 2 280 points donnant une lecture, 1 896 attributions justes, 384 omissions sur les bords des commandes, aucune mauvaise attribution. Aucun positif sur les 26 392 autres points. Ce calcul évalue la prédiction d’un clic donné, pas la qualité des propositions spontanées.
- [Autre interface](prefixes.json). Sur 29 vues de Prismes, l’adaptateur des conduites s’abstient 27 fois. À A6 et A20, il regroupe des zones d’affichage et de réponse de dimensions semblables et propose (15,14). Sur des copies aux mêmes préfixes, ce clic ne change aucun pixel final et ne donne aucun crédit. Il ne prévoit aucune lecture pour les 29 commandes réellement exécutées par le spécialiste. L’adaptateur est donc insuffisant pour remplacer celui-ci.
- [Sept altérations](permutations.json). 256 cas par altération. Une liaison double suspend la prédiction. Un autre emblème visible dément 256 prédictions. Une marque seule soutient l’identité sans mesure, un échantillon sans identité reste orphelin. Les deux demandes simultanées, les réponses jumelles et les propositions sans correspondance bloquent le choix. Le second fait indépendant est préservé dans chaque cas. Les 1 792 abstentions finales incluent un choix de prudence lié à l’exigence de couverture entière.
- [Marque encadrée et coût du garde](revisions.json). Ajouter un cadre à une barre suffit à tromper le test local dans quatre montages. Les quatre faux échantillons sont rejetés comme valeurs utilisables à l’ouverture. En sens inverse, retirer seulement la valeur du sujet non demandé parmi les options fait perdre quatre réponses pourtant justifiées. Le contrôle sans ce garde retrouve les quatre réponses. La présence de toutes les valeurs parmi les propositions est une hypothèse réfutable, trop restrictive pour devenir une règle générale.
- [Sens de la demande](revisions.json). Si le même pictogramme signifie « exclure ce sujet », les mêmes pixels conduisent à quatre faux choix sur quatre montages. Cette convention rivale est stipulée pour le test, sans crédit de jeu. Un clic au centre proposé sans effet immédiat empêche sa répétition à vue identique. Il ne prouve pas à lui seul la convention opposée. Une interface à effet différé demanderait une autre échéance.

## Mécanisme commun proposé

1. **Proposer une liaison révisable.** [L’analyse d’image](indices.mjs) réutilise les composantes V6 en connexité 8. Elle cherche des groupes de panneaux de mêmes dimensions, un emblème distinctif dans chacun et une teinte partagée avec une autre famille de panneaux. Elle n’utilise ni les annotations P05, ni les alternatives d’A28, ni le tracé complet des conduites. Elle exploite la redondance de teinte autour du contrôle. Une interface où seul le chemin indique la source reste ouverte.
2. **Séparer les attentes.** [L’observateur](observateur.mjs) produit d’abord un conseil, puis une prévision pour la commande réellement envoyée. Au retour, il distingue changement visuel, identité apparue et échantillon attribuable. Il reconnaît l’emblème par teinte et masque relatif, et l’échantillon par empreinte du rectangle complet. Les positions servent à localiser les objets de la vue. Les prévisions ne dépendent d’aucun nom de jeu, rang de geste, point ou teinte imposés.
3. **Conserver la provenance.** Un fait se rapporte à l’emblème dans l’épisode, avec commande, vue préalable, vue de retour et échantillon. Une relecture compatible garde le premier témoin. Une valeur contradictoire retire ce seul fait et suspend sa réutilisation pour cet épisode. Une commande peut être réutilisée dès que sa liaison change. Les sujets à apparences indiscernables et les changements de représentation en cours d’épisode restent hors preuve.
4. **Tester l’usage.** Le statut local `confirmed` vient d’[acceptMeasurement](../../../../src/sic/expected-coherence.ts). Il indique qu’une attribution visuelle remplit le contrat local. Les correspondances `support` sont calculées ultérieurement à l’apparition des choix. Le comparateur existant reçoit les faits utilisables, exige une demande et une correspondance uniques. Seul un retour du jeu peut établir le crédit. Les [deux verdicts sur A17](prismes.md) illustrent pourquoi une preuve doit survivre à l’échec d’une autre.

**Priorité proposée.** Séparer le jugement « cette commande vaut un essai » du jugement « ce motif permet déjà de répondre ». Éprouver les commandes inertes, l’ouverture d’une demande avec couverture partielle et la nécessité du relevé de tous les sujets, avant un éventuel passage en parallèle du moteur.

## Reproduire

Depuis la racine avec Node 24.24.0 et Bash, exécuter d’abord les [contrôles BCA-02](../BCA-02/README.md#provenance-et-reproduction), puis les commandes suivantes.

```bash
d=docs/diagnostics/sic-bca-experiment
bash "$d/BCA-02b/verifier.sh"
node "$d/verifier-livraison.mjs"
node "$d/mutations-livraison.mjs"
node --test tests/sic-expected-coherence.test.ts tests/sic-linked-displays-transfer.test.ts
```

[Flux](flux.mjs) ne décode que les observations et les envois. [Archives](archives.mjs) calcule les prévisions avant le [dépouillement](depouiller.mjs) dans un autre processus. Le journal regroupe les grilles par empreinte et conserve une ligne logique par action dans `histories[hash].events`. Les numéros référencent les preuves lors de l’audit uniquement. Pour les préfixes imposés, [production](prefixes.mjs), [prédiction](lire-prefixes.mjs) et [contrôle](tester-prefixes.mjs) communiquent par flux successifs. Les [scènes construites](scenes.mjs), les [permutations](permutations.mjs) et les [révisions](revisions.mjs) ne lancent aucune partie autonome.

Références de reprise sur [GitHub](https://github.com/yannick-fontan-1981/sra-playground). Départ [e5333fd2](https://github.com/yannick-fontan-1981/sra-playground/commit/e5333fd2d06c0948c789a1431dfbe174c89083ae), moteur [e2b16336](https://github.com/yannick-fontan-1981/sra-playground/commit/e2b163365c6dbd3c8e41c51d9d56ef4502ce8864), [main observé](https://github.com/yannick-fontan-1981/sra-playground/commit/0831c47de2efed3467355569a24bf52a3ac141e9). L’expérience laisse intacts le moteur, les quatre archives, Prismes, G01–G03 et EBG. Aucun site à qualifier.
