# Une correspondance unique peut encore tromper

[Contre-épreuve](contrepreuve.mjs) · [Construction et contrôles](barres.mjs) · [Reçu](barres.json)

Dans chacun des huit groupes, deux lecteurs ont produit des emblèmes et des barres encadrées. La première barre est longue. La seconde est courte. La première source est demandée. Les deux barres figurent dans les choix. La couverture stricte et le calcul ciblé proposent tous deux la barre longue. Les deux ordres de réponse sont testés dans chacune des quatre dispositions.

Le correcteur change le sens de ces observations sans modifier les pixels ni les gestes antérieurs. Les prévisions complètes ont la même empreinte entre les six interprétations avant le clic de réponse. La proposition conditionnelle est donc identique. Un clic correct peut reposer sur une attribution fausse. Le signal générique de changement après un clic juste et un clic faux est ici rigoureusement identique. Le correcteur connaît le verdict stipulé, l’observateur constate seulement le changement.

## Pourquoi répéter maintenant ?

Deux hypothèses sont mises en concurrence. La première prédit une lecture stable. La seconde prédit une variation après la première lecture réussie d’un autre sujet. Avant cet événement, les deux prédisent la même barre. Une répétition immédiate ajoute une lecture et un retour, sans changer la décision. Le calcul de couverture, lui, n’a plus rien à demander dès que les deux motifs sont disponibles.

Une autre branche s’arrête juste avant l’ouverture. Les mêmes pixels qu’après le premier retour sont visibles. Le sujet tiers a désormais été lu. La contre-épreuve propose de **relire la première source** puisque les prédictions divergent. Elle vérifie à nouveau la liaison visuelle. Si le sujet attendu est illisible, absent ou différent, le résultat sur la stabilité est indéterminé. Si le motif change pour le même sujet, le mécanisme de conflit déjà présent dans BCA-02b retire le fait litigieux. L’apport testé ici est le moment choisi pour relire. La fonction `judge` classe les réfutations après observation et ne décide pas du retrait. Le fait indépendant subsiste. La sonde ne se répète pas après son propre retour.

| Interprétation du correcteur | Sans contrôle supplémentaire | Après relecture et retour, +2 gestes |
| --- | --- | --- |
| La barre est la valeur stable demandée | 8 justes et fondées | 8 justes et fondées |
| La progression varie, la valeur correcte est courte | 8 erreurs | 8 refus utiles |
| La progression varie, la valeur correcte est longue par coïncidence | 8 justes sans preuve valide | 8 refus, perte du succès fortuit |
| La progression reste au même palier, la valeur correcte est courte | 8 erreurs | 8 erreurs |
| L’emblème signifie exclure cette valeur | 8 erreurs | 8 erreurs |
| Les deux images sont passives | 8 essais inertes | 8 essais inertes |

Les 48 lignes expérimentales sont huit préfixes publics avec six règles stipulées. Le contrôle écarte 8 des 24 erreurs et fait aussi disparaître 8 réponses heureuses sans preuve. Les 16 erreurs restantes ont deux explications distinctes. Même une vraie valeur stable ne dit pas comment l’utiliser. Les 8 essais inertes sont comptés à part et suspendus sur leur vue. Aucune des fréquences de ce tableau ne constitue une probabilité en production.

## Ce qu’une intervention permet de dire

Le correcteur croise en plus deux valeurs et deux états de progression, en les variant séparément. Quand le signal est construit à partir de la valeur, changer seulement la progression conserve l’empreinte et le choix. Quand il est construit à partir de la progression, changer seulement la valeur conserve les deux. Ce contrôle vérifie la sensibilité du calcul à l’image dans les deux constructions. Il ne donne pas à l’observateur la capacité de manipuler isolément ces variables dans un jeu inconnu.

**Limite de la révision.** Une barre différente réfute la stabilité de l’échantillon dans cette portée. Une valeur réellement variable pourrait produire le même retour. Une barre identique réfute la variation systématique après cette visite. Elle laisse possibles la valeur stable, une progression sur un palier, une décoration fixe ou une autre convention. Répéter n’est utile que pour départager les prédictions effectivement distinctes. La sonde est proposée pour un contraste choisi par le banc. Son coût n’est pas optimisé et elle ne dispose d’aucune autorité de commande.

Reproduction sous Node 24 dans BCA-02c par `node barres.mjs | cmp - barres.json`.
