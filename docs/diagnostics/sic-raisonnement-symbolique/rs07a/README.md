# RS-07A · Peut-on retirer l’appui ?

[Questions communes](../../../../src/sic/control-questions.ts) · [Lecteur des plaques](../../../../src/sic/pressure-group-transfer.ts) · [Retours](../../../../src/sic/frame-contact-trial.ts) · [Résultats](resultats.jsonl)

## Ce que la scène permet de supposer

**C08** s’ouvre avant le premier appui de SS10 L2. Le souvenir du L1 identifie le motif des plaques. La disposition d’un passage et la couleur dominante d’une fermeture fournissent un effet possible. La comparaison directe des couleurs dans ce lecteur a cédé la place à la liaison de deux sites distincts portant le même signe. La question laisse ouvertes l’activation, l’inactivation ou l’absence d’effet. Le moteur émet aussi C01 pour les deux marques. Le lecteur de commande doit poursuivre la lecture jusqu’à C08.

**C25** demande un effet actif, une condition active, un lien et une manière de faire cesser la condition. La porte est encore fermée au geste 12 avec une plaque occupée. Après le geste 46, les deux plaques sont occupées et la porte est ouverte. Les trajets disponibles permettent d’envisager de retirer chaque appui. Plusieurs trajets peuvent viser une même plaque. La possibilité de remettre la caisse et la valeur de l’information sont examinées ensuite.

**Retour** · Un trajet annoncé ne prouve rien. La mesure est liée à la source de la proposition, à l’opération achevée et à une unique plaque libérée, les autres restant actives. Une issue illisible reste indécise. Les essais unitaires couvrent aussi le maintien de l’effet et la perte d’une condition.

## SS10, depuis L1

| Essai | L1 | L2 | Lecture |
|---|---:|---:|---|
| Arbitrage actif | 73 | 61 | Les deux modèles permettent la même sortie. Le test est écarté. |
| Miroir horizontal avec palette transformée | 73 | 61 | Mêmes coûts. Les rôles changent de position. |
| Test maintenu, arbitrage de coût suspendu | 73 | 85 | La porte se ferme au geste 61. Undo au geste 62. |

Les trois séquences de L2 sont identiques à [H](../rs05h/spatial.json). Les 24 gestes économisés viennent de l’arbitrage déjà présent dans H. Le changement apporte des hypothèses explicites et un retour interprétable. Il conserve les lecteurs de motifs, les rôles de poussée et de traction, la recherche de trajet et la vérification des sous-ensembles.

**Défaut rencontré** · Une première version lisait seulement la première correspondance, C01. Elle manquait C08 et perdait L2 à 150 gestes dans les trois conditions, avec un premier écart dès le deuxième geste. Ce témoin documente la dépendance du lecteur à C08. Il ne démontre aucune supériorité sur l’ancienne règle directe. Le miroir teste une redistribution des signes dans un même jeu. Le transfert à un autre mécanisme reste à mesurer.

## Vérification

Les [tests](../../../../tests/sic-control-questions.test.ts) couvrent les deux sens possibles du retour, les sites confondus, les autres observations, les retraits et le recouvrement C01/C08. Le [vérificateur](verify.mjs) retire chaque relation des questions émises et contrôle les commandes complètes du L2. Il réutilise les références antérieures. Les observations brutes restent locales.

```powershell
$lot='docs/diagnostics/sic-raisonnement-symbolique/rs07a'
# Pour contrôler les enregistrements existants
node "$lot/verify.mjs" $out
# Pour reproduire les expériences uniquement dans un dossier neuf
New-Item -ItemType Directory "$out/corrected" -Force
foreach ($mode in 'full','mirror','contrast') {
  node --max-semi-space-size=64 "$lot/run.mjs" "$out/$mode.json" $mode first
  node --max-semi-space-size=64 "$lot/run.mjs" "$out/corrected/$mode.json" $mode
}
node "$lot/verify.mjs" $out
```
