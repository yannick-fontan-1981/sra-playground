# RSWP et REWI — ce que montrent les images de F

**RSWP A110** montre trois récepteurs prêts **avant** Space. Sur l’image 18 retenue par le jeu de preuves, les trois ont changé d’apparence. La phrase héritée « ready stations » décrit le mauvais instant. **REWI A31** distingue le coin de la zone, en (8,6), du clic à l’intérieur, en (12,10). Les coordonnées de cette note commencent à 1.

Le [reçu compact](rswp-rewi-f-witnesses.json) porte sur 18 actions du [run F](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48395000648), source `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`. La comparaison éditoriale approfondit les [quatre paires de textes](series-onde-rewi-rswp-review.json) déjà conservées. Les autres gestes servent à contrôler les enchaînements. Aucun rejeu, aucun nouveau champ activé, aucune renotation. RSWP reste à 1,5/5 et REWI à 2,0/5 sur leurs échantillons F.

## C06 — RSWP L6

### A61–68

A61–62 règlent le panneau 1, puis A63–64 le panneau 2 et A65–66 le panneau 3. Les six clics conservent les stocks. C’est Space en A67 qui exécute les trois opérations. A68 sélectionne l’orange en (41,18) pour le prochain tour. Les deux pièces orange de la salle cyan sont encore là après ce clic.

| Champ A67 | Comparaison et verdict |
|---|---|
| Why | « reserved 3 activities » efface les trois tâches nommées dans l’héritage. Garder l’héritage. Proposition pour la suite — “All three panels are set. Pressing Space starts the first turn of a ten-turn plan. Panel 1 will turn purple into orange in the cyan room. Panel 2 will turn orange into brown in the yellow room. Panel 3 will use the ready receiver in the magenta room to consume one brown piece.” Conserver aussi la priorité donnée au travail restant dans le détail de la recherche. |
| Check | Aucun Check structuré dans la paire F. L’héritage annonce les stocks et les trois états. Conserver ce détail. Un contrôle portant seulement sur le nombre d’opérations ne suffit pas. |
| Observed | « 121 pixels changed. » perd les comptes. Sur l’image 41/41, les stocks violet, orange, brun par salle sont cyan (1,2,0), jaune (0,1,2), magenta (0,1,1). Les deux premiers récepteurs gardent leur aspect initial. Le troisième a changé. L’héritage omet l’état du deuxième récepteur. Compléter le retour au raccord commun. |

Le cadrage d’A67 ne montre qu’un panneau. Le lecteur doit pouvoir accéder aux trois salles sur le plateau complet pour vérifier les quantités.

### A109–110

A109 sélectionne le récepteur du panneau 3 en (46,49). Les trois salles contiennent encore chacune une pièce brune. Les panneaux 1, 2 et 3 correspondent aux salles magenta, cyan et jaune. Les trois carrés des récepteurs ont l’aspect prêt. Ces faits sont vérifiables avant la commande, dans `rawChoice.facts.requirements.stock` et les pixels d’avant. La projection du tour est distincte.

Après Space, `summary.proof.afterLabel` désigne l’image **18/28**. Les deux cadrages correspondent aux images publiques à partir de (2,9). Les trois carrés de 3 × 3 commencent en (29,17), (29,32) et (29,50).

| Images | Mesure |
|---|---|
| 2 | Les douze emplacements sont vides. Les récepteurs gardent encore l’aspect prêt. Le stock seul ne suffit pas. |
| 18 | Premier témoin simultané des stocks vides, des affectations prévues et des trois récepteurs qui clignotent. |
| 19–21 | Les trois motifs s’assombrissent, clignotent de nouveau puis s’assombrissent ensemble. |
| 22–28 | Les motifs restent sombres. La dernière image retrouve aussi les stocks et affectations attendus. |

[measureWorkshopState](../../../src/sic/stocked-service-turn.ts) appelle `hot` toute différence avec le motif initial. L’image 18 montre un éclat. Le motif sombre stabilisé est une preuve distincte. Le code interprète ces changements comme un refroidissement. Aucun de ces témoins ne donne à lui seul sa durée. L’[observateur de fin](../../../src/sic/panel-matching.ts) a trouvé le bon témoin mais émet une phrase fixe inexacte.

| Champ A110 | Comparaison et verdict |
|---|---|
| Why | « with the least turn » est incorrect et ne situe aucune pièce. Conserver l’héritage et tester “Each room has one brown piece left and its receiver is ready. Panels 1, 2 and 3 are set to use the receivers in the magenta, cyan and yellow rooms, respectively. Space can clear all three rooms in one turn.” |
| Check | Le composé F est absent. L’héritage distingue les trois affectations et les états prévus. Proposition — “Check that each panel still points to the same room, all three stocks are empty and all three receivers switch to their cooling state.” |
| Observed | « SIC completed level 6. » est exact et incomplet. L’héritage « ready stations » est contredit. Signaler ce défaut au producteur commun. Proposition mesurée — “All three rooms emptied. The panels stayed assigned to the same rooms. All three receivers flashed twice and stayed dark. The game recorded the completion of level 6.” Le double éclat nécessite les images 18–21, la persistance exige la suite. Le seul cadrage 18 ne les établit pas. |

## C05 — REWI L1 et L6

A1 teste Left avant Right dans l’ordre disponible. La fenêtre reste introuvable après ce premier changement de vue. A2 reprend Left parce que la grande vue a changé et que l’échantillon encadré est resté fixe. A2 révèle la seule zone exacte, de coin supérieur gauche (30,21). A3 clique en (34,25) et le compteur augmente. Au dernier niveau, A27–30 répètent la recherche. **Le retour d’A30**, avant A31, localise la seule zone exacte de coin (8,6). A31 clique en (12,10), puis le compteur passe de 5 à 6.

| Champ | A2 | A31 |
|---|---|---|
| Why | Le composé répète trois fois les dimensions. Conserver l’héritage et tester “Neither view contained the 8 × 8 sample. None of the 1,749 positions in this view matched. Left changed the larger view without changing the sample, so SIC tries Left again.” | Le composé « selection of the unique match at pixel (8, 6) » laisse confondre le coin et le clic. Tester “Only one of the 1,749 positions matches the 8 × 8 sample. The match starts at (8, 6). SIC clicks inside it at (12, 10) to test whether the game accepts it.” Garder l’héritage tant que les quatre vues antérieures ne sont pas toutes reliées. |
| Check | Aucun Check structuré dans la paire F. Garder le changement de vue, l’invariance du cadre et la recherche conditionnelle. | Aucun Check structuré dans la paire F. Garder la vérification du compteur après le clic. |
| Observed | « 192 pixels changed. » perd le fait décisif. Tester “The sample stayed fixed. The new view has one exact match in 1,749 positions. It starts at (30, 21), so SIC can now test a click inside it.” | « SIC completed level 6. » omet la concordance. Tester “Before the click, the area starting at (8, 6) matched the sample pixel for pixel. The game accepted the click at (12, 10) and advanced the counter from 5 to 6.” |

Les quatre vues sans correspondance sont vérifiables. La liste `rawChoice.facts.checked` d’A31 conserve les cinq vues. `rawChoice.evidence` omet la référence d’A27. [framed-search.ts](../../../src/sic/framed-search.ts) utilise `checkedViews.slice(-4)`. Avant d’admettre un dénombrement des échecs, citer toutes les vues concernées. Le [patch différé](shared-integration/rewi-producer.patch) conserve cette limite et le [compositeur proposé](../../../src/sic/framed-search-explanation.ts) n’a pas encore les coordonnées du geste dans ses faits de choix. Leur transmettre le point réel et vérifier son appartenance à la zone. Tester aussi UPST et CATR.

## Portée et reproduction

Les objets Git de `panel-matching.ts`, `stocked-service-turn.ts`, `framed-search.ts` et `choice-view-rationales.ts` sont identiques entre F, le lot 5 à `6e4677bd` et [main après la PR 319](https://github.com/yannick-fontan-1981/sra-playground/commit/8ba33093ab9a5df17b87dfc1e78ff1cf37d76a65). Le module de proposition REWI existe sur les deux branches, mais le producteur y appelle encore `stableViewChoice`. La comparaison des fichiers ne qualifie ni le rendu ni les admissions de main.

Depuis ce dossier, fournir les archives originales RSWP puis REWI au [contrôle](verify-rswp-rewi-f.py).

```bash
python3 verify-rswp-rewi-f.py artifact-16332965130.zip artifact-16331785330.zip > /tmp/rswp-rewi-f.json
diff -u rswp-rewi-f-witnesses.json /tmp/rswp-rewi-f.json
```

Le contrôle vérifie les empreintes des ZIP, lit les lignes natives par ordre, relie les références avant et après et recalcule les mesures sur les pixels. Il utilise les repères de panneaux de cette archive uniquement. Il remplace la projection d’A67 par des stocks nuls, oppose l’image 2 à la 18 et ajoute une seconde copie de l’échantillon aux deux soumissions. Les pixels d’A67 gardent leur stock, le témoin précoce échoue et les deux sélections perdent leur unicité. Ce sont des contre-épreuves hors ligne. Le raccord des producteurs communs, les tests du rendu et la revue des autres actions restent ouverts.
