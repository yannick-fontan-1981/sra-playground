# RS-06Z · Déclencher les présuppositions séparément

[Tableau des 28](../rs06y/TABLEAU.md) · [Résultats](resultats.jsonl) · [Contrôle](verify.mjs) · [Lecteur](../../../../src/sic/relation-hypotheses.ts)

## Sur les 84 expériences de COMB et TEQU

L’ancien contrat imposait sept identifiants simultanés. Il confondait notamment un objectif inachevé avec une place vide, et une valeur relue avec une condition que l’agent peut faire cesser. Il subsiste comme témoin dans le test du compilateur. Les lecteurs transmettent maintenant leurs relations au [même catalogue](../../../../src/sic/coherence-patterns.json).

| Question | Faits avant la commande | Rôle dans ces 84 expériences |
|---|---|---|
| C01 · correspondance | Une commande et la carte courante partagent une couleur, ou une pièce et une réserve disponible ont la même largeur estimée. | 84 ouvertures. Le choix n’exige pas cette question. |
| C02 · complétude | Il faut identifier un motif, une place et son vide. | Aucune attribution. Le lecteur des séries à trou fournit séparément les trois relations. |
| C08 · dépendance | Une commande et un élément variable doivent partager un signe. | Aucune attribution dans cette expérience. Une variation isolée ne suffit pas. |
| C11 · causalité | L’intervention et le changement ont le même intervalle vérifié sur le ticket. | 84 appuis. Le lien reste à éprouver, y compris par répétition. |
| C13 · information | Une même commande disponible a deux prévisions incompatibles sur une coordonnée protégée. | 84 paires enregistrées avant le résultat. |
| C24 · provenance | La valeur à protéger vient d’une observation identifiée et sert au prochain essai. | 84 réemplois. Le retrait de la transition suspend la proposition locale. |
| C25 · persistance | L’effet et la condition sont actifs, un lien est visible et on peut faire cesser la condition. | Aucune attribution. Relire la valeur ne fournit pas de relâchement. |

La sélection conserve ses garde-fous de tâche et son ordre par coût. Les trois questions requises partagent une même transition. Leur retrait individuel est testé sur des scènes construites. Retirer la transition sur les parcours suspend le lecteur. Le choix de repli du moteur entier reste inconnu pour ces 84 gestes.

## Comparaison depuis L1

| Jeu | Niveaux | Gestes | Retour |
|---|---:|---:|---|
| COMB | 6 | 85 | 73 observations confirment la conservation, 6 crédits closent l’essai. |
| TEQU | 6 | 93 | 5 observations confirment la conservation. |
| ONDE | 6 | 32 | Au geste 11, retirer la provenance du rôle, le déplacement du cadre ou le contraste remplace (47,1) par (45,35) dans l’arbitrage local. |

Les trois traces sont identiques à [M](../rs06m/README.md), y compris les préfixes, effets et stratégies. Les 53 paires de [Y](../rs06y/README.md) et les 84 paires retrouvées sur ces parcours documentent les 137 cas historiques de C13 sur deux versions. Une paire divergente permet de poser la question. Elle ne démontre ni que les deux modèles sont également plausibles ni que l’essai était indispensable au crédit.

Sur ONDE les deux sources relèvent de C24 et C11. L’ancienne attribution à C25 et C08 est retirée. Le changement au retrait d’une source mesure une décision locale commune aux trois présuppositions. La vérification du crédit avec la décision alternative reste ouverte.

## Reproduction

Utiliser Node 24, les archives strictes de M et un dossier local vide. Exécuter chaque jeu une fois de manière séquentielle. Le premier essai COMB simultané aux autres contrôles a expiré à 77 gestes, au niveau 6. L’essai isolé termine ce niveau en 11 868 ms sur 15 000. Aucun plafond n’a été relevé.

```powershell
$env:SIC_REPLAY_REFERENCES='docs/architecture/sic-replay-reference-levels-20261126.json'
$env:RS_REUSE='complete'
$doc='docs/diagnostics/sic-raisonnement-symbolique'
foreach ($code in 'COMB','TEQU','ONDE') {
  node --max-semi-space-size=64 --import "./$doc/rs05o/native.mjs" scripts/check-sic-chronological.mjs $code auto "$out/$code.jsonl" 1 sic active
}
node "$doc/rs06z/verify.mjs" $archivesM $out
```

Le vérificateur contrôle chaque témoin avant l’action, retire ses termes un par un et rapproche les preuves des tickets. Le contrôle ciblé comprend 1 132 tests et la vérification TypeScript. Aucun nouveau crédit revendiqué, aucune nouvelle campagne des 111 jeux.
