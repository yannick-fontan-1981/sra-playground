# RS-08N · Généraliser une explication d’entraide

[Protocole](PROTOCOLE.md) · [Mesures et preuves](resultat.json) · [Contrôle sur les reçus](verify.mjs) · [Code des rôles](../../../../src/sic/inner-voice-cooperation.ts) · [Tests](../../../../tests/inner-voice-cooperation.test.ts)

## Ce qui passe au moteur commun

La généralisation par explication [generalizeProof et transferProof](../../../../src/sic/inner-voice-proof-transfer.ts) entre dans le choix actif de SIC. Lorsqu’un retour atteste le déplacement simultané de tous les participants d’une pièce, le moteur construit une hypothèse pour tenter une nouvelle coopération. La preuve relie les fonctions observées des prises au corps et aux relations entre les prises. Les noms des objets sont remplacés par des variables. Au réemploi, le moteur doit trouver des liaisons compatibles et citer les observations sources et le retour commun. Une réussite montre que cette composition a fonctionné. Elle ne prouve pas que chaque participant était indispensable.

Le [lecteur de prises](../../../../src/sic/handle-crew.ts) fournit encore les rôles observés. L’hypothèse locale après un blocage reste séparée du schéma tiré d’un succès. Il reste à faire reposer la même décision sur un second lecteur indépendant. La production des phrases du Resolution Summary n’a pas été modifiée.

Le calcul d’affectation local a été supprimé. Les poignées emploient maintenant [minimumAssignment](../../../../src/sic/minimum-assignment.ts), déjà utilisé dans les relais et la composition d’acteurs. Les 66 066 graphes carrés de compatibilité de taille 1 à 4 donnent le même verdict qu’une énumération exhaustive des possibilités. Les deux trajets antérieurs restent identiques. Le lecteur et son planificateur sont toujours présents.

## Résultat natif depuis L1

Moteur `3ffead725`, jeu HDLE `aec9317a7` monté depuis main comme en [08M](../rs08m/README.md), SIC actif, un travailleur, plafond de 240 par niveau, cible L3. Temps interne de 52,5 secondes. Aucun reset ni undo.

| Niveau | Gestes | En continuation | Translations successives du même corps dans une série |
| --- | ---: | ---: | ---: |
| L1 | 82 | 55 | 10 |
| L2 | 56 | 29 | 11 |
| L3 | 70 | 36 | 6 |

Les 208 commandes atteignent le L4. Les commandes, images et tickets des L1 et L2 ont les empreintes de 08M. Le premier essai en `1f7b8d270` conservait les mêmes gestes mais le L2 tombait à 22 continuations. La préparation collective interrompait des trajets individuels et le tri des prises changeait l’ordre des possibilités futures. La correction conserve les séries antérieures. La cible de 08M s’arrêtait au L2. Aucun échec chronométré de 08M au L3 n’est allégué.

Au L3, une interaction au geste 1 fait apparaître une prise. Le 2 révèle simultanément un support fixe et trois acteurs solidaires du corps. Le 19 échoue avec un seul acteur sur une autre pièce. Les gestes 24 à 27 font avancer cette pièce avec deux acteurs. Les trois cibles sont atteintes aux gestes 13, 27 et 70. Après retour vers le premier objet et rotation de ses prises, la preuve du geste 2 est encore citée au geste 63. Les 17 observations de transport collectif comprennent 13 déplacements à trois et 4 à deux. Les observations terminales de niveau ne servent jamais à inférer une liaison.

## Ce qui change le choix

Le vérificateur recalcule 34 premières propositions de séries du L3 avec les observations réelles. Les retraits sont locaux au module et isolés. Un autre acteur pour un clic constitue un choix différent. Un silence indique que le module ne propose plus de geste. L’arbitrage entre toutes les stratégies n’est pas relancé pour ces retraits.

| Retrait | Décisions examinées | Gestes où une autre proposition apparaît | Silences |
| --- | ---: | --- | ---: |
| Seule preuve d’entraide du geste 2 | 34 | 28, 29, 37, 38, 63, 64 | 0 |
| C01 · correspondance | 34 | aucun | 34 |
| C14 · cohérence du but | 34 | aucun | 34 |
| C13 · cohérence informationnelle | 3 | 1, 2, 3 | 0 |
| C07 · complémentarité | 16 | 2, 57, 66 | 8 |
| C28 · hiérarchie des contraintes | 10 | 55, 63, 64 | 4 |

Les trois derniers retraits changent huit décisions distinctes. Les lignes se recouvrent. Au geste 63, la preuve fait sélectionner un autre acteur au lieu de repartir directement à gauche. Ces comparaisons établissent un effet sur les choix. Elles ne mesurent ni la nécessité de chaque règle pour le crédit ni un avantage face à un témoin direct à connaissances égales.

## Portée des contrôles

116 tests ciblés sur le premier candidat, puis 49 tests centrés sur les règles modifiées après correction et contrôle TypeScript. Continuité contrôlée sur les 182 niveaux archivés et séparément sur les trois niveaux HDLE. Les tests changent les noms, l’orientation et les rôles, déplacent ou retirent le motif et éprouvent les preuves manquantes, les doublons et les contradictions. La campagne historique sur 111 jeux ne couvre pas cette révision. Aucun nouveau principe n’est ajouté au décompte des six calculs partagés.

```powershell
node --test tests/inner-voice-cooperation.test.ts tests/inner-voice-episode.test.ts tests/sic-handle.test.ts
node docs/diagnostics/sic-raisonnement-symbolique/rs08n/verify.mjs .sic-iv08
```

La dernière commande nécessite le répartiteur monté et les reçus locaux des deux essais. Elle vérifie les commandes et les gardes du parcours puis recalcule les retraits, sans rejouer une campagne SIC.
