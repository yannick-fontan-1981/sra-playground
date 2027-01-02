# U902a · Une obligation peut prendre fin avant le projet

[Référence](U901-resultats.md) · [Source H](evidence/U900a-attainment.json.gz) · [Contraste](evidence/U902a-expiry.json.gz) · [Enseignement](instruction/expiry.json) · [Profils](../../src/gsa/knowledge/common/duration-of-need.mjs) · [Prix](../../src/gsa/knowledge/common/revocable-access.mjs)

## Un contraste déjà présent dans H

Au troisième niveau de SS18, dans l’archive des 425 commandes, la projection annonce trois fermetures d’un même accès aux gestes 139, 143 et 183. Les deux premières sont suivies d’une réouverture aux gestes 142 et 147. La dernière survient quand une personne sort du passage. L’une des positions nouvellement occupées est conservée sur les trois observations suivantes, jusqu’à la décision créditée. L’examinateur vérifie les **positions** annoncées sur la lecture suivante. Aucun contrôle indépendant de l’état interne des portes n’est disponible. Le retrait historique porte sur une compétence plus large.

Le développeur en tire une hypothèse générale. Il peut être avantageux de libérer un support déjà utilisé pour en faire autre chose. Chaque obligation doit pouvoir renaître si la situation se dégrade. L’algorithme, les propriétés des services, les tests de polarité et les coefficients sont fournis. L’estimation porte sur une simulation. Elle ne fait jamais foi du résultat. Les 53 hypothèses explicites sont seules transmises au programme isolé. Aucun accès à H, à la référence, à sa suite de gestes ou au nom de l’épisode.

## Décomposition

1. Reprendre les coupures de U901. Chercher une condition à état inversé fermé, indépendante d’une demande de signe opposé sur le même support. Cette restriction est issue d’une perte en développement sur SS05. La version étendue sans cette restriction est conservée. Le raisonnement est pour l’instant limité aux lois localement univoques, à l’égalité des effectifs avec les destinations et à l’absence d’une affectation imposée.
2. En partant de l’effet à calculer, interroger les huit profils. La valeur d’un service au moment de son emploi dépend des destinataires encore à servir, de la disponibilité actuelle et, si un porteur pourrait être réaffecté, de ce qu’il resterait sans les porteurs mobiles. L’instant, la compatibilité des rôles, l’unité et les conditions d’application comptent. Une observation passée n’est pas interchangeable avec une prévision. L’index permet de retrouver aussi les consommateurs d’une offre. Les variantes par identité et usage instantané restent prospectives pour le natif. L’adaptateur spatial fournit l’interchangeabilité et l’hypothèse de réaffectation.
3. Compter les destinataires manquants dans chaque zone séparée, avec un demi-pas de crédit intermédiaire si quelqu’un se trouve sur le seuil. Une charge non satisfaite coûte la moitié du déficit corrigé, plus une unité si l’accès est fermé et une si l’accès était fermé sans les acteurs mobiles. Multiplier par la somme des dimensions avant de combiner avec l’estimation ordinaire. Remettre ce coût à zéro quand le déficit disparaît. Réévaluer à chaque état, y compris si un bénéficiaire en ressort.
4. Le même prix est utilisable dans la continuation déjà budgétée après préparation d’une condition et dans la recherche générale si U901 ne s’applique pas. La mise en relation est ajoutée au graphe commun. La salle contrôle les trois empreintes complètes successives. La lecture d’un profil, l’activation dans la recherche, une différence de décision et un crédit restent dénombrés séparément.

## Comparaison scellée

Les 40 départs de développement utilisent les mêmes observations, budgets et plafonds. Cinq conditions appariées, puis 25 contrastes sur SS05, SS06, SS07, SS08, SS10 et SS18. Le contrôle direct reçoit les mêmes hypothèses. Inverser les publications, revenir à l’héritage seul, retirer le résultat, employer le prix trop tard ou seulement dans la continuation, retirer le déficit, la position, les deux tests séparément et ensemble, maintenir les obligations une fois servies et élargir le domaine. Rejouer les gestes natifs des deux séries. Les dix ouvertures historiques, les six contrastes et les 40 départs sont de développement, sans test indépendant. Aucun apport du laboratoire à la mémoire native. H, U447z, pilote habituel, droits et masques inchangés.

```sh
node scripts/unified/transmission/expiry-teaching.mjs
node --test --test-concurrency=1 tests/unified/duration-of-need.test.mjs tests/unified/access-services.test.mjs
node scripts/unified/transmission/expiry.mjs ../u-lab/U902-paired empty,active,passive,unlinked,restart 4
node scripts/unified/transmission/expiry.mjs ../u-lab/U902-contrast previous,combined,only,alone,reduced,plain,flat,direct,reverse,parent,withheld,persistent,withoutcurrent,withoutrelease,neither,uncharged,norim,unused,early,late,indiscriminate,notemporal,noantecedent,novisibility,nocredit 4
```

Utiliser deux dossiers de sortie neufs. La première série est engagée sur `773e2c000d4af6c8eb66699d7b34af4d25104eb4`. La deuxième utilise le correctif de casse des deux noms de contrôles que la ligne de commande exige en minuscules. Le premier lancement des contrastes a été rejeté par le lanceur avant toute partie. Le code élève est identique. Contrôler les empreintes de la salle et du bras commun. L’option d’écriture du générateur d’enseignement ne sert qu’à la première production des deux pièces.
