# RS-05K.2 · Retrouver la preuve qui commande un raisonnement

[Feuille de route](../CHANTIER-COMMUN.md) · [Résultats et empreintes](results.json) · [Moteur](../../../../src/sic/inner-voice-proofs.ts) · [Tests](../../../../tests/inner-voice-proofs.test.ts)

**Verdict.** Sur LP85, la voix identifie trois dépendances qui changent effectivement la commande. Sur COMB et TEQU, elle distingue les prémisses nécessaires à une proposition des prémisses qui restent vraies sans l’expérience. Sur FITE, aucune dépendance de ces deux types n’est attribuée. Deux variantes de laboratoire montrent le transfert à une troisième représentation et une intervention causale en mode actif. Le bénéfice d’une nouvelle politique sur un jeu inédit reste ouvert.

## De la preuve au geste

Le suivi est disponible dans les modes relationnels de K. SIC conserve son chemin habituel. Le module de [jugement des relations](../../../../src/sic/relation-hypotheses.ts) recalcule la proposition en retirant ensemble l’intervention et sa copie issue du ticket. La [lecture des groupes](../../../../src/sic/learn-scope-effects.ts) retire chaque paire d’observations dans une vue détachée, puis vérifie si le même refus tient encore. Le plateau, les autres faits et les essais de la stratégie restent en place.

La trace relie chaque source au geste effectivement autorisé, à sa stratégie, à son retour et au lecteur ultérieur. Une copie du même fait ne crée aucun vote supplémentaire. Le champ `voiceProof` accompagne le ticket. [InnerVoice.prepare et acquire](../../../../src/sic/inner-voice.ts) vérifient session, séquence, plan, étape, commande et retour. La lecture peut coexister avec les autres adaptateurs. Le champ `proof` de l’entrée et `inspectRelations().proofs` donnent accès aux faits structurés. Le chemin ne lit aucune phrase du Resolution Summary et ne change pas son affichage.

- **P03 et P05** · Réunir les copies d’une transition sous un même numéro de geste producteur. Conserver les lecteurs distincts et leurs dépendances.
- **P26** · Calculer quelles conclusions disparaissent, lesquelles restent admises et quelle proposition redevient possible. Le retrait reste local à la simulation.
- **P30** · Distinguer proposition, sélection par cette voie, geste identique choisi indépendamment, effet, absence de test et changement de niveau.
- **P31** · Séparer effet local et crédit officiel. Le progrès intermédiaire vers un but arbitraire reste à modéliser.

Le retour est lié au geste avant de libérer l’étape suivante. L’acquisition différée complète ensuite la bonne expérience. Une première version ne conservait que deux des trois entrées de LP85 dans le journal natif. Le correctif a été vérifié sur le parcours complet. Après annulation, reprise, changement de niveau ou rupture de séquence, les anciens liens ne peuvent plus autoriser une nouvelle attribution. Cette règle concerne le suivi de preuve, indépendamment de la mémoire fonctionnelle.

## LP85 · Prédire le clic qui réapparaîtra

Le parcours depuis L1 atteint L8 après 107 gestes. Les 35 premiers essais du L8 n’ont produit aucune réponse visible. Une autre stratégie en tient compte et écarte ses 35 candidats, trois fois. Les 105 lectures renvoient à **35 expériences et trois décisions**. Le retrait porte sur un seul essai par parcours. Les 34 autres restent disponibles. Les indices choisis couvrent le premier, le milieu et le dernier essai.

| Geste L8 | Preuve retirée | Commande normale | Clic prédit et observé | Total depuis L1 |
|---|---|---|---|---|
| 36 | Essai 1 | (31, 57) | (6, 6) | 155 |
| 38 | Essai 18 | (49, 24) | (30, 30) | 155 |
| 39 | Essai 35 | (31, 57) | (38, 53) | 155 |

Les trois préfixes ont les mêmes tickets et effets jusqu’au retrait. L’intervention exige l’identité complète de l’observation cible, empreinte du plateau comprise. Chaque retrait enlève exactement un fait. La stratégie de groupes reprend alors la main sur la permutation. Les huit crédits sont conservés. Le témoin prend **154 gestes**. L’économie provient du partage déjà présent dans SIC. K.2 identifie la dépendance et prédit l’effet du retrait.

## Transfert et contrôles négatifs

Sur COMB et TEQU, **84** expériences proposées en observation correspondent à la commande que SIC choisit déjà. Leur intervention précédente fournit C08, C11, C13, C24 et C25 pour ce calcul. Sans elle, C01 et C02 subsistent et la proposition sélective disparaît. Il y a 78 effets conformes et six crédits terminaux. La coïncidence des commandes ne permet pas d’attribuer leur sélection à K.

[Deux variantes de laboratoire](transfer.mjs) changent forme, position, espacement, palette et orientation des éléments. En mode actif, les trois essais par variante utilisent le même premier geste. Les parcours complets et ceux où on tente de retirer une référence étrangère (paire inversée) réussissent en deux gestes. Le retrait de la transition pertinente change le deuxième clic et demande quatre gestes. Un test séparé retire un autre fait présent dans la mémoire. Les [tests de permutation](../../../../tests/inner-voice-proofs.test.ts) couvrent aussi 168 couples d’axes sur des représentations de deux à huit dimensions.

Sur [FITE L1](physical.mjs), le rejeu physique des commandes enregistrées réussit en 12 gestes, ou en neuf en omettant les trois premiers. Supprimer seulement le quatrième fait échouer la même suite. Cela établit la nécessité du déplacement pour cette suite. L’absence de dépendance instrumentée ne permet pas de conclure à l’absence de tout apprentissage.

## Comparatif depuis L1

Chaque paire complète a les mêmes budgets, commandes, empreintes de plans autorisés et trajectoires publiques. Les 87 entrées remontées par Inner Voice concordent avec les retours du journal. Les durées additionnent les temps par niveau. Les pics mémoire portent sur le processus entier.

| Jeu | Crédits | Gestes | Entrées | Durée SIC → observation | Pic Mio SIC → observation |
|---|---:|---:|---:|---:|---:|
| COMB | 6 | 85 | 79 | 38,2 → 43,0 s | 1 182 → 1 278 |
| TEQU | 6 | 93 | 5 | 65,9 → 79,7 s | 1 578 → 1 621 |
| LP85 | 8 | 154 | 3 | 66,3 → 64,0 s | 1 515 → 1 534 |
| FITE | 6 | 64 | 0 | 91,0 → 89,0 s | 1 155 → 1 127 |

Un premier essai COMB en parallèle a atteint la limite murale du L6 à 84 gestes. Le nouvel essai a réussi sous le même plafond. La charge et l’instrumentation varient entre essais. Ces durées ne suffisent pas à isoler le coût de la lecture. Les mesures accompagnent le développement du commit `f00b35448`. TEQU et FITE ont été mesurés avant le correctif des séries différées, avec toutes leurs entrées concordantes. Le contrôle de continuité a relu les 27 fichiers existants de K. Les 111 jeux, SS10, SS11 et PRSM n’ont pas été rejoués.

## Reproduction sous PowerShell avec Node 24

Exécuter depuis la racine. Conserver les fichiers complets compatibles et ne lancer que les variantes manquantes. Le rapport utilise les fichiers locaux et le dépôt conserve les résultats consolidés. Les retraits expérimentaux sont injectés dans le banc de mesure uniquement.

```powershell
$r="docs/diagnostics/sic-raisonnement-symbolique/rs05k2"
$out=".sic-iv08/k2-reproduction"
New-Item -ItemType Directory -Force -Path $out | Out-Null
$env:SIC_REPLAY_REFERENCES="docs/architecture/sic-replay-reference-levels-20261126.json"
$runner="scripts/check-sic-chronological.mjs"
node --import "./$r/audit.mjs" $runner COMB,TEQU,LP85,FITE auto "$out/sic.jsonl" 1 sic
$env:READ_VOICE="1"
node --import "./$r/audit.mjs" $runner COMB,TEQU,LP85,FITE auto "$out/observe.jsonl" 1 sic observe
node "$r/report.mjs" $out prepare
foreach($n in 143,145,146) {
  $env:PROOF_CUT="$out/$n.json"
  node --import "./$r/audit.mjs" $runner LP85 auto "$out/cut$n.jsonl" 1 sic observe
}
Remove-Item Env:PROOF_CUT,Env:READ_VOICE
node "$r/physical.mjs" "$out/sic.jsonl" > "$out/physical.json"
node "$r/transfer.mjs" > "$out/transfer.json"
node "$r/report.mjs" $out
```
