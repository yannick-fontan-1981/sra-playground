# Cycle 27 — Génération d’arènes composites et transfert réservé

Le corpus et la mesure de transfert partagent le même générateur. Les cas de rejeu proviennent de la population matérialisée. Les versions `369f4daf` et `443108f7`, les critères de qualification et les empreintes des 12 salles ont été fixés avant de soumettre une salle à SIC. Les deux moteurs jouent depuis l’observation de départ, avec 256 opérations et 180 secondes actives par salle. Undo et reset sont disponibles et débités comme les autres opérations. Aucune partie officielle SS10–SS25 n’est lancée. [Scellement](cycle-27-scellement-corpus-composite.json)

## Ce que la composition met à l’épreuve

Une arène pertinente oblige un effet à créer, conserver, transformer ou retirer une condition utilisée par une autre décision. Déplacer les mêmes éléments sur une autre grille ne change pas ce test si les mêmes hypothèses, le même ordre et les mêmes choix suffisent. Deux acteurs dans deux couloirs indépendants peuvent chacun avoir un problème de trajet sans avoir à raisonner sur le résultat de l’autre.

Dans **Transférer la ressource avant le passage**, le premier acteur ne peut utiliser la charge lointaine qu’après un échange. Le second effet transforme cette charge en appui et rend le passage possible. Le témoin `exchange-supply-W` joue l’échange au geste 4 et acquiert l’appui au geste 6. La recherche physique ne trouve aucune victoire en 40 gestes si on interdit l’un de ces deux effets ou si on exige l’appui avant l’échange. Le générateur retient les variantes guerrier et marchand. La variante voleur est écartée faute de témoin gagnant dans la borne.

Dans **Déplacer une menace**, l’échange change le voisinage qui déclenche le combat. L’échange et la neutralisation peuvent se produire pendant le même retour, ce qui demande une attribution en chaîne. La recherche retrouve des chemins en imposant l’autre ordre. Dans **Maintenir deux causes**, un appui permanent et une plateforme soumise à deux conditions sont tous deux nécessaires dans les deux salles retenues. Le verrou exact dépend ensuite du rôle et de l’ordre effectif. Ces différences comptent séparément des variantes géométriques.

## Ce qui est généré

Le générateur compose d’abord des dépendances entre des bancs de contrôle et des effets. Chaque programme de réseau comporte des sorties qui partagent des entrées, au moins deux conjonctions, une transformation persistante par piston et une plateforme dont l’état dépend du circuit. Le type des sorties, la polarité, le recouvrement des conditions, la préparation du passage et l’état initial des circuits déterminent le programme et sa réalisation. La compilation produit une salle avec de vraies cases, de vrais acteurs et des dispositifs exécutables par le moteur physique. Les sorties ont des coupes distinctes, avec une zone de manœuvre en commun. Le programme d’auteur et son chemin de validation restent hors de l’entrée de SIC.

| Grain de comptage | Nombre |
| --- | ---: |
| Salles effectivement matérialisées et empreintes distinctes sans le titre ni l’identifiant | **1 013 769** |
| Départs compilés par la physique, sans état initial fatal ou déjà gagné | **1 013 769** |
| Graphes d’incidence, banques de même rôle normalisées | **14 155** |
| Programmes de réseau en ignorant l’état initial de pression | **89 840** |
| Salles scellées pour le rejeu | **12** |

Les empreintes englobent les cases, les circuits, les portes, les plateformes et l’orientation. Le décompte ne multiplie pas les symétries ni les palettes. L’énumération parcourt toutes les topologies de chaque strate avant de revenir sur l’une d’elles avec d’autres dispositifs et états. Douze strates couvrent 3 à 5 acteurs, dépendances emboîtées ou recouvrantes, accès par pont ou rayon. Sept salles courtes passent le témoin physique et l’interdiction de chaque effet indispensable. Cinq réseaux proviennent des réservoirs déterministes du million. Chaque réseau retenu a un témoin gagnant dans le budget et ses 16 affectations de pression ont été parcourues par des gestes du même moteur physique. La compilation et le départ ont été vérifiés pour tout le million. La résolution physique et le rejeu SIC ont été contrôlés sur la réserve.

Le million élargit surtout les réseaux de conditions, de persistance et de transfert. Il ne couvre encore que trois schémas courts hors de cet espace. Pour étendre la grammaire, la prochaine unité à compiler est la transition qui indique quelles relations elle exige, établit ou invalide, quels acteurs et objets elle affecte, quand elle se produit et quels effets deviennent visibles. Les règles d’inhibition, de délai, d’alternative et de restauration doivent pouvoir remplir le même contrat que les conjonctions.

Une famille se réserve par structure causale avant de varier sa réalisation. Par exemple, deux arènes peuvent avoir la même vue initiale et un seul retour divergent après une sonde. Dans l’une, une commande doit rester maintenue pendant le changement d’acteur. Dans l’autre, elle déclenche un effet persistant que le second acteur peut utiliser après libération. La même séquence peut gagner d’un côté et échouer de l’autre. Le banc doit alors vérifier que SIC choisit la sonde qui départage les deux règles et sélectionne ensuite le plan correspondant. Après undo ou reset, la comparaison porte aussi sur les faits que l’état rétabli permet encore de réutiliser.

## Transfert mesuré

| Groupe réservé | `369f4daf` | `443108f7` |
| --- | ---: | ---: |
| Échange puis création d’un appui | 2/2 | 2/2 |
| Échange changeant le voisinage d’une menace | 3/3 | 3/3 |
| Appui permanent et plateforme sous deux conditions | 2/2 | 2/2 |
| Conditions recouvrantes, pont, trois acteurs | 1/2 | 1/2 |
| Conditions emboîtées, rayon, quatre acteurs | 0/2 | 0/2 |
| Conditions recouvrantes, rayon, cinq acteurs | 0/1 | 0/1 |
| **Total** | **8/12** | **8/12** |

Les deux moteurs gagnent les mêmes salles. Les commandes, retours et récupérations donnent la même empreinte sur onze cas. Sur le réseau à cinq acteurs, la limite de temps actif arrête la référence après 249 opérations et le candidat après 250. Le résultat seul ne permet pas d’attribuer cet écart à un changement de raisonnement. Chaque bras a joué **3 undos et 21 resets**. Les huit rejeux remportés totalisent 637 opérations chacun. [Reçu par arène](cycle-27-recu-transfert-corpus.json)

Les quatre échecs sont sur les réseaux qualifiés physiquement. `network-4-1.7.9.11-556-ray-extended-12` a un témoin en 202 gestes. SIC dépense 256 opérations dans les deux bras, dont 68 répétitions de la même observation, commande et conséquence. Il confirme deux mécanismes et revalide sept appuis avant de s’arrêter au plafond. Cela fournit un cas pour vérifier si le blocage tient à l’identification des entrées communes, au choix de les tester ou à l’ordonnancement une fois ces entrées apprises. Une contre-épreuve doit modifier une entrée à vue de départ contrôlée et exiger une prochaine décision différente selon les effets sur plusieurs sorties. L’estimation de couverture des besoins de SS10–SS25 reste ouverte.

## Reproduction

```sh
node scripts/measure-sic-composite-arena-corpus.mjs scale population.json
node scripts/measure-sic-composite-arena-corpus.mjs audit departures.json population.json
node scripts/measure-sic-composite-arena-corpus.mjs seal reserve.json population.json
node scripts/measure-sic-composite-arena-corpus.mjs replay reference.json reserve.json 369f4dafd971cf0ebdf1dd2bbf2d7ece60f3ddb1
node scripts/measure-sic-composite-arena-corpus.mjs replay candidate.json reserve.json 443108f7a19c8454a361ca610c36b6ff7d838dab
```
