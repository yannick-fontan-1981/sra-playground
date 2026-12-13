# RS-05G · Ramener la caisse ou revenir sur l'expérience ?

Les tickets natifs depuis L1 confirment la proposition sur SS10. Après le retrait de la caisse, l'annulation restaure le passage en un geste. Le vert peut inverser sa direction mais ne pousse pas la caisse en revenant. La remise en place physique planifiée prend 23 commandes, dont la préparation et la sélection du pousseur. Le redémarrage coûte un geste puis 46 commandes pour reconstruire l'ouverture. Les prix concernent la réouverture, sans supposer que les deux acteurs finissent à la même place.

## Retour mesuré

| Comparaison | L1 | L2, contrôles inclus | L3 | Deux omissions observées |
|---|---:|---:|---:|---|
| RS-05F | 73 | 114 | — | Oui |
| Passage dès la première ouverture | 73 | 61 | 62 | Non |
| RS-05G | 73 | 85 | 62 | Oui |
| Sans Undo | 73 | 114 | — | Oui |
| Sans Undo ni estimation du trajet de réparation | 73 | 123 | — | Oui |

Les trois parcours de vérification avec retour prennent le même chemin jusqu'au geste 61 du L2. L'annulation remplace les gestes 62 à 84 de la réparation physique et réduit aussi le coût de la sortie de sept gestes. Le rouge reste sélectionné par la suite pour gagner sa destination. Le coût net de la preuve par rapport au passage direct est de 24 gestes. Le mode de recherche conserve ce test. L'optimisation du seul crédit justifierait de passer dès l'ouverture. L'expérience directe masque seulement la proposition du contraste et n'accorde aucune vérification fictive.

## Ce que conserve Inner Voice

La poussée, la traction et le motif des plaques sont appris en L1. À la première ouverture du L2 on connaît le résultat de la première plaque seule et des deux ensemble. L'expérience complémentaire vérifie que la seconde seule laisse aussi la porte fermée. La conclusion est locale à ce circuit, sous hypothèse de monotonie. La grille restaurée redevient l'autorité pour les positions et l'acteur actif. Le constat de fermeture reste attaché au retour passé. Après restauration les références du contraste et de la nouvelle observation figurent dans le premier plan utile. Le test ne se répète pas. Un échec d'identité de la grille, du niveau ou du circuit empêche la reprise. Les cas contradictoires, ambigus et les budgets insuffisants sont testés séparément.

[Les traces](replays.json) distinguent les décisions natives des ablations. Les gestes sont issus du service SIC et de l'environnement TypeScript depuis L1. Le moteur n'utilise ni le code du jeu, ni le numéro du niveau, ni des coordonnées apprises. La comparaison de retour intervient après le dernier geste de l'expérience. Le coût des routes vient du planificateur, sans garantie d'optimalité globale. La commande inverse n'est retenue que si le plan physique permet de rétablir le but en une action. Sa préférence à coût égal est vérifiée en test unitaire. Ici l'inversion de la direction a été essayée séparément dans une autre instance du jeu et ne restaure pas le plateau.

## Transfert et limites

Le même arbitre compare les coûts pour les hypothèses de cartes de RS-05F et les retours spatiaux de SS10. La vue miroir horizontale avec permutation de palette et de commandes et la seconde permutation de palette donnent chacune 73 puis 85 gestes. Le miroir vertical intégral échoue dès le L1 au plafond expérimental de 150 actions. Aucun test de porte n'y est engagé. Le transfert spatial reste donc partiel. Le contrôle historique sans Undo conserve sa séquence de quatre mesures et ses seuils. Le [protocole](PROTOCOLE.md) fixe les témoins. Les essais des variantes ne sont pas des crédits supplémentaires.

## Reproduction

Sous Node 24 avec les dépendances du dépôt, choisir un répertoire de sortie existant. Pour la référence, exécuter la première commande sur 6d13a46ca. Lancer les suivantes sur la branche RS-05G. Chaque commande réinitialise une session complète.

```powershell
$g = 'docs/diagnostics/sic-raisonnement-symbolique/rs05g'
node "$g/run.mjs" beforeG.json full 2
node "$g/direct.mjs" directG.json full 3
node "$g/run.mjs" finalG.json full 3
node "$g/run.mjs" manualG.json manual 2
node "$g/run.mjs" mirrorG.json mirror 2
node "$g/run.mjs" paletteG.json palette 2
node "$g/run.mjs" verticalG.json vertical 2
node "$g/without-route.mjs" resetG.json manual 2
node "$g/verify.mjs" .
node --test tests/sic-return-arbitration.test.ts tests/sic-reversible-exploration.test.ts
```

Le paramètre manual désactive le contrôle Undo du banc. Le raisonnement reste celui de SIC.