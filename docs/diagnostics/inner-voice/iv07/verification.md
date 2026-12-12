# IV-07 · Vérification et limites

Dépôt yannick-fontan-1981/sra-playground, branche docs/inner-voice-20261211. Vérification initiale et lecture des mécanismes dans [observation.md](observation.md). Aucun changement de src, tests, scripts ou des travaux BCA, G et EBG. Deux workflows de diagnostic et les fichiers Inner Voice seuls. Aucun déploiement. Aucune version Site associée à ces essais.

| Source | Exécution vérifiée |
| --- | --- |
| f7cd657a | [48993595242](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48993595242), reprise complète, 76 tests et 12 parcours Chromium. Continuité sur les 26 lots archivés, 27 jeux, 175 niveaux, 8 551 commandes et 4 945 continuations. Aucun nouveau seuil. |
| bf2137d0 | Observation ICM, trois relectures des extrémités à froid, prévisions, export et comparaison SS04 sur archive. |
| e74803e5 | [Gel](PROTOCOL.md), ouverture de la réserve après vérification distante et [48994426693](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48994426693) réussi sur les 21 témoins natifs. Échec d'import de la campagne SS11 séparée. |
| e515c3e3 | [Correction des imports et de l'explication](ADDENDUM.md). [48994555415](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48994555415) incomplet à la frontière de niveau. |
| 5db16da8 | [Acquisition au crédit et gel complémentaire](CREDIT.md). [48994788610](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48994788610) donne 22 sessions. Relève à A140 du témoin once, reprise [documentée](RECHECK.md). |
| 90e11bc0c7cf4332599f7436567bd5727a81fd85 | [48995347452](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48995347452), 23 sessions à froid et comparaison, 24 jobs réussis. Archive 16625119466 relue localement. Identité des tickets, commandes, retours et textes contrôlés. |
| dcf577e5 | [Lecteur](IV-07.html) produit avec les grilles publiques. Test local des 82 gestes en trois états de lecture, aux largeurs 390 et 1 280, soit 492 vues, couleurs et liens aller-retour. |

**Mesure.** Les [coûts de la qualification à SHA unique](costs.json) totalisent 893,74 s de temps mural cumulé des 23 processus. Le maximum d'instrumentation directe est 1 674,01 ms pour once. Le complet prend 13,12 s dont 332,4 ms de mesure directe, l'inversion différée 19,09 s. Les valeurs dans [comparison.json](comparison.json) restent celles des premières acquisitions. La comparaison d'identité ignore uniquement ces chronométrages. Les durées sur des runners distincts ne mesurent pas une accélération utilisateur. Le recalcul des textes après partie et la génération du lecteur sont hors budget du planificateur. Les archives Actions sont temporaires. Les synthèses, commandes, contrôles, champs et images du parcours de 82 sont versionnés.

Les [trois modes Chromium ordinaires](controls.md) vérifient le solveur de la branche sans l'activation expérimentale. La [reproduction manuelle](manual.md) est une session distincte. Le script recalcule les empreintes des transitions des 82 gestes depuis l'interface à la fin de l'expérience. Il ne guide pas le solveur. Le [lecteur](reader.py) est une restitution hors ligne. Aucun lecteur humain n'a été recruté. Les formulations préécrites restent orange. Aucun Observed à la place d'une commande absente.

**Évolution de main.** Au départ 0831c47d. Pendant la qualification, main passe à 405f7fb9a28a0383ff344d6c6210d88adfc98b79 avec la PR 325. Base commune e2b16336, 298 commits propres à main, 55 propres à la branche à dcf577e5. La comparaison des arbres par SHA donne 145 différences sous src. Le spécialiste passe de 8fe91f04 à 45086baa, avec notamment withRoutePremise et measureRelayReturn. Les admissions exact-field-reviews changent, exact-field-lot5-revalidations et isolation-key-revalidations apparaissent. Les arbres logos-engine et runtime, le pack, measure-and-match et le jeu SS11 concordent. Le clone superficiel a refusé d'avancer sa référence de suivi main avec une profondeur de un. Comparaison faite sur l'objet distant récupéré et l'ascendance confirmée par GitHub. Pas de synchronisation automatique. Aucun résultat de cette branche n'est attribué au nouveau main.

## Reproduction séparée

Lancer les contrôles de [reprise](../REPRISE.md). Pour rejouer le banc intégral, Node 24, dossiers temporaires et un processus neuf par mode. La commande de comparaison sans dossier vérifie l'archive compacte. Avec dossier elle recalcule toutes les comparaisons. Réserver --record à une copie hors des preuves historiques. Les autres jeux ont leur [procédure](controls.md).

```bash
set -e
D=docs/diagnostics/inner-voice
P=$D/iv07
OUT=$(mktemp -d)
for m in observe IC full
do
  node "$D/iv06/exchange.mjs" "$m" "$OUT"
done
node "$P/verify-passive.mjs" --prefix "$OUT"
node "$P/survey.mjs" "$OUT/offers.json"
node "$P/passive.mjs" "$OUT/passive.json"
diff "$P/passive.json" "$OUT/passive.json"
for m in base observe IC ICM shadow prediction memory narrow full position glyph outside opening release parent material permeable restore mute rollback defer once handoff
do
  node --max-old-space-size=4800 "$P/actor.mjs" "$m" "$OUT"
done
node "$P/compare.mjs" "$OUT"
```
