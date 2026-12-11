# Reprendre la généralisation SIC

**11 décembre 2026 · G02 R04 clos pour P09. Prochaine étape proposée · G03, premier contraste indépendant depuis L1.**

[Plan](README.md) · [Registre](registre.json) · [Bilan G02](G02/README.md) · [Pourquoi main s’arrête avant la comparaison](G02/MAIN.md) · [Préparation G03](G02/G03.md) · [Reprise G01 archivée](https://github.com/yannick-fontan-1981/sra-playground/blob/6d3957bde9af98055a3417e59931e03e89bf6420/docs/diagnostics/sic-generalisation/REPRISE.md)

## Où reprendre

**R04 demeure une hypothèse de degré 0 sur main.** Le composeur historique prend la lecture vide une première fois au cinquième geste. Sa première répétition intervient à A6. Le mode SIC ordinaire choisit ACTION1 au lieu d’ACTION5 à A1. L’armement réussi rend désormais impossible l’attente préalable exigée par le banc. La sonde ne prononce aucun verdict sur la capacité du moteur actuel à arbitrer les répétitions.

Branche documentaire `docs/sic-generalisation-composition-20261209`. Cette fiche et le plan suivent le dernier bilan ci-dessous. Contrôler la tête distante et les éventuels ajouts avant de travailler.

| Révision documentaire | Objet |
| --- | --- |
| 6d3957bde9af98055a3417e59931e03e89bf6420 | Bilan G01 après la dernière source des lecteurs 9ac87912b523b0b44a8075f50b4b0a15071f89f6 |
| 4e8f973dc4edd2a3bd608b4716c220bb14f18e48 | Vérificateur et extrait du cas historique |
| fa264335ef82146239406257dda482f9c58d1716 | Protocole de la sonde L1 et des contrôles |
| f83439b32b91516ad94e6b3508069a34d9514fa5 | Reçu de main et preuve de fermeture de la calibration |
| e369a6e938c858e026375c8b13e926ed95838915 | Première maquette et gel du contraste à vue identique |
| 4aa4934a440a8c96f9e3a99ee8933d221f3e2f51 | Bilan de R04, registre et certificats du modèle indépendant |

Branche isolée `experiment/sic-g02-r04-public-20261211`, basée sur main `1e48ce6c03513fe87ef14be3f751fe5031a7fd01`.

| Révision expérimentale | Objet |
| --- | --- |
| e994cf060b278169310ba29eaf09bc03f56056f3 | Adaptateur réellement exécuté, source du moteur inchangée |
| 0f702b570335679833eb668520f553a44659a6c3 | [Run 48814245920](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48814245920) et artefact 16538570255. Le workflow est limité au changement de son propre fichier sur cette branche. |
| 9215c3bb20f71584be0c103c5d5017821b689d9b | [Premier vérificateur](https://github.com/yannick-fontan-1981/sra-playground/blob/9215c3bb20f71584be0c103c5d5017821b689d9b/experiments/sic-g02-r04/modele-g03.mjs) avec témoins illisibles et raccourci de sélection |
| f8ce67dbf7e4df0eb8a3c65843015ea2c527006b | [Second vérificateur](https://github.com/yannick-fontan-1981/sra-playground/blob/f8ce67dbf7e4df0eb8a3c65843015ea2c527006b/experiments/sic-g02-r04/jumeaux-g03.mjs) avec quatre paires à vue courante identique |

Les maquettes sont publiques, déterministes et entièrement analysables. Elles valident des contraintes d’information. Elles ne fournissent ni une interface perceptive ordinaire, ni une réserve, ni des scores de SIC. Pas de modification de production, d’intégration à main ou de livraison du site.

## Prompt de reprise

```text
SRA — Généralisation G03 — R04 — Deux histoires, une même vue, deux choix opposés

Reprends yannick-fontan-1981/sra-playground.
Branche documentaire docs/sic-generalisation-composition-20261209.
Dernier bilan G02 4aa4934a440a8c96f9e3a99ee8933d221f3e2f51, suivi de REPRISE.md et du plan.
Branche expérimentale experiment/sic-g02-r04-public-20261211 à f8ce67dbf7e4df0eb8a3c65843015ea2c527006b.
Main de référence 1e48ce6c03513fe87ef14be3f751fe5031a7fd01.
Laisser intacte experiment/sic-ebg-production-20261211 à 570782c5565e378f6a0aee64ab37cfde18664612.
Vérifie les références distantes et les écarts avant toute modification.

Lis AGENTS.md, docs/diagnostics/sic-generalisation/REPRISE.md, README.md,
registre.json, G02/G03.md et G02/CONTRE-EPREUVE.md. Consulte G02/MAIN.md
pour la limite de portée. Réutilise les reçus et les deux vérificateurs
dans experiments/sic-g02-r04. Ne rejoue ni P09 ni la sonde A1.

Construis sur une nouvelle branche expérimentale un premier contraste
de développement jouable depuis L1. Objectif unique, décider de répéter
un essai quand son prochain retour peut encore changer la décision.
Une même vue courante, mêmes commandes et même coût doivent parfois exiger
de répéter et parfois de changer selon la première preuve observée.
Commence sans délai, cumul, hasard ou évolution autonome. Garde un retour
illisible persistant, une mesure indépendante qui lève l’ambiguïté et
une commande inédite admissible. Prévois aussi une contradiction.

1. Fige avant essai les interfaces, versions, plafonds, préfixes à reconnaître,
rival, issues attendues et réfutations. Compte toute acquisition depuis L1.
Les trois gestes des maquettes ne sont pas un budget de production.
Aucune destination, règle décodée, solution, identité, état privé ou retour
futur ne doit entrer dans le sujet. Ne copie aucun décideur du banc P09.

2. Produis des observations visuelles ordinaires et un évaluateur indépendant.
Contrôle l’identité du paquet courant complet dans les deux histoires.
Prouve la résolubilité publique et la nécessité de l’information par
énumération des actions et des historiques. Rejette les solutions constantes
et les raccourcis par position, premier geste, couleur, animation ou compteur.
Teste l’inversion des rôles et la suppression d’une seule preuve.
Sépare les contrôles d’abstention des cas garantis gagnables.

3. Établis la faisabilité de ce premier contraste avant d’étendre le pilote
prévu par le plan. N’utilise pas les maquettes publiques comme réserve.
Distingue la politique témoin, la perception, la décision et la consommation
de l’effet. Ne corrige pas SIC, ne lance pas G04 ni une campagne générale.
Si l’interface est ambiguë, documente le premier obstacle sans imputer un
échec de raisonnement au moteur.

Pas de SS10–SS25, de réouverture EBG ou G50T, d’intégration à main
ni de publication. Extractions ciblées, commits réguliers poussés et
vérifiés, bilan argumenté, registre à jour et prompt de reprise.
```
