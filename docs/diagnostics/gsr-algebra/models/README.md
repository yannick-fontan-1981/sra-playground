# Modèles explicatifs concurrents · bilan M01 à M06

[Tableau de progression des capacités et stratégie proposée](../PILOTAGE.md)

16 décembre 2026 · Référence `fd0087142` · Première version `510811c81` · Priorité corrigée `afc73184d` · Projection `f4042d96f` · Ordre des simulations `1d3920ea4` · Mémoire de la sélection `ad7670a48`

**Un nouveau niveau gagné.** [SS12, La Colonne en Marche](M06.md) passe de 0 crédit après 240 commandes à **1 crédit en 77 commandes**. Le lecteur local confirme le passage au niveau 2 après 27 plans. [Résultat affiché](ss12-resultat.png)

**Périmètre du contrôle.** Le contrat local couvre 202 niveaux déjà protégés et le nouveau niveau de SS12. Les 32 jeux repartent de leur niveau 1. Le moteur émet 9 302 commandes, dont 5 305 prolongent un plan en cours. La campagne complète du catalogue n’a pas été relancée.

Avec les commandes permutées, la recherche initiale dépensait les 240 commandes sans gagner. Départager les chemins par la direction observée fait aboutir cette variante en 88 gestes. Elle sert de contrôle sur le même niveau.

L’audit et les lots M02 à M05 ont d’abord isolé sept rôles sur huit, sans victoire supplémentaire. Le gain survient quand SIC peut préparer l’essai d’un effet encore hypothétique puis réviser sa prévision sans perdre les compétences acquises. En désactivant cette seule révision, les neuf premiers gestes et images restent identiques, puis le moteur échoue à nouveau en 240 commandes.

## Ce qui a changé dans le moteur

| Lot | Question traitée | Résultat et limite |
|---|---|---|
| [M01 · Audit](M01.md) | Avions-nous déjà des modèles concurrents ? | Oui. Sur 115 retours de mouvement de trois grilles, 41 convoquent plusieurs rôles, 19 conduisent à des prédictions distinctes et 11 de ces 19 laissent une seule possibilité. Sur cinq autres grilles en échec, le comparateur n’était jamais sollicité. |
| [M02 · Lecture](M02.md) | Peut-on examiner une scène inconnue ? | Le lecteur de passages peut partir de la seule scène publique lorsqu’elle est lisible. Il n’importe alors aucune certitude sur les rôles. Une observation illisible laisse le doute ouvert. |
| [M03 · Expérience](M03.md) | Peut-on aller chercher une situation où les lois divergent ? | Oui. Une préparation commune de quatre gestes au plus peut précéder un test. Le choix tient compte du coût, des acquis et du nombre minimal de rôles que le retour permet d’écarter. |
| [M04 · Décision et révision](M04.md) | Que faire quand un essai ne suffit pas ou que toutes les lois se trompent ? | En laboratoire, une expérience partielle permet de continuer l’enquête. Reconstruire les hypothèses après contradiction apporte 32 réussites sur 1 152 essais à stratégie de déplacement identique. |
| [M05 · Mémoire cachée](M05.md) | Et si le même geste produit parfois un effet différent ? | L’algèbre peut retrouver quel type d’événement incrémente un compteur, sa période et sa phase. Le choix automatique de ce modèle dans les jeux du catalogue reste à établir. |
| [M06 · Projection](M06.md) | Comment tester un effet inconnu quand il faut d’abord se déplacer ? | Simuler une hypothèse de transfert, préparer ses conditions, puis vérifier le retour. SS12 L1 terminé en 77 gestes. |

L’audit a orienté la suite vers la lecture des scènes et le choix des expériences. On a réutilisé le comparateur de rôles, la lecture des passages, les historiques périodiques, l’arbitrage des prédictions et le laboratoire de lois existants. Les nouveaux choix ne dépendent ni du code du jeu ni du numéro de niveau.

## État avant M06 · distinguer les rôles sur grille

Même départ au niveau 1, mode SIC, plafond de 240 commandes. Dans le [contrôle](reader-only.json), on conserve le nouveau lecteur et on désactive uniquement la recherche de désaccord. Il isole **0 rôle sur 8**. [Avec la recherche](m03.json), le bilan devient le suivant.

| Jeu | Ce que SIC déduit | Ce qui a été prédit ensuite | Niveau réussi |
|---|---|---|---|
| SS12 | Poussée au geste 5. Deux explications restent possibles pour l’autre acteur. | Pas de nouvelle vérification exploitable | Non |
| SS17 | Traction au geste 4, poussée au 11, échange au 16 | 3/3 déplacements de l’acteur, compatibles aussi avec la marche | Non |
| SS20 | Déplacement collectif au geste 2, traction au 4, poussée au 15 | 8/8 changements impliquant les objets | Non |

Les [11 prévisions ultérieures](m03-later.json) ne couvrent que **deux** rôles. Identifier le dernier candidat d’une liste finie laisse toujours la possibilité qu’il manque la bonne loi dans la liste. Les cinq témoins SS13, SS15, SS18, HDLE et PRSM conservent exactement les mêmes suites de commandes et d’images qu’avant M01.

**Exemple concret de limite sur SS17.** Une porte s’ouvre au contact d’une nouvelle plaque tandis qu’une première plaque est déjà occupée. Le nouveau contact suffit-il, ou faut-il maintenir les deux ? Les deux théories expliquent l’ouverture. Si le plan doit libérer la première plaque, il vaut la peine de les départager. Si le trajet peut maintenir les deux, cette expérience peut coûter des gestes sans rapprocher du but.

**Quand une enquête coûte trop cher.** Sur SS06, le premier essai peut laisser cinq explications sur sept. Il retarde de sept gestes les deux premières poussées et enfreint le contrat de continuité, bien que le niveau soit gagné. Pour prendre la priorité au départ, l’enquête doit maintenant garantir un progrès commun vers le but ou réduire au moins de moitié les possibilités. Le moteur retrouve [les 36 commandes d’origine](ss06.json), avec les premières poussées aux gestes 8 et 14. Les seuils du contrat restent inchangés.

**Pourquoi mémoriser le passé ?** Aux gestes 49 et 56 de SS20, l’observation publique coïncide au numéro du tour près. Un même clic donne deux images différentes. Dans les deux cas, le clic rétablit l’image antérieure, différente d’un essai à l’autre. C’est le seul désaccord observé sur 46 répétitions. En ajoutant l’image précédente à la description, il reste 31 répétitions comparables et aucun désaccord. [Ce cas réel](M03.md#ss20-et-la-mémoire-courte) motive un test de mémoire courte. Il ne démontre pas l’existence d’un compteur.

## Où l’algèbre apporte un gain mesuré

- **Lois puis labyrinthe.** Quand les commandes disponibles empêchent de tout découvrir en un geste, le laboratoire passe de 48 à 144 réussites sur 144 lois. Prendre le premier désaccord disponible donne les mêmes parcours. Ce résultat justifie les essais partiels, sans établir la supériorité du calcul de tout l’arbre de décisions.
- **Essais qui déplacent aussi le joueur.** Sur les mêmes 144 lois et huit destinations, privilégier l’information réussit 720 fois, la distance 912 fois et la distance avec révision après contradiction 944 fois. Exiger un trajet garanti sous toutes les hypothèses, même avec révision, réussit 896 fois. La stratégie la plus simple avec révision reste en tête à égalité. [Mesures M04](m04.json)
- **Compteurs cachés.** Sur une première série, la profondeur de sept gestes a été choisie après examen des échecs. On l’a ensuite figée pour cinq nouvelles séries portant sur les mêmes 165 mécanismes. Parmi 825 essais, 804 se résolvent directement et les 21 autres demandent au total 69 gestes. Sur 39 600 prévisions ultérieures, l’enquête obtient 39 600 réponses correctes contre 39 507 en masquant ses retours à gestes identiques. Le gain attribuable aux réponses de l’expérience est de **93 prévisions**. [Réplications M05](replications.json)
- **Contrôle dans un vrai jeu.** Sur le signal d’énergie de RLAI, l’ancienne et la nouvelle méthode prédisent chacune 24 retours sur 24 après huit observations. Cette mesure directe du moteur de jeu ne valide aucun niveau.

### Pourquoi cinq gestes qui ne disent rien peuvent être utiles

Dans un essai de M05, trois lois prévoient une impulsion tous les six événements pertinents. Elles divergent sur les propriétés qui rendent un événement pertinent. Cinq gestes font avancer les trois compteurs ensemble, sans les départager. Le sixième ne fait avancer que le premier compteur. L’impulsion observée désigne la première loi. En cas de silence, un septième geste aurait séparé les deux autres. Le plan préparait les deux issues, six gestes ont suffi dans la partie observée.

## Suite après M06

**Relier chaque expérience à une destination.** Sur SS12, l’ancien planificateur peut terminer le parcours quand la préparation est suffisante. Au niveau 2, réutiliser la mémoire d’une sélection infructueuse supprime les 84 allers-retours qui concluaient la partie. Vingt essais de contact deviennent possibles après la divergence. Six changent le motif observé. Aucun crédit supplémentaire. Il faut maintenant mesurer quels effets rendent réalisable un trajet jusque-là impossible.

## Vérifications

- Compilation TypeScript réussie. Les bancs reproductibles M04 et M05 concordent avec les fichiers versionnés via `node docs/diagnostics/gsr-algebra/models/verify.mjs` sous Node 24. Les protocoles des parties natives figurent dans [M01](M01.md) et [M03](M03.md).
- Après la correction de priorité, les huit parcours M03, leurs prévisions ultérieures et le diagnostic des répétitions reproduisent exactement les données versionnées. Le contrôle en navigateur de SS06 affiche le niveau 2 après 36 commandes.
- Sur la sélection étendue, 444 tests sur 447 passent. Les trois échecs portant sur la formulation des jauges F41 et A43 dans [ce fichier](../../../../tests/sic-periodic-profile-explanation.test.ts) étaient déjà reproductibles sur la base avant M01. Ils restent ouverts. Le test d’annulation d’un déplacement utilise maintenant le contexte exigé par le moteur.
- Les [neuf parcours locaux](interface.json) ont été vérifiés dans le navigateur. Le [contrôle de continuité SIC](continuite.json) valide 203 niveaux sur 32 jeux, dont le nouveau niveau de SS12. Les quatre contrôles d’archives ont réussi après restauration de fichiers SMLP manquants dans la copie locale. Cette branche de travail n’est ni intégrée à `main` ni publiée sur le site hébergé.
