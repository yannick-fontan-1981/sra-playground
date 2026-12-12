# SIC · lot 4 · cinquième campagne terminée

[Résultats](../pass-5/README.md) · [21 notes](../pass-5/review.md) · [256 actions](../pass-5/examples.md) · [Champs affichés](../pass-5/playground.md) · [Remise commune](../common-integration.md) · [Historique](../pass-5/history.md)

Sur la branche codex/sic-clarity-lot-4, le [gel c9ccd37ccd19d2802dbe173c186a628a284916d3](https://github.com/yannick-fontan-1981/sra-playground/commit/c9ccd37ccd19d2802dbe173c186a628a284916d3) est la dernière source des producteurs. Les [rejeux et Chromium](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48676243130) conservent les 21 jeux, 136 niveaux, 3 882 commandes et LS20 témoin. La [continuité](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48676243019) valide 30 tâches, 27 jeux, 175 niveaux et 8 551 gestes.

Les 11 646 champs se composent. La lecture propose 2 889 Why, 3 704 Check et 2 958 Observed, 9 551 au total (82,01 %). Il reste 2 095 réserves éditoriales. Le nombre de Why au-dessus de 500 caractères passe de 502 à 367. Les 35 Check de SS02 A6–40 sont conservés à l’identique et les six renvois à LS19 A272 sont intacts.

Les [9 551 certificats](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48678889610) sont distincts des 4 727 signatures inscrites au registre. Chromium affiche 2 505 champs blancs et 9 141 orange. Les 629 pertes suivies depuis la quatrième campagne restent orange. Les 540 pertes supplémentaires comprennent 306 textes inchangés. Préparer la qualification commune en partant de pass-5/qualification.py avec les options --certificates et --historical. Ne pas installer les certificats directement.

## Synchronisation finale

GitHub confirme main 1e48ce6c03513fe87ef14be3f751fe5031a7fd01 et le lot [47986f307c7a1f6b99f56b64b40c1e292e0066c4](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48680474862), 79 commits devant, zéro derrière, après validation de la remise. Puis le commit 207bb457 répare les liens relatifs des archives et vérifie leurs cibles, soit 80 commits d’avance et zéro de retard. Le premier contrôle des liens a signalé que le checkout réduit du runner omettait les tests cités. La remise suivante inclut ces fichiers dans la vérification, sans changer les tests. Le [contrôle du dernier commit](https://github.com/yannick-fontan-1981/sra-playground/actions/workflows/sic-lot4-verify-pass5.yml?query=branch%3Acodex%2Fsic-clarity-lot-4) expose son SHA dans le résumé. Aucun changement de production depuis le gel, aucune fusion vers main et aucune publication.

## Sixième campagne

Vérifier les nouvelles intégrations et les admissions avant d’interpréter les couleurs. Reprendre AS66 A2–3, A8, A19, A30–34, A64, A83 et A127. Restituer la direction que l’animation confirme et garder l’incertitude sur le contrôle. Traiter SS02 A13–14, A19, A27–29 et A34–39, puis A242–243, A252 et A526. Revoir WA30 A71–73, A379–381, A557–559 et A613. Vérifier LS19 A174–175, A204 et A225–227. Préserver la distinction des deux indicateurs de GABA A347 et comparer A357. Pour les autres séries, suivre les [prochaines actions par jeu](../pass-5/review.md). Les [longueurs par critère](../pass-5/length.md) ciblent notamment GARE A33, ZIPP A40, A48, A69 et PORT A7, A36.

Utiliser pass-5/verify.py avec le code du jeu puis les numéros pour obtenir les trois comparaisons sans charger les matrices. Les [reçus](../pass-5/receipts.json) et les [artefacts](../pass-5/artifacts.json) permettent de réutiliser les trajets. Contrôler les dix groupes, les différences du registre commun et la tête de main à la fin de la prochaine campagne.
