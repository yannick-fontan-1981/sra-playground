# Seconde passe · Que manque-t-il encore au catalogue symbolique ?

**[Troisième passe · 443 questions proposées](../passe-3/README.md)** · [Catalogue consolidé](../passe-3/CATALOGUE.md) · [Expérience d’invention](../passe-3/INVENTION.md)

**376 questions proposées** après confrontation à 102 cas. Les 267 questions initiales et les 55 propositions de [la première passe](../README.md) restent distinctes des 54 obligations supplémentaires de cette passe. Les 36 précisions et les 12 réemplois de cette passe n’augmentent pas ce total.

[Étudier un cas qui combine les cinq domaines](CAS-CROISE.md) · [Parcourir le catalogue consolidé](CATALOGUE.md) · [Cinq cas de départ](PROTOCOLE.md) · [Décisions de classement](ARBITRAGES.md) · [40 repères documentaires](LECTURES.md)

| Lot | Domaine | Nouvelles | Précisions | Réemplois |
|---|---|---:|---:|---:|
| [E11](E11.md) | Géométrie | 9 | 6 | 2 |
| [E12](E12.md) | Continu et calcul certifié | 12 | 5 | 2 |
| [E13](E13.md) | Langage et discours | 10 | 6 | 2 |
| [E14](E14.md) | Systèmes distribués | 11 | 5 | 2 |
| [E15](E15.md) | Composition de raisonnements | 9 | 9 | 2 |
| [E16](E16.md) | Contre-épreuve des dix paires | 3 | 5 | 2 |
| Ensemble | 102 cas | 54 | 36 | 12 |

Les lots E10 et E17 encadrent la passe par le protocole et la relecture. Le statut N reste une proposition argumentée. Ce nombre dépend du niveau de détail, notamment pour les applications d’une théorie existante. Le [registre des preuves du moteur](../../universal/REGISTRE-267.md) n’a pas changé.

## Ce qui change dans la conception du raisonnement

Un raisonnement peut être correct et transmettre trop peu d’information au suivant. La question commune est de déterminer ce que le destinataire est autorisé à conclure. Trois exemples permettent de le voir.

- **Du monde à la simulation.** Connaître une position ne donne pas les poses permises à un corps (E11-11). Même avec une loi et une condition initiale exactes, la trajectoire peut ne pas être unique (E12-09). Si la simulation renvoie une enveloppe, son intersection avec un danger ne constitue pas un témoin de collision (E15-13).
- **De la langue au monde partagé.** Distinguer ce qui est présupposé de ce qui est affirmé (E13-03). Fixer l’instant auquel le contenu était vrai avant l’annonce (E16-08). Établir si les préfixes des témoins décrivent un même état possible (E14-03). Une déclaration tardive peut invalider une conclusion d’absence (E16-10).
- **De la preuve à la décision.** Deux arguments ont pour conditions a∧b et a∧c. Si les trois faits sont indépendants et équiprobables, trois des huit mondes satisfont au moins un argument (E15-07). Traiter les deux arguments comme indépendants donnerait 7/16. Pour un seuil de 40 %, les deux calculs conduisent à des décisions opposées.

## Questions transversales à poser à chaque composition

| Ce que le premier raisonnement doit transmettre | Contre-exemple si on le perd |
|---|---|
| Domaine, unité, repère, type d’objet | Un point passe, une tige ne tourne pas |
| Portée, témoin, information disponible | Une commande par monde, aucune commande commune |
| Dépendances et hypothèses | Une prémisse commune compte deux fois |
| Sens de la garantie | Une possibilité abstraite devient une certitude concrète |
| Précision et marge d’erreur | Une opération amplifie une erreur au-delà du seuil |
| Instant, version et clôture des données | Un fait absent du journal est encore en transit |
| Ordre des opérations | Une limite de fonctions ne préserve pas forcément l’intégrale |
| Conditions de progrès | Une procédure correcte si elle s’arrête peut ne jamais répondre |

## Contrôle et limites

Dans ce dossier, exécuter `node ../verifier.mjs` puis `node verifier.mjs`. L’option `--index` sur la seconde commande régénère le catalogue. Le contrôle compare les statuts, les références, les dix paires et les comptes par lot. [Seize exemples calculés](exemples.mjs) contrôlent des témoins finis ou numériques, dont l’énumération des huit mondes. Le même fichier contrôle aussi les quatre scénarios du cas croisé. Ils ne démontrent pas les théorèmes généraux et n’exécutent aucun joueur.

**Bilan E17.** Les dix paires ont livré trois obligations supplémentaires après relecture. La recherche d’omissions reste pertinente. Une seule épreuve par paire ne couvre pas les compositions possibles, et les rapprochements ne constituent pas une comparaison exhaustive de toutes les paires de fiches.

Pour une future recherche, les priorités résiduelles sont les géométries non euclidiennes et les déformations, les équations aux dérivées partielles et processus stochastiques, la pragmatique multilingue, les réseaux dynamiques et les combinaisons d’au moins trois formes de raisonnement. Une prochaine contre-épreuve pourrait reprendre le cas croisé en abandonnant les hypothèses de rapprochement monotone et d’indépendance des deux bords.
