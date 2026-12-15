# RS-06Y · Reprendre les décisions historiques

[Tableau des 28 présuppositions](TABLEAU.md) · [Protocole](PROTOCOLE.md) · [Décisions vérifiées](pairs.json) · [Tests](../../../../tests/sic-historical-presumptions.test.ts)

## C13 · Que peut-on vraiment départager ?

Le [lecteur de contrastes](../../../../src/sic/coherence-probe.ts) transmet à la BCA une commande disponible et deux prédictions. La règle commune vérifie les rôles et la divergence des observations. Le lecteur conserve l’ordre des commandes et des paires. Quand un appel local ne possède pas de référence d’observation, la commande sert seulement à regrouper les prédictions de cet appel. Ce regroupement ne sert pas de preuve entre observations.

Sur les 137 gestes attribués à C13 dans [M](../rs06m/README.md), le [vérificateur](verify.mjs) retrouve les paires suivantes.

| Dossier | Gestes | Contrôle |
|---|---:|---|
| DICO | 24 | Deux modèles et leurs valeurs au premier point de désaccord. |
| ONDE, RECR, UPST, CATR, CONN | 19 | Deux prédictions de stabilité ou de changement. |
| RLAI et RSRV | 10 | Deux valeurs prévues sur un témoin à commande fixe. |
| COMB et TEQU | 84 | Attribution d’une expérience à sept règles. La paire nécessaire à C13 manque dans la preuve archivée. |

Le calcul commun retrouve **53 paires sur 53 disponibles**. Retirer la disponibilité, confondre les deux modèles ou donner la même prévision aux deux ferme la question. Sur les 43 premières décisions, les retraits enregistrés par M changent 42 commandes locales. La vérification réutilise ces témoins. Elle ne reconstruit ni les candidats concurrents absents des journaux ni la décision globale. Les 84 attributions sans paire restent à réexaminer.

## C02 et C20 · Lecteurs historiques

- Dans [la recherche d’une extension](../../../../src/sic/series-effect.ts), une série visible et une place vide ouvrent C02 avant le contrôle de la longueur apprise et de l’appui nécessaire. Le relevé historique de CONN ne suffit pas à reproduire chaque pixel.
- C20 compare deux formes orientées par leurs dimensions et leur encre. Le lecteur fournit une interface présumée indépendante de l’orientation. Le changement observé sur la première commande et la disponibilité de la seconde restent exigés par l’appelant. L’identité d’interface ne démontre pas l’équivalence des effets.

Les tests comparent 1 728 listes de prédictions à l’ancien calcul de C13 et 2 592 couples de commandes à l’ancien calcul géométrique de C20. C02 est contrôlée sur la répétition, le vide, la position et la source. Typage et 1 130 tests ciblés réussis. Aucun nouveau parcours complet lancé dans Y.

## Suite

Examiner les sept attributions communes à COMB et TEQU à partir des preuves de chaque intervention et de son usage. Vérifier les conditions de C01, C02, C08, C11, C13, C24 et C25 séparément. Quand les arguments font défaut, conserver l’observation et retirer l’attribution injustifiée. Vérifier aussi C08 et C25 sur ONDE.

```powershell
$dir='docs/diagnostics/sic-raisonnement-symbolique/rs06y'
node "$dir/verify.mjs" .sic-iv08/06M/catalogue
node "$dir/table.mjs"
```
