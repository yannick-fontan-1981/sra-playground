# Série 03 — corrections des producteurs propres, avant rejeu

Branche cible : `codex/sic-clarity-lot-4`. Base des modules : `ed3accf70678e8e32a7cafe601a9e7b56dbef820`. Le parent associera les blobs à un nouveau SHA et lancera le rejeu. Ce document ne donne aucune note à un résultat natif qui n’a pas encore été exécuté.

La revue historique reste dans `review.json` / `review.md` : FOGW L1 A1–18 et L4 A44–72 ; GABA L1 A1–14 ; HANO L1 A1–6, L4 A31–46 et A55–60. Les trois canaux y ont été jugés séparément. Les reçus F ont été lus avant les corrections : FOGW 173 actions / 6 niveaux, GABA 447 / 6, HANO 60 / 4.

## Propriété vérifiée

`producer-consumers.json` recense les 109 compacts F. `support.*` appartient aux 173 actions FOGW, `cargo.*` aux 445 actions GABA de ce producteur, `supports.*` aux 60 actions HANO. Le regroupement historique dans `choice-navigation-rationales.ts`, `choice-route-rationales.ts` et `choice-progress-rationales.ts` ne rendait pas ces fonctions communes.

Les fonctions sont déplacées dans trois modules dédiés. Les anciens fichiers gardent seulement leurs réexports de compatibilité. Leurs autres producteurs sont inchangés. Aucun lexique, rendu, registre d’admission, sélecteur, comparateur, commande ou garde physique n’est modifié.

## FOGW : marque, support et timing

Au niveau 4, A44–46 ont une cible qui désigne la **marque à toucher**. L’ancien anglais composé l’appelait un support à cette même position. La cible des étapes suivantes désigne au contraire le support d’arrivée distant. La nouvelle composition respecte ces deux rôles.

Avant, A44 : « Check whether the contact of the enclosed mark activates the support at pixel (42, 42). » Après : la marque à `(42,42)` peut se déplacer, ou un support candidat peut prendre la couleur bleue. La pièce contrôlée approche la marque pour tester cette activation. A47 nomme ensuite le support distant à `(50,10)` ; sa capacité à recevoir la pièce mobile reste une question.

La pièce contrôlée reçoit sa couleur et sa position observées. Quand le premier essai utilise une correspondance entre demande et forme mobile, les deux boîtes sont conservées séparément : la forme de la demande ne devient pas, par erreur, l’identité de la pièce contrôlée. Les changements de demandes déjà enregistrés gardent leurs boîtes dans le `Check` des réceptions multiples.

L’attente A58, dont la projection garde `(46,42)`, explique désormais le changement du moment d’arrivée. Le producteur retient les exclusions exactes `(activation, tick, site, observationRef)` que `reception-activation.ts#selection` consulte. Les références ajoutées sont celles des échecs antérieurs. L’étape `hold` ne reprend pas ces contraintes : son choix sort avant la recherche de route. Un test vérifie qu’une exclusion applicable modifie la commande et sa phrase, puis que changer son numéro d’activation rétablit la commande et enlève cette raison.

Les `Check` deviennent indépendants : déplacement ou maintien aux coordonnées projetées ; déplacement de la marque ou changement de couleur au contact ; surveillance d’un retour à la disposition initiale pendant la traversée ; arrivée de l’autre pièce pendant l’attente du support activé, changement de demande pour les réceptions simples ou multiples. Aucune phrase ne transforme une réception supposée en retour observé.

## GABA : attacher → transporter → tourner → déposer

Le producteur utilise les poses et les interactions futures déjà contenues dans la route retenue. Il nomme le groupe adjacent, la cellule de rotation, les cellules libres après la rotation, les cellules de réception finales et la position depuis laquelle relâcher le groupe.

Avant, A9 : « The actor occupies the marked cell and the modeled rotation fits the free cells and the current orientation does not match the receiver and the projected orientation matches the receiver. » Après : la pièce est sur la cellule marquée, ligne 1 colonne 9 ; la rotation horaire doit amener les trois tuiles dans les cellules libres, ligne 1 colonnes 6 à 8 ; cette orientation correspond à la réception prévue, ligne 1 colonnes 2 à 4. La phrase est composée à partir de `at`, `next.cargo` et `placement`, sans retour exécuté.

A2/A3 rétablissent les longueurs d’approche et la comparaison que l’ancien texte donnait : 7 puis 6 déplacements jusqu’à la rotation ; aucun autre départ ne rejoint cette pose à A2 ; un départ par `Down` prend au minimum 8 déplacements à A3. Les nombres proviennent du même calcul `compareCargoApproaches` que le texte hérité, sans influencer le choix. La comparaison porte sur cette pose, avec cette disposition des tuiles.

A1 rattache la première réception aux deux groupes encore à transporter. A14 donne la condition du geste maintenant : toutes les tuiles occupent déjà les cellules compatibles ; le relâchement doit les y laisser. Les hypothèses non mesurées restent modales. `choice-cargo-expectation.ts` est inchangé ; les douze contrats publics du test existant gardent exactement le même `Check`, les mêmes preuves et les mêmes verdicts physiques.

## HANO : quel support, quelle largeur, quelle étape suivante

Les coordonnées proviennent des points de clic mesurés de `scene.geometry.supports`. Les identités gauche, centre, droite sont calculées à partir de leur géométrie, sans assimiler un indice à une position. La référence désigne le support cible.

Avant, A39 : la phrase comparait « 7 exposed pixels » à « 19 receiving pixels », puis exposait une pièce de 11 pixels sur un support non localisé. Après : largeur exposée 7 pixels, largeur réceptrice 19 pixels ; sélectionner la pièce exposée sur le support droit prépare son transfert vers le support gauche ; le transfert expose la pièce large de 11 pixels sur le support droit pour l’étape suivante. A40 décrit le placement entre ces mêmes supports.

Le `Check` de sélection demande seulement de sélectionner la pièce exposée. Le `Check` de placement demande de retrouver cette pièce sur le support destinataire et de comparer l’ensemble des piles à la configuration prévue. Le test de géométrie inverse les positions des supports : les noms et coordonnées changent, la configuration logique attendue reste identique.

## Validation locale

77 tests passent dans six fichiers, journal `targeted-tests-final.log`. Les tests couvrent les autres producteurs conservés dans les trois anciens fichiers, les douze contrats natifs GABA, les trois nouvelles chaînes causales GABA, les marque/support/attente/exclusions FOGW, et les identités/largeurs/sélection/placement HANO. Le premier niveau public HANO est relu par la vraie famille sur ses six commandes ; commandes et gardes restent identiques à son reçu public.

Le contrôle TypeScript complet et le rejeu des trois jeux depuis L1 restent à faire sur le SHA intégré. Les tests de langage ne remplacent pas ce rejeu. La fixture F conserve la provenance et les faits avant commande ; les tests ne passent aucun retour futur aux fonctions de composition.

## Questions communes encore ouvertes

- FOGW : terme humain pour le motif de coins qui identifie la pièce contrôlée ; rendu des coordonnées de pixels ; référence explicite au premier succès. Tester A1–3 puis A44–70 en regardant la demande, la pièce contrôlée, la marque et le support distant.
- GABA : compression lisible des listes de cellules et répétitions. Les listes exactes sont actuellement conservées pour ne pas perdre une cellule utile. A1, A9 et A14 sont les cas minimaux.
- HANO : formulation naturelle des largeurs et du rôle de la référence. Les quantités sont désormais des largeurs et les supports sont localisés ; le mot employé pour une pièce reste un choix de vocabulaire commun.
- `Observed` : inchangé pour les trois jeux. Les résumés génériques de pixels déplacés ne remplacent pas les objets et les événements du texte hérité. La preuve finale HANO A60 et l’arrivée FOGW A70–72 restent des tests communs à intégrer.

Aucune admission globale en blanc n’est modifiée. Les décisions éditoriales nouvelles ne seront attribuées qu’aux champs effectivement relus après rejeu.

## Prochaine action exacte

Intégrer les blobs, contrôler TypeScript, exécuter ces six fichiers de tests, puis rejouer FOGW, GABA et HANO depuis L1 avec un travailleur et les budgets F. Comparer commandes, préfixes, niveaux et effets physiques aux reçus F. Relire ensuite les chaînes indiquées en tête, avec les nouvelles images, en jugeant `Why`, `Check` et `Observed` séparément. Enregistrer le SHA et les résultats dans le fichier de reprise avant de changer une note.
