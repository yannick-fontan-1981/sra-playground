# AN397–432 · Quand appliquer une loi et quand croire une analogie

**Décision AN431 · maintenir GSA en observation.** Les nouvelles conditions protègent des transferts nuisibles, mais écartent trop de prévisions utiles de mouvement. Aucun essai de pilote actif, crédit de victoire ou solution alternative attribué à ces variantes. Les contrôles du joueur, main et le site restent inchangés.

[Plan et critères](AN397-432-PLAN.md) · [Résultats par jeu et niveau](AN432.json) · [Comparaisons par groupe](AN430-score.json) · [Reprise](#reprise)

## Épreuve principale

Le [protocole](AN397.json) a été enregistré au commit `a4dfd1c96a4cb63e8d200f4a12749f36ff5e0989`. Le [modèle](AN402.json) a été figé au commit `6fb84a8cfd41e6716c6f6822f1bd456729ebe34c`. La [capture](AN397-fresh.json) fournit une nouvelle trajectoire native par jeu, depuis le premier niveau, jusqu’à 40 actions échantillonnées, sans choix SIC. Ces univers étaient déjà connus. Aucun réglage sur les nouveaux retours.

- 137 jeux dans 80 groupes, 5 391 actions. [42 692 positions de composants](AN397-observations.json) dont 42 114 retenues après exclusion des préfixes historiques et répétitions des mêmes observations. 151 couples jeu et niveau observables. Les pertes de liaison, ambiguïtés, interruptions et démarrages sans historique sont isolés dans les compteurs perceptifs. Plusieurs composants d’une image peuvent fournir des positions.
- 102 jeux de développement, 48 groupes. Pour les résultats de ces jeux, deux panneaux croisés de groupes isolent l’apprentissage des conditions. Les preuves des deux panneaux sont reconstruites séparément et le rappel du jeu évalué exclut son groupe. Pour les 35 jeux réservés, le modèle commun utilise les seuls groupes de développement. La mémoire de cible repart à zéro par jeu et chaque pas est prédit avant les mises à jour locales de ce pas.
- Sur les 137 jeux, B atteint 40 909 prévisions exactes et H 40 912. Sur 1 813 mouvements, B atteint 955 et H 954. Rappel possible dans 83 jeux, dont 22 des 35 réservés. Le passage sur les 137 jeux ne signifie donc pas 137 transferts actifs.

### 35 jeux réservés, 32 groupes, 10 441 positions, 618 mouvements et 316 occasions de rappel

| Variante | Exactes | Mouvements exacts | Modifications face à B | Corrections | Pertes | Distance L1 totale |
|---|---:|---:|---:|---:|---:|---:|
| B synthèse locale | 10 018 | 318 | 0 | 0 | 0 | 4 630 |
| Bord | 10 011 | 326 | 75 | 22 | 29 | 4 668 |
| D rappel direct | 9 891 | 177 | 273 | 27 | 154 | 6 292 |
| F première confirmation locale | 10 015 | 314 | 12 | 2 | 5 | 4 673 |
| G condition seule | 10 021 | 317 | 9 | 4 | 1 | 4 524 |
| R classement seul | 9 898 | 180 | 260 | 31 | 151 | 6 180 |
| H condition et classement | 10 021 | 317 | 9 | 4 | 1 | 4 524 |
| T avec preuve locale récente | 10 019 | 318 | 1 | 1 | 0 | 4 625 |
| P rôles permutés de D | 9 874 | 160 | 300 | 29 | 173 | 6 473 |

H laisse à B les 307 occasions sans substitution effective. Sur les 316, les deux réponses sont justes 180 fois et toutes deux fausses 131 fois. La validation de 19 jeux est neutre. Sur les 16 autres, SNAR apporte les trois corrections nettes. ETAG corrige une position et perd un mouvement. Un seul groupe gagne, aucun ne perd en total. Les intervalles descriptifs à 95 % par 2 000 rééchantillonnages de groupes donnent [0, 9] au total et [−3, 0] sur les mouvements. Le seuil demandait deux groupes gagnants et de dépasser B sur les deux mesures tout en égalant au moins le bord. L’avantage n’est pas établi.

## AN397–405 · Découvrir une condition

[Reconstruction](AN399.json) identique aux empreintes AN396. Sur les 305 anciens rappels, D corrige 35 positions, en dégrade 157 et conserve l’exactitude de 113. Pour 32 des corrections la même règle se trompe ailleurs. Les classes comme « partenaire absent » sont des pistes perceptives, leur causalité reste ouverte. [Diagnostic historique](AN405.json) avec G et H, trois corrections conservées et deux dégradations. **Seuil 25 et 15 manqué.** Trente-deux bonnes corrections perdues, 24 erreurs de classement et 34 refus du candidat R exact dans l’analyse des erreurs de H. Ces catégories portent sur des comparaisons différentes.

Le [synthétiseur](../../../../../src/gsa/applicability.mjs) construit 170 prédicats à partir de vecteurs, relations et fiabilité. Les 585 situations de développement produisent 942 variantes de déplacement au total, dédoublonnées dans chaque situation, avec un poids total de un par situation. Le journal contient 105 paires correction et perte sous la même règle, leurs différences, les témoins, les exceptions et les prédicats équivalents sur échantillon. Arbre glouton de profondeur quatre, 2 210 tests de coupure sur 4 096. Une valeur absente suspend le transfert. Une feuille estime le gain par différence pondérée de corrections et de pertes divisée par la masse augmentée de quatre. Le classement estime séparément la probabilité de prévoir correctement. Le soutien doit couvrir au moins deux groupes et égaler ou dépasser le nombre de groupes en opposition.

La branche favorable apprise exige une proposition différente de B, une projection positive entre B et la dérive observée, l’égalité de ces deux vecteurs et une proposition d’arrêt. Cinq groupes favorables, un contraire. La conjonction contient une redondance et ne fournit aucune condition nécessaire ou suffisante universelle. Les identifiants des jeux, niveaux et pistes sont exclus des prédicats.

Sur les nouvelles données réservées, 92 occasions contiennent une réponse correcte, R en sélectionne 61. Sur les erreurs de H, 74 n’ont aucun candidat exact, 31 choisissent mal et 27 refusent le bon choix. L’interaction H − G − R + D vaut −7. À neuf substitutions, les premiers choix de D ordonnés par leur score corrigent deux positions et en perdent quatre, ceux de R ordonnés par gain en corrigent quatre et en perdent une. Les courbes sont descriptives. La tranche de confiance la plus haute prédit 80 % de succès contre 67 % observés. Les 13 abstentions sur test inconnu se trouvent dans le développement. Les [traces](AN430-score.gz) renvoient aux [alternatives avant effet](AN430.gz).

## AN406–414 et AN426 · Distinguer le retour de la scène et l’effet

Les [interventions natives](an406.mjs) reprennent deux points d’observation d’AN396 dans SS11. Le banc connaît les commandes historiques pour les rejouer. Le [chercheur de fenêtres](../../../../../src/gsa/event-windows.mjs) reçoit les 32 événements et le déplacement mesuré, sans position de l’édition, retard, constante ni numéro de niveau. Un changement isolé à distance onze modifie la sortie dans un contexte comparable. La substitution dans l’autre sens ne fournit pas le même contrôle. Ce constat n’établit aucune nécessité du retard onze. Les interventions à plusieurs commandes peuvent combiner plusieurs causes.

[78 exemples exploitables](AN411.json) laissent 23 explications ex æquo. La première additionne les déplacements associés aux actions sans pointage puis ajoute une translation locale apprise. Le premier événement seul en explique 75, le dernier seul 42. Les rôles sont estimés par déplacement unique, avec suspension si la liaison manque. L’identité physique reste incertaine. La comparaison de scène avant clic utilise une égalité stricte des observations publiques. Les phases décrivent l’état du modèle, sans vérité terrain sur l’état caché.

| Épreuve | Retour ou absence prédit avant la suite | Scènes retrouvées | Effets exacts avant clic |
|---|---:|---:|---:|
| 40 reprises, dont trois chevauchements exclus de l’apprentissage | 13/40 | 13 | 13/13 |
| 63 changements de durée et ordre | 27/63 | 22 | 22/22 |
| 34 déplacements temporels de l’intervention | 17/34 | 17 | 17/17 |
| 75 nouvelles suites après apprentissage sur la campagne précédente | 63/75 | 22 | 22/22 |

Les 27 absences historiques restent comptées. Les 97 essais supplémentaires ont révélé les limites de l’estimation précoce. Une [seconde épreuve exploratoire](AN426.json) réserve alors 75 suites inédites, en excluant les commandes déjà testées. Le [graphe local de transitions](../../../../../src/gsa/scene-return.mjs) propage les issues publiques depuis la scène observée avant le premier geste. La masse inconnue revient aux suites proches. Seules 16 suites disposent d’un chemin entièrement connu. Bilan de 19 vrais retours, neuf fausses alertes, trois omissions et 44 absences correctement prévues. L’ancien estimateur obtient 56/75, les voisins seuls 57/75. Le score de Brier passe de 0,175 à 0,098. Cette extension sur 32 événements est distincte du protocole inter-jeux.

Sur 61 retours parmi les 172 essais supplémentaires, les fenêtres de 11 et 12 pas manquent respectivement six et trois effets. **21 explications restent compatibles**, dont les sommes hors pointage sur 13 à 32 pas et l’inverse de la somme des déplacements de pointage sur 32 pas, sans translation. [Contre-exemples par règle](AN432.json). La conservation du déplacement global dans une scène retrouvée pourrait expliquer cette équivalence. Une intervention sur une partie de la scène, avec repère indépendant et identité vérifiable, doit les départager. Ne pas choisir arbitrairement l’une comme loi du monde.

## AN415–426 · Transfert et révision

- [Huit mondes construits](AN414.json) font varier rôles, rotation et dynamique. Un parent commun à la loi native et à une seconde source construite engendre 24 hypothèses. Copier la constante donne 0/240, réestimer seulement la translation 54/240. Après une ou deux expériences minimisant le nombre maximal de rivales restantes, 240/240 prévisions exactes dans cette grammaire fermée. Quatre cibles gardent deux écritures compatibles. Trois tests de réinitialisation identifient le signal à retenir parmi trois indicateurs proposés, avec 27 prédictions de contrôle exactes. Le suivi d’identité et la découverte autonome d’un tel signal en jeu natif restent partiels.
- [Retrait individuel des 48 groupes](AN419.json) en reconstruisant D. Cinq aident, cinq nuisent et 38 sont neutres en total. Retirer le groupe 24 rend 21 prévisions exactes supplémentaires. La contribution dépend des autres sources et ne s’additionne pas. Aucun groupe n’a été exclu du score principal après ce constat. Doubler le nombre de lois admissibles par catégorie fait passer les candidats de 2 870 à 6 281 et les occasions avec un candidat exact de 92 à 105. D reste à 9 891. La priorité est la sélection.
- Les mêmes lois à plat reproduisent les vecteurs rappelés. Pour les 316 occasions principales, l’arbre examine 3 688 entrées contre 23 384 à plat. C’est une mesure de consultations, sans conclusion sur la latence totale. La permutation de rôles détériore D. L’[arbre de preuves](AN423.json) est relu depuis le journal, rétracté et restauré. Les spécialisations construites reproduisent 24 réponses à leurs sondes, répétitions comprises. Un même préfixe ne renforce pas dix fois la confiance. La révision locale de R rencontre quatre suspensions, corrige quatre prévisions et en perd cinq. Associée à H elle corrige une prévision sans perte. La restauration après deux confirmations distinctes est contrôlée sur séquence construite. L’oubli à long terme reste à mesurer.

## AN427–432 · Quel raisonnement détermine une décision ?

[28 cohérences et 34 liens vers les familles](AN429.json) ont reçu des continuations conditionnelles sur banc. Deux modèles concurrents prédisent des effets différents. Le [planificateur](../../../../../src/gsa/goal-investigation.mjs) choisit une mesure puis une action selon la réponse. Les deux mondes atteignent le but en deux gestes contre trois par le détour garanti. Il renonce à mesurer à coût égal, quand le but est commun, si une issue n’a plus de continuation ou si les réponses sont indiscernables. Une seule histoire exécutée par monde.

Sur les 443 contrats examinés, six signatures sont admissibles. Quatre opérations sont exécutées via la bibliothèque existante, V02, R01, U03 et K03. Seule la neutralisation de V02 change le premier geste sur ce cas. Les questions de cohérence sont fournies par le banc. Il reste à démontrer le déclenchement autonome des 28 et le bénéfice de l’expérience sur un objectif natif ouvert. **AN431 reste bloqué par les critères publiés.** Les victoires, crédits et solutions alternatives sont marqués non mesurés.

## Reprise

Node 24 depuis ce répertoire, sans option d’écriture. Les scripts contrôlent les empreintes et les reçus. Les deux captures natives AN406 nécessitent le runtime du dépôt. Les tests de ce répertoire ont donné 334 réussites et aucun échec.

```text
node an397.mjs
node an349-capture.mjs --an397
node an352.mjs --an397
node an399.mjs
node an399.mjs --panels
node an402.mjs
node an405.mjs
node an406.mjs
node an411.mjs
node an414.mjs
node an399.mjs --confirm
node an405.mjs --confirm
node an419.mjs
node an423.mjs
node an406.mjs --holdout
node an429.mjs
node an432.mjs
node --test --test-concurrency=2 "*.test.mjs"
```

> Reprendre feat/gsa-world-models après vérification de la tête distante et des AGENTS.md. Lire AN432-RAPPORT.md et AN432.json. AN433–435, geler de nouvelles trajectoires avant apprentissage et séparer la prévision « bouge » de celle du vecteur. AN436–438, estimer hors groupe l’utilité marginale d’une source et expliquer les 31 mauvais choix et les 27 refus. AN439–441, départager les deux familles cumulatives avec une ancre indépendante et tester le retour anticipé hors SS11. AN442–444, comparer les mêmes variantes sur les 137 jeux et garder le seuil AN397 avant toute décision active. Réutiliser le noyau, aucun identifiant de jeu dans les lois, aucune décision SIC, fusion ou publication du site.
