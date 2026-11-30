# Cycle 51 — Transmettre au partenaire le passage déjà ouvert

Moteur de référence publié `df8a2916b4ddf2667bd13c10600a7a3cb2831d4b`, même arbre source que `58446cc6`. Candidat testé `0210bdb34ff6f7273a72f8c110a31f47752c2bea`. Les noyaux sont utilisés uniquement sur leurs cartes synthétiques. Aucune exécution des 128 niveaux officiels scellés.

## De l’échange confirmé au but du partenaire

Dans l’arène à quatre acteurs qui plafonnait, la référence joue les deux échanges aux opérations 6 et 7. Le Magicien libère la case à l’opération 8. À l’opération 14, un essai directionnel l’échange avec la caisse qu’il vient de déplacer, avant l’entrée du Marchand. L’agent recommence donc une préparation déjà réussie.

Le moteur conserve la preuve du dernier échange quand le retour montre les deux positions réciproques et le partenaire encore adjacent. Il relie la caisse relocalisée, la case ouverte et le partenaire. L’offre suivante réexamine les positions et le motif de la caisse. Elle cherche une case où l’ouvreur peut se retirer tout en laissant au partenaire un trajet vers un objectif libre. Elle lance une commande connue si elle correspond au trajet. Elle mesure un contrôle manquant au point où il devient utile. Le plan est repris après chaque retour. Une caisse au même endroit lors d’un reset ne maintient pas la preuve si elle obstrue à nouveau l’entrée.

Le parcours en coude exige un retrait provisoire hors d’un but, puis un changement d’axe du partenaire avant que l’ouvreur rejoigne sa destination. Une vérification physique séparée confirme que chaque arène requiert au moins deux échanges. Elle épuise 46 784 états par arène en interdisant le deuxième échange. Les deux arènes en coude font l’objet d’une nouvelle vérification.

## Mesures à budget égal

| Arène | Référence | Candidat |
| --- | --- | --- |
| SS23 synthétique, passage direct | Plafond à 96 | Victoire en 16 |
| SS24 synthétique, passage direct | Victoire en 87 | Victoire en 15 |
| SS25 synthétique, passage direct | Victoire en 87 | Victoire en 15 |
| SS23 synthétique, passage en coude | Plafond à 96 | Victoire en 19 |
| SS24 synthétique, passage en coude | Victoire en 29 | Victoire en 18 |

Le budget est de 96 opérations et 85 secondes actives avec undo et reset. Les quatre N1 de contrôle SS01, SS05, SS06 et SS07 gardent leur trajectoire exacte, comme les deux arènes d’appui du cycle 49 rejouées. TypeScript et neuf tests ciblés passent.

## Lecture du transfert vers les niveaux scellés

L’audit cumulatif passe de 18 à **22 paires strictes sur 831**. À quatre acteurs, il passe de 8 à **12 sur 245**. Les sept arènes gagnées et rejouées sur le candidat actif attestent directement **10 paires**, dont 8 à quatre acteurs. Quatre paires à quatre acteurs déjà attestées sont reproduites par le candidat et quatre nouvelles apparaissent. Quatre historiques ne réapparaissent pas dans ses trajectoires plus courtes. Leur crédit reste observable dans les reçus historiques et reste à confirmer sur la version active.

Le nouveau panneau actif filtre par le SHA testé. Il impose l’identité entre le reçu publié et le reçu du profil. Il compare les mêmes signatures et le même effectif que le panneau cumulatif. Un accord de deux signatures ne démontre pas à lui seul l’équivalence du parcours, des contraintes perceptives ou de la politique entière. Aucun parcours complet sur les 128 niveaux cibles n’est attesté par ces profils. [Reçus](cycle-51-recu-passage-transmis.json) · [Registre actif et cumulatif](cycle-51-frontiere-transfert.json)

## Reproduction

```powershell
node scripts/measure-sic-quartet-cargo-handoff.mjs 23 <recu.json> <revision> <profil-local.json>
node scripts/measure-sic-quartet-cargo-handoff.mjs 23 <recu.json> <revision> <profil-local.json> elbow
node scripts/measure-sic-quartet-cargo-handoff.mjs 23 <preuve.json> physical "" elbow
```
