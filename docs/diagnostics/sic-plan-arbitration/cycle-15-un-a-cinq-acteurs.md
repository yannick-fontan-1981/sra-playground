# Cycle 15 · Des mondes de un à cinq acteurs

Les **18 lois approuvées** couvrent le produit initial à deux acteurs, avec l’eau, les appuis et deux portes à commandes et polarités variables. Elles couvrent une partie des seize ouvertures SS10–SS25. Le diagnostic avait également relevé la poussée d’un groupe, la traction unitaire, le chant à portée sélective, l’échange avec la première cible, le transport passif et la relève d’un poids. Les mêmes ouvertures demandent de retrouver des acteurs ou des buts dont le rendu change. Le nouveau banc met plusieurs de ces effets à l’épreuve. Le maintien de l’identité sous recouvrement, les buts verrouillés et la relève en plusieurs étapes restent à qualifier dans SIC. Les cartes, oracles de parcours et niveaux SS10–SS25 sont restés en dehors de ce cycle. [Grammaire des 18 lois](cycle-14-mondes-au-million.md) · [Diagnostic des seize ouvertures](ss10-ss25-n1-blocages-et-oracles.md)

## Mondes exécutés

Le générateur reprend les règles physiques du noyau SS25 et la poussée unitaire du Marchand de SS23. Il élargit le nombre d’acteurs dans le simulateur de laboratoire. Les moteurs de ces deux jeux et le générateur des 18 lois gardent leurs sources d’origine. Les salles sont construites séparément des défis existants et le moteur de jeu produit les observations publiques de 64 × 64 pixels. Le générateur utilise les interactions du jeu comme point de départ, indépendamment de la liste des primitives SIC. Les **31 ensembles non vides** des rôles Guerrier, Voleur, Magicien, Barde et Marchand sont représentés. [Générateur](../../../scripts/sic-roster-worlds.mjs)

| Acteurs | Mondes distincts compilés et sondés | Contrôles physiques détaillés |
| ---: | ---: | ---: |
| 1 | 53 619 | 40 |
| 2 | 249 336 | 186 |
| 3 | 378 021 | 282 |
| 4 | 254 684 | 190 |
| 5 | 64 340 | 48 |
| **Total** | **1 000 000** | **746** |

Les **24 contrats d’effet** couvrent la marche, les poussées unitaires et en chaîne, la traction, le chant, le transport passif, le ciblage et les boucles optiques, le reflet, les appuis d’immersion, les portes, les pistons, les plateformes et les rencontres de monstres. Les contrôles détaillés vérifient le cas positif, les refus ou les conflits selon le contrat. Par exemple, une seule poussée déplace jusqu’à cinq acteurs puis ouvre une porte dans le même retour. Dans une autre famille, une pression incomplète laisse la porte fermée. **48 comparaisons** rapprochent les états, effets et pixels produits avec les noyaux SS23 ou SS25 d’origine là où leur composition d’acteurs est directement compatible.

Le million dénombre des mondes exacts différents. Chacun a été compilé, initialisé et soumis à une transition physique vérifiée. Les embranchements en dehors de la zone sondée contribuent à ce volume. Le rapport qualifie **24 contrats**, dont plusieurs combinent des effets. La mesure de diversité causale porte sur ces contrats et leurs contrastes. Les parcours gagnants complets ont un décompte séparé. Empreinte ordonnée du million SHA-256 `300fcf784e183df54a88cc775b9a18023f5f8553ca878268b0f950999a74f388`. [Lanceur et assertions](../../../scripts/sic-roster-world-cycle.mjs)

Les certificats rejoués jusqu’à la victoire sont au nombre de **70**. Il s’agit de 62 parcours sur 31 groupes et deux géométries, de cinq parcours à un acteur avec virage et de trois parcours de relève à 3, 4 ou 5 acteurs. Le certificat s’exécute sur une instance dédiée du jeu. Pour l’évaluation autonome, chaque instance neuve expose le même identifiant de laboratoire, les pixels et les commandes publiques. Le service SIC autorise chaque geste.

## Gain du moteur SIC

Le premier écart vient du décodage en début de partie. Pour un acteur seul, SIC dispose de la pose et d’une destination visible, mais la lecture habituelle attend plusieurs acteurs. Le correctif tente une liaison lorsque le plateau contient un seul acteur reconnaissable et une seule destination compatible. Il réutilise ensuite les mêmes décisions de calibrage, de déplacement et de vérification du retour. Un second motif compatible avec la destination oblige à s’abstenir. La règle s’appuie sur les motifs visibles et la géométrie relative. [Correctif moteur e782ba13](https://github.com/yannick-fontan-1981/sra-playground/commit/e782ba133ccf5ed9a4bf2f3860dfe617d342924a) · [Deux tests de détection](../../../tests/sic-solo-destination.test.mjs)

Chaque départ se fait à froid, avec un seul worker, **64 gestes et 180 secondes actives**. Les deux bras reçoivent les mêmes salles et le seul changement moteur entre la référence `8d932f43` et le candidat `e782ba13` est le décodage solo.

| Famille native | Victoires avant → après | Gestes cumulés avant → après |
| --- | ---: | ---: |
| 12 couloirs droits ou croisés, de 1 à 5 acteurs | 8/12 → 12/12 | 440 → 220 |
| 5 couloirs coudés, un acteur de chacun des rôles | 0/5 → 4/5 | 320 → 112 |
| 3 circuits de relève, à 3, 4 et 5 acteurs | 0/3 → 0/3 | 192 → 192 |
| **Total** | **8/20 → 16/20** | **952 → 524** |

Les huit départs à plusieurs acteurs du premier lot gardent leurs commandes, retours et familles de décision. Les quatre gains en couloir droit ou croisé concernent le Guerrier et le Marchand. Le Guerrier, le Voleur, le Magicien et le Marchand gagnent chacun le nouveau couloir coudé en 12 gestes. Le Barde reste au plafond. Son aura modifie des tuiles autour de sa pose et met en défaut la lecture du terrain stable utilisée pour cette liaison. Le contre-test à préparer conserve la fonction et la destination, puis varie indépendamment l’aura et la visibilité du motif. Il demande que le candidat relie toujours le même acteur et révise cette liaison si un autre sujet bouge.

## Relève et obligation d’appui

Dans les trois circuits, SIC ouvre les portes puis gare tous les partenaires aux gestes 27, 38 et 49. Le Guerrier laisse ensuite les poids en place. Le témoin physique gagne en 33, 44 et 55 gestes. Faire partir le Guerrier trop tôt ferme les portes et un partenaire s’arrête effectivement devant une porte fermée. Cela montre pourquoi libérer les plaques est correct seulement après la fin de l’obligation.

Une variante de planification autorisant cette poussée après l’arrivée des partenaires a été jouée. La première poussée de reprise intervient aux gestes 29, 40 et 51. Elle change le retour physique dans les trois mondes. Dès le geste suivant, SIC recule pour tester un objet puis reprend une exploration de la pression. Les trois parties atteignent encore 64 gestes sans gain. La variante est écartée du moteur publié. L’articulation suivante à éprouver est **terminer une obligation de maintien puis exécuter la traversée restante sous les nouveaux appuis**. Une paire utile impose le même premier pas de relève et oppose deux suites, avec ou sans remplacement du poids au retour. Le succès attendu comprend le réemploi du mouvement confirmé au geste suivant et l’arrivée du dernier acteur, avec un contrôle où un partenaire attend encore.

Les huit gains du cycle établissent un transfert de perception et d’accès solo sur des géométries et des rôles différents. Les effets physiques de groupe élargissent les expériences possibles pour le prochain cycle. Ils restent à faire apprendre et consommer par SIC dans des plans gagnants de bout en bout. Le score de SS10–SS25 relève d’un rejeu distinct depuis N1.

## Reproduction avec Node 24

    node scripts/sic-roster-world-cycle.mjs certify all certificats-groupes.json
    node scripts/sic-roster-world-cycle.mjs certify solo certificats-virage.json
    node scripts/sic-roster-world-cycle.mjs certify relay certificats-releve.json
    node scripts/sic-roster-world-cycle.mjs mechanics all effets.json
    node scripts/sic-roster-world-cycle.mjs scale all million.json 1000000
    node scripts/sic-roster-world-cycle.mjs native pilot temoin-pilot.json 8d932f43
    node scripts/sic-roster-world-cycle.mjs native pilot candidat-pilot.json
    node scripts/sic-roster-world-cycle.mjs native solo temoin-solo.json 8d932f43
    node scripts/sic-roster-world-cycle.mjs native solo candidat-solo.json
    node scripts/sic-roster-world-cycle.mjs native relay temoin-releve.json 8d932f43
    node scripts/sic-roster-world-cycle.mjs native relay candidat-releve.json
    node --test tests/sic-solo-destination.test.mjs

## Régression historique

Le contrôle TypeScript et les deux tests du décodage passent. La campagne part du SHA moteur exact `e782ba13`, avec le catalogue et les budgets historiques. Elle conserve **636 niveaux sur 100 jeux, 15 254 gestes et aucune perte de niveau**. Les 100 lignes de comparaison sont identiques à celles de la campagne précédente du moteur `03654f7c`. Face à l’ancienne référence commune `0aef4289`, le coût reste inférieur de 41 gestes et les deux écarts physiques déjà présents, DC22 et ELAS, sont les mêmes. Les 20 lots ont pris 11 min 34 s jusqu’à la fin du run, avec un pic de 20 rejeux simultanés et 98 min 59 s cumulées dans les étapes de rejeu. [Campagne e782ba13](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/46429989060) · [Campagne précédente](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/46348715871)
