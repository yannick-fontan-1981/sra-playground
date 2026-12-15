# RS-09L · Quand une cadence modifie la décision

[Protocole](PROTOCOLE.md) · [Parcours](parcours.json) · [Retrait](retrait.json) · [Transferts construits](transferts.json) · [Vérificateur](verifier.mjs) · [28 cohérences et 32 principes](../rs09j/INVENTAIRE.md)

## Ce qui change

[C12](../../../../src/sic/inner-voice-windows.ts) exige deux occurrences distinctes d’une même transition entre phases différentes, sur une même piste et avec la même durée. Cette condition rend l’hypothèse possible. Le lecteur d’un marqueur mobile demande aussi deux trajectoires consécutives identiques. La fermeture du cycle reste une prévision. Le surlignage sous le curseur ne fournit aucun témoin. Une ambiguïté, une observation contraire ou un changement de mode obligent à reconsidérer la piste. La mesure du premier cycle sur SIGN L6 provient du retour 9 et celle du second du retour 72.

[P22](../../../../src/sic/inner-voice-windows.ts) calcule le premier intervalle commun assez long. Une date inconnue, une intersection vide et une ouverture trop courte ont des conclusions distinctes. Les [arrivées](../../../../src/sic/shared-arrival-timing.ts) de plusieurs acteurs sur SMLP et le [double contact](../../../../src/sic/marker-arrival.ts) sur SIGN utilisent ce calcul. P22 devient le douzième calcul partagé sur 32.

[P21](../../../../src/sic/inner-voice-scheduled-route.ts) compare les commandes par état utile et phase. Le nombre de commandes et la durée peuvent différer. Les deux lecteurs de marqueurs abandonnent leurs recherches locales de rendez-vous. Ils conservent la reconnaissance spatiale, les commandes admises et le contrôle des retours. La faisabilité d’un détour suppose que cet état représente bien toutes les ressources à préserver. Le transfert à une autre mécanique reste à faire.

## Ce qui est mesuré

SIC actif à partir de L1, un seul travailleur, moteur `10ae2ce9c870a63e0f29994e95ad4c5f0fd4ec11`, aucune réinitialisation ni annulation. Le premier essai sur `b052cef0f` a rencontré une erreur de sérialisation des décisions sans cadence après un geste sur SMLP et vingt sur SIGN. Le champ facultatif est désormais omis et testé. Seules les exécutions finies sur la révision corrigée entrent dans le tableau.

| Jeu | Gestes par niveau de L1 à L6 | Total | Préparations liées à C12 | Interventions |
|---|---|---:|---:|---|
| SMLP | 3, 28, 6, 7, 6, 9 | 59 | 20 | 4 lancements aux gestes 37, 44, 50, 59 |
| SIGN | 15, 44, 56, 22, 53, 81 | 271 | 27 | 4 premiers contacts aux gestes 136, 189, 241, 270 |

Les douze empreintes de niveau, les 330 commandes et leurs effets publics concordent avec 06M. Les [tickets](../../../../src/sic/observed-timing.ts) lient la commande à la question, à ses deux témoins et à sa source. Sur SIGN l’acquisition exige une autre pression confirmée par l’indicateur. Elle valide un emplacement au geste 242 et termine les niveaux aux gestes 137, 190 et 271. Ces pressions supplémentaires ne sont pas comptées comme applications de C12. La préparation du trajet et la préparation physique du contact sont distinctes.

**Intervention sur la preuve**. Le [retrait natif](retrait.mjs) conserve toutes les positions et présente seulement la première occurrence à C12, sur toutes les pistes de marqueurs depuis L1. Les 131 premières commandes et leurs effets sont identiques. Au geste 132, le dix-septième de SIGN L4, le départ vers la fenêtre devient une attente sur place. Le parcours normal termine L4 en 22 gestes. Le contrôle atteint son plafond de 27, avec trois crédits en 142 gestes. Les L5 et L6 deviennent inaccessibles dans cet essai. Le résultat établit la dépendance de L4 à cette condition dans le moteur actuel. Le contrôle historique de [SMLP L3](../rs07q/README.md) provient d’une autre révision.

**SIGN L6**. Le retour à la position initiale au terme des gestes 37 à 44 prend huit commandes, quatre à l’aller puis quatre au retour. Il préserve le compteur et décale la phase de 1 à 4. Les six translations restantes placent le curseur au début des deux instants requis. Avec cinq phases initiales possibles, les trajets minimaux prennent respectivement 10, 14, 8, 12 et 6 gestes. Une commande stationnaire supposée neutre réduirait le trajet de 14 à 9. Cette neutralité reste hypothétique. Les allers-retours des gestes 68 à 72 servent encore à mesurer.

**Transfert local**. [Reconstruction](transferts.mjs) à partir des images et des commandes publiques imposées, dans la disposition mesurée, après un quart de tour avec permutation des couleurs et après un demi-tour avec changement du pas de 4 à 5 et autre palette. Les dates relatives de contact restent 14 et 7. Sans ouverture de C12, les deux interventions aux gestes 51 et 80 deviennent des déplacements sur les trois présentations. Le geste 37 change seulement sur les deux transformations. Le geste 73 conserve la même commande. Ces comparaisons portent sur quatre décisions locales par présentation. Elles ne mesurent aucun crédit supplémentaire.

## Contrôles reproductibles

- `node verifier.mjs` depuis ce dossier relit les preuves conservées. L’[archive](archive.mjs) compare le catalogue local de 06M et le journal actif accompagné de la révision et des émissions de l’[observateur](observer.mjs). [Comparer](comparer.mjs) vérifie les budgets et le préfixe commun du retrait.
- [Relire](relire.mjs) prend le catalogue 06M et un chemin de cache. En l’absence de cache il rejoue les seules commandes publiques, vérifie l’empreinte complète et conserve les observations de L6. Le lecteur doit retrouver les [81 décisions antérieures](avant.json).
- Typage et 331 tests ciblés réussis. Les [tests temporels](../../../../tests/sic-inner-voice-windows.test.ts) comparent 11 340 couples de masques et durées à une énumération indépendante, couvrent la perte d’une ressource, la preuve manquante et la contradiction. Continuité vérifiée sur 182 niveaux de 28 jeux archivés. Aucune campagne complète relancée.

L’équivalence avec le calcul direct antérieur est conservée. Aucun geste économisé, aucun niveau nouveau revendiqué, aucune évolution du langage de synthèse mesurée.
