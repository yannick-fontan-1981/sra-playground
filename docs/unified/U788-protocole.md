# U788a · Garder un passage praticable pour accéder à un moyen déplaçable

[Origine de la question](distillation/SS07.md) · [Relation commune](../../src/gsa/knowledge/common/crossing-realization.mjs) · [Générateur C](../../scripts/unified/passage-draw.mjs) · [Lecteur](../../scripts/unified/passage-reader.mjs) · [Monde indépendant](../../scripts/unified/passage-world.mjs)

## Hypothèse et portée

Dans SS07, le manque de sol disponible a conduit à chercher une opération capable de franchir l'intervalle, puis à placer son moyen. Sur une autre géométrie, cette décomposition devrait faire gagner des problèmes à budget de développement réduit face à la recherche jointe, surtout si une fonction de passage doit rester disponible jusque-là. Quand le moyen est immobilisé, l'inversion géométrique risque de proposer un sous-but sans réalisation. Évaluer ce coût même en cas d'abstention correcte. Distinguer une économie de recherche et une acquisition durable.

Le test porte sur **la construction du projet à partir de faits symboliques**. Le lecteur reçoit une image schématique et, explicitement, les sites, les matériaux, les participants, le rôle suggéré par le marquage, la liaison visible entre appui et traversée éventuelle, l'orientation de la réflexion et la loi de poussée. Cette expérience ne mesure ni le décodage de pixels ni la découverte de cette loi. La demande est formée par `agenda`. La distance à couvrir, la possibilité d'une autre opération, la fonction à préserver, la position voulue du moyen et le trajet sont à construire. Aucun plan, score ou moyen préféré n'est donné. La lecture n'emprunte aucune mémoire d'une partie native.

## Gel avant tirage

La révision publiée contenant ce texte détermine le tirage unique. Vingt bases par strate. Une vue canonique et une rotation de 90, 180 ou 270 degrés par base. Regrouper par base et indiquer les désaccords entre vues. Écarter les répétitions des six exemples conçus pour vérifier le banc et les doublons avant essai. Les rectangles de développement de U784 n'ont pas cette séparation intérieure. La loi et le principe du passage restent connus. La nouveauté porte sur les configurations. Aucun choix de problème fondé sur son résultat.

| Strate | Intervention sur la structure |
|---|---|
| displace | Le moyen est initialement en retrait de la position de contact utile. |
| fill | Le contact commande un passage depuis la rive lointaine. La charge peut devenir du sol. |
| hold | Un contact local commande deux unités de traversée. Une charge est disponible. |
| stationary | La position de départ du moyen offre déjà une correspondance. |
| detour | Une autre ouverture rend potentiellement inutile le maintien du contact. |
| pinned | Le moyen est en retrait et une butée empêche sa poussée directe. |

La largeur des régions et de l'intervalle, les positions, les ouvertures, les distances et une obstruction varient. Une base éventuellement impossible reste inscrite. La recherche indépendante en largeur intervient après les décisions. Elle s'arrête au premier succès, à épuisement des 48 gestes ou après 110 000 développements, avec verdict indéterminé dans ce dernier cas. Refaire cette recherche en interdisant physiquement toute modification de la position du moyen. La première occasion donnant une solution, ses retours et son coût sont conservés même si la stratégie est sous-optimale.

## Conditions comparées

Un seul projet ouvert, 48 commandes maximum. Chaque essai repart avec sa propre mémoire vide. Chaque bras et chaque budget ont leur processus. Empreinte des 189 modules scellés de U786b contrôlée avant exécution. Aucun lien persistant ni publication. Le compteur du lecteur est limité à 32 branches, huit recherches, 12 288 tests. Deux enveloppes appariées de 2 400 développements et 24 000 arêtes, puis 60 000 et 300 000. Contraintes vérifiées avec le reçu de U784. La série ordinaire inverse l'ordre des bras.

| Condition | Ce qui reste accessible |
|---|---|
| composed | Placement déduit et maintien des accès nécessaires au projet. |
| fixed | Retrait du déplacement dans l'inversion. La recherche libre peut encore le réaliser. |
| released | Retrait de l'analyse des appuis préalables de cette inversion. |
| both | Les deux retraits ensemble. |
| shadow | Construction payée et résultat ignoré avant la recherche libre. |
| prior | Même recherche libre, sans ce calcul supplémentaire. |
| walking | Sans opération de réflexion. |
| direct | Déductions locales avec mêmes hypothèses et même ordonnancement. L'itinéraire reste le même code. |

Critère principal, bases dont **les deux** présentations sont résolues et rejouées par le moteur indépendant. Publier aussi le résultat par vue, le nombre de désaccords, l'abstention, les erreurs de projection, les gestes, le coût et les statuts de faisabilité. Comparaisons appariées contre `prior`, `shadow` et `direct`. Interaction égale au résultat complet moins `fixed` moins `released` plus `both`. Relever les cas exclusifs et les pertes. Une interaction ne fixe pas la cause physique. Le retrait du droit de déplacer dans le modèle est distinct de l'immobilisation réelle par l'examinateur.

Toute incohérence du banc sera consignée avant correction et le tirage restera exposé. Aucun parcours du jury, nouvelle transformation native ou nouvelle mise en mémoire. Commandes du banc en Node 24, depuis la révision de gel dans une copie propre.

```sh
node --test tests/unified/common-passage.test.mjs
node scripts/unified/passage-trials.mjs ../u-lab/U788-passage.json.gz $(git rev-parse HEAD)
```