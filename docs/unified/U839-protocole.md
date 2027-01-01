# U839a2 · Du changement visible à la prochaine possibilité d’action

[Mandat G](GSA-generation-autonome-sous-budget.md) · [Mesures G3](U835-resultats.md) · [M sans R](U837-resultats.md) · [Matrice passive](U838-matrice.md)

## Développement, essais exploratoires et hypothèse

Une différence observée fournit parfois un nouveau lieu où l’opération devient applicable. On teste le passage d’une mesure au **réemploi de la relation**. L’hypothèse pour G3 est qu’une relation suivie sur plusieurs images peut donner un crédit sur au moins deux départs de structures différentes, sans nouvelle bibliothèque d’exemples. Les vingt historiques silencieux de B correspondent à 126 niveaux. Les vingt autres contrôlent les interférences. Les mêmes 40 ouvertures A+B sont toujours utilisées depuis le départ public. Aucun changement de droits ni de budgets.

Des essais de développement sur les premières observations de G3 puis sur les nouvelles trajectoires ont servi à écrire cette politique. Ils donnent trois crédits locaux, LS19 en 5 gestes, LS20 en 17 et MEMO en 10. Les premières versions ne trouvaient que le premier. La portée de cette expérience est la reproduction avec le même programme et l’attribution des différences. Aucun gain indépendant. La politique de base est celle de U835b, donc la partie physique conserve la préparation fournie de U833. Le nouveau générateur M de U837 et les questions de R restent inactifs. La lecture des ouvertures et les observations de U838 ont orienté le code. Les hypothèses de continuité géométrique et de rôle sont fournies en tant que possibilités.

## Fonction commune et limites

- [Observation](../../src/gsa/knowledge/common/effect-thread.mjs). Au retour d’une commande, rechercher la réapparition unique d’un motif ailleurs. Regrouper les composants adjacents de même déplacement. Pour un espace parcouru, relever ce que découvre leur départ. Une source hétérogène suspend cette interprétation. Pour un contrôle déplacé, comparer la position relative du contact à celle du nouveau support.
- [Rôle](../../src/gsa/knowledge/common/carried-role.mjs). Rechercher si l’intérieur du repère provient de l’extérieur à l’image précédente. Plusieurs traits de même couleur et même décalage comptent comme une seule origine. Quand le repère disparaît, deux exemples antérieurs et un unique candidat mesurable permettent de proposer une substitution. La disparition dément la projection initiale. Le remplacement n’est pas en lui-même un crédit.
- [Recherche](../../src/gsa/knowledge/common/effect-itinerary.mjs). Le déplacement mesuré donne une échelle provisoire. Développer la surface comparable et rechercher les contacts avec un contenu différent. Les frontières mixtes, le centre et la longueur sont des indices programmés. Garder au plus huit candidats, signaler une coupure et limiter les projets partageant un premier geste. Cet écrêtage peut écarter une solution. Une recherche interrompue ne prouve aucune impossibilité.
- [Application](../../src/gsa/knowledge/common/effect-uses.mjs). Une obligation d’application et une prévision à une image sont calculées avant le choix. L’effet attendu ne préjuge pas de la fonction de victoire. Chaque chemin repris est vérifié depuis l’image nouvelle. Une arête refusée est marquée dans sa position d’origine. Le lecteur d’application est déterminé par cette représentation, pas découvert par composition de méthodes. Ce point reste à éprouver avec M et R.

Les sondes initiales de U835 gardent leur coût. Une première application du moyen ou du substitut compte comme enquête et sonde. Chaque nouveau contact, direction non essayée ou nouvelle sollicitation de marque compte comme sonde. Les pas intermédiaires prédits d’une direction déjà éprouvée sur le chemin d’un contact sont des gestes de trajet. Toute image est relue, toutes les applications sont imputées au jeu. Les recherches de voisinage utilisent le budget commun, un développement par état, les comparaisons et l’inspection des empreintes. Les plafonds restent de 32 branches, 8 recherches, 60 000 développements, 300 000 transitions, 4 enquêtes, 12 sondes et 12 288 vérifications. Le contrôle pessimiste impute chaque application aux deux compteurs de mesure.

## Interventions gelées

| Conditions | Différence |
|---|---|
| model, prior, absent | Programme proposé, deux sondes historiques, ou attente d’un opérateur établi |
| bothoff, ordinary, uniform, model | Croisement de la substitution et de la priorité au contenu central. Aucune, centre seul, substitution seule, les deux |
| loose | Accepter une correspondance visuelle unique sans avoir constaté la relation auparavant |
| reticle, fixed | Cliquer au centre actuel ou conserver le point initial au lieu de transférer la position relative |
| single | Retirer les parties adjacentes du corps suivi |
| insistent, noresume | Ignorer le refus d’une direction en un lieu, ou recalculer le trajet au lieu d’en vérifier le suffixe |
| probes | Facturer chaque emploi du moyen comme enquête et sonde |
| withheld, masked | Calcul et prévision conservés. Interdire le premier emploi de la relation ou seulement celui d’un substitut |
| direct, permuted | Même calcul sans consultation de l’atlas ou présentation permutée et répétée des faits |

Comparer les bilans et les premières divergences sur les 40 parcours, les retraits à calcul conservé, les coûts, le premier crédit et les pertes. Distinguer apprentissage local, convention codée et capacité supplémentaire due à la mémoire. Le contrôle à plat doit rester visible lorsque son score est identique. Le résultat passif n’est pas ajouté à ces scores.

## Exécution

La première commande U839a a été refusée avant tout départ, car les étiquettes du banc n’acceptent que des minuscules. U839a2 corrige uniquement la casse de deux étiquettes et de la commande. Les paramètres et le moteur restent identiques.

Node 24, copie détachée propre du gel et dossier neuf. 106 tests ciblés passés. Aucun lancement D ou confirmation. H, U447z, le défaut, AC en pause et le site restent inchangés.

```sh
node --test tests/unified/common-effect-reuse.test.mjs
node scripts/unified/reuse-study.mjs ../u-lab/U839-matrix model,prior,absent,bothoff,ordinary,uniform,loose,reticle,fixed,single,insistent,noresume,probes,withheld,masked,direct,permuted 4
```
