# RS-06R · Quelle case reçoit le clic ?

[Protocole](PROTOCOLE.md) · [Résultats et cinq témoins](resultats.json) · [Contrôle](verify.mjs) · [Chantier commun](../CHANTIER-COMMUN.md)

Sur MIND, SIC retrouve **6 niveaux en 93 gestes depuis L1**, dont 75 entrées et 18 soumissions. Chaque commande, son effet enregistré, les empreintes par niveau et la trace complète concordent avec [RS-06M](../rs06m/jeux.csv). Aucun geste de test supplémentaire, aucun geste gagné. Le calcul apporte une distinction que le système antérieur supposait résolue.

## Le premier désaccord au niveau 4

Les quatre premiers clics sur les colonnes 1 à 4 remplissent les cases 1 à 4. La soumission au geste 36 libère la rangée. Avant le geste 37, deux explications sont encore possibles.

| Clic en deuxième colonne | Case 1 | Case 2 | Case 3 | Case 4 |
|---|---:|---:|---:|---:|
| Première case libre | 14 | 3 | 3 | 3 |
| Même colonne | 3 | 14 | 3 | 3 |
| Retour observé | 14 | 3 | 3 | 3 |

3 est la couleur de fond et 14 celle de la commande. La première case distingue les modèles. Le contrôle exige que la rangée entière concorde. Cette preuve écarte l’insertion dans la même colonne pour le reste du niveau. À la frontière suivante les deux hypothèses redeviennent possibles.

| Niveau | Gestes | Prédictions identiques | Colonne non testable | Geste du départage depuis L1 | Entrées ultérieures avec preuve |
|---|---:|---:|---:|---:|---:|
| 1 | 8 | 3 | 3 | aucun | 0 |
| 2 | 8 | 1 | 2 | 13 | 2 |
| 3 | 15 | 1 | 3 | 22 | 7 |
| 4 | 20 | 4 | 0 | 37 | 11 |
| 5 | 18 | 5 | 0 | 58 | 9 |
| 6 | 24 | 5 | 0 | 76 | 14 |
| Total | 93 | 19 | 8 | 5 départages | 43 |

Les 19 accords portent sur l’effet du clic déjà choisi. Ils ne suffisent pas à établir C15, qui demande deux recommandations indépendantes. Les 43 réutilisations limitent les hypothèses examinées. On ne leur attribue aucun crédit supplémentaire.

## Portée du remplacement

Le [lecteur des entrées](../../../../src/sic/feedback-trial.ts) remplace ses deux contrôles directs du préfixe attendu par [une prévision commune](../../../../src/sic/ordered-placement.ts). C13 recherche un désaccord avant exécution. Inner Voice vérifie les deux propositions au retour. Si la commande diffère, si la rangée est illisible ou si deux rangées sont compatibles, aucune preuve ne peut être attribuée. La colonne est celle du bouton visible à cet instant. Une colonne déjà pleine ou absente sort du domaine de l’hypothèse d’insertion.

Les [essais natifs](../../../../tests/sic-ordered-feedback-transfer.test.ts) soumettent la même ouverture aux deux lois sur deux géométries et palettes. Pour chaque paire, la prévision et le clic initial sont identiques. Le résultat autorise la poursuite dans les deux cas séquentiels et arrête le plan dans les deux cas positionnels. Les [contrôles du calcul](../../../../tests/sic-ordered-placement.test.ts) couvrent aussi les rangées de trois à dix cases et les sources altérées.

Le choix de la combinaison, la lecture des marques et la soumission restent spécialisés. L’arrêt sur la loi positionnelle ne résout pas encore cette variante. MIND est le seul parcours de référence à employer cette stratégie. La généralisation à un second jeu du catalogue reste ouverte.

## Reproduction

Le premier lancement s’est arrêté au premier geste sur une propriété absente représentée par `undefined`. La proposition omet désormais cette propriété. Le parcours complet après correction est le seul utilisé dans les résultats. La première commande Node produit le nouveau journal sur une destination vierge. Pour vérifier un journal existant, exécuter uniquement la dernière commande avec les archives de M.

```powershell
$env:RS_REUSE='complete'
$env:SIC_REPLAY_REFERENCES='docs/architecture/sic-replay-reference-levels-20261126.json'
$dir='docs/diagnostics/sic-raisonnement-symbolique/rs06r'
node --import "./$dir/native.mjs" scripts/check-sic-chronological.mjs MIND auto .sic-iv08/06R/mind-complete.jsonl 1 sic active
node "$dir/verify.mjs" .sic-iv08/06M/catalogue .sic-iv08/06R/mind-complete.jsonl
```
