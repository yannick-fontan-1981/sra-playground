# RS-06S · Accord sur la commande

[Protocole](PROTOCOLE.md) · [Mesures par geste](resultats.json) · [Vérification](verify.mjs)

Le [calcul commun](../../../../src/sic/inner-voice-rivals.ts) demande une recommandation de chaque modèle pour la même décision. Il retient l’unique commande de l’intersection. Un seul modèle suffit pour agir mais ne permet pas de conclure à C15. Une prédiction manquante, périmée ou dupliquée invalide la comparaison.

| Parcours depuis L1 | Crédits | Gestes | Décisions différentes de M |
|---|---:|---:|---:|
| MIND | 6 | 93 | 0 |
| CATL | 6 | 48 | 0 |

Les deux parcours complets retrouvent les effets, les budgets respectés et les empreintes par niveau de [M](../rs06m/jeux.csv). Les 111 jeux n’ont pas été relancés.

## MIND

[Deux lois](../../../../src/sic/ordered-placement.ts) cherchent chacune les clics qui ajoutent une entrée conforme à l’essai demandé. Sur 75 entrées, une ouvre le premier essai sans cible et 43 disposent déjà de la preuve de R. Sur les 31 autres, **18 accords**, deux désaccords (58 et 76), onze absences de proposition par colonne. Le clic choisi à partir de la suite ordonnée reste disponible en exploration. Aucun des 18 accords n’est démontré décisif. Un [contre-exemple](../../../../tests/sic-common-recommendation.test.ts) illustre comment deux lois peuvent recommander le même geste tout en prévoyant deux effets.

Dans les [quatre essais natifs](../../../../tests/sic-ordered-feedback-transfer.test.ts) de R, la première action est inchangée. Une preuve positionnelle permet maintenant de remplir les cases manquantes sur une palette stable. Le choix P02 est lié aux deux observations. L’ancienne politique arrêtait les deux variantes positionnelles au premier geste. Elles atteignent désormais chacune la soumission acceptée en quatre gestes, comme les deux variantes séquentielles. Le banc accepte tout essai complet. Ce gain concerne le transfert du mode de saisie. Il n’établit ni la résolution d’un code caché ni un gain dû à C15.

## CATL

Le [lecteur](../../../../src/sic/labeled-sequence.ts) remplace le filtre local sur les étiquettes par la vérification des prédictions puis l’intersection des commandes. La première mesure comptait deux prédicats dans 40 cas. Le rapprochement avec les [preuves archivées](../../sic-clarity-lot-2/catl-field-review-874aeb06.json) montre qu’ils expriment la même relation. Le [regroupement](../../../../src/sic/predicate-equivalence.ts) traite les négations, les comparaisons de comptes entiers et les compositions binaires du cas étudié. Il ne prétend pas décider toute équivalence logique.

Après correction, seul CATL a été réexécuté. Sur les 40 décisions avec deux écritures et les huit autres, **une seule proposition distincte**. Le retrait local d’une prédiction suspend le lecteur dans les 48 cas. Dans les 40 cas avec doublon, le seul contrôle de l’unicité de l’étiquette restante accepterait encore. Ce témoin affaibli ne représente pas le moteur précédent complet.

## Contrôle sans nouvelle partie

Les journaux sont obtenus avec la commande chronologique de [R](../rs06r/README.md) et le chargeur [de S](native.mjs), option de réutilisation complète. Le contrôle lit les journaux locaux et les archives de M.

```powershell
node docs/diagnostics/sic-raisonnement-symbolique/rs06s/verify.mjs .sic-iv08/06M/catalogue .sic-iv08/06S
```
