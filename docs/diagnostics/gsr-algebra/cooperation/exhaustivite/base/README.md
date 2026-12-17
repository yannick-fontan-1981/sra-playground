# B0–B5 · À la recherche d’une base génératrice du raisonnement symbolique

[Suite des expériences sur la base génératrice](suite/README.md)

**Deux constructeurs logiques suffisent pour engendrer les formules relationnelles classiques du premier ordre avec égalité**, une fois donnés les faits, les variables et leur portée sur un domaine non vide. Ils testent l’identité de deux objets et l’absence d’un témoin commun à deux conditions. La [preuve et ses limites](BASE.md) précisent exactement les conventions retenues.

Chaque question du [catalogue de départ](../passe-3/CATALOGUE.md) a une première voie de construction. **Une base universelle minimale pour les 443 questions reste à établir.** La recherche met en évidence les endroits où la logique seule ne fournit ni les données, ni les opérations, ni la justification attendue.

[Carte des 443 décompositions](CARTE.md) · [47 formules détaillées](FORMULES.md) · [Dictionnaire des opérations](OPERATIONS.md) · [Dépendances inverses](DEPENDANCES.md) · [Dérivations et expériences](DERIVATIONS.md)

## Comment lire la carte

Choisir un repère dans la carte et ouvrir son épreuve d’origine. Les sous-calculs sont des obligations complémentaires, parfois indépendantes. Le dictionnaire en donne les appels directs. Les colonnes « Extensions » et « Apports » remontent le graphe jusqu’aux ressources supplémentaires qu’il faut fournir. L’index inverse donne les autres questions qui dépendent de la même opération selon ces choix.

| Portée de la voie proposée | Questions | Ce que signifie le classement |
|---|---:|---|
| Syntaxe | 2 | L’obligation recensée concerne directement la représentation des données. |
| Relation | 47 | Le calcul proposé utilise seulement les données et les définitions relationnelles. Les relations de départ restent à obtenir. |
| Extension | 161 | Au moins une opération supplémentaire intervient, par exemple itérer ou énumérer des candidats. |
| Appui | 233 | Au moins une ressource de domaine ou d’interaction est requise, parfois en plus d’une extension. |
| Ensemble | 443 | Une ligne par question, sans les précisions et les réemplois annexes. |

L’ordre de classement est exclusif. Dès qu’un apport externe figure dans la voie, la ligne est classée Appui. Les 47 lignes relationnelles ne constituent pas 47 théorèmes de réduction individuels. Pour certaines, comme K01, la voie commence avec la relation des mondes candidats. Elle ne découvre pas cette relation. Deux voies différentes peuvent répondre à la même question avec des ressources différentes. Les regroupements ont été faits par lecture des questions et de leurs épreuves.

## Ce qui est élémentaire, ce qui est construit

| Niveau | Taille | Contenu |
|---|---:|---|
| Conventions de représentation | 2 | Nommage et portée, accès aux relations interprétées |
| Constructeurs de la base | 2 | Égalité, absence de témoin commun |
| Définitions relationnelles | 24 | Entre autres négation, jointure, quantification, composition, régression et test de séparation |
| Extensions de travail | 5 | Point fixe, énumération, agrégation, manipulation des termes, historique versionné |
| Apports à déclarer | 7 | Observation, intervention, grandeurs numériques, mécanisme causal, langue, théorie, critères de contrôle |
| Méthodes composées | 43 | Entre autres preuve, planification, révision, analogie, induction, arbitrage et invention |

Ces 83 entrées du dictionnaire jouent des rôles différents. Les cinq extensions ne forment pas une liste de primitives indépendantes. Par exemple, on peut reconstruire le plus petit point fixe en énumérant toutes les parties et en les intersectant. La seconde méthode peut coûter exponentiellement plus cher. Une réduction utile doit préserver le sens et préciser le coût.

## Quelques chaînes de dépendances à inspecter

- **Monde observé, K01, V07 et E5-05.** Représenter les lois candidates, comparer leurs conséquences aux observations, produire une paire indiscernable dans le passé mais divergente sous intervention. Si la collecte ne distingue jamais ces mondes, conserver le désaccord. La base calcule des conséquences des hypothèses proposées.
- **Planification, R01, K03 et K04.** Régresser le but, exclure les actions impossibles, imposer la même décision aux mondes indiscernables, puis chercher un signal qui permet des décisions différentes. Dans le contrôle fini, 31 tables admettent une commande sûre commune. Avec information parfaite, 49 en admettent une adaptée au monde.
- **Analogie, O06, O09 et E25-03.** Extraire une table par jointure et projection, transférer ses relations sous un alignement et chercher une expérience séparant les hypothèses. Les neuf cases de l’algèbre qualitative de la passe précédente sont retrouvées par le calcul relationnel. La preuve que les mêmes motifs couvrent la cible reste indépendante de l’alignement.
- **Invention, E25-01, E25-02 et E25-10.** Fermer une bibliothèque d’opérations sur des tables finies, exhiber un résultat manquant, tester une extension et comparer les fermetures. Les 16 fonctions booléennes sont retrouvées à partir des projections et du NON-ET construit par la base compacte. La grammaire et la cible ont été choisies par l’expérimentateur.

## Résultat le plus général et frontière

Pour un vocabulaire relationnel fini et une taille maximale fixée, toute propriété booléenne invariante par renommage est exprimable par la base. La démonstration construit une phrase par classe de structures. Les 116 classes de graphes dirigés à un, deux ou trois sommets ont été confrontées aux 530 graphes, soit 61 480 vérifications. Une propriété peut ensuite se décrire comme l’union des classes retenues. Cette possibilité ne fournit ni la bonne sélection de classes ni un moyen efficace de généraliser à un nombre arbitraire d’objets.

Le [détail des expériences](DERIVATIONS.md) explique pourquoi l’accessibilité à longueur inconnue exige plus qu’une formule uniforme du premier ordre, pourquoi un support booléen ne détermine pas une probabilité et pourquoi des observations identiques peuvent laisser l’effet d’une action indécidable à partir de ces données.

## Reproduire

Les scripts de vérification sont locaux à la documentation et utilisent Node, sans dépendance supplémentaire. Depuis ce dossier, exécuter les commandes suivantes.

~~~sh
node carte.mjs
node preuves.mjs --bilan
node extensions.mjs --bilan
node diagrammes.mjs --diagrammes
~~~

La première commande contrôle les fichiers générés et exécute les essais. Les trois autres permettent d’inspecter séparément leurs résultats. Les choix manuels sont dans [voies.txt](voies.txt) et [OPERATIONS.md](OPERATIONS.md). Après modification, utiliser `node carte.mjs --index --details` pour régénérer les deux index et afficher le nombre de dépendances par opération. Le contrôle détecte les références inconnues, les doublons, les cycles d’appels non déclarés, la fuite d’une extension dans la base et une divergence avec les 443 repères. Il ne décide pas de la validité scientifique de chaque choix de classement.

## Suite de la recherche

[Les lots B6 à B27](suite/README.md) comparent les cinq extensions, étudient les sept apports, construisent des modèles à partir d’expériences et mesurent le transfert de procédures. Les [47 requêtes de B5](FORMULES.md) ont désormais une traduction exécutable et des [témoins de dépendance](suite/B11.md). Le [transfert de règles](suite/B12-B13.md) a été éprouvé sur des combinaisons inédites. [B14](suite/B14.md) établit un minimum relatif pour le noyau relationnel. [B19](suite/B19.md) compare deux bases de services finies et présente les [443 reconstructions conditionnelles](suite/RECOMPOSITION.md). Les [363 cas de B21](suite/CAS.md) complètent les essais locaux. [B22](suite/B21-B22.md) établit une paire minimale pour la logique relationnelle et la clôture positive dans un cadre fixé. [B27](suite/B27.md) sépare le calcul fini, la génération de mémoire et les apports externes. Le minimum universel reste ouvert. Le joueur et son registre de preuves restent inchangés.
