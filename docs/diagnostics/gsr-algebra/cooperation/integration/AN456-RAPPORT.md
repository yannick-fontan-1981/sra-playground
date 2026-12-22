# AN445–456 · Quelles différences entre situations changent une prévision ?

**Le transfert améliore les deux séries réservées. Le joueur reste en observation.** Face à la répétition locale L, le sélecteur S gagne 53 puis 54 prévisions exactes. Une famille régresse dans la première série. Le crédit par groupe indépendant reste moins convaincant que les relations perceptives elles-mêmes.

[Résultats par jeu, niveau et groupe](AN456.json) · [Exemples et retraits](AN450.json) · [Modèles](AN448.json) · [Reprise](#reprise)

## AN445–447 · Comparer des situations

[Première campagne](AN445.json) et [réplication](AN446.json) enregistrées au commit `4fca4442fabe592c65fab62a240405fc1796a427`. Le modèle et son seuil ont été figés au commit `1b1da348f773d6a9fd7dd4400d6554ca305a160b` avant de calculer les scores. Deux trajectoires par jeu depuis le niveau 1, commandes échantillonnées jusqu’à 40 gestes. Les 10 754 actions ont produit 85 466 positions brutes. Après exclusion des préfixes des archives précédentes et des observations répétées, les 137 jeux sont mesurables dans les deux séries. Ce sont des univers déjà connus.

Le [comparateur](../../../../../src/gsa/situation-difference.mjs) reprend les pistes de MotionTree et les composants Logos. Pour une commande déjà tentée sur le même objet, il examine ses trois dernières exécutions dans les 32 gestes précédents. Il compare la place, l’entourage, les deux zones d’arrivée projetées, le mouvement précédent et l’ordre des actions. Les régions sont alignées sur l’objet. Un changement à distance n’interdit donc plus le rappel. L’effet proposé vient d’une expérience locale. **Ce qui passe entre univers est le critère pour reconnaître une expérience pertinente.**

L est le témoin AN444. E conserve aussi la première exposition même si elle était trop précoce pour être notée. Si deux effets déjà observés contredisent une même scène, le rappel exact est suspendu. L’association et la prévision précèdent les mises à jour du geste. On ne note que les déplacements dont le suivi est lisible. Aucun conflit exact rencontré sur ces deux campagnes courtes. La suspension est étudiée séparément en AN451.

## AN448–450 · Tester la pertinence causale

Le [sélecteur](../../../../../src/gsa/contrast-transfer.mjs) apprend sur quatre campagnes historiques de développement, soit 48 groupes. Le score des jeux de développement utilise deux panneaux disjoints. Les 35 jeux réservés, répartis en 32 groupes, sont absents de l’apprentissage. Aucun nom de jeu ou de niveau ne figure dans une condition.

Les 2 689 comparaisons historiques sans réponse exacte disponible servent à apprendre un arbre de profondeur quatre par AN402. Un préfixe commande une unité de poids à répartir entre composants et alternatives. Pour une branche, chaque événement reçoit la correction moyenne face à L, comprise entre −1 et 1. Par groupe, la somme est divisée par le nombre d’événements augmenté de deux. Les groupes reçoivent ensuite le même poids, avec deux groupes neutres de régularisation. S exige au moins trois groupes favorables, une majorité favorable et une moyenne régularisée d’au moins 0,20 même après retrait du meilleur groupe. Ce seuil expérimental a été choisi sur le développement pour limiter les pertes.

**THER, niveau 1, premier essai, geste 24.** L prévoit [0, 0]. L’objet a changé de place depuis le geste 19. Son voisinage immédiat et les régions correspondant aux deux déplacements possibles ont conservé leur aspect relatif. S reprend [−14, 0], qui est bien le résultat. Réapprendre sans le groupe 66 rend [0, 0]. Au geste 20 de la réplication, la même relation corrige dans le sens inverse. Ces retraits mesurent un effet sur le raisonnement du moteur. Ils ne prouvent pas une cause physique dans le jeu.

| Information retirée avant réapprentissage | Perte nette en AN445 | Perte nette en AN446 |
|---|---:|---:|
| Position identique | 17 | 22 |
| Voisinage immédiat identique | 18 | 17 |
| Zone d’arrivée de l’alternative inchangée | 10 | 8 |
| Groupe source 66 | 16 | 24 |

Les retraits ne s’additionnent pas. Le groupe 66 réunit 26 jeux. [Le reçu AN450](AN450.json) fournit un exemple par préfixe discriminant et les retraits qui modifient son choix. Les [traces complètes](AN456.gz) conservent les différentes réponses. Les diagnostics sur ESCT et SS21 sont neutres dans les deux séries. GIGO perd deux prévisions en AN445 et reste neutre en AN446.

## AN451–453 · Quand une scène identique cache un changement

[Diagnostic rétrospectif SS11](AN451.json). Avec les mêmes observation et commande, 78 exemples contiennent des effets contradictoires. Le [modèle conditionnel](../../../../../src/gsa/hidden-contrast.mjs) suspend la copie et garde 23 explications compatibles. Sur les 75 reprises AN426, 53 ne retrouvent pas la scène. Dans les 22 cas comparables, les modèles s’accordent sur les 22 effets exacts. La copie du premier effet en obtient dix. Cette épreuve historique reste séparée des deux campagnes prospectives.

[Nouvelle intervention](AN453.json). Répéter un aller-retour visible avant le geste cible décale la fenêtre sans changer la scène finale. Sur 22 reprises, deux échouent au retour et 20 conservent une ancre distincte pendant 16 cycles. Les 20 prévisions terminales des deux fenêtres de 32 changements divergent. La somme hors pointage en réussit huit, l’inverse de la somme des pointages aucune. Deux états mis à jour sans oublier la valeur accumulée en réussissent chacun 20. Les 320 répétitions intermédiaires restent corrélées.

L’ambiguïté persiste pour les deux états sans oubli. Sur les 22 historiques comparables, la somme hors pointage U et celle des pointages P vérifient U + P = [12, 3]. Donc U + [−12, −3] = −P. Les cycles fermés préservent cette identité. Il faudra changer la référence initiale ou suivre séparément les contributions de plusieurs objets. Le mécanisme de mémoire persistante a été proposé pour ce banc. Son invention autonome et son utilisation générale restent ouvertes.

## AN454–456 · Qualification

Chaque cellule compte les prévisions exactes, avec les mouvements exacts entre parenthèses.

| Variante sur les jeux réservés | AN445 sur 10 289 positions | AN446 sur 10 243 positions |
|---|---:|---:|
| B local | 9 933 (369) | 9 912 (360) |
| Bord | 9 931 (372) | 9 872 (340) |
| L répétition locale | 9 957 (391) | 9 928 (369) |
| Y ancienne combinaison AN444 | 9 957 (391) | 9 927 (368) |
| E rappel exact étendu | 9 963 (395) | 9 937 (378) |
| K même position | 9 997 (421) | 9 958 (404) |
| U crédit brut avec seuil | 10 012 (439) | 9 978 (424) |
| S sélection par groupes | **10 010 (435)** | **9 982 (420)** |
| Relations permutées | 9 991 (414) | 9 960 (393) |

- S contre L gagne 53 puis 54 positions, avec des intervalles descriptifs à 95 % de [19, 98] et [25, 90] sur 2 000 rééchantillonnages de groupes. 11 puis 12 groupes progressent. SWCH perd une position dans le groupe 72. HDL3 en perd trois dans un groupe globalement gagnant.
- S contre E isole le transfert au-delà de la mémoire étendue. Les 129 corrections et 37 pertes donnent +92 sur 189 modifications, réparties sur 116 préfixes. En moyennant les effets par préfixe, le gain cumulé vaut 24,6 puis 24,17. On ne peut pas compter chaque composant comme une expérience indépendante.
- S contre U donne −2 puis +4 sur les jeux réservés et −28 puis −19 sur tout le panel. Ce contrôle ne justifie pas encore la pondération stricte par groupe.
- Sur 83 233 positions et 137 jeux, S obtient 81 547 réponses exactes contre 81 249 pour L. Les 358 corrections et 60 pertes donnent +298, dont +280 mouvements. Les branches apprises changent effectivement le choix face à E dans 52 jeux distincts. Les gains de développement ne valent pas confirmation indépendante.

Les gains dépassent L et le bord dans les deux séries. Le critère de non-régression échoue dans la première. Aucun objectif natif ouvert n’a été amélioré par une action choisie sur ces preuves. Pas de conduite active, victoire attribuée, fusion sur main ou déploiement.

## Reprise

Node 24 dans ce répertoire. Sans écriture, les scripts comparent les empreintes et reçus. Les 346 tests du répertoire passent.

```text
node an445.mjs
node an447.mjs
node an448.mjs
node an451.mjs
node an453.mjs
node an349-capture.mjs --an445
node an352.mjs --an445
node an399.mjs --an445
node an438.mjs --an445
node an349-capture.mjs --an446
node an352.mjs --an446
node an399.mjs --an446
node an438.mjs --an446
node an447.mjs --confirm
node an456.mjs
node an450.mjs
node --test --test-concurrency=2 "*.test.mjs"
```

> Reprendre feat/gsa-world-models après vérification des AGENTS.md et de la tête distante. Lire AN456-RAPPORT.md. AN457–459, apprendre quand arbitrer entre S, U et le rappel exact, en étudiant les pertes sur SWCH, HDL3, LKEY et GIGO. AN460–462, inventer des repères indépendants et confronter les mémoires persistantes quand la somme globale change. AN463–465, transférer une hypothèse d’effet même lorsque le geste manque dans l’historique local. AN466–468, comparer aux témoins figés sur de nouvelles trajectoires des 137 jeux. Conserver la non-régression par famille et exiger une expérience utile à un objectif natif avant toute activation. Aucune règle par jeu, décision SIC, fusion ou publication.
