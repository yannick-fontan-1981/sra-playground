# RS-07H · Quand une autre stratégie prépare une comparaison

[Mécanisme commun](../../../../src/sic/effect-handoff.ts) · [Configuration](../../../../src/sic/configuration-trials.ts) · [Tests](../../../../tests/sic-effect-handoff.test.ts) · [Résultats](resultat.json) · [Contrôle](verify.mjs)

## Quand poser la question

Deux commandes ont fait apparaître la même variation en deux endroits différents. Le premier changement reste visible pendant le second. Une stratégie qui observe ces retours publics peut présupposer une correspondance **C01**. Une configuration nouvelle permet d’essayer une autre combinaison **C09**. L’essai dépend de l’observation d’origine qui relie la première commande au site **C24**. Les trois questions sont formulées avant la commande.

La sélection d’une couleur dans [HOLE](../rs07g/README.md) et la comparaison de deux changements partagent maintenant la vérification de l’accès, de l’usage compatible et de sa source. Chaque lecteur vérifie encore la géométrie et la stabilité de son contexte. La chronologie, les commandes disponibles et le changement de niveau sont contrôlés. La lecture d’une paire ambiguë ne donne aucune priorité à un partenaire arbitraire.

## Quand agir

Le lecteur des configurations propose déjà la commande de comparaison dans sa recherche de configurations. Il attendait un geste sans effet avant de la proposer à l’arbitrage. Le changement consiste à tenir compte d’un essai indépendant qui a déjà laissé la scène intacte juste avant l’ouverture. Sa référence doit correspondre à la dernière observation. Si les deux interventions se suivent et apportent toutes deux de l’information, la question existe et la stratégie en cours garde sa place.

- Sur **SPOR L1**, au geste 8, l’exploration change un site de 0 à 3. Au geste 9 une autre commande laisse la scène intacte. Au geste 10 un second site passe de 0 à 3. L’essai est avancé du geste 12 au geste 11. La prédiction d’inversion du premier site est contredite. La scène a changé ailleurs et les deux sites conservent leur valeur. Le moteur bloque cette prédiction dans ce contexte et garde la preuve de la seconde commande.
- Sur **CATR L1**, deux sites passent de 12 à 10 aux gestes 22 et 23. Les deux gestes sont informatifs. Une première variante a donné la priorité à la paire seule. Elle déplace le geste sans effet de 24 à 26. Les commandes coïncident ensuite du geste 27 au 67. Au geste 68, au niveau 5, la stratégie de transfert local choisit une autre commande. Le niveau 5 échoue au plafond de 80. Le retrait de la seule priorité rétablit le parcours complet. L’ordre de l’apprentissage importe, la loi interne précise qui a changé reste à isoler.
- La correction conserve l’empreinte de CATR sur les six niveaux. Les cinq occasions de poser la question donnent zéro prise de priorité. La sélection de HOLE reste exploitable en repli. Sur GLOB aucune paire ne déclenche cette anticipation.

## Comparaison et limites

| Jeu | Portée depuis L1 | Référence | Paire seule | Avec contrôle indépendant |
|---|---|---:|---:|---:|
| SPOR | L1 | 14 | 13 | 13 |
| SPOR | L1 à L6 | 121 | non mesuré | 120 |
| CATR | L1 à L6 | 119 | 4 crédits sur 6 | 119 |
| GLOB | L1 à L6 | 79 | 79 | aucune paire, parcours réutilisé |
| HOLE | L1 en repli | 5 | 5 | même lecteur, parcours réutilisé |

Sur SPOR, un premier parcours en parallèle de CATR expire au niveau 6 après 29 commandes en 29 002 ms pour une limite de 29 000 ms. Le parcours isolé termine ce niveau en 30 gestes et 22 069 ms sous la même limite. Les empreintes des cinq premiers niveaux sont comparées dans le contrôle.

Les références des parcours complets viennent de [RS-06M](../rs06m/jeux.csv). Pour SPOR L1, le témoin relancé avant modification reproduit cette empreinte. Le contrôle de CATR retire la priorité dans la nouvelle voie. Pour HOLE la référence est le chemin de repli de G. GLOB et HOLE ont été mesurés avant le dernier ajustement de priorité. Aucune paire de GLOB ne l’emprunte et le changement ne concerne pas la sélection de couleur.

Sur les sept occasions de SPOR et CATR, la règle directe qui connaît déjà la paire et le retour indépendant donne la même priorité. La règle plus simple qui privilégie immédiatement une paire se trompe sur CATR. Le bénéfice isolé est le partage des conditions de réemploi. Aucun avantage de coût sur une règle directe aussi informée n’est établi. Aucun lecteur retiré, aucun crédit supplémentaire revendiqué.

## Reproduction

Depuis la racine avec Node 24, utiliser les journaux de M et G sous `.sic-iv08`. Les mesures normal et updated de SPOR correspondent au témoin et à la paire seule au premier niveau. L’option pair du contrôle reproduit cette dernière priorité et la variante par défaut la retire. Le relevé final conserve aussi les paires déclinées.

```powershell
$lot='docs/diagnostics/sic-raisonnement-symbolique/rs07h'
$env:SIC_REPLAY_REFERENCES='docs/architecture/sic-replay-reference-levels-20261126.json'
$env:RS_REUSE='complete'
foreach ($case in @(
  'SPOR 1 normal cut off','SPOR 1 updated cut pair','CATR 6 CATR cut pair',
  'CATR 6 controlled cut off','CATR 6 final-CATR native on','SPOR 6 solo-SPOR native on',
  'GLOB 6 GLOB native on'
)) {
  $game,$levels,$name,$loader,$env:RS_PRIORITY=$case.Split(' ')
  $file=".sic-iv08/07H/$name.jsonl"
  if (!(Test-Path $file)) {
    $env:RS_QUESTIONS="$file.audit"
    node --max-semi-space-size=64 --import "./$lot/$loader.mjs" scripts/check-sic-chronological.mjs $game $levels $file 1 sic active
  }
}
node "$lot/verify.mjs" .sic-iv08
```

Le contrôle utilise en plus le relevé de HOLE sous 07H/hole selon la procédure de G et le fichier du dépassement de temps 07H/final-SPOR. Il n’est pas nécessaire de provoquer ce dépassement pour tester le moteur. Les tests ciblés passent (119), ainsi que la vérification TypeScript. Le contrôle de continuité relit les 182 lignes de niveaux des 28 jeux archivés à b673164f0. Une exécution fraîche reste à faire avant intégration. Aucune nouvelle campagne des 111 jeux.
