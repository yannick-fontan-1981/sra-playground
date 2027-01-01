# U779a · Chercher à apprendre en chemin et différer une lecture

Développement F6 à la suite de [U778](U778-resultats.md). Cadre inchangé, 40 départs autorisés au premier geste, sans mémoire d’un jeu à l’autre. La recherche et les évaluations ne disposent d’aucune donnée supplémentaire du jury. Aucun changement dans H, O, F ni dans les éditions ordinaires.

## Deux corrections testables séparément

**Enquête et projet final.** L’ancienne priorité pouvait écarter un trajet qui fournirait une information sans détour. Le nouveau calcul affecte au projet concurrent une part du solde en arêtes et développements égale à une recherche parmi celles qui restent. Si la part s’épuise, le coût reste débité. Le projet direct reste inconnu. Le calcul du contact isolé peut encore avoir lieu. Une trajectoire complète peut maintenant justifier les deux demandes si le contact se produit effectivement dans la projection. Le même comparateur de projets décide entre les offres.

**Correction de la lecture SS05 de U778.** La trajectoire directe n’actionne pas le site 265 au quatrième geste. En déplaçant une charge depuis le site 188, elle découvre un récepteur relié à 265. Cette information incidente n’était pas prévue comme contact par le modèle. Lors de la mise au point, la préférence entre deux offres vient du temps laissé pour réagir au premier démenti. Une déduction prospective du site caché demanderait une autre preuve.

**Observation partiellement masquée.** La projection d’un participant sur un élément peut recouvrir l’indice d’ouverture. Le modèle vérifie simultanément la destination géométrique de la projection et la signature publique de la superposition. Il diffère la mise à jour de ce seul indice, garde l’état prévu par la condition comme hypothèse et le réexamine dès qu’il redevient visible. Le retour peut infirmer cette hypothèse. Le délai seul ne l’établit jamais. Sur SS07 en mise au point, l’indice masqué du geste 123 redevient lisible au geste 128, avant le prochain passage. Une lecture répétée systématiquement pourrait suffire.

## Comparaisons

Les quatre bras `prior` de U778, `paired` pour la comparaison des projets, `window` pour la lecture différée et `model` pour les deux permettent de calculer les interactions. Tester le calcul direct aux mêmes hypothèses, la permutation et le projet court. `denied` paie la recherche concurrente et lui retire l’offre. `separate` retire le double usage du trajet. `target` vise la cible seule. `reread` refait la lecture des portes à chaque image interprétable sur ces géométries, même en présence du motif superposé. `delayed` garde la lecture immédiate et réexamine le site au retour. `forecast` conserve l’estimation pendant le masque et retire la vérification supplémentaire au retour. Le capteur ordinaire persiste dans chaque essai.

Comparer choix, coûts, premières divergences et retraits sur tous les départs. La pénurie initiale et la réserve de calcul ne constituent pas à elles seules un argument pour préférer le contact. Les quatre tests de contrôle portent sur deux calculs construits en laboratoire. Ces exemples ne comptent pas comme de nouveaux mondes indépendants.

```sh
node --test tests/unified/common-evidence-window.test.mjs tests/unified/common-surface-program.test.mjs
node scripts/unified/surface-oversight.mjs ../u-lab/U779-matrix model,prior,paired,window,direct,permuted,first,denied,separate,reread,delayed,forecast,target 4
```
