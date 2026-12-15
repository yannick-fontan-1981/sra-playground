# RS-09A · Garder les acteurs disponibles pour les buts

[Protocole](PROTOCOLE.md) · [Résultats natifs](resultat.json) · [Affectations et gestes](passage.json) · [Retraits locaux](contrastes.json) · [Frontière L8](frontiere.json)

## SS15 depuis L1

Le banc SIC actif sur 9c2958dc8639ed7f1292628c15cb3837af3471ac enregistre le septième crédit au geste 122 du L7. Cumul de 532 gestes, soit 45 + 31 + 68 + 155 + 53 + 58 + 122. Les six premiers niveaux conservent les tickets, les commandes et les empreintes physiques de [RS-08Z](../rs08z/README.md). Le L7 passe du plafond de 240 gestes avec 73 répétitions à 122 gestes sans répétition, sans retour arrière ni défaite. Huit sélections sont comprises dans 29 décisions et 93 continuations. Aucun refus de garde.

Le L8 atteint le plafond de 240 actions sans crédit. Une défaite au geste 108 entraîne un reset. Sur les 111 répétitions du même couple image et commande, 15 se produisent à l’intérieur d’une même tentative et 96 correspondent à des couples déjà rencontrés avant le reset. La session complète dure 8 min 33 s, dont 4 min 47 s jusqu’au septième crédit.

## Ce que le choix a changé

Les deux possibilités ont la même interface. Une pression peut être exercée par un acteur ou une caisse. Au geste 16, un appui seul laisse le passage fermé. Une projection apprise au L6, un motif de miroir incomplet et une marque de commande permettent de proposer deux transferts simultanés. La fermeture attendue pousserait un miroir sur un appui. L’autre appui se trouve sur une case sans voisin praticable.

| Hypothèse évaluée au geste 17 | Coût estimé jusqu’à la projection | Acteurs encore disponibles pour deux buts |
| --- | ---: | ---: |
| Acteur sur l’appui isolé | 5 | 1 |
| Caisse sur l’appui isolé | 23 | 2 |

[Inner Voice](../../../../src/sic/inner-voice-allocation.ts) compare la couverture des rôles à venir avant le coût. La disponibilité est une estimation locale. Une autre commande pourrait rendre à un acteur isolé sa mobilité. La variante courte ouvre aussi la porte dans [l’essai guidé précédent](../rs08z/frontiere.json). Il n’est pas établi qu’elle échoue nécessairement.

Le [moteur commun](../../../../src/sic/motion-allocation.ts) retrouve les alignements à partir de la scène et demande les deux préparations au [même planificateur](../../../../src/sic/observed-relay-plan.ts). Les effets de la projection sont calculés à partir des deux positions prévues. La commande est retenue seulement lorsque les contours sont présents. Aucun identifiant de jeu, numéro de niveau, emplacement témoin ou trajet enregistré ne décide du choix.

- Au 17, la préparation change. Les gestes 17 à 20 sont identiques dans les deux versions. Au 21, la commande 1 remplace la 4.
- Au 38, la charge tient la commande d’ouverture et le second acteur occupe la position de départ du transfert.
- Au 39, le retour montre la caisse sur l’appui isolé, l’acteur sur la commande de fermeture et le miroir sur le second appui. La porte commune s’ouvre. Les deux effets simultanés laissent deux explications compatibles. On ne conclut pas que chaque appui est nécessaire.
- Au 48, le relâchement rouvre la porte découverte sous le miroir. La commande est vérifiée sans relancer l’apprentissage.
- Au 122, le retour officiel passe au L8. Les commandes après le geste 16 coïncident avec le trajet guidé antérieur. L’équivalence à connaissances égales est acceptée. Aucun moteur de famille entier supprimé.

## Ce que les contrôles démontrent

La [reconstruction](contrast.mjs) repart de la frontière L6 et reproduit les 29 décisions du L7 sur les images publiques. La suppression séparée de la mémoire du miroir, de C24, C08, C22, C07 ou C20 à partir du 17 rétablit la commande antérieure au 21. Le retrait local de C21 ou C13 au 39 supprime la proposition de projection. L’effacement du contour empêche l’essai. L’absence du miroir sur l’appui invalide le retour en conservant les preuves des autres rôles. Ces huit retraits mesurent une dépendance locale, sans prouver que chaque cohérence est indispensable à toute solution.

[Deux scènes de transfert](../../../../tests/sic-motion-allocation.test.ts) varient les positions, l’orientation, les dimensions, les couleurs et les commandes. Elles vérifient les préparations, puis le retour depuis une position préparée séparément. Les vérifications incluent une preuve absente, un miroir concurrent, une poussée démentie, un budget insuffisant et le choix du coût le plus faible à disponibilité égale. L’activation opérationnelle reste limitée à une charge, un miroir reconnu et un second partiellement couvert. L’autre affectation reste disponible pour la planification ordinaire. Le transfert sur une famille indépendante reste à tester.

234 tests ciblés et typage TypeScript validés. Continuité vérifiée sur 182 niveaux archivés de 28 jeux. Pas de campagne complète du catalogue. Avec Node 24 depuis la racine, lancer `node docs/diagnostics/sic-raisonnement-symbolique/rs09a/receipt.mjs` pour rejouer les [commandes](actions.json) et contrôler les empreintes. Avec les journaux locaux de [observe.mjs](observe.mjs), lancer contrast.mjs, boundary.mjs et verify.mjs avec .sic-iv08 en argument. verify.mjs charge passage.mjs.

## RS-09B · Réutiliser des effets de sens différent sur un terrain mixte

Le [diagnostic](boundary.mjs) teste des hypothèses hors de la version évaluée. Repérer la marque sous une caisse ou autoriser des règles inverses pour un groupe ne suffit pas séparément. Ensemble, ces deux changements permettent de retrouver les deux acteurs, deux charges, trois miroirs et le support. Au sixième geste, un échange avec un objet mobile remplace le pas prévu. Le rôle avait été acquis au L4. Sa reprise est actuellement interdite dès qu’il existe de l’eau dans la scène.

Lever cette restriction dans l’expérience permet de retrouver les deux objets et les six références du L4. Dix-neuf gestes sont alors conformes aux prévisions. Une seule hypothèse inverse reste pour une ouverture, quatre pour l’autre groupe. La première décision diffère dans les trois variantes. Après ces 19 gestes, les quatre hypothèses restantes pour la première porte requièrent toutes l’appui situé sur l’autre rive. Les deux cases marquées au milieu du canal ne sont pas classées. Ces essais contrôlés ne fournissent aucun crédit.

Viser le crédit L8 en continu. Remplacer la restriction globale sur l’eau par des conditions locales sur la position et le retour. Déduire le signe des relations d’appui sans imposer une cause à partir de la première image. Comparer à connaissances égales, contrôler les ambiguïtés et les preuves conservées, puis examiner la composition atteignable après les 19 gestes.
