# Génération compositionnelle à couverture mesurable

Le chantier porte sur la capacité à fabriquer des niveaux qui valident un raisonnement. Les seize jeux SS10–SS25 donnent un point de comparaison. Le générateur ne charge ni leurs niveaux, ni leurs parcours auteurs, ni les politiques du solveur. Il emploie le noyau physique de laboratoire déjà utilisé pour les arènes communes, avec les règles existantes du Barde, du Guerrier, du Marchand, du Voleur et du Mage. [Audit précédent des 128 niveaux](cycle-19-arenes-communes.md) · [Physique de laboratoire](../../../scripts/sic-roster-worlds.mjs)

## Grammaire énumérée

Quatre groupes de cinq charges occupent une zone de travail commune. Un déplacement du Barde translate les charges d'un groupe sur leurs plaques respectives. Le retour inverse à ce même point libère les plaques. Chaque plaque physique appartient à un seul circuit. Un groupe de charges peut ainsi changer plusieurs circuits par un geste, sans introduire de nouvelle loi dans le noyau du jeu.

Un niveau comporte un à cinq acteurs et autant de sorties sur des circuits. Une sortie peut imposer une porte qui s'ouvre sous pression, une plateforme présente au relâchement ou un piston qui fabrique un appui durable sous pression avant de rouvrir au relâchement. Les circuits attendent toute la pression déclarée et peuvent dépendre de plusieurs groupes. Au-delà d'un acteur, le générateur construit deux architectures d'accès. Dans la seconde, une coupure d'eau empêche le premier déplacement du Barde vers les commandes. Le témoin montre le Guerrier qui place l'appui, le Barde qui franchit cette coupure et manœuvre les charges, puis le Guerrier qui peut gagner grâce aux effets déclenchés depuis les commandes.

L'énumération parcourt toutes les incidences connexes entre quatre groupes de commande et les sorties, avec chaque groupe utilisé et chaque sortie raccordée. Le réseau est connexe quand une chaîne d'incidences relie toutes ses sorties. Les quatre colonnes d'incidence sont triées pour compter une fois les permutations de groupes équivalents. Les sorties sont distinguées par le rôle auquel le témoin les attribue et leur emplacement. La victoire reste celle du jeu, qui exige d'occuper tous les buts et de survivre. Ensuite le générateur croise chaque incidence avec les trois comportements possibles de chaque sortie et les architectures d'accès disponibles. Il garde un seul agencement spatial par architecture. Ni recoloration, ni translation, ni rotation n'augmente le compte.

Les plans nominaux peuvent contenir un nombre variable d'activations, des états utiles incompatibles et des effets provisoires ou persistants. Un essai avec deux câblages montre que les vues initiales peuvent être pixel pour pixel identiques. La même commande physique les départage. Un autre compare la même commande du Barde avant et après l'appui du Guerrier, avec refus puis traversée. Ces tests font partie du dépôt. [Générateur de niveaux physiques](../../../scripts/sic-compositional-level-grid.mjs) · [Tests de discrimination](../../../tests/sic-compositional-level-grid.test.mjs)

## Couverture et nature des preuves

| Acteurs | Structures de câblage après déduplication | Mondes sur les architectures autorisées | Victoires témoins rejouées |
| ---: | ---: | ---: | ---: |
| 1 | 1 | 3 | 3 |
| 2 | 10 | 180 | 180 |
| 3 | 135 | 7 290 | 7 290 |
| 4 | 1 992 | 322 704 | 16 384 |
| 5 | 30 166 | 14 660 676 | 16 384 |
| **Total** | **32 304** | **14 990 853** | **40 241** |

- **Énumération exhaustive dans la grammaire déclarée.** Les 14 990 853 identifiants reconstruisent des niveaux jouables à partir d'un petit jeu de paramètres. 9 194 844 associent les trois types de sortie. Dans 9 859 868, aucune des seize configurations stables des groupes n'autorise simultanément toutes les sorties. Cette mesure dépend des états coordonnés des groupes. Elle laisse ouvertes les autres tactiques du jeu qui déplacent des charges individuellement.
- **Vérification factorisée de chaque câblage dans les deux architectures.** Les seize affectations sont confrontées au prédicat natif du circuit, soit 1 033 712 comparaisons. Chaque lien a une intervention discriminante où retirer uniquement son entrée change le verdict de la sortie. Le compteur est de 716 640 contre-épreuves. Ces comparaisons exploitent le fait que les types de sortie utilisent le même prédicat.
- **Manœuvres réelles.** Dans 2 163 expériences, le Barde parcourt les seize configurations par commandes natives, en changeant un seul groupe à la fois. Le banc vérifie la position des charges, la porte ou plateforme concernée et l'appui permanent après le piston. Cela couvre 34 608 configurations atteintes avec 912 735 gestes.
- **Parcours complets.** Les 40 241 victoires et 10 215 750 gestes proviennent d'un témoin construit qui joue dans `stepDetailed` jusqu'au résultat physique. Le balayage rejoue toutes les combinaisons pour un à trois acteurs et un échantillon régulier dans l'ordre canonique pour quatre à cinq. Le spécimen exporté à cinq acteurs passe aussi par le serveur de jeu pixelisé et atteint le score en 275 gestes. Le témoin et les états internes restent hors des entrées du solveur SIC.

Le corpus dépasse certaines tailles du banc cible. Les 128 niveaux examinés de SS10 à SS25 ont au plus quatre acteurs et neuf plaques. Cette grammaire propose aussi cinq acteurs et vingt plaques. Les jeux officiels vont cependant jusqu'à treize portes et sept plateformes dans un niveau. Le corpus varie donc fortement la relation entre commandes et effets dans une partie de l'espace. Il concentre l'essentiel du volume sur cinq acteurs et garde deux architectures d'accès. Couverture exhaustive de cette grammaire et couverture exhaustive de toutes les compositions sont deux affirmations de portée différente.

## Étendre la couverture plutôt que le nombre de graines

Chaque famille ajoutée doit déclarer ses variables et les équivalences à éliminer, puis fournir un témoin positif et un contraste où une interaction change la prochaine décision ou le résultat. Les modes, les observations et les topologies sont des dimensions distinctes. On peut alors croiser exhaustivement des domaines bornés et produire des campagnes physiques stratifiées au lieu de compter des changements d'habillage.

| Axe à associer aux réseaux | Cas que la campagne doit générer et départager |
| --- | --- |
| Circuits et rétroaction | Une sortie devient l'entrée d'un autre circuit. Une preuve expire après une fermeture, une cascade ou une action du partenaire. On doit départager la reprise, la révision et le rejet d'une boucle. |
| Champs, rayons et transport | La géométrie du support ou du miroir change pendant que plusieurs objets et acteurs restent candidats. Deux lois d'échange donnent la même première vue et des suites contradictoires. |
| Surimpression et transformation | Une réunion masque une fonction tout en créant une troisième fonction observable. Le départ de l'aura ou la séparation permet de vérifier l'identité et les deux fonctions d'origine. |
| Objectifs et affectation | Plusieurs fins également plausibles imposent des rôles interchangeables, des objectifs concurrents ou la libération d'un but déjà occupé. Une modification locale inverse l'ordre utile. |
| Danger et récupération | Une voie reste possible avant une cascade puis détruit une ressource, avec retours intermédiaires incomplets. Une récupération conserve certains acquis et oblige à en révoquer d'autres. |
| Transfert et solutions alternatives | Plusieurs chemins physiques gagnants exigent des connaissances distinctes. Une famille entière reste en réserve pour mesurer, à budget égal, si le solveur choisit une expérience informative ou répète un geste. |

Le passage à l'échelle doit enregistrer, par axe et par produit entre axes, les mondes distincts, les interventions décisives, les victoires témoins et les victoires autonomes. Le statut d'une cellule reste ouvert quand le banc n'a encore aucun niveau qui la valide. Ce cycle mesure la génération et la physique. Il ne produit pas de nouveau score du moteur sur SS10–SS25.

## Reproduction

```sh
node scripts/measure-sic-compositional-level-grid.mjs scan scan.json 8192
node scripts/measure-sic-compositional-level-grid.mjs probe probe.json
node scripts/measure-sic-compositional-level-grid.mjs exhibit exemple.json 5 1.7.22.24 173 bridge
node --test tests/sic-compositional-level-grid.test.mjs
```

[Reçu de couverture et décomptes physiques](cycle-20-recu-couverture.json). Le reçu `scan` contient une empreinte SHA-256 de l'énumération ordonnée, sans les cartes ou les parcours en masse. `exhibit` matérialise un seul niveau et son témoin séparé. [Lanceur de mesure](../../../scripts/measure-sic-compositional-level-grid.mjs)
