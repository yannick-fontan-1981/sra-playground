# Prismes · La séparation change le choix suivant sous condition

[Engagement avant activation](prsm-protocol.md) · [Observation](prsm-observe.json) · [Comparaison](prsm-results.json) · [Export sans mémoire de partie](prsm-rule.json)

**Les deux exemples sont nécessaires à l'induction dans cette expérience.** Retirer l'un d'eux fait perdre un geste au sixième niveau. La restauration rétablit le gain initial d'IV-05. Aucune progression supplémentaire sur ce jeu.

| Session à froid | Gestes par niveau | Premier crédit | Clic à A24 | Crédits |
| --- | --- | --- | --- | --- |
| Référence, observation, retour arrière | 4 + 4 + 4 + 4 + 7 + 6 = 29 | A4 | gauche | 6 |
| Induction, restauration, voix masquée | 4 + 4 + 4 + 4 + 7 + 5 = 28 | A4 | droite | 6 |
| Retraits séparés du témoin, de l'exemple positif, de l'exemple négatif | 4 + 4 + 4 + 4 + 7 + 6 = 29 | A4 | gauche | 6 |

Les neuf sessions du [banc gelé](https://github.com/yannick-fontan-1981/sra-playground/commit/fd8109ff) totalisent 258 clics avec retour, chaque essai unitaire se clôturant immédiatement. Les deux parcours sans instrument n'ont aucune prévision. Dans les sept autres, les 74 prévisions de lecteur et de source, les 84 prévisions du type « répondre » et les 42 fins concordent avec les choix ou crédits. Ce sont des répétitions de deux trajectoires connues. Le temps cumulé des neuf exécutions natives atteint 222,09 s. L'instrumentation directe consomme entre 30,31 et 35,56 ms par session instrumentée.

En observation, huit questions de préparation commentent des décisions déjà prises par le spécialiste. Les imposer comme interruptions serait superflu. Une critique suit A17 et 21 gestes restent silencieux. En induction, neuf questions de préparation et quatre échanges après retour laissent 17 gestes silencieux, deux gestes ayant les deux échanges. A24 enregistre une révision sans nouvelle occasion de l'exploiter. Les contrôles ne mesurent pas les objections omises en dehors des situations prévues.

## Comment le SRA anticipe une reprise

Avant que la famille émette son offre, le [prévisionniste](prsm-policy.mjs) énumère les issues possibles pour chacun des lecteurs admissibles. Il connaît les deux sources visibles et les valeurs déjà attestées. Il ne consulte aucun symbole futur. Si une mesure devient disponible, il actualise la liste des sources manquantes dans une hypothèse de travail. Une modification des liaisons peut changer le prochain destinataire avec ou sans valeur acquise. La fonction native `compareExpectations` fournit alors la première offre attendue. C'est une simulation symbolique de la proposition, sous réserve des gardes. Aucune offre simulée ne sert de commande au solveur.

À A17, les deux lecteurs visent la gauche. Voici trois issues produites avant la proposition, relevées dans le [reçu](prsm-observe.json). Elles supposent pour les deux premières que le lecteur de gauche vise ensuite la gauche et celui de droite la droite.

| Si le retour montre… | Ce qui reste à faire | Prochaine offre attendue |
| --- | --- | --- |
| Un symbole confirmé à gauche et deux liaisons distinctes | Chercher la valeur de droite | Lecteur droit |
| Une séparation sans lecture vérifiée | Les deux valeurs manquent encore | Lecteur gauche |
| Aucune lecture et les deux liaisons toujours à gauche | Éviter dans cette même vue le lecteur qui vient d'échouer | Lecteur droit |

Ces trois branches coûtent chacune deux gestes jusqu'au premier nouvel essai inclus. Aucune approche, un clic, une reprise, aucune restauration de position. La fenêtre de comparaison change quand les deux valeurs sont connues. Le prochain acte attendu est alors une réponse, sous réserve d'une demande unique et d'un symbole correspondant. Un crédit arrête le niveau. Tout décompte de reprises porte sur des fenêtres qui se chevauchent et ne doit donc pas être ajouté au coût officiel.

La deuxième issue se produit. A18 reprend le même lecteur dans une vue différente. Il n'éprouve pas de nouveau la séparation. À son retour, les liaisons et les valeurs connues sont inchangées. Le lecteur essayé est désormais écarté dans ce contexte. A19 éprouve l'autre lecteur et acquiert la valeur de droite. Cette valeur reste connue à A20 quand le lecteur gauche ne sépare plus les liaisons. Le contrôle de l'obligation locale et l'apprentissage d'une portée de réemploi ont des conséquences à des dates différentes.

## Une prévision exacte ne vaut pas une intervention

Les prévisions sont calculées avant la proposition, puis classées d'après le retour. Leur exactitude porte sur la **suite conditionnelle**. Elle ne montre pas que le SRA savait si la mesure réussirait, ni que ce calcul a fait gagner le clic. L'intervention active porte sur la préférence de forme, évaluée avec la condition induite. Cette distinction importe à A17. La famille relit correctement A13, mais choisirait aussi le même lecteur sans cette préférence. À A24, retirer seulement la préférence sur copie, à image, budget et possibilités identiques, inverse la première proposition. Les parcours avec retrait d'un seul exemple formateur isolent ce qui a permis de conserver cette préférence après A20.

Le vocabulaire fourni comprend déjà l'absence de mesure, l'égalité des connexions et la disponibilité d'une signature. Le consommateur natif n'utilise une signature qu'en cas d'égalité initiale. La règle déduite peut prolonger la vie de la préférence. Sa portée ne prouve ni la cause physique de la séparation, ni une découverte sans présupposé. Le [contrôle compact](prsm-verify.mjs) reprend aussi la contradiction construite d'IV-05 dans la portée étroite. Elle retire la préférence. La perte d'identité suspend le jugement.

## Ce que chaque retrait change

Le premier indice de séparation vient de L1. Le rappel de L4 est lu à A17 de L5. Le retour de ce geste, puis celui de A20, livrent les deux exemples du contraste. Dans les trois retraits, la préférence provisoire est encore présente après A17 et A18. Au premier contraste, masquer le témoin positif dans l'apprentissage conserve deux contextes dont un sans étiquette. Retirer la ligne positive laisse seulement une réfutation. Retirer la ligne négative laisse seulement une réussite. Dans les trois cas, la fonction d'induction refuse une seule classe démontrée. La préférence large disparaît à A20 et la session retrouve les 29 gestes de référence.

Au premier choix de L6, le SRA a 600 commandes disponibles. Sans règle identifiée, le clic gauche A24 ne donne ni mesure ni séparation. Le clic droit A25 sépare. Avec la condition induite, le premier clic est déjà celui de droite. Les deux lectures différentes par leur provenance mais égales en valeur sont acquises à A25 et A26, avant les deux réponses A27 et A28. Aucun réemploi ultérieur de la nouvelle préférence issue de A24 n'est attesté.

> **A2 · Question** — Should I click the same reader again?
>
> **Answer** — No. It would measure the same source again. The other reader points to the unread right source.
>
> **A6 · Answer** — Yes. It now points to the unread left source.

> **A17 · Question** — Did the failed reading also rule out the switch?
>
> **Answer** — The connections split. I still have no verified reading from this source.
>
> **Recorded revision** — Keep the switch unless the connections stay together on a later test.
>
> **A20 · Question** — Does this shape always separate the connections?
>
> **Answer** — No. They stayed together. This time I already had a reading.
>
> **Recorded revision** — Drop the broader claim. Keep the initial tie-break only when no reading is known.

Ces formulations proviennent du [reçu du banc](prsm-results.json). À A17, la portée est encore large. Une simple proposition à A17 en observation ne reçoit aucun lien de réemploi. Seule la révision effectivement relue dans la session active reçoit ensuite la mention « A24 · Removing the role changed the proposed reader. »

## Reproduction

Depuis la racine du dépôt, Node 24. La commande de vérification compacte relit uniquement les reçus. Pour obtenir de nouveaux relevés, utiliser un répertoire vide.

```bash
set -e
D=docs/diagnostics/inner-voice/iv06
node "$D/prsm-verify.mjs"
OUT=$(mktemp -d)
for m in base observe full proofRemoved positiveRemoved negativeRemoved restore mute rollback
do
  node "$D/prsm.mjs" "$m" "$OUT"
done
node "$D/prsm-check.mjs" "$OUT"
diff "$D/prsm-rule.json" "$OUT/prsm-rule.json"
```

Le [banc](prsm.mjs) reconstitue les trois formulations historiques à partir du résumé natif, vérifie leur statut et distingue les quatre champs du dialogue. La variante masquée supprime le rendu de ces champs. Du texte peut encore être calculé pendant la collecte. Les séances de laboratoire et les essais Chromium ordinaires sont distincts. L'export se limite à un littéral ou à une absence de règle pour chaque condition. La procédure ne conserve aucun état de la partie dans cet export.
