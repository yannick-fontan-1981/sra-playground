# RS-09E · Vérifier le maintien pendant un échange

[Protocole](PROTOCOLE.md) · [Diagnostic](DIAGNOSTIC.md) · [Images mesurées](images.json) · [Parcours et preuves](resultats.json) · [Vérification](verifier.mjs)

**P14 devient le dixième calcul partagé sur 32.** La [lecture de la relève](../../../../src/sic/inner-voice-handover.ts) reçoit une condition, un premier porteur, un remplaçant et les observations des effets associés. Les lecteurs de déplacement et d’échange l’utilisent dans les deux parcours natifs. Le calcul distingue le changement de porteur, l’état des sorties aux extrémités, leur continuité pendant l’échange et le premier usage ou la libération. Deux lecteurs partagent cette décision dans la famille Sinking Star. L’extension à d’autres mécanismes reste à examiner.

| Parcours depuis L1 · `3143990f1` | Coût | Retour de la relève |
| --- | --- | --- |
| SS15, 8 crédits | 661 gestes | Au L4, l’occupant change au geste 66. Les deux images intermédiaires montrent la sortie ouverte. Elle reste visible sur chacune des 227 images de l’échange jusqu'à la veille du passage. Au geste 148, un acteur entre sur la sortie et la charge est toujours sur la commande. |
| SS11, arrêt demandé au 7e crédit | 258 gestes | Au L7, les deux sorties restent ouvertes sur les images avant et après le geste 30. Dans la première phase de l’échange, la seconde sortie est masquée. La première reste lisible sur les 25 images avant la libération au geste 37. Le premier objectif est conservé. Aucune nouvelle traversée des deux portes n’a été observée. |

Les **919 tickets** et les empreintes par niveau sont identiques à [SS15 en 09C](../rs09c/ss15.json) et [SS11 en 09D](../rs09d/passages.json). Les deux sessions ont chacune un travailleur, un plafond de 240 commandes par niveau et les [observateurs](observe.mjs) de preuve. Le niveau 8 de SS11 sera traité en F.

## Ce qui change réellement

C19 propose la substitution à partir du contact occupé et du remplaçant compatible. C05 demande si la fin du premier usage rejoint le début du suivant. La [lecture des images](../../../../src/sic/observed-handover.ts) contrôle les marqueurs sur chaque phase rendue. Une entrée effective sur la sortie et une libération sont enregistrées séparément. Le mécanisme ne prétend pas observer ce qui se passe entre deux images du jeu.

Les [deux variantes de passage](../../../../tests/sic-motion-passage.test.ts) changent la forme, l’orientation, l’échelle, les couleurs et les commandes. Une fermeture brève introduite entre deux images correctes contredit le maintien. La suite du passage est retirée et les mouvements appris restent disponibles. La règle qui examine les deux extrémités aurait continué. Une phase illisible laisse la continuité indéterminée. La proposition reste vérifiable à la prochaine action. Les [contrôles](../../../../tests/sic-inner-voice-handover.test.ts) éprouvent aussi la perte d’une preuve, la réutilisation d’une observation, une interruption tardive et la fin d’usage distincte par sortie.

Une règle directe qui voit toutes les phases obtient les mêmes décisions de continuité. Les changements d’action sur interruption sont établis dans les tests de transfert. Aucun geste supplémentaire, gain de crédit ou effet causal propre de C05 n’est attribué à ces deux parcours réels. L’énoncé de P14 est partagé. L’interprétation des mouvements physiques, des porteurs et des marques relève encore des lecteurs. Aucune phrase nouvelle du Resolution Summary n’est comptabilisée.

## Contrôles

- `node verifier.mjs` confronte les résultats aux deux parcours antérieurs, aux motifs des phases et au contrôle direct. Avec le dossier des journaux `.sic-iv08` en argument il compare aussi les 919 enregistrements complets, les références et les compteurs des phases. [Le collecteur](extraire.mjs) peut réextraire les régions témoins à partir des anciennes commandes.
- Typage conforme. 163 tests ciblés sur 31 fichiers. Les 27 dossiers de continuité déjà disponibles ont été relus pour 182 niveaux sur 28 jeux. Aucun nouveau résultat global sur les 111 jeux.

**Priorité · RS-09F** · Reprendre SS11 L8 depuis L1. Distinguer la portée d’un échange selon la cible et le terrain. Utiliser les observations acquises au lieu de redécouvrir les effets établis. Comparer la décision au témoin direct à savoir égal et les prévisions au retour du jeu. Viser huit crédits en conservant les 258 premiers gestes. Contrôler ensuite les terrains voisins et le transfert hors de cette famille.
