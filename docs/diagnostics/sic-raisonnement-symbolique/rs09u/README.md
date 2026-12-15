# RS-09U · Une variable à la fois

[Protocole](PROTOCOLE.md) · [Parcours et lectures de pression](parcours.json) · [Retraits](mesures.json) · [Inventaire](../rs09j/INVENTAIRE.md)

**P29 devient le vingt et unième calcul partagé.** Le [comparateur](../../../../src/sic/inner-voice-paired-test.ts) exige un facteur variable, les mêmes témoins constants et une même mesure ou commande. Il sépare les deux préparations proposées des deux résultats mesurés. Une seule observation ne suffit pas. Les [lectures de conjonction](../../../../src/sic/inner-voice-joint-condition.ts), le [contrôle du relâchement](../../../../src/sic/control-questions.ts) et les préparations du [contact](../../../../src/sic/contact-preparation.ts) et de [l’occupation](../../../../src/sic/role-occupancy-experiment.ts) l’emploient.

## Une erreur d’attribution

Ancien calcul, sur une table construite. Deux caisses maintiennent deux plaques, porte ouverte. La première plaque devient libre, un acteur remplace la caisse sur la deuxième, la porte se ferme. La disposition inverse ne modifie qu’un appui et donne aussi une fermeture. L’ancien raisonnement déclarait les deux appuis nécessaires. P29 écarte la première comparaison qui fait varier deux conditions. Le second résultat garde son appui. Si une autre lecture de la première omission conserve la caisse sur la seconde plaque, le calcul admet les deux nécessités.

Les types des occupants sont des rôles visibles. Leur identité physique et les autres positions de la scène restent hors du contrôle. Quand des données historiques fournissent seulement l’occupation pour les deux configurations, la conclusion reste limitée à l’occupation. Les 65 792 tables historiques à deux et trois appuis gardent leur verdict sur cette projection.

## Observations natives depuis L1

| Jeu | Plafond par niveau | Gestes par niveau | Total | Crédits |
| --- | ---: | --- | ---: | ---: |
| SS10 | 160 | 73, 61 | 134 | 2 |
| SS15 | 240 | 45, 31, 68, 155, 53 | 352 | 5 |

Les sept crédits conservent exactement les commandes, les tickets et les empreintes des effets physiques des références 09H et 09G. Chaque partie a été arrêtée au crédit visé. Aucun gain de niveau revendiqué.

**SS10 L2** · À la fin du geste 12, la première plaque seule ne suffit pas. Au geste 46 la seconde est occupée à son tour et la porte s’ouvre. La première caisse est restée sur sa plaque. Seule la nécessité de la deuxième plaque dans cette configuration dispose des deux observations. La nécessité de la première reste ouverte.

Au geste 47, deux questions C08 relient les plaques à la porte par leur marque. Trois opérations de relâchement permettent d’ouvrir C25 sur deux contrôles. Inner Voice retient la sortie directe de 15 gestes. L’expérience consommerait déjà 15 gestes avant toute réparation, sans sauver de cas supplémentaire dans les deux modèles. **Le relâchement reste non testé sur ce parcours.** Dans les [essais historiques](../rs05k5/README.md), annuler après l’essai économisait 29 gestes par rapport à la réparation et en coûtait 24 de plus que le passage immédiat.

**SS15 L4** · Au départ deux acteurs maintiennent le circuit ouvert. Les gestes 1 et 6 libèrent séparément un appui et la porte se ferme à chaque fois. Au geste 7 le moteur utilise les deux comparaisons pour justifier la conjonction. Les quatre questions C25 prises en charge au L4, gestes 1, 6, 19 et 62, conduisent à quatre désactivations. Le changement simulé du rôle de l’autre occupant suspend chaque attribution. Les seize interventions de pression sur L4 et L5 produisent vingt lectures, car une intervention peut viser deux portes. Quinze tests sont directement associés à la décision de pression. Au geste 56 du L4, le retour est lié à la commande, sans preuve directe équivalente dans la proposition captée. Il est compté séparément.

**SS15 L5** · Les gestes 2 et 4 testent chacun un appui seul. Les deux portes restent fermées. Au geste 6 les deux sont actives. Les retours de ces quatre gestes, dont le relâchement du geste 3, sont observés en jeu. Le transfert explicite du schéma EBG appris sur SS10 est recalculé hors partie. Chaque porte retrouve deux nécessités à partir de ses seules observations. Retirer le retour du geste 2 ou 4 laisse une nécessité. Retirer celui du geste 6 enlève les deux. Retirer le geste 3 ne change rien. La suppression de l’un des deux appuis de la preuve d’origine empêche son transfert. Aucun gain de jeu attribué à ce recalcul.

## Étendue de l’épreuve

Les mesures d’une porte sous deux configurations ont la même variable de sortie. Les commandes qui ont créé les configurations peuvent différer. Sur les [trois géométries construites](../../../../tests/sic-inner-voice-paired-test.test.ts), deux préparations atteignables conservent la commande du second sujet. Le contrôle vérifie aussi un retour manquant, une commande différente et un second facteur modifié. Les deux branches d’un tel essai sous commande identique restent à observer dans une même partie native.

Révision `2feae02f3f35ee55c2fca16418a434a1d0a0f8df`. Typage et 794 tests ciblés réussis. Continuité contrôlée sur les 202 niveaux archivés de 31 jeux. Le [collecteur](observer.mjs) fixe la borne finale du banc depuis L1. L’[archivage](archive.mjs) vérifie les effets et les commandes. Vérification sans nouvelle partie avec Node 24.

```powershell
node docs/diagnostics/sic-raisonnement-symbolique/rs09u/verifier.mjs
node --test tests/sic-inner-voice-paired-test.test.ts tests/sic-pressure-proof.test.ts
```
