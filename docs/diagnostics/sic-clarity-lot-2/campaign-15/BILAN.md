# C15 · Lire l’ordre au retour du contact

[PR #339](https://github.com/yannick-fontan-1981/sra-playground/pull/339) · [Chiffres et durées](qualification.json) · [Avant et après](verdicts.json) · [Destinations des preuves](links.json).

| Étape | Composés | Orange | Why orange | Check orange | Observed orange |
|---|---:|---:|---:|---:|---:|
| C14 v392 | 10 420 | 1 244 | 398 | 109 | 737 |
| Après synchronisation | 10 420 | 1 244 | 398 | 109 | 737 |
| C15 intégrée avec HANO | 10 455 | 1 209 | 398 | 109 | 702 |

Les 22 jeux remportent 143 niveaux depuis L1 en 3 888 gestes. Le témoin synchronisé 49060880900 (16654456361) reproduit les 3 888 lignes C14 de 16636106339. Le [contrôle comparatif](compare.mjs) sur le paquet 16656413737 conserve 11 629 champs et constate 35 gains exclusivement dans les résultats SK48. Aucun remplacement de Why ou Check. Aucun changement sur les 21 témoins. Les 673 restaurations de C14 restent admises.

## Ce qui empêchait la lecture

Le retour natif acceptait la projection sans produire la relation entre les pièces. Le chemin captureReading écartait la famille ordered_contact. Une destination de contact peut avoir une encre nulle. De plus, le centre des échantillons du panneau de référence peut être recouvert par un indicateur de progression. Réinterpréter ce panneau comme une nouvelle consigne perd des couleurs.

Le nouveau lecteur exige un retour sic_verify_contact_order confirmé dans la même session, le même niveau et la révision suivante. Il vérifie les images avant et après, les justifications de la décision enregistrée et la dernière image d’animation. La signature du résultat inclut la décision, les positions, les références, le contrôle, son résultat et le texte. La qualification reste liée aux seuls résultats examinés.

1. Sur guide, 14 résultats. L'identité par couleur doit être unique dans le champ de jeu. Les centres des carrés visibles doivent correspondre aux pièces attendues. À A105, seule la pièce bleue monte. À A112, la verte vient sous la bleue. À A113, le bout du support recule et la paire reste ordonnée. À A118, trois pièces se déplacent. La colonne 38 reste incomplète.
2. Sur deux supports croisés, 21 résultats. Exiger la même disposition des cubes, un support inchangé, aucune destination de cube et un contrôle natif positif. Recompter les premières couleurs dans le bon ordre depuis la base, avant et après. À A193, deux positions concordent contre une auparavant. La couleur encore requise est connue. Le geste suivant reste ouvert.

Un changement de niveau ne valide pas les coordonnées finales. A124 et A157 restent orange, même quand le niveau est gagné. Les exemplaires identiques de A157 ne permettent pas de déduire une identité unique. A158 mesure le support actif. A261 contredit la projection. Les retours ambigus et les changements de rails restent exclus.

## Contrôles

- 61d42d23e0190ee709e592e76747c68f32ce8a7a, arbre 9825324def5409b55956411d8c3715beb794eb31. Relecture native et build 49064935013, archive 16655592100. 100 replis testés. Cas négatifs de preuve incomplète, duplication, retour contradictoire, mauvais canal, session ou image incohérente. 219 positions SS07 et les 15 admissions SS09/LS20 conservées.
- Double contrôle de provenance dans [parents.mjs](parents.mjs). Les imports et les résultats actuels sont vérifiés contre 16634537584. Les producteurs historiques sont vérifiés sur leur propre code et les producteurs du candidat sur le main synchronisé. Les deux régénérations présentent le même écart binaire 87949208727040d01fc4ec111888626120fe9218479935a265597927676df1ab. Le générateur historique et ses signatures sont inchangés. Le paquet utilise les registres suivis dans Git, comme le résumé ordinaire.
- Campagne 49064935010, archive 16656413737. 1 644,523 s du plan à la fin, 9 groupes simultanés au maximum, 1 293,350 s natives cumulées et 1 241,013 s décomptées. Chromium depuis L1 sur SK48, 19, 39, 33, 33, 33, 69, 80 et 42 actions. 39 lignes, 117 images, 436 références activées. Les deux premiers essais de navigation avaient omis les autres niveaux, puis la réinitialisation de la plage du formulaire.
- Continuité 49064938168 et rejeux stricts de PR 49064938164 réussis. Le premier essai WA30 L9 atteint la limite murale. Le second finit en 41,171 s décomptées sur 51 s, sans changement de budget. Archive 16656349141, 10 jeux, 69 niveaux, 3 308 commandes. Source intégrée d1d623beb6d42fd407e46dc4c655a24e5fe2fdc1.

## Évaluation

[Barème](../../sic-choice-rationale-109/explainability-rubric.md). Sur SK48, clarté 4,3, fidélité 4,7, continuité 4,5, utilité des preuves 4,7, couverture historique des candidats 5. Moyenne 4,64, soit 4,6/5. Les pièces et les mouvements s’enchaînent mieux. Le lecteur doit encore parcourir de longs Why et Check et interpréter seul les changements de rails. Les autres notes sont reconduites. Le cinquième axe ne mesure pas la part de textes blancs.

La prochaine cible suggérée est le changement des connexions entre rails sur SK48 L8. Les 28 résultats concernés ont encore Why et Check qualifiés. Commencer par A311, A312, A318–321. Conserver A333 comme témoin.
