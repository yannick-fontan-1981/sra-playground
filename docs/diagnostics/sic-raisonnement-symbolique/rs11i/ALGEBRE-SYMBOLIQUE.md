# Algèbre symbolique · Proposition de départ pour la nouvelle conversation

[Rapport d’avancement de tous les axes](RAPPORT-AVANCEMENT.md) · [Matrice des 60 entrées](MATRICE-28-32.md) · [État de RS à la pause](README.md) · [28 cohérences présupposées](../rs04/catalogue.json) · [32 principes et calculs partagés](../rs05k7/operations.md) · [Bilan des preuves](../BILAN-COHERENCES-PRINCIPES.md)

Le chantier RS est suspendu. Pour travailler indépendamment, partir du dernier `main` vérifié et consulter `feat/gsr-rs11i` en lecture pour les cas expérimentaux. La branche d’expérience reste séparée. Cette page propose un point de départ pour discussion. Aucun choix d’architecture n’est arrêté.

## Texte à transmettre

> Ouvrons un chantier d’algèbre symbolique pour GSR. Laisse le chantier RS en pause. Lis le [rapport transversal](RAPPORT-AVANCEMENT.md) et sa [matrice détaillée](MATRICE-28-32.md) dans cette branche. Commence par recenser les opérations qui existent déjà derrière les 28 cohérences présupposées, les 32 principes, Inner Voice et la généralisation par explication. Propose un noyau commun minimal qui représente les objets, les relations, les rôles, le temps, les hypothèses concurrentes, les preuves et leur révision. Montre sur un cas concret ce qu’il permet de déduire, ce qui reste indéterminé et comment une observation change la décision. Distingue les faits mesurés, les présuppositions et les conclusions. Prévois une comparaison à connaissances égales avec l’existant et une verbalisation composée à partir des faits. Commence par la conception et les exemples avant toute migration.

## Premier exemple proposé

Une même commande disponible sur une marque peut modifier le profil d’une prise, le faire tourner ou le laisser inchangé. Sur [les images de l’ancienne bifurcation de HDL3 L4](contradiction-rs11h.json.gz), un quart de tour explique le changement. Masquer le contour rendrait la lecture incertaine. Comment représenter ces trois hypothèses et mettre à jour seulement les conclusions qui dépendent du contour ?

Un deuxième problème concerne l’affectation. Si A peut remplir les rôles X et Y et B seulement Y, et si chaque rôle exige un objet distinct, affecter A à Y empêche de satisfaire X. Supprimer la preuve que B peut remplir Y rend le plan incertain. Il faut distinguer ce manque de preuve d’une impossibilité démontrée. Cet exemple simplifié permet de comparer le calcul proposé au raisonnement existant.

## Briques à lire en priorité

- [BCA](../../../../src/sic/expected-coherences.ts) pour relier des relations visibles aux questions qui deviennent pertinentes.
- [P18](../../../../src/sic/inner-voice-joint-assignments.ts) pour les affectations conjointes et les contraintes.
- [P24](../../../../src/sic/inner-voice-histories.ts) et [P26](../../../../src/sic/inner-voice-refutations.ts) pour les équivalences relatives à une question et les réfutations.
- [Transfert EBG](../../../../src/sic/inner-voice-proof-transfer.ts) pour les prémisses d’une conclusion réutilisable.
- [Arbitrage et conservation des preuves](../../../../src/sic/inner-voice-return.ts) pour séparer les relations établies des positions périmées après un retour.

Le critère proposé est de préserver les décisions justifiées avec moins de règles spécifiques, à performance égale. Une hypothèse plausible doit rester révisable, avec des preuves consultables et une traduction en langage naturel vérifiable.
