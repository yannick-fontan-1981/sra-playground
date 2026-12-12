# Parcours de la sixième campagne

La référence est [fa8709a3](https://github.com/yannick-fontan-1981/sra-playground/commit/fa8709a3fe4524c14a6cf4f560456662ed52cd59). Le travail de production a été découpé ainsi. Le même [gel](source.json) couvre toutes les séries. Les tests locaux se recoupent et ne s’additionnent pas. La liste finale contient 46 fichiers de tests.

| Source poussée | Jeux et lecture | Contrôle local |
|---|---|---|
| ce4a1a7a | [AS66, avec les contrôles de mouvement](controle.md) | 13 tests |
| d5346fa6 | [WA30, GARE](transport.md) | 109 tests |
| cdd2213f | [SS02, SKBN](contacts-placement.md) | 24 tests |
| 3dae9df1 | [LS19, CN04](transformations.md) | 35 tests |
| a4fe0383 | [GABA, SC25](contacts-preuves.md) | 70 tests |
| 4c16c3fe | [PIPE, HPDL, TICT](transformations-reglages.md) | 77 tests |
| c6b810cf | [CRAF, S5I5, ZIPP](contraintes.md) | 58 tests partagés avec la série suivante |
| 25753fac | [FOGW, MIND, HANO](enchainement.md) | Même suite |
| f044f603 | [GRIL, SERI, PORT](transport-vues.md) | 145 tests |

Les notes de travail décrivent les conditions recherchées avant le gel. Les [décisions après rejeu](review.md), les [couleurs](playground.md) et les [comparaisons anglaises](examples.md) font foi. La lecture finale inclut aussi les effets partagés, par exemple la comparaison des ouvertures sur WA30 A74–80.

## Ce que les preuves permettent

- AS66 A2 distingue le masque rouge suivi vers le bas de la seule correspondance verte entre deux positions de repos. A3 vérifie le mouvement vers la gauche. A19 et A83 n’établissent pas la même chaîne de preuves. Sur les 53 Why de comparaison d’ouvertures, les trois premiers essais retenus sont A30, A33 et A34. Une égalité entre nombres de tests sans identification des commandes demeure insuffisante.
- SS02 A13 annonce la prochaine poussée et le but. A34–39 lie le maintien des deux appuis à l’essai de sortie. Les 35 Check A6–40 et les Why A9–12, A20, A32–33, A40 restent proposés. A526 relie trois plaques encore tenues au passage resté ouvert. SKBN A109 prouve les quatre occupations dans la première image.
- LS19 A42–46 sépare changement de couleur et conservation de la forme. A174 ne démontre pas de recoloration. Les six citations de A272, la comparaison de A278 et les Why A321–324 sont conservés. A324, la prévision de 15 se vérifie séparément du passage mesuré de 16 à 15.
- WA30 A612 passe de 8 à 9 réceptions occupées sur 13. A613 rappelle une observation plus ancienne où 5 réceptions manquaient. Juste après A612 il en manque 4. La victoire ne reconstitue pas le trajet. GABA A346–347 emploie deux indicateurs distincts, sans rétrécissement.
- SC25 A152 permet de valider la position du personnage et de laisser l’arrivée de l’objet ouverte. A153, le producteur supplémentaire ne se déclenche pas sur ce reçu. Les tests de la branche de preuve ne remplacent pas la vérification du trajet.
- Les 24 Why de SERI conservant l’égalité entre clics et les deux fragments cyan de GRIL A74 sont présents. Les A61–62 et A80 de PORT perdent le changement temporaire de la deuxième image. Leur retour demeure réservé.
