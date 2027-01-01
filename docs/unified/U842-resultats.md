# U842b · Une enquête peut rendre le retour nécessaire

[Protocole](U842-protocole.md) · [Gel 202c6dcb4](https://github.com/yannick-fontan-1981/sra-playground/commit/202c6dcb4e965d49c2b8229731210f58e7f0ed27) · [Archive](evidence/U842b-native.json.gz) · [Examen](../../scripts/unified/transfer-results.mjs)

**Quatrième premier niveau dans les vingt silences de G3.** Sur les 40 départs, U839 retrouve 15 jeux et 115 niveaux. La réoccupation seule atteint 15 et 116. L’exécution avec U841 atteint **15/40 et 117/270**. Les 23 départs rapportant au moins un crédit incluent quatre des vingt cas qui n’avaient initialement aucun opérateur. Les appels à la réoccupation n’affectent que SKBN et n’apportent aucune preuve hors de ce cas. Le niveau 1 était ouvert au développement. Aucun nouveau jeu terminé ni évaluation indépendante.

## Fiche SKBN L1

**Observation et interprétation.** Un premier geste déplace deux marques de huit pixels. La première quitte (23,20) pour (23,12). La deuxième passe de (23,28) à (23,20). Le test d’un sol homogène sous la première marque échoue puisque l’autre occupe déjà la place. Trois hypothèses restent possibles, mouvement solidaire, transmission au contact, coïncidence.

**Fourni.** La recherche d’une réoccupation, la lecture de deux surfaces voisines comme potentiellement praticables, l’indice d’une cible au centre dégagé, les transitions de contact et la comparaison de deux états accessibles sont écrits. La loi conditionnelle n’a pas été inventée par le lecteur. Le bras rigide projette à tort que les deux marques se déplacent encore ensemble au deuxième geste.

**Construit pendant l’épisode.** L’ancrage des deux rôles, la maille, les deux matières, 21 sites utilisables, une destination possible en (47,12) et la suite de 22 commandes sont calculés à partir du préfixe. Sous l’hypothèse de contact, 20 états atteignables dans la nouvelle disposition sont épuisés sans arrivée. Depuis la précédente, la recherche rencontre 348 états distincts avant de trouver la suite abordable. Aucun plafond physique général n’en découle.

**Intervention et effet.** Le deuxième geste utilise la commande publique 7. La restauration de toute l’image et des deux positions est vérifiée. Le compteur des retours hôte indique zéro, car il s’agit ici d’une commande du menu. Un retour effectif est compté, compris dans les 24 gestes du premier niveau. Les deux recherches ensemble débitent 338 développements. Le lecteur réévalue la suite et les deux positions à chaque pas. Il y a huit commandes de transmission dont la première au geste 7. Le calcul des prévisions est conservé quand le droit est retiré au geste 2 ou au geste 7. Dans les deux cas, le crédit est perdu. Empreintes respectives `7e2212002b67c2af322a8e7cefa269f1eb1431503d6c79a7384200b9e6c1946d` et `93099efe5c484d40b8d5ea104c1e48b732485a6f67e5de7e8356d5dbd74399ae`.

**Coût et limites.** Sur ce niveau, 338 développements, 2 recherches, 39 651 transitions, 4 enquêtes, 4 sondes et 59 vérifications. Les 23 premiers retours concordent, y compris le geste de découverte. Le dernier est un crédit sans contrôle des positions. Sans réemploi, 2 246 développements et épuisement des huit recherches après huit gestes. Avec une sonde à chaque commande, arrêt après douze. Le calcul direct équipé préserve les commandes. Quatre commandes au niveau 2 sans crédit. Les deux rôles n’y sont pas reconstruits. Pas de souvenir durable.

**Spécialité vers parent.** Une réoccupation instantanée peut empêcher la lecture du sol et révéler plusieurs participants. Avant de répéter une expérience coûteuse, vérifier ce qu’elle a rendu inaccessible et si un retour apporte une suite. L’hypothèse n’est recevable qu’à identité mesurable et budget suffisant. Si la recherche est interrompue, elle ne prouve aucune impasse. Si un changement solidaire suffit, le modèle de contact peut échouer.

**Parent vers spécialité.** Le modèle de contact permet ici de construire un détour, de revenir puis d’appliquer une transmission. Les tests du [contrôle](../../tests/unified/common-transfer-search.test.mjs) établissent le refus d’un retour quand le présent suffit. La projection de rôles interchangeables ou d’un nombre différent de participants et son application hors source restent à éprouver. Voir [LS19](distillation/LS19-L1.md) pour la circonstance où grouper les parties est utile. Une même apparence de translation peut donc appeler deux décompositions.

## Mesure des interventions

Les deltas portent sur U839 pour les onze premiers bras, sur 11 de U841 pour together et sur le témoin constant U841 pour simple. Les égalités de commandes sont relatives à model. Interaction de la réoccupation avec 11 de U841, 117 − 116 − 116 + 115 = 0. Les gains viennent de deux jeux distincts. Les scores combinés proviennent des exécutions complètes, sans somme de résultats isolés.

| Variante | Jeux | Niveaux | Gestes | Niveaux G3 | Gestes G3 | Parcours modifiés | Emplois | Gains | Pertes | Égaux /40 | Branches max |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| model | 15 | 116 | 4051 | 4 | 173 | 1 | 23 | 1 | 0 | 40 | 30 |
| prior | 15 | 115 | 4025 | 3 | 147 | 0 | 0 | 0 | 0 | 39 | 30 |
| back | 15 | 115 | 4024 | 3 | 146 | 1 | 0 | 0 | 0 | 39 | 30 |
| rigid | 15 | 115 | 4025 | 3 | 147 | 1 | 1 | 0 | 0 | 39 | 30 |
| surface | 15 | 115 | 4025 | 3 | 147 | 0 | 0 | 0 | 0 | 39 | 30 |
| fresh | 15 | 115 | 4031 | 3 | 153 | 1 | 7 | 0 | 0 | 39 | 30 |
| probe | 15 | 115 | 4035 | 3 | 157 | 1 | 11 | 0 | 0 | 39 | 30 |
| denied | 15 | 115 | 4024 | 3 | 146 | 1 | 0 | 0 | 0 | 39 | 30 |
| contact | 15 | 115 | 4029 | 3 | 151 | 1 | 5 | 0 | 0 | 39 | 30 |
| direct | 15 | 116 | 4051 | 4 | 173 | 1 | 23 | 1 | 0 | 40 | 30 |
| permuted | 15 | 116 | 4051 | 4 | 173 | 1 | 23 | 1 | 0 | 40 | 30 |
| together | 15 | 117 | 4074 | 5 | 196 | 1 | 23 | 1 | 0 | 36 | 31 |
| simple | 15 | 117 | 4066 | 5 | 188 | 1 | 23 | 1 | 0 | 37 | 30 |

Le modèle seul mobilise 18 formes recensées. Pour les 193 consultations G3, temps avant choix médian 1,376 ms, p95 8,863 ms, maximum 17,076 ms, cumul 452,49 ms. Génération et révision cumulées 19,99 et 344,94 ms. Mesures en concurrence. Les 15 fins conservent leur trajectoire.

## Reproduction

520 départs et 52 511 commandes. Node 24. Vérifier le rapport, les positions, les deux conditions de retrait et la comptabilité depuis la remise. Empreinte `66e394b20cb6b10f655ff5b5b992b8e89df7abbe147b441431e9c49243ae1ce2`.

```sh
node --test tests/unified/common-transfer-search.test.mjs tests/unified/premise-challenges.test.mjs
node --max-old-space-size=9800 scripts/unified/transfer-results.mjs
```
