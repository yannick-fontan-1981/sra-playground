# RS-07C · Une présupposition peut en accompagner une autre

[Moteur commun](../../../../src/sic/expected-coherences.ts) · [Tests d’interférence](../../../../tests/sic-coherence-overlap.test.ts) · [Résultats sur les journaux](resultats.json)

La première correspondance dans l’ordre du catalogue n’a aucune priorité logique. Le lecteur qui a besoin d’une question précise donne son identifiant et ses observations. Le moteur recherche les liaisons de cette question et vérifie toutes ses conditions. Les lecteurs ouverts à plusieurs hypothèses gardent l’énumération complète.

- Deux signes communs autorisent C01. Si les objets ont aussi des rôles de commande et de variable, le lecteur doit retrouver C08.
- Si une opération offre ce qu’une autre exige, C21 envisage une composition. Avec une absence attestée, C28 envisage aussi une contrainte préalable.

Le nouvel accès ciblé remplace la sélection de la première question dans les lecteurs de C02, C03, C08, C10, C11, C13, C20, C24, C25 et C27. Le lecteur de prérequis de C21 et C28 énumérait déjà les deux possibilités.

## Vérification

Les 378 paires de conditions symboliques à rôles disjoints sont testées dans les deux ordres. Le test réunit ensuite les 28 conditions, ajoute des doublons et déplace chaque fait vers une autre observation. Seules les liaisons qui utilisent le fait retiré doivent disparaître. Les deux recouvrements sont aussi testés sur des rôles partagés.

Le [contrôle des archives](verify.mjs) retrouve 3 788 questions sur 23 identifiants. Les doublons identiques d’un même enregistrement de parcours sont écartés. Les propositions, étapes projetées et retours intermédiaires sont inclus. Les 36 questions C15 sont recalculées à partir des avis archivés dans MIND. Une question ne représente pas nécessairement une commande. Les versions diffèrent.

Sur les seules prémisses de chaque question, prendre le premier résultat masquerait 152 questions C08 derrière C01 et 42 questions C28 derrière C21. Ces 194 cas mesurent le risque du raccourci. Aucune perte de 194 gestes n’a été observée. Le contrôle ne retire pas la question dans l’arbitrage final.

Les journaux choisis ne contiennent pas les arguments complets de C02, C03, C10, C20 et C27. Les nombres du lot T décrivaient les branches envisagées. Ce manque motive les relevés ciblés suivants. Tests ciblés et typage réussis, 1 145 cas.

```powershell
node --test tests/sic-coherence-overlap.test.ts
node docs/diagnostics/sic-raisonnement-symbolique/rs07c/verify.mjs .sic-iv08
```
