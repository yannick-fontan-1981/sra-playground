# RS-08V · Transmettre une compétence et maintenir une ouverture

**Les deux acteurs atteignent la rive intermédiaire. SS15 L4 reste en échec.** Une défaite au geste 109 provoque la répétition de 108 commandes. Cette version de recherche n’est pas candidate à une promotion en l’état.

[Protocole préalable et ajustement](PROTOCOLE.md) · [Niveaux et empreintes](resultat.json) · [Retraits et comparaison](contrastes.json) · [26 tickets du passage](passage.json) · [Défaite et reprise](reprise.json)

| Partie depuis L1 | 08U | 08V |
| --- | ---: | ---: |
| Coût L1, L2 et L3 crédités | 45, 31, 68 | 45, 31, 68 |
| Première commande différente au L4 | Calibration au 66 | Relève au 66 |
| Franchissement des deux acteurs par le trajet étudié | Aucun | 91 |
| Commandes L4 | 240 | 240 |
| Réinitialisations L4 | 0 | 1 |
| Gestes en continuation au L4 | 111 | 106 |
| Répétitions du même couple image et commande au L4 | 18 | 128 |
| Répétitions comptées à l’intérieur de chaque tentative | 18 | 21 |

SIC actif f9f20873, un travailleur, même point de départ. Les trois premiers niveaux conservent les empreintes des commandes et des images. Aucune annulation. Les 384 commandes et la réinitialisation comptent pour 385 gestes cumulés. La cible du banc natif est le jeu entier, quatre niveaux ont été atteints.

## Ce qui change dans la décision

Au geste 66 le lecteur reprenant la décision avait une liste de directions vide. Le [calcul de transmission](../../../../src/sic/inner-voice-passage.ts) associe chaque action à sa mesure dans l’ordre d’apprentissage. Il écarte une interface ambiguë, une direction en conflit ou une preuve manquante. Les références des quatre mesures du L1 figurent dans chacun des 26 tickets et dans celui du lecteur suivant au geste 92.

Le [lecteur de passage](../../../../src/sic/motion-passage.ts) utilise le même planificateur et les mêmes transitions que le lecteur de mouvement. Il compare la quantité minimale d’eau à franchir avant et après une rive intermédiaire. Le modèle de terrain donne trois cases avant le passage et deux ensuite. C’est une estimation sur les cellules reconnues, sans prédiction du nombre de charges nécessaires.

- **66** · Une charge remplace l’acteur sur l’appui. L’expérience s’arrête après cette commande pour contrôler l’occupation et l’ouverture. Les deux portes restent ouvertes pendant tout le franchissement.
- **73 à 81** · Un support apparaît, puis se déplace trois fois. L’occupation des cases est vérifiée après chaque geste.
- **83 à 91** · Un acteur avance sur le support et atteint la rive. Un échange y place son partenaire. Le premier emprunte à nouveau le support. Les deux sont alors de l’autre côté. Les 26 gestes se répartissent en 11 décisions, dont une série de neuf commandes.
- **92** · Le lecteur d’interaction utilise les directions transmises. Le calcul de rive ne trouve plus de franchissement simple. Deux cases d’eau adjacentes restent sur le chemin estimé et un motif non classé borde l’accès à la porte.

## Attribution et limites

Les retraits locaux de C10 (préserver l’acquis), C19 (substitution), C21 (enchaînement), C24 (provenance), des preuves de direction et des deux derniers échantillons d’ouverture empêchent la proposition. Un budget réduit d’un geste l’empêche aussi. Le changement de commande au 66 est observé sur les parcours entiers. Les retraits ne sont pas des campagnes indépendantes.

Le maintien du même occupant ne donne aucun trajet dans la limite de 12 000 nœuds. Le témoin direct avec le même calcul de terrain, les mêmes contraintes et les deux interprétations des motifs retrouve la suite. Avec une seule interprétation, un trajet de 25 gestes prévoit un pas sur le support au 17ᵉ geste. La reconstitution à commandes fixées montre à la place un échange avec le dessin éloigné. Le trajet de 26 gestes évite ce conflit. La nature de cet objet n’est pas encore apprise par ce calcul.

Deux scènes construites varient la taille, les motifs, les axes, les commandes et la palette. Elles éprouvent la relève, les preuves, le refus d’une ambiguïté, la contradiction sur la porte et la reprise après succès. Elles ne constituent pas une seconde famille de jeux. P12 et P14 progressent sur ce cas. Le bilan reste à huit calculs partagés sur 32. Aucun moteur de famille n’a été retiré.

## Le problème suivant

Le geste 100 échange les places d’un acteur et d’un dessin. Le second acteur déplace ensuite ce dessin. Au 108 il avance alors que le dessin reste sur place. Au 109, une nouvelle commande dans le même sens aboutit à GAME_OVER. La proximité est une piste à tester. Les images ne prouvent pas encore la cause exclusive de la défaite. Après la réinitialisation les 108 premières commandes sont reproduites. Au 218 le moteur change de direction et évite la même défaite, puis répète des allers-retours.

## Contrôles

209 tests ciblés, typage TypeScript et contrôle de continuité sur 182 niveaux archivés dans 28 jeux. La seule correction de production après la partie ajoute une assertion de type sur une variable déjà contrôlée, sans modifier le JavaScript. Aucune campagne nouvelle sur les 111 jeux.

Avec les journaux locaux sous .sic-iv08, utiliser Node 24 depuis la racine. [observe.mjs](observe.mjs) instrumente le banc natif rs05k3/levels.mjs en mode actif. [contrast.mjs](contrast.mjs) puis [verify.mjs](verify.mjs) prennent .sic-iv08 en argument. Le second appelle [passage.mjs](passage.mjs), compare les tickets aux retours et vérifie les empreintes cumulées avec la réinitialisation au bon endroit. Le témoin à commandes fixes ne produit aucun crédit.
