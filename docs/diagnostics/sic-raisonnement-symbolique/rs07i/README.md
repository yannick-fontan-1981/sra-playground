# RS-07I · Réexaminer une prédiction contredite

[Comparaison](../../../../src/sic/configuration-trials.ts) · [Retour mesuré](../../../../src/sic/configuration-trial-explanation.ts) · [Tests de transfert](../../../../tests/sic-effect-handoff.test.ts) · [Preuves](resultat.json) · [Contrôle](verify.mjs)

## SPOR depuis L1

| Version | L1 | L2 | L3 | L4 | L5 | L6 | Total |
|---|---:|---:|---:|---:|---:|---:|---:|
| Référence M | 14 | 14 | 17 | 17 | 29 | 30 | 121 |
| [H](../rs07h/README.md) | 13 | 14 | 17 | 17 | 29 | 30 | 120 |
| I | 12 | 14 | 17 | 17 | 29 | 30 | 119 |

Les onze premiers gestes restent identiques entre H et I. Au geste 11, la première commande ne rétablit pas la marque antérieure. Les deux sites gardent leur valeur et la scène change ailleurs. Auparavant, l’agent repartait explorer, obtenait un retour sans effet puis essayait la seconde commande. I conserve les deux observations initiales, le contrôle indépendant et la contradiction. Il essaie immédiatement la seconde commande. La suite des commandes et retours physiques coïncide avec H après suppression du geste sans effet.

## Deux explications à départager

**C11** ouvre la possibilité d’un lien entre l’intervention et le changement extérieur. Cette coïncidence ne suffit pas à établir un lien causal. **C13** demande si la seconde commande permet de départager deux prédictions. Si les marques restent affichées malgré l’activité des commandes, les deux sites mesurés garderont leur valeur. Si la seconde commande permet une inversion indépendante, seule sa marque changera. L’essai est proposé avant de connaître le crédit.

Le premier modèle est compatible avec les 26 images de l’ancien plateau où les deux marques persistent. Une région différente change. Le second modèle est contredit sur cette fenêtre. Rien ne démontre une permanence indéfinie ni que le maintien de ces marques soit la condition de victoire. L’absence de mesure laisse le verdict ouvert. Une troisième valeur lisible peut contredire les deux modèles.

La reprise demande les preuves du premier essai, les sites intacts, une différence effective ailleurs, une seconde commande disponible et une configuration encore accessible. Une preuve absente, un échec déjà connu pour la seconde commande ou un changement de niveau interdisent cette reprise. Une seconde contradiction ne relance pas la séquence.

## Portée

La règle directe qui essaie l’autre commande encore disponible choisit elle aussi ce geste sur SPOR. Les deux gains par rapport à M proviennent d’essais ciblés sur ce jeu. Le gain face à une règle directe informée et le transfert spontané vers un deuxième jeu restent ouverts.

Deux scènes synthétiques changent la forme, la palette, la position et les clics. Les tests contrôlent la commande du lecteur natif, les preuves conservées, l’ambiguïté et les contradictions. Les journaux de H sur CATR et GLOB ne contiennent aucune comparaison exécutée qui puisse ouvrir cette reprise. Le contrôle vérifie cette condition sur les 186 événements disponibles. Ces jeux n’ont pas été relancés pour I.

Le parcours natif a enregistré les prédictions et les mesures de retour. Le champ structuré de verdict a été ajouté ensuite et vérifié sur ces mesures ainsi que dans les tests du lecteur natif. Les 119 tests ciblés passent. Le contrôle de continuité a relu les 182 lignes de niveaux de l’archive des 28 jeux. Une campagne fraîche reste à faire avant intégration.

```powershell
$lot='docs/diagnostics/sic-raisonnement-symbolique/rs07i'
$file='.sic-iv08/07I/SPOR.jsonl'
$env:SIC_REPLAY_REFERENCES='docs/architecture/sic-replay-reference-levels-20261126.json'
$env:RS_REUSE='complete'
$env:RS_QUESTIONS="$file.audit"
if (!(Test-Path $file)) {
  node --max-semi-space-size=64 --import "./$lot/native.mjs" scripts/check-sic-chronological.mjs SPOR 6 $file 1 sic active
}
node "$lot/verify.mjs" .sic-iv08
```

Le vérificateur reprend les témoins `solo-SPOR`, `final-CATR` et `GLOB` de H.
