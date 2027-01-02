# U910a · Réserver un effet disputé à un moyen mieux établi

[Précédent natif](U908-resultats.md) · [Enquête réflexive en C](U909-resultats.md) · [Examen du professeur](../../scripts/unified/transmission/reliability-teaching.mjs) · [Entretien du modèle](../../src/gsa/knowledge/common/competing-suppliers.mjs) · [Services](../../src/gsa/knowledge/common/reliability-services.mjs) · [Comparaisons](../../scripts/unified/transmission/reliability.mjs)

## Limite et origine

SS18 est un diagnostic de développement. K s'arrête après six niveaux. Au septième, un projet plausible suppose qu'un participant possède un certain pouvoir. Une première expérience dément cette possibilité. Un autre porteur peut encore ouvrir un accès mais la suite excède les moyens restants.

L'[examen](evidence/U910a-reliability.json.gz) réutilise l'archive U900a de H. Sept projections d'échange non adjacent entre participants se retrouvent dans les positions lues au tour suivant. Deux prévisions globales sont confirmées. Les cinq autres ont été réfutées malgré la coïncidence des positions. H indique qu'un acteur mobile peut participer au positionnement d'un autre, y compris avant le premier engagement personnel de ce dernier. Il ne démontre pas pourquoi cette relation a pu être préférée.

Le développeur propose de comparer les moyens qui pourraient produire le même effet sous une condition à établir. La [cinquante-neuvième clause](instruction/reliability.json) est transmise explicitement. Ni nom de jeu, ni date, ni règle de mouvement numérotée, ni rôle déjà distribué, ni trajectoire de H dans les leçons. H n'est pas disponible à K. Cette version ne reçoit rien du laboratoire C. Le pilote de référence, les mémoires, les droits et les budgets restent inchangés.

## Besoin et composition dans K

1. Même avec toutes les ouvertures supposées acquises, une région contient-elle moins de participants que de destinations à servir simultanément ? Le modèle autorise cette simplification pour identifier un besoin. Il ne permet aucune traversée simulée gratuite.
2. Projeter les commandes disponibles sous les lois vivantes depuis les positions d'approche envisageables dans la région de chaque acteur. Chercher les effets desservant la région déficitaire. Deux positions connectées ne garantissent ni une approche réelle ni la bonne durée d'ouverture.
3. Chercher une substitution si une projection n'est compatible qu'avec une partie des explications et si un autre acteur dessert le même manque sous toutes ses lois vivantes. Préférer la même condition d'approche. Accepter aussi deux préparations distinctes. Aucune preuve d'unanimité hors du modèle courant.
4. La demande d'une estimation de risque engendre la recherche des services nécessaires. La portée temporelle interdit d'emprunter une confirmation postérieure. Le résultat peut justifier de différer un plan d'ouverture traité isolément pour rechercher le projet complet. Dans cette recherche, le nombre d'explications écartées par la meilleure option donne un surcoût provisoire aux états où l'acteur en question a la main. Ce choix de calcul est fourni. Les projets concurrents restent possibles.
5. Le planificateur existant doit alors refaire chaque accès, condition, remplacement et arrivée en simulation commune. Toute observation qui le dément rouvre la planification. Le calcul de comparaison partage le budget des transitions et des arêtes. L'index, les offres rejetées et le prix de chaque évaluation sont débités. La comparaison est mutualisée uniquement entre les deux phases d'une même demande.

## Questions d'attribution

Les premiers essais ont exposé les dix trajectoires de mobilité associées et la principale. La préparation sur la seule image trouvait une route de 22 gestes. Le premier raccordement au calcul de prix restait inutilisé car le plan d'activation était déjà proposé. Une fois la comparaison accessible avant cet engagement, le septième niveau a été franchi en 24 gestes. Différer seul a aussi suffi en 28 gestes. Ces résultats exploratoires motivent le contrôle factoriel ci-dessous. Le gel fixe le décompte des explications dissentantes et la sélection de la meilleure approche.

- Cinq conditions sur les 40 départs autorisés. K sans leçon, instruit, passif, sans liaison et réplication en processus neuf sans mémoire.
- Vingt-huit conditions sur sept développements. Le lecteur instruit antérieur, la nouvelle clause seule, l'ensemble réduit, le catalogue et le calcul directs, l'inversion d'index, le parent seul et la liaison retirée. La preuve doit être recalculable depuis l'effet demandé. Un service accessible plus tard n'est pas recevable.
- Séparer la décision de différer du prix attribué à l'incertitude. Contrôler la simple attente, la seule préférence, l'observation sans effet, l'ouverture visible seule, un prix unitaire, le prix inversé, la règle systématique sur tout acteur incertain et le déficit seul. Mesurer aussi les pertes et le coût sur les autres jeux. Des retraits de leçons antérieures éprouvent la composition. Le cas où tout acteur incertain est pénalisé a déjà perdu les premiers niveaux en développement.
- N1, N2 et N3 restent distincts. Un progrès au niveau de départ, le transfert d'une condition à une autre disposition et la transformation de la méthode de raisonnement exigent des preuves séparées. Ne pas attribuer au volume de l'atlas une délégation programmée.

Les 31 tests ciblés passent. Reproduction sur Node 24, dossiers de sortie neufs, environnement natif autorisé et miroir des sources requis.

```sh
node --test --test-concurrency=1 tests/unified/duration-of-need.test.mjs tests/unified/access-services.test.mjs tests/unified/substitution-services.test.mjs tests/unified/opportunity-services.test.mjs tests/unified/admission-services.test.mjs tests/unified/reliability-services.test.mjs
node scripts/unified/transmission/reliability-teaching.mjs
node scripts/unified/transmission/reliability.mjs ../u-lab/U910-paired empty,active,passive,unlinked,restart 4
node scripts/unified/transmission/reliability.mjs ../u-lab/U910-contrast previous,combined,only,alone,reduced,plain,flat,direct,reverse,parent,withheld,unpaid,isolated,deferred,immediate,unit,inverted,price,broad,broaddeferred,broadisolated,gap,gapdeferred,gapisolated,ordinary,uncounted,nomaterial,novalue 4
```
