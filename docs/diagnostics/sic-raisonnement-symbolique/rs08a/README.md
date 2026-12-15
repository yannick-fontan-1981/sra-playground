# RS-08A · Peut-on prévoir la compensation avant de choisir ?

[Résultats](resultat.json) · [Calcul commun](../../../../src/sic/resource-questions.ts) · [Tests](../../../../tests/sic-compensation.test.ts) · [Référence 06V](../rs06v/README.md)

**C18** s’ouvre quand deux contributions concernent une même grandeur bornée et qu’on peut faire varier la première. Une borne permet d’envisager un équilibre. Elle ne garantit pas que le total reste constant. L’hypothèse concurrente est que le stock diminue sans hausse équivalente de l’autre côté.

Deux lecteurs forment maintenant une prévision avant leur recherche ou leur choix. Le [placement](../../../../src/sic/slot-transfer.ts) envisage le retrait d’un jeton sélectionné et l’occupation d’une case supplémentaire. L’[affectation](../../../../src/sic/ordered-replenishment.ts) envisage la dépense d’une unité du quota et l’allongement de la file. La quantité à dépenser vient de l’opération envisagée. Le calcul commun vérifie les quatre prémisses de la question dans l’observation d’origine avant de prévoir les deux quantités. Il accepte aussi un débit de plusieurs unités.

| Depuis L1 | Ouvertures aux gestes observés | Prévisions de transfert | Confirmées | Indéterminées | Plusieurs options | Niveaux | Gestes |
|---|---:|---:|---:|---:|---:|---:|---:|
| SB26 | 116 | 58 | 58 | 0 | 8 | 8 | 124 |
| RECR | 17 | 17 | 6 | 11 | 15 | 6 | 53 |

**Ce qui limite l’arbitrage.** Sur SB26, la question existe aussi quand on sélectionne le jeton. La sélection seule ne le déplace pas. Sur huit placements, deux emplacements libres portent la même marque. Les deux projections de quantité sont identiques. Sur RECR, quinze recherches laissent trois premières commandes distinctes parmi les plans, avant le classement par coût et survivants. Elles ajoutent chacune une unité. Dans onze transitions la salle change et le compteur disparaît. L’augmentation visible de la file ne suffit pas à confirmer le débit.

Le [contrôle](verify.mjs) retrouve les 177 commandes, effets, empreintes par niveau et crédits des références, avec les mêmes reprises. Les 64 projections entièrement comparables coïncident aussi avec les prédictions directes. Pour chaque essai, retirer C18 du calcul local supprime la prévision. Un retour simulé où seul le stock baisse la contredit. Les tests distinguent aussi un autre montant compensé, une quantité illisible et une source périmée. Aucun déséquilibre réel n’a été observé.

C18 apporte ici une attente vérifiable et aide à qualifier un retour contraire. Les 38 options supplémentaires sur 23 décisions ne donnent aucune raison de changer le classement. Le moteur conserve les calculs de marque, d’ordre et de coût qui distinguent les commandes. Aucun crédit ou geste gagné. Les deux parcours ont été rejoués sur le moteur modifié. Les 182 niveaux archivés du contrôle de continuité ont été relus. Typage et 883 tests ciblés réussis.

## Reproduction

Réutiliser les deux références locales de 06V. Le [chargeur](native.mjs) enregistre les prévisions de la proposition exécutée et les plans proposés avant le classement final.

```powershell
$dir='docs/diagnostics/sic-raisonnement-symbolique/rs08a'
$out='.sic-iv08/08A'
New-Item -ItemType Directory -Force $out | Out-Null
$env:RS_REUSE='complete'
$env:SIC_REPLAY_REFERENCES='docs/architecture/sic-replay-reference-levels-20261126.json'
foreach ($case in 'SB26 8','RECR 6') {
  $code,$target=$case.Split(' ')
  if (!(Test-Path "$out/$code.jsonl")) {
    $env:RS_QUESTIONS="$out/$code.jsonl.audit"
    node --max-semi-space-size=64 --import "./$dir/native.mjs" scripts/check-sic-chronological.mjs $code $target "$out/$code.jsonl" 1 sic active
  }
}
node "$dir/verify.mjs" .sic-iv08
node --test tests/sic-compensation.test.ts tests/sic-resource-questions.test.ts
```
