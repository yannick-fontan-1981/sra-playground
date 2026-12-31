# U706 · Transfert du sens d’une variation, protocole avant tirage

Population C. Lecteur U705a, sans changement. Quatre groupes de 16 structures. Aucun résultat reçu avant fixation des rotations, sources, lecteurs, budgets et comparateurs. Les deux indications sont toujours présentes, chaque contact révélateur consomme une commande et une même règle cachée vaut pour tout le groupe. L’acquisition doit provenir des crédits et refus publics. Le signe exact observé n’est jamais le crédit.

## Rotations, difficulté et nouveauté

| Cibles | Induction sur les exemples ouverts | Vérification sur les exemples ouverts |
|---|---|---|
| Voisinage, couloirs et coupures | Rayons | Commandes séparées |
| Rayons, alignements et orientations | Commandes séparées | Voisinage |
| Commandes séparées sans acteur | Voisinage | Rayons |
| Déplacements par sauts | Commandes séparées | Voisinage |

Les trois premières géométries ont chacune une instance de développement U705 connue du concepteur, absente des sources de la rotation correspondante. Les sauts sont une première combinaison réservée de l’inférence de symétries d’U700 avec les conditions concurrentes et la transmission U705. Aucun exemple de sauts n’est utilisé pour coder le lecteur U705. La famille des capteurs, la complétude et les commandes sont fournies. Il s’agit de nouveaux graphes et d’une nouvelle composition, pas de quatre finalités entièrement nouvelles. La signature conservatrice de chaque graphe ignore couleur, orientation, noms des sommets et permutation des deux rôles. Conserver les coïncidences, regrouper leurs résultats, distinguer les éventuelles coïncidences avec les sources des transferts recevables.

Deux routes vers le même récepteur sont garanties à la construction. Aucune sélection sur le comportement d’un lecteur. Les deux causes sont croisées avec deux signes appris. La même cause, le même signe et la même géométrie sont comparés sous cinq régimes. Un quart de chaque groupe permet de toucher les deux ensembles. Pour le reste, seul un parcours exempt de contribution de l’autre groupe peut recevoir le crédit. Aucune indication de ce caractère exclusif n’est transmise. Le lecteur programme une hypothèse de prudence pour tous.

## Ce que la paire permet de savoir

L’examinateur construit les états physiques et le graphe inverse indépendamment des capteurs et du moteur de recherche du lecteur. Il détermine les deux coûts minimaux à cause connue. Sur un préfixe commun, un coût de continuation par cause tient compte de la distance physique restante, d’un retour à l’origine et de l’annulation de n’importe quel suffixe payé. À un pas supplémentaire, le coût avec annulations vaut le minimum du coût physique au nouvel état, de un plus le coût initial et de un plus ce coût avec annulations au parent. Une boucle commune et une annulation avant le premier indice n’apportent aucune information. À état commun identique, garder les préfixes non dominés en durée et sur les deux coûts restants. À première divergence des images ou du crédit, payer le plus coûteux des deux futurs optimaux. Le minimum sur ces préfixes donne le premier budget permettant deux réussites garanties. Les trois petits exemples de contrôle sont aussi évalués par arbre exhaustif sur les images avec deux historiques distincts, avec et sans signal, avec et sans incompatibilité.

Ce plafond suppose toutes les lois connues du comparateur sauf la cause. Le soin apporté à cette hypothèse est essentiel. Même signe entre les sources et la cible dans le bras principal. Sans convention fiable, inverser à la fois cause et signe donne les mêmes indications jusqu’au premier test du but. Les variantes de couleur et le budget ne distinguent pas ces causes.

- `tight` paie exactement la garantie avec mesure. C’est le contraste principal.
- `short` retire un geste. Même un raisonnement parfait ne garantit plus les deux réussites.
- `hidden` cache le signal en gardant le budget principal. La dernière possibilité utile peut précéder le refus.
- `patient` cache le signal et paie la garantie sans mesure précoce.
- `repair` restitue le signal et alloue la garantie tardive augmentée du chemin individuel le plus long et de deux gestes. Une mauvaise analogie peut y être corrigée.

## Contrôles et bilan prévus

Publier les résultats bruts, y compris les absences de lecture. Comparer la relation apprise à l’oubli, au calcul de la même relation sans autorité, au direct à hypothèses égales, à son inversion, à une permutation équilibrée, aux deux sens constants, au retour systématique, à la variation totale ou au premier ton, au retrait du retour, au plus proche et au plus court avec mémoire, au plus court sans mémoire, au retrait du capteur sans acteur et aux clics uniformes sur les pixels. Vérifier le retrait de l’induction sur chaque couple de populations sources. Ordre des calculs déterminé par mélange reproductible. L’échantillon de temps intègre le canal et les copies du lecteur, exclut environnement, journal et rejeu. Il est pris en parallèle et n’est pas une mesure exclusive du processeur.

Comparer les gains et pertes appariés, commandes, annulations, réinitialisations, refus, révisions, budgets, coûts et premières divergences, par structure puis par famille. Rééchantillonnage par structure regroupée au sein de chaque famille, 2 000 tirages pour les intervalles exploratoires à 95 %. Un changement de signe ou de cause ne crée pas une unité statistique indépendante. Comparer séparément les deux conventions adverses et les deux contraintes d’incompatibilité. Un contraste positif sur le développement synthétique ne compte pas comme gain natif. Le calcul direct permet de tester l’attribution à l’architecture.

## Reproduction

Node 24, copie propre du gel. L’argument facultatif suivant le chemin dans la commande `lock` permet de fournir la graine publiée. Sans cet argument elle est tirée puis inscrite avant toute vérification de solvabilité. Répertoire neuf. Lancer chaque rang de 0 à 2 pour trois travailleurs, ou utiliser le couple 0 et 1 pour le passage séquentiel.

```sh
node --test tests/unified/indicator.test.mjs tests/unified/indicator-limits.test.mjs
node scripts/unified/indicator-transfer.mjs lock ../U706
node scripts/unified/indicator-transfer.mjs worker ../U706 0 3
node scripts/unified/indicator-transfer.mjs worker ../U706 1 3
node scripts/unified/indicator-transfer.mjs worker ../U706 2 3
node scripts/unified/indicator-transfer.mjs collect ../U706 ../U706.json.gz
node scripts/unified/indicator-transfer.mjs show ../U706.json.gz leap-0 tight 1 0 use
```

Le dernier appel régénère le journal horodaté en gestes du cas, vérifie l’identité de la preuve et exclut les durées de cette comparaison. Toute observation, hypothèse de rôle, suite et prévision de la commande effective est consignée avant communication du retour. Chaque trajet de lecteur est rejoué. Aucun lecteur ne reçoit les paramètres du générateur, les indices, une loi ou un budget conditionné par la bonne cause. Aucune trace A, B ou D n’entre dans cette campagne.
