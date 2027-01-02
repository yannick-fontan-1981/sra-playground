# U929a · Décider qui commence avant de perdre l’historique

**Référence U680y/z — 455/931 niveaux et 62/138 jeux, 16 410 commandes. Nouvelles valeurs sur 138 non mesurées.**

[Dossier R138](U926-R138-2027-01-02.md) · [Cessions U926](U926-comparaison.md) · [Privation U928](U928-interruption.md) · [Règles](../../scripts/unified/readiness/opening-duty.mjs) · [Chambres](../../scripts/unified/readiness/initiative-room.mjs) · [Essai](../../scripts/unified/readiness/initiation.mjs)

## Prévision

La première commande d’un épisode déclenche des apprentissages que l’autre pilote peut manquer. L’interruption de H a coûté 28 niveaux dans les sept diagnostics choisis. Une reprise à l’abstention peut également arriver à un solde insuffisant. Tester une règle qui cède plus tôt que le premier geste, par le menu seul ou après avoir payé la première projection. **Objectif de protection sur A+B, 270 niveaux et 40 fins simultanément.** Mesurer la part de K réellement conservée. Garder les deux indicateurs, les pertes et le coût même en cas d’échec. Toute décision s’applique à l’épisode en cours. Aucun classement rétrospectif par jeu.

Les cinq politiques sont fournies. Les deux caractéristiques du menu sont la présence d’un contrôle ponctuel et celle de directions. Elles ne révèlent pas le nombre de rôles. Le second test est la [description de projet](../../src/gsa/knowledge/common/steering.mjs) déjà utilisée pour U815. Un acteur unique projeté ou une suite de plus d’un pas sans obligation contingente donne l’initiative à K. Le critère de contingence utilise l’exposition, la date d’une lecture et l’échéance de contact. Une initiative peut rester nécessaire si la proposition mobilise déjà les 32 branches. Sans branche disponible pour H, le lecteur qui a payé garde alors le dernier droit. Il s’agit d’une prudence proposée, sans garantie de succès.

| Nom | Avant appel de K | Si K a formé un premier projet |
|---|---|---|
| motor | H si le menu contient le pointage | K s’engage |
| mixed | H si pointage et directions coexistent | K s’engage |
| proof | Aucun choix préalable | Appliquer le test de projet et de dernier droit |
| prudent | H en cas de coexistence | Appliquer le même test si K a été sollicité |
| paid | Aucun choix préalable | Refuser systématiquement avant toute émission, même au prix de l’arrêt si 32 branches ont été consommées |

Pour tous les bras, toute abstention spontanée de K rend la main à H, de manière définitive. Ce cas reste distinct du refus explicite. Le contrôle paid mesure l’effet de payer une première proposition de K sans l’utiliser. Il ne cherche jamais à sélectionner le meilleur résultat. On s’attend à mieux préserver les acquis en évitant cette dépense sur les commandes mixtes. Une autre possibilité est que le simple critère de menu protège autant à moindre coût. Le terrain de développement est exposé, y compris les cinq limites connues de K. Les règles sont des hypothèses construites sur ces constats. Il n’y a aucune preuve indépendante dans ce lot.

## Conservation

A+B uniquement, une nouvelle partie depuis le début pour chaque bras. Mêmes graines, enveloppes, droits et paquet que U926b. Aucune réponse intermédiaire de l’hôte ne peut modifier une commande. Le test sur l’offre est exécuté **dans** la chambre restreinte, entre proposition et engagement. Le paquet d’enseignement reste celui de K+ isolé. Les chambres supplémentaires conservent intégralement les 390 modules hors point d’entrée. L’entrée modifiée ajoute une consultation unique et quatre modules sans accès à H. Le relevé d’un refus est limité à l’état du compteur, au motif, à la description sans action ni position et à l’empreinte de la proposition. Aucun choix de K n’est communiqué à H.

- Chambre K+ intacte pour les deux témoins de menu, empreinte `ee873e2611b2abed14a82ca444829e9c454059986d7c42d25e1f41145cc68253`.
- Test du projet `58ee732968324bd9bba9520844d876782b00d051c83a5163ee6fddff6131ec1d`.
- Refus payé `e4e957bf0894b54a6b492f88899e63d67613af9232dd993d894f4218775549f4`.

Le compte des branches ne se renouvelle pas avant le geste. Les plafonds des six ressources ne se renouvellent qu’au crédit. Un refus au geste 1 conserve la position, l’horloge et le menu, facture le travail de K puis ne donne à H que les droits restants. La limite interne de H reste réduite par les branches du refus pour la suite, précaution partagée avec U926b. Toute rupture doit être signalée, y compris l’absence d’un geste de reprise. Contrôler les empreintes de K seul lorsque le projet est accepté, le préfixe avant engagement en cas de refus, celles de H seul après cession immédiate sans coût et la différence après cession payée. Un résultat égal n’atteste jamais à lui seul la conservation des décisions.

## Essais de raccordement exposés

AMZE, suite acceptée, 6 niveaux en 34 gestes. MEMO, refus payé, 6 en 60. DICO, projet différé avant la commande, 6 en 62. DIM6, menu mixte confié à H dès le départ, 8 en 279. Aucun accès additionnel.

~~~sh
node --test --test-concurrency=1 tests/unified/readiness-*.test.mjs
node scripts/unified/readiness/initiation.mjs ../u-lab/U929-initiation motor,mixed,proof,prudent,paid 4
~~~

Les essais de laboratoire concernant les lois de composition et la marge restent distincts de ces cinq politiques. Aucun de ces résultats A+B ne vaudra autorisation du panel.
