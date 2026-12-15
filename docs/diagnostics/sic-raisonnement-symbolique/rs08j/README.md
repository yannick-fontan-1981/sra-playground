# RS-08J · Favoriser les appuis tenus

[Protocole](PROTOCOLE.md) · [Variante testée](bounded.mjs) · [Parité du code](parity.mjs) · [Résultats](resultat.json) · [Vérification](verify.mjs) · [Intégration](../../../../src/sic/motion-study.ts)

| Jeu | L1 | L2 | L3 avec 08I | L3 avec 08J | Total 08J | Écart sur 08I | Écart sur le pilote |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| SS15 | 45 | 31 | 79 | 68 | 144 | −11 | +14 |
| SS13 | 49 | 115 | 85 | 84 | 248 | −1 | +4 |

Le même planificateur privilégie désormais les appuis tenus quand plusieurs liaisons ont été envisagées. Le critère existant `guidingControls` s’applique aux contrôles déduits des relations visibles. Les hypothèses de rôle, les gardes et l’obligation de constater l’état de chaque porte restent inchangées. Les deux références [08I](../rs08i/README.md) sont réutilisées.

- Sur SS15, la première divergence est le geste 5 du L3. Les charges occupent ensemble les deux plaques dès le geste 35 au lieu du geste 63. Deux sélections et neuf directions sont économisées. Il n’y a plus de relâchement à tester sur ce chemin.
- Sur SS13, la première divergence est le geste 35. Le moteur change d’acteur et maintient l’appui. Deux questions C25 restent nécessaires sur le chemin choisi, aux gestes 53 et 81. Les deux portes concernées se referment. Les trois plaques ne peuvent pas toutes être occupées par les deux charges à la fois.

Les deux L3 ont autant d’images initiales distinctes que de commandes. Les longueurs prévues se vérifient, avec une sélection de moins que prévu sur SS13 et une direction de plus. Le temps local du L3 passe de 129 à 17 secondes sur SS15 et de 56 à 42 secondes sur SS13. La charge de la machine était variable. Ces mesures ne permettent pas d’extrapoler le gain à la campagne complète.

## Ce qui a été vérifié

Sessions natives actives en continu depuis L1, un travailleur par jeu, arrêt volontaire au troisième crédit. Les traces physiques des L1 et L2 sont identiques à 08I. L’essai utilise `7e21cc687` avec le changement de classement injecté par la sonde. Après intégration, le contrôle de parité vérifie que le JavaScript produit est identique en normalisant les parenthèses autour du paramètre de la fonction fléchée. Le typage et 44 tests ciblés passent. Les 182 niveaux de continuité archivés de 28 jeux passent.

Ces deux jeux de développement appartiennent à la même famille. Le gain mesure l’effet du classement des trajets. La comparaison à une règle directe de même capacité et la généralisation indépendante restent ouvertes. Les L4 ont plafonné sur 08I. Ils ne sont pas remesurés ici.

```powershell
$d = "docs/diagnostics/sic-raisonnement-symbolique"
node "$d/rs08j/parity.mjs"
node "$d/rs08j/verify.mjs" .sic-iv08
node "$d/rs08i/contrast.mjs" .sic-iv08
node "$d/rs08e/archives.mjs" .sic-iv08/common-continuity
```

Les vérificateurs utilisent les reçus locaux. Pour le contraste historique, la sonde de 08I neutralise le nouveau classement.
