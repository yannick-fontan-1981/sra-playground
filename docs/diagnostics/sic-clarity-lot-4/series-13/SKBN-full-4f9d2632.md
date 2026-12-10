# SKBN · les 109 actions de F, du premier déplacement au dernier dépôt

**1,8/5 sur 109 actions et 327 champs.** Les 62 triplets déjà lus en série 06 sont confirmés. Les 47 actions A23–69 portent cette revue aux six niveaux. Les 327 champs restent orange. Les difficultés relèvent de la famille commune de transport, également employée par SK48. Aucune modification du producteur, du registre ou du rendu, aucun rejeu.

| Champ | Blanc proposé | Orange | Ce qui manque |
| --- | ---: | ---: | --- |
| Why | 0 | 109 | La caisse à viser, la case d’appui et le passage de la poussée locale au dépôt prévu. |
| Check | 0 | 109 | Aucune clause composée. Le contrôle hérité donne la case du personnage et distingue les caisses mobiles des caisses fixes. |
| Observed | 0 | 109 | 84 compteurs de pixels, 19 déplacements de motif et 6 seules conclusions officielles perdent l’identité des éléments ou le degré de preuve. |

Clarté 2, fidélité 3, continuité 1,5, utilité des preuves 2,5 et présence mécanique 0 pour 0/14 moments complets. Les positions et les comptes sont cohérents avec les gestes. Le texte montre surtout le bilan du trajet. La disparition de la question locale puis de son résultat oblige à retrouver la caisse à chaque détour.

## Repères dans Playground

Les actions A sont globales et les repères entre parenthèses sont locaux au niveau. Les positions ci-dessous sont écrites en ligne puis colonne, à partir de 1. La matrice archive les faits natifs dans leur convention [x,y] à partir de 0.

| Niveau | Actions | Lien à vérifier |
| --- | --- | --- |
| 1 | A1–6 (1–6), A21–22 (21–22) | L’appui (2,3) demande quatre pas. A5 pousse la caisse (3,3) en (4,3) sans remplir la cible. Le retour permet la reprise A6. A22 montre directement le niveau suivant. |
| 2 | A23–32 (1–10) | Le premier dépôt est mesuré en (2,4). A24–27 conduisent à (3,2). Les poussées A28–29 traversent la troisième ligne, A30–31 placent le personnage sous la seconde cible. A32 vise (2,5) mais ne montre pas ce dernier dépôt. |
| 3 | A33–35 (1–3), A41–51 (9–19) | La caisse laissée par A33 en (4,6) est reprise après le détour de A43–45. A46 puis A49–50 la portent vers (5,4). A51 concerne une autre caisse et vise (3,5). |
| 4 | A52–55 (1–4), A58–61 (7–10), A64–69 (13–18) | Les dépôts prévus sont (5,3), (3,7), (3,3), puis (5,7). Le premier déplacement du nouveau plateau réemploie une règle antérieure. La case fait ici sept pixels de côté. |
| 5 | A70–72 (1–3), A79–81 (10–12), A87–90 (18–21) | A88 porte le total à deux sur trois. La famille change à A89. Son indicateur local faux ne signifie pas que SIC a perdu le précédent de A88. A90 ne montre que le niveau suivant. |
| 6 | A93–94 (3–4), A100–104 (10–14), A108–109 (18–19) | La poussée mesurée à A93 précède le premier dépôt. Quatre pas préparent A104. La dernière image à A109 permet de vérifier les quatre cibles remplies. |

### Une action, trois décisions distinctes

**L2 A28, action locale 6.** Le Why hérité dit « The push is projected to move the piece at row 3, column 3 to row 3, column 4. The route later brings this piece to the marked site at row 2, column 5. » Le composé dit « The return of action 27 supported the prediction. The selected push can prepare the later placement and the shortest route may reach both occupied slots over 5 commands. » La référence à A27 constitue un appui réel. Elle ne remplace pas les faits `stance=[1,2]`, `from=[2,2]`, `to=[3,2]` et `futureSite=[4,1]`. L’occupation reste à un sur deux.

Le Check hérité « Check the controlled piece at row 3, column 3 and the pushed piece at row 3, column 4. » n’a aucune contrepartie composée. Le retour « The controlled piece and the body moved into the projected positions. » devient « A pattern moved from pixel (18, 23) to pixel (26, 23). The return supported the prediction after Right. » Le motif se déplace bien de huit pixels mais le lecteur doit encore identifier la caisse et retrouver la position du personnage. La grille mesurée relie ce déplacement en pixels au passage de la troisième à la quatrième colonne.

## Preuve et contrôles proposés à l’intégration commune

Source F `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`, exécution 48395000648, artefact 16331287039, SHA-256 du ZIP vérifié `9e12e308c2f9d53567b91f4c26524c335fb6cbaf694f0e0469429b6b40d4377c`. Le reçu du lot 04 confirme six niveaux depuis L1 en 109 actions. Les 109 lignes ont été extraites à leur emplacement exact et leurs empreintes, textes projetés, faits bruts, références, images et chaînages ont été contrôlés. La matrice précédente concorde sur les 186 textes comparés. Les trois fichiers communs examinés ont les mêmes empreintes sur F et sur `39bb2c62`. Cela n’attribue pas la trace historique à cette autre source.

La lecture dans l’ordre a couvert les 5 variantes structurelles, 66 approches, 26 poussées préparatoires et 17 poussées vers une cible. Les 86 reprises citent le retour précédent. Les six vues initiales et les 109 vues de retour sont contrôlées sur la grille propre au niveau, de pas 7, 8 ou 9 pixels. Les cellules visibles du personnage, des caisses et des centres occupés donnent 103 retours ordinaires conformes et une vue de victoire à A109. Pour les cinq autres fins, la seule image appartient au niveau suivant. Les positions projetées ne deviennent pas des mesures. Le champ natif `matched` reste nul aux six frontières.

Les quatre changements d’interprétation à protéger sont la préparation, la poussée, le dépôt et la fin officielle. Le producteur `transportContactChoice` retient les cases mais les omet dans sa phrase. `TransportLeg.predicted` fournit la vérification locale. Le texte de retour doit s’appuyer sur le constat après le geste. Le témoin antérieur de poussée doit rester distinct d’un simple retour de continuation.

- **SKBN-C1 · Why** — A24–27 puis A28. Conserver la case de préparation (ligne 3, colonne 2), la caisse (3,3), la direction vers (3,4), le compte 4→1, puis la cible (2,5). A43 doit retrouver la caisse déplacée en A33. Transformer la géométrie des cases et varier leur taille sans confondre case et pixel.
- **SKBN-C2 · Why** — À A28 et A29, une poussée reste préparatoire. À A32, la deuxième occupation est seulement projetée. À A50 puis A51, changer de caisse et de cible malgré deux poussées successives. Exiger les positions et les totaux.
- **SKBN-C3 · Why** — Rattacher le bon témoin de contact à A5→6, A23→24, A33→34, A52 et A93→94. À A89–90, ne pas lire learned=false de la deuxième famille comme un oubli général. Résoudre la preuve de remplissage de la famille voisine sans supposer son identité à partir du seul rang.
- **SKBN-C4 · Check** — Conserver les deux parties de TransportLeg.predicted et la géométrie. A24, personnage (4,4), caisses fixes. A28, personnage (3,3), caisse (3,4), voisine immobile. Échouer si une autre caisse bouge ou si le personnage est décalé.
- **SKBN-C5 · Observed** — Mesurer séparément personnage, caisse et cibles. Contraster A24, A28 et A35. Tester le déplacement d’une caisse similaire mais non sélectionnée, un pas de 7, 8 ou 9 pixels et un changement hors du plateau.
- **SKBN-C6 · Observed** — A22, A32, A51, A69 et A90 ne montrent que le niveau suivant. Interdire une occupation finale mesurée sur ces cinq retours. Exiger une vraie trame de victoire pour le 4/4 à A109.

**Prochaine action.** À l’intégration commune, ouvrir L2 A24–28 avec L3 A43–46, ajouter le test de préparation et de dépôt au producteur partagé, puis vérifier SKBN et SK48 ensemble depuis L1.
