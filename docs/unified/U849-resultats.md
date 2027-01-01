# U849b — Quand faut-il rouvrir une question déjà posée ?

[Gels et retraits](U849-protocole.md) · [Fiche LOGI L2](distillation/LOGI-L2.md) · [Registre de distillation](distillation/registre.md) · [Index HK](U850-distillation.md) · [Données](evidence/U849b-native.json.gz)

**15 jeux terminés sur 40, 119 niveaux sur 270 en 4 087 gestes.** Un crédit de développement de plus que U848b en neuf gestes supplémentaires. Aucun niveau perdu, 39 parcours inchangés, 24 premiers crédits. Les cinq jeux officiels disponibles localement donnent 3 jeux, 21 niveaux sur 33 et 415 gestes. Les 35 autres donnent 12 jeux, 98 niveaux sur 237 et 3 672 gestes. Sur les vingt ouvertures de G3, 5 premiers crédits, 7 niveaux sur 126 et 209 gestes. Le gain provient de LOGI, dont le deuxième niveau a servi à concevoir cette expérience. Aucun nouveau jeu terminé, aucun essai indépendant. K a travaillé seul. Ce gel devient la comparaison contemporaine initiale pour HK.

## Chaîne testée

- **G** propose une autre mesure quand une conséquence est encore inconnue et que le contexte d’une commande a changé. La première de ces reprises détruit un effet utile. Une action inverse restaure l’état prévu. Le dernier contraste reçoit le crédit. La prévision principale conservait encore une question ouverte. Aucun état terminal précis n’est confirmé.
- **M** raccorde rappel du type de relation, opposition de contextes et maintien d’un effet. Le mécanisme de formation est fourni. Les classes à conserver, les candidats locaux, le contrôle à essayer, les effets contestés et le besoin de réparation proviennent du déroulement. Une seule passe ne raccorde pas les éléments utiles. La fermeture directe et l’appariement à plat y arrivent aussi. Le classement par nouveauté est dispensable sur ce cas.
- **R** reconnaît les classes de la disposition précédente et réserve une enquête à titre provisoire. La première différence d’allocation survient au geste 5. Le geste 7 distingue ensuite les parcours. Généraliser le report à toutes les situations coûte **six niveaux sur DNOI et six sur SYME**. Ne jamais reporter supprime le gain. En inversant les préférences, les démentis au premier niveau empêchent le rappel. Garder les classes et effacer les lois contestées rend les deux crédits aux gestes 10 et 18. Cette variante mérite une comparaison séparée.

Avec le choix des rôles antérieur comme premier facteur et le nouveau travail comme second, les quatre nombres de niveaux sont 117, 118, 118 et 119. Interaction égale à zéro, y compris par départ. L’apport de cet ensemble de changements à la résolution est distinct de sa décomposition en retraits internes.

## Comparaison figée

Les gains, pertes et parcours identiques sont relatifs à *prior*, ou à *legacy* pour *alone* et *legacy*. Les positions de crédit et la longueur concernent LOGI. Les reprises sont les commandes essayées sous un autre contexte et les retours les restaurations observées. La formation additionne les opérations déclarées de construction, rappel et comparaison, déjà portées au débit. Les transitions et le temps processeur agrégé concernent la totalité du bras. Chaque bras est mesuré une fois en concurrence. Le chronométrage ne suffit pas à conclure sur la vitesse.

| Variante | Jeux | Niveaux | Gestes | + | − | Identiques | Crédits | Longueur | Reprises | Retours | Formation | Transitions | CPU ms |
|---|---:|---:|---:|---:|---:|---:|---|---:|---:|---:|---:|---:|---:|
| model | 15 | 119 | 4087 | 1 | 0 | 39 | 4, 12 | 15 | 3 | 1 | 7574 | 11137269 | 174235 |
| prior | 15 | 118 | 4078 | 0 | 0 | 40 | 4 | 6 | 0 | 0 | 5856 | 11106729 | 168660 |
| alone | 15 | 118 | 4064 | 1 | 0 | 39 | 4, 12 | 15 | 3 | 1 | 7574 | 11101253 | 170412 |
| legacy | 15 | 117 | 4055 | 0 | 0 | 40 | 4 | 6 | 0 | 0 | 5856 | 11071736 | 166074 |
| passive | 15 | 118 | 4078 | 0 | 0 | 40 | 4 | 6 | 0 | 0 | 5877 | 11106750 | 163266 |
| nospace | 15 | 118 | 4079 | 0 | 0 | 39 | 4 | 7 | 0 | 0 | 6094 | 11108125 | 162594 |
| flat | 15 | 119 | 4087 | 1 | 0 | 39 | 4, 12 | 15 | 3 | 1 | 7796 | 11137491 | 172280 |
| direct | 15 | 119 | 4087 | 1 | 0 | 39 | 4, 12 | 15 | 3 | 1 | 6842 | 11136537 | 169904 |
| permuted | 15 | 119 | 4087 | 1 | 0 | 39 | 4, 12 | 15 | 3 | 1 | 7574 | 11137269 | 173724 |
| carried | 15 | 118 | 4080 | 0 | 0 | 39 | 4 | 8 | 0 | 0 | 6115 | 11109571 | 166094 |
| retest | 15 | 118 | 4081 | 0 | 0 | 39 | 4 | 9 | 1 | 0 | 6354 | 11110931 | 162295 |
| norecall | 15 | 118 | 4078 | 0 | 0 | 40 | 4 | 6 | 0 | 0 | 5976 | 11106849 | 163535 |
| short | 15 | 118 | 4080 | 0 | 0 | 39 | 4 | 8 | 0 | 0 | 6141 | 11109765 | 170251 |
| nochoice | 15 | 118 | 4080 | 0 | 0 | 39 | 4 | 8 | 0 | 0 | 6354 | 11110203 | 166004 |
| debt | 15 | 118 | 4081 | 0 | 0 | 39 | 4 | 9 | 1 | 0 | 6354 | 11110388 | 163499 |
| simple | 15 | 119 | 4087 | 1 | 0 | 39 | 4, 12 | 15 | 3 | 1 | 7574 | 11137269 | 162472 |
| expensive | 15 | 118 | 4080 | 0 | 0 | 39 | 4 | 8 | 0 | 0 | 6354 | 11109978 | 164199 |
| common | 13 | 107 | 3955 | 1 | 12 | 37 | 4, 12 | 16 | 3 | 1 | 7820 | 10887089 | 163844 |
| inverse | 15 | 118 | 4084 | 0 | 0 | 39 | 10 | 12 | 0 | 0 | 5856 | 11109762 | 165467 |
| rigid | 15 | 117 | 4076 | 0 | 1 | 39 | — | 4 | 0 | 0 | 5425 | 11086357 | 163719 |
| reviewed | 15 | 119 | 4088 | 1 | 0 | 39 | 4, 12 | 16 | 3 | 1 | 7632 | 11139415 | 166859 |
| disputed | 15 | 119 | 4094 | 1 | 0 | 39 | 10, 18 | 22 | 3 | 1 | 7662 | 11142308 | 170452 |

Le modèle travaille sur onze paires de groupes, trois reliées, une récupérée après crédit. Sur les vingt ouvertures, la génération mesurée au 95ᵉ centile prend 0,432 ms sur 229 consultations. Sur A+B, au plus 31 branches par consultation et 456 684 développements, 289 recherches, 208 enquêtes, 287 sondes, 92 149 tests cumulés. Sur LOGI L2, les quatre enquêtes prévoient leurs vérifications avant observation. Les huit sondes sont payées. Compter chaque vérification comme l’ouverture d’une nouvelle enquête retire le deuxième crédit. Le gain dépend donc de la convention de coût déclarée au gel.

## Reproduction et limites

Les 22 variantes de [U849a](U849-protocole.md) ont démarré séparément à la première image sur les quarante parties. 880 parcours, 89 646 commandes contrôlées en natif. Les contrôles hors ligne reconstruisent les deux premiers effets locaux, les contextes déjà éprouvés, les révisions et la restauration. Ils vérifient les coûts, les seuils, les liens entre les versions et les empreintes. L’index conserve l’ordre des pièces réparties en quatre fichiers pour éviter la limite d’une chaîne V8.

```powershell
node --max-old-space-size=11776 scripts/unified/retention-results.mjs
```

Empreinte du bilan `873dc5b696a67c4585ee7078c67aa5edef0aa6b2d52dfc933b334d52904a9484`. Pour refaire les parties, utiliser le gel `ddb4b75b4762d2bb953066ae28f4f79b7a98b5b1` et la commande du protocole. Seule la mémoire du départ courant est admise. La suite doit distinguer conservation de la classe et conservation des effets, puis produire un contre-exemple où une classe semblable a changé de fonction. Aucun changement de H, du pilote par défaut ou du témoin protégé.
