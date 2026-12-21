# AN349–396 · Lois de déplacement et mémoire entre univers

**Décision AN396.** Conserver le nouveau moteur en observation. La synthèse locale trouve une loi cumulative utile sur une situation de SS11. Les modèles rappelés entre univers dégradent les prévisions de mouvement. Le pilote de résolution reste inchangé. Le dernier repère AN228c de 147/923 n’est pas une mesure de cette campagne.

[Protocole](AN349.json) · [Modèles persistés](AN357.json) · [Rejeu historique](AN375.json) · [Nouvelle campagne](AN396.json) · [Expérience SS11](AN396-triples.json) · [Reprise](#reprise)

## Résultat de qualification AN394–396

137 jeux et 80 groupes. La [capture indépendante](an349-capture.mjs) part du niveau 1 avec un tirage déterministe parmi les commandes disponibles de 1 à 6, quelques réutilisations du pointeur et au plus 40 actions par jeu. Les 5 406 actions sont des sondages du monde. Les deux captures donnent la même empreinte. Aucune restauration en cours de trajectoire. Les 137 jeux avaient déjà été étudiés. Il s’agit de trajectoires nouvelles dans des familles connues.

43 027 réponses de composants à signature unique ont un précédent comparable et un retour lisible. Après retrait des répétitions locales et des préfixes déjà présents dans les réponses de l’archive historique, il reste 42 405 positions dans 137 jeux. L’empreinte du préfixe porte sur les trois gestes précédents au plus, la commande en attente et les grilles visibles correspondantes. Une position est une occasion de prévision. Plusieurs positions peuvent provenir du même geste.

**Épreuve principale.** 10 718 positions, dont 623 mouvements réels, sur les 35 jeux de validation et de confirmation. Le générateur ne reçoit ni code du jeu ni niveau. Les 102 jeux de développement sont les seules sources du rappel. Le groupe de la cible est exclu avant tout classement des lois. Les retours sont révélés seulement après les prévisions des composants du tour. Les [résultats](AN396.json) contiennent le détail par jeu, groupe et niveau, les abstentions de suivi dans les [mesures](AN352-fresh.json), les exemples de changements et les empreintes de prévisions.

| Variante sur la réserve fraîche | Exactes | Exactes si mouvement | Écart total en cases |
|---|---:|---:|---:|
| A · Révision locale AN348 sans nouveau concept | 10 329 | 341 | 5 141 |
| B · A et synthèse locale | 10 332 | 348 | 5 069 |
| C · A et rappel des réponses élémentaires | 10 236 | 208 | 5 647 |
| D · Synthèse et rappel des lois par l’arbre | 10 210 | 209 | 6 731 |
| E · Même mémoire parcourue à plat | 10 210 | 209 | 6 731 |
| P · Rôles permutés | 10 202 | 187 | 6 760 |
| F · Rappel conditionné à un succès local discriminant | 10 325 | 340 | 5 090 |

F est une variante exploratoire ajoutée après le rejeu historique, avant la notation des nouvelles parties. La référence de bord simple obtient 10 332 positions exactes et 362 mouvements exacts. Le petit avantage de B sur A ne surpasse donc pas le meilleur témoin simple. Sur les 137 jeux, développement inclus et préfixes filtrés, B gagne 21 positions et 37 mouvements sur A. D perd 275 positions et 293 mouvements.

**Attribution.** Sur la réserve fraîche, B − A vaut +3, D − C vaut −26, C − A vaut −93 et D − B vaut −122. L’interaction vaut −29. D par rapport à B corrige 35 réponses et en détériore 157. Sur les 32 groupes réservés, D face à A en améliore quatre et en dégrade treize. Parmi les jeux, REGN gagne 11 positions, THER en perd 34, KEYD 14 et FUIT 12. D gagne huit positions sur la permutation des rôles. Une mauvaise analogie n’est donc pas le seul problème. Même le rappel des réponses élémentaires C favorise des réponses stationnaires erronées.

La recherche hiérarchique examine 3 954 règles candidates contre 75 702 pour le parcours linéaire sur la réserve fraîche. Les sorties sont identiques et vérifiées à chaque appel. Ce compteur exclut la traversée des clés, le coût de construction et la sérialisation. Il ne mesure ni un facteur de vitesse ni une économie d’actions. Les seuils de mouvement et de bénéfice de la structure ne sont pas atteints. AN395 conditionnait une campagne de résolution active à ces deux seuils et à un bénéfice pour un objectif. Aucune victoire ou solution alternative nouvelle revendiquée.

## AN349–360 · Du diagnostic au premier redémarrage

- **AN349–351.** [Les 11 pertes mobiles](AN351.json) étaient toutes de faux arrêts, avec un seul témoin préservé distinct trouvé sur la même piste et dans le même épisode. Les quatre scènes de SS18 sont rouvertes avec leurs observations et hypothèses. Leur cause reste ouverte. Le [protocole](AN349.json) a été poussé avant entraînement.
- **AN352–354.** [L’adaptateur](../../../../../src/gsa/law-perception.mjs) réutilise les composantes Logos et MotionTree. Il forme les rôles à partir du déplacement individuel, des actions précédentes, du partenaire mobile le plus proche quand il est unique, des bords, du pointeur et des références. [La synthèse](../../../../../src/gsa/vector-laws.mjs) compare 636 expressions de déplacement, sous le plafond de 4 096. L’arithmétique, les rotations, les bornes, les rôles et les conditions de branche sont fournis. Les compositions et leur sélection sur les preuves sont calculées. La recherche n’épuise pas le langage des transformations.
- **AN355–357.** [Le journal](AN357.gz) recense 2 730 observations dynamiques de développement, leurs contextes et les votes sur les expressions. La [reconstruction](../../../../../src/gsa/law-atlas.mjs) exige au moins deux groupes avec soutien positif et un gain net après coût. Elle retient 74 règles, dont 54 hors du trio arrêt, réponse précédente et inertie. Ces 54 entrées incluent des lectures de variables déjà fournies. Elles ne valent pas 54 inventions originales.
- **AN358–360.** Sur un [univers construit](an360.mjs), deux scènes sources fournissent 24 exemples. La loi retenue ajoute à la réponse antérieure du sujet un quart de tour du mouvement du partenaire. Après redémarrage dans un processus distinct, dimensions, couleurs, coordonnées et commande ont changé. [Résultats](AN360.json) sur douze cas, 12 corrects avec rappel, 12 à plat, 0 sans rappel et 1 après permutation. Sur le faux analogue, les 12 premiers essais réfutent la loi et la bloquent dans le contexte cible. La règle source reste accessible. Le rôle demandé et les primitives sont fournis par ce banc. Un premier échec déclenche ici une suspension, sans garantie que le modèle de remplacement est correct.

## AN361–384 · Portée et limites de l’arbre

**AN361–372.** [Mesures](AN372.json) et [simulateur](../../../../../src/gsa/law-simulation.mjs). Sur seize cas construits avec mouvement du partenaire maintenu, les prévisions à 1, 2 et 4 pas obtiennent chacune 16/16 contre 1/16 pour la répétition. La réflexion miroir donne 1/16. Un second modèle réutilise la loi puis soustrait la dérive commune, avec 8/8 sur la seconde moitié du banc. Sans ancre, le changement de repère reste indéterminé. Les cas de fusion, scission et déformation produisent des possibilités concurrentes. La permanence physique n’est pas prouvée. Les signatures réapparues ne sont pas automatiquement réunies.

Le transfert natif est plus difficile. Sur les réponses réservées fraîches avec loi choisie et commande répétée, aux horizons 1, 2 et 4, les résultats sont 89/377, 18/92 et 1/16, contre 182, 26 et 1 pour la répétition. Il s’agit de sous-ensembles conditionnels, y compris les préfixes déjà vus. Une projection hors cadre ne reçoit pas de point. Les dénominateurs et absences par horizon figurent dans AN396.

**AN373–378.** Le [livre de concepts](../../../../../src/gsa/concept-book.mjs) relie sujet, conditions, dépendances, transformations partagées, preuves et contre-exemples. La projection complète contient 195 nœuds, 419 liens et 15 effets distincts. Le journal JSON non compressé mesure 3 174 209 octets. Le retrait d’une preuve suivi de sa restauration, une copie d’événement, le redémarrage et l’inversion des sources donnent les mêmes règles après restauration. Un conflit de provenance ou de version est refusé. [AN384](AN384.json) conserve un exemple où parent et spécialisation divergent sur SWCH et se trompent tous deux. Deux spécialisations modifient les prévisions réservées de cette comparaison directe, aucune ne corrige le parent. La structure commune repose encore sur des types de relations prévus par le concepteur.

**AN379–384.** Les 28 cohérences sont reliées aux questions, rôles et rivales de WorldGraph via les familles existantes. Un exemple CAVA associe des prévisions divergentes à des questions possibles. Les déclenchements et verdicts dénombrés sont ceux d’AN297. Aucune nouvelle activation des 28 enquêtes en partie n’est démontrée. Le rappel conserve le modèle source et isole la contradiction locale. Il reste à mesurer la réadaptation et l’oubli lorsque plusieurs univers modifient durablement la même mémoire. L’exclusion de la cible sert à vérifier le transfert, elle ne mesure pas cet apprentissage continu.

## AN385–393 · Expérience discriminante et décision

**AN385–387.** Le [planificateur contingent](../../../../../src/gsa/contingent-plan.mjs) examine les suites autorisées dans chaque modèle. Dans le [banc contrôlé](AN393.json), une observation puis un choix conditionnel coûtent deux actions au pire contre trois par le trajet commun. Une voie directe d’un pas fait abandonner l’enquête. Une branche sans issue l’exclut. Le premier modèle est construit. Ce gain ne se transpose pas directement à un objectif de victoire ARC 3.

**AN388–390.** Sur SS11 niveau 2, les indices 85 et 136 de la partie historique ont les mêmes six champs publics et le même clic. Les [substitutions](AN388.json) maintiennent le paquet public final dans huit des dix premiers essais. Les vingt horloges courtes ajustées aux traces initiales échouent toutes sur au moins un essai comparable. Les essais repartent chacun du début du jeu et rejouent un préfixe contrôlé. Aucune restauration dans une trajectoire.

La recherche d’un seul retard discriminant parmi les suffixes échangés sélectionne **11 gestes**. Les 19 suffixes comparables l’admettent, et les 11 substitutions isolées comparables aussi. Ce sont des observations exploratoires. [Les 32 essais complémentaires](AN389.json) ont été figés avant l’exécution. Sur [21 retours comparables](AN390.json), l’effet binaire est prédit 21 fois, contre 14 pour la conservation du résultat de départ. Sept paires entièrement appariées changent le résultat dans le sens attendu. Les sept sont issues du même contexte. Les onze retours différents ou inaccessibles restent hors score. La fenêtre de trois gestes a été élargie dans cette expérience séparée après sa réfutation. Les seuils du banc principal ne changent pas.

**AN391–393.** Le [choix d’une intervention](../../../../../src/gsa/history-choice.mjs) utilise les opérations V02, R01, U03 et K03 du catalogue. En rejeu conditionnel, il sélectionne le geste à onze pas parmi trois retards voisins. Remplacer V02 par l’ensemble des modèles rend le choix indécidable. Les trois autres substitutions neutres conservent le choix. L’analyse est rétrospective, la disponibilité des essais vient des contrôles déjà observés. Le [registre](AN393.json) rapproche les ports des 443 contrats et répertorie 57 modules. Les quatre appels utilisent des requêtes finies. Une correspondance de ports n’établit pas un raccordement joueur. Les opérations non appelées restent non qualifiées par ce banc. Les C12, C18 et C25 gardent les limites d’attribution d’AN341.

### Contre-épreuves supplémentaires sur SS11

1. Avec [16 substitutions différentes](AN396-counterexamples.json), douze retours sont comparables. Un troisième déplacement apparaît. Le meilleur prédicat binaire atteint 11/12, comme le choix constant de la classe la plus fréquente. La nature du geste ne suffit pas.
2. Sur [40 propositions à deux changements](AN396-vector.json), treize auraient été redondantes, quinze changent la scène et douze sont évaluables. L’effet du premier déplacement seul atteint 9/12. Additionner les deux atteint 12/12. Ce résultat sert à construire la famille de modèles suivante.
3. [L’algèbre](../../../../../src/gsa/event-accumulation.mjs) ajuste un état vectoriel sur ces douze cas. La constante vient des cas sans déplacement observé. Parmi 36 transitions, une seule donne 12/12. Le schéma d’accumulation, le début de la fenêtre et les mesures sont fournis. L’opérateur de mise à jour est sélectionné par le moteur. Le [programme et les suites à tester](AN396-accumulator.json) ont été enregistrés avant la nouvelle expérience, au commit `3b8bb5d`.
4. Sur [40 essais à trois commandes](AN396-triples.json), treize retrouvent le paquet public de référence avant le clic. La prévision du déplacement final est exacte dans les treize cas, contre 6 pour la constante, 4 pour le premier geste seul et 6 pour le dernier seul. Douze cas proviennent du même contexte. Deux résultats finaux distincts. Les 27 autres essais ne démontrent rien sur la loi conditionnelle. Le taux de réussite comparable ne doit pas être confondu avec la couverture de l’expérience.

Pour les gestes modifiés de cette expérience, si $d_i$ désigne le déplacement isolé au geste $i$ et si la scène de référence est retrouvée avant le clic, le modèle ajusté est

$$z_0=(0,0),\quad z_{i+1}=z_i+d_i,\qquad \widehat{d}_{clic}=(-12,-3)+z_n.$$

Par exemple, les variations $(-2,0)$, $(0,0)$ et $(1,1)$ prédisent $(-13,-2)$, qui est observé. L’absence de variation n’est retenue que sur grille inchangée. Un déplacement ambigu impose une abstention. La mesure concerne la seule signature mobile retrouvée à chaque étape. Le résultat ne prouve ni la conservation de son identité physique ni une variable interne précise. Cette loi reste une hypothèse locale. Elle ne détermine pas à elle seule si l’on retrouvera la scène requise.

## Vérification

Node 24, PowerShell, moteurs et dépendances embarquées présents. Les scripts comparent les résultats recalculés aux reçus archivés. La capture des nouvelles trajectoires peut être omise pour rejouer les archives seules. Ne pas ajouter `--write` aux vérifications.

```powershell
$lab = 'docs/diagnostics/gsr-algebra/cooperation/integration'
$checks = @('349','349-capture','352','352 --fresh','357','360 --fit','360','372',
  '396','384','388','389','390','393','396 --fresh','396-counterexamples',
  '396-freeze','396-vector','396-induce','396-triples')
foreach ($spec in $checks) {
  $items = $spec.Split(' ')
  $n = $items[0]
  $flags = @($items | Select-Object -Skip 1)
  node --max-old-space-size=4096 "$lab/an$n.mjs" @flags
  if ($LASTEXITCODE) { throw "Échec AN$spec" }
}
node --test --test-concurrency=2 "$lab/*.test.mjs"
```

Les contrôles et les 330 tests d’intégration sont passés. Les plafonds de mémoire et le temps de capture servent de garde-fous. Aucune comparaison de latence complète n’a été mesurée.

## Reprise

**[Plan AN397–432](AN397-432-PLAN.md)** · Découvrir les conditions d’application des modèles et sélectionner les analogies inter-jeux. [Lancer AN397–405](AN397-432-PLAN.md#premier-lancement).

Priorité à la **condition d’application**. Distinguer le bon effet dans une scène donnée, la capacité à atteindre cette scène et la transférabilité du modèle. Conserver les résultats actuels comme références historiques.

> Reprendre feat/gsa-world-models après vérification de la tête distante et des AGENTS.md. Lire AN396-RAPPORT.md. Geler de nouvelles épreuves avant réglage. Chercher à partir des seules perceptions ce qui ouvre et ferme une période d’accumulation, comparer retard fixe, somme, position relative, changement de rôle et mouvement du repère. Prédire aussi les conditions de retour à la scène. Transférer la structure du modèle sans sa constante locale. Exiger un avantage face au meilleur témoin simple, au réapprentissage local et à une mémoire à plat. Auditer les faux rappels sur les 137 jeux. Aucun mécanisme spécifique à un niveau, aucune décision SIC, fusion ou publication.
