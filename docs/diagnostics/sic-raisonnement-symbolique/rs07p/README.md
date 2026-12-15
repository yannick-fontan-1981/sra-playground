# RS-07P · Le geste peut-il tester une réciprocité ?

[Calcul commun](../../../../src/sic/response-trials.ts) · [Raccordement aux rails](../../../../src/sic/observed-rail-transfers.ts) · [Tests](../../../../tests/sic-response-trials.test.ts) · [21 attentes](resultat.json)

Après un effet de A sur B, la disponibilité de B suffit à envisager C16. Le moteur garde cette présupposition même si aucun geste ne permet de la vérifier sur la scène courante.

Avant de choisir, il associe à chaque paire ordonnée les commandes non ambiguës de B dont la projection prévoit un effet mesurable de B sur A. Le lecteur fournit les effets possibles de chaque déplacement sur les emplacements et les charges. Il continue de classer les gestes selon l’objectif du jeu.

Au retour, le moteur confronte uniquement la prévision engagée par le geste exécuté. Les autres sont marquées non testées sur cette observation. Si le déplacement, les bras ou les porteurs ne sont plus comparables, le retour demeure indéterminé. Une absence mesurable contredit la prévision locale. Une réponse en sens inverse ne démontre ni l’identité de l’objet transporté ni la réversibilité de toute la scène.

## GARE depuis L1

- 21 présuppositions à 20 instants. Quatre disposent d’au moins un test projeté, pour neuf possibilités au total.
- Au geste 37, un test possible reste de côté. Au geste 54, deux destinataires sont envisagés pour un même porteur. Trois commandes permettent de tester le retour vers le second. Aucun geste disponible ne prévoit de retour vers le premier.
- Les gestes 54, 55 et 56 engagent chacun une prévision et les trois effets sont observés. Les 18 autres attentes restent non testées. Parmi les huit sollicitations comptées en W, cinq ne confrontaient pas réellement la paire concernée.
- Dans le premier essai, la dernière réponse restait indéterminée. La version retenue compare la scène finale du même niveau, indépendamment de la recherche d’une image d’animation qui correspond à la victoire. La lecture de cette image conserve ses propres critères.

Les six crédits, les 56 gestes, leurs effets et les empreintes de W sont conservés. [O](../rs07o/README.md) obtient la même trace sans C16. **Aucun gain de décision attribué.** Un contrôle indépendant par alignement direct retrouve les neuf possibilités sur ces scènes. Les tests varient forme, orientation, position, commande, ambiguïté, référence et contradiction. Le transfert à une deuxième famille de jeux et l’intérêt d’un test volontaire restent ouverts. Les hypothèses non testées sont conservées dans la trace locale, leur réemploi exige une nouvelle observation compatible.

Typage et 293 tests ciblés. Relecture de continuité des 182 niveaux archivés sur 28 jeux, sans nouvelle campagne.

```powershell
$dir='docs/diagnostics/sic-raisonnement-symbolique/rs07p'
$out='.sic-iv08/07P'
$env:RS_REUSE='complete'
$env:SIC_REPLAY_REFERENCES='docs/architecture/sic-replay-reference-levels-20261126.json'
if (!(Test-Path "$out/settled.jsonl")) {
  node --max-semi-space-size=64 --import "./$dir/native.mjs" scripts/check-sic-chronological.mjs GARE 6 "$out/settled.jsonl" 1 sic active
}
node "$dir/verify.mjs" .sic-iv08/06W $out
```
