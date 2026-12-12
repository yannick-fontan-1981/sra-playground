# Journal de la troisième campagne

La [remise actuelle](progress.md) remplace les états ci-dessous. La fusion de la PR #320 est intervenue pendant les derniers contrôles. Les indications concernant une synchronisation sans changement sont antérieures à cette fusion.

# SIC · lot 4 · état de reprise

**Après fusion de la PR #320.** [Les neuf groupes sur la source combinée](pass-3/merged/README.md) ont réussi. Les 3 882 gestes et 310 ouvertures distinctes concordent. GABA L6 A346/1 et A347/2 gagnent le rappel de Up, mais la seconde tentative reste inexpliquée. Les deux raisons restent orange. Vérifier les 21 matrices reconstruites et le rapprochement final de continuité sur `fd9dba0f098b5098c097f22a7dc8438ed3ffcbc2`.

**Mise à jour de main · PR #320.** La tête distante a avancé de quatre commits au dernier contrôle. L’état de synchronisation ci-dessous est historique. Intégration de `1e48ce6c03513fe87ef14be3f751fe5031a7fd01` sur `dfe180317f5005bf891e5ac0a1ce306610aceac9`. Quatre fichiers communs rapprochés, tous les autres fichiers de main repris par leur empreinte Git, y compris les registres. Recontrôler les 21 parcours et la continuité sur cette source combinée. Les résultats éditoriaux restent attachés à leurs sources précédentes jusqu’à cette comparaison.

[**Bilan de la troisième campagne**](pass-3/README.md) · [Lecture des 21 jeux](pass-3/review.md) · [310 gestes dans Playground](pass-3/playground.md) · [Avant et après](pass-3/examples.md) · [Remise commune](common-integration.md) · [Journal](history-pass-3.md)

Branche `codex/sic-clarity-lot-4`. Départ `685968d0f89d2753d7ec3e2fede91eea2971ed3a`. Les 21 jeux ont été rejoués depuis L1, soit 136 niveaux et 3 882 commandes. Sur 11 646 champs, la revue propose 2 736 Why, 3 642 Check et 2 889 Observed. Le total passe de 7 032 à **9 267** (79,57 %). Il reste 2 379 champs orange. La projection privée 382 en admet 4 727. Dans les builds contrôlés, 222 champs sont blancs sur les 930 ouverts une fois chacun. Le registre de production n’a pas changé.



# SIC · lot 4 · état de reprise

**Bilan de campagne.** [21 jeux, 136 niveaux et 3 882 commandes](pass-3/README.md). Les deux vérifications de `6b36d4bb` ont réussi. Le rapprochement des reçus retrouve exactement les 175 niveaux, y compris les commandes en poursuite. Contrôler les dernières têtes distantes et préparer la remise des producteurs partagés.

**Série 38.** [S5I5](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48641289155) termine 8 niveaux et 252 commandes, avec 62 Why révisés sur `e80fcf39`. [310 repères uniques](pass-3/playground.md) et [104 comparaisons](pass-3/examples.md). Les [30 contrôles de continuité](pass-3/continuity.json) retrouvent 8 551 commandes et 4 945 en poursuite. Vérifier l’intégrité des 21 comparaisons et rapprocher à nouveau les reçus protégés avec le dernier rendu.

**Série 37.** [Vérification 36 réussie](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48640025217). Le rapprochement de S5I5 relève 62 Why avec deux positions juxtaposées. À L2 A26/13 le point actuel est (17, 38), le point prévu sans appui est (50, 32). Le groupe nominal conserve l’identification précédente. Vérifier la destination, la portée conditionnelle et les contrôles sans omission sur les huit niveaux.

**Série 36.** WA30 L1 à L9 est complet sur `097824bf` avec 613 gestes. Le dernier niveau consomme 42 396 ms actives, le plafond reste à 51 000 ms. Les [21 matrices](pass-3/index.json) donnent 9 267 propositions pour 11 646 champs. La [lecture comparée](pass-3/examples.md) sépare l’écran vérifié des propositions. Vérification indépendante des matrices lancée.

**Relecture sur 20 jeux** · [3 269 gestes, 127 niveaux](pass-3/first-20.md). Propositions 2 217 Why, 3 050 Check et 2 470 Observed. [Transport et appuis](pass-3/transport.md). En attente du reçu éditorial de WA30, à rapprocher des 613 commandes du contrôle de continuité. La projection privée n’a pas été modifiée.

**Série 34** · Extraire GABA et GARE depuis le reçu conservé du [rejeu 31b](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48633819752) sans nouvelle résolution. Contrôler les cases réellement contiguës et les délais de L5 A39/5. Sur CN04 L6 A202/11 puis A203/12, la cellule passe de la colonne 8 à 10 puis 12. Le reste de la pièce occupe trois puis deux nouvelles cases.

**Série 33** · WA30 sur `59a57c18` a rendu un reçu partiel, sans la liste des effets publics. Ne pas le comptabiliser. Examiner son motif et relancer depuis L1 sans modifier les budgets. Contrôler L2 A71/45–73/47 et L9 A558/11. Les quatre groupes de `4767bfb8` ont réussi.

**Continuité** · Gel des producteurs sur `4767bfb8ca7c868fdead641ec7bf1b780a89f93f` après rapprochement avec main `8ba33093` (+38, −0). Vérifier les tâches natives et le rapprochement des niveaux protégés. Les actions de cette campagne ne se cumulent pas avec les gestes éditoriaux.

**Série 32** · Repartir de `59a57c18` pour le contrôle de CN04 L6 A202/11 et A203/12, des gestes de contact, des marqueurs, de la largeur des pièces et de la séquence soumise. Vérifier les deux états du réglage de HPDL L5 A32/9–33/10. Confronter chaque texte au retour disponible avant de modifier les comptes.

**Série 31b** · Le typage de `429c6e23` passe. Sur 36 tests, une assertion cherchait une minuscule en début de phrase. Corriger l’assertion sur « Both marks should be occupied after this push. » puis recontrôler la mesure des deux pièces et du porteur. [Série 29 réussie](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48631332344) sur `19b8f60e` pour SKBN et SK48. A90/21 distingue les deux cases mais la dernière occupation reste invérifiable.

**Série 31** · Contrôle TypeScript de `1d4ca6e6` interrompu par une référence de franchissement facultative. La référence est désormais vérifiée avant lecture. Regrouper les tuiles contiguës, situer le clic de référence, vérifier les autres formes après soumission et les deux échéances de GARE. Relire SERI L5 A18/2 et SC25 L6 A152/46 sur le nouveau rejeu. Aucun changement du registre.

**Série 30** · Départ vérifié `19b8f60e`. Mesurer les centres avant Down, les motifs fixes et la réserve immédiate, puis la marche avant la poussée. [Suivi](pass-3/README.md). Prochaine comparaison à AS66 L7 A126/10 et A127/11, avec le retour brut et le candidat.

**Troisième passe · série 29** — [Contrôles par geste et par champ](pass-3/README.md). Reprendre SKBN L5 A89–90 et le témoin SK48 sur le transport appris, puis rapprocher les trois lecteurs de la série 21.

[**Bilan de la deuxième passe**](second-pass.md) · [219 repères Playground](playground-pass-2.md) · [Index avec les SHA](pass-2-index.json) · [Raccords communs](common-integration.md) · [Journal des séries](history-pass-2.md)

Branche `codex/sic-clarity-lot-4`. Départ `380188801e0527709e74cc6c558049deff42d0ec`. La PR #319 a intégré la première passe sur main `8ba33093ab9a5df17b87dfc1e78ff1cf37d76a65`. La branche de travail a avancé jusqu’à cette base sans réécriture. La version privée 382 reste la référence de lecture. Aucun changement d’admission, aucune fusion sur main et aucune publication depuis ce chantier.

## Derniers contrôles de la deuxième passe de la deuxième passe de la deuxième passe de la deuxième passe de la deuxième passe de la deuxième passe de la deuxième passe de la deuxième passe de la deuxième passe de la deuxième passe de la deuxième passe de la deuxième passe de la deuxième passe

- Dernière source modifiée et rejouée pour HPDL · [f494cb81e4d463d36b1357f2b18e9c17fb0a2838](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48617003732). Le filtre de L6 A44/10 passe du violet au bleu, puis du bleu au cyan à A45/11. Les autres jeux conservent leur propre source.
- Matrices individuelles réunies au commit [11380f0f](https://github.com/yannick-fontan-1981/sra-playground/commit/11380f0f945836e92d673678c6bb381e9aeae576). Les 18 rejeux depuis L1 couvrent 111 niveaux et 2 843 gestes, hors témoin SK48. Les 1 039 autres gestes sont comparés sur archive dans la [série 21](series-21/README.md). Ils n’ont pas de nouvelle note.
- Les scripts [verify-pass-2.py](verify-pass-2.py) et [compare-pass-2.py](compare-pass-2.py) retrouvent 2 236 Why, 2 752 Check et 2 044 Observed proposés. Les 4 614 autres champs gardent « Prewritten explanation ». Les 18 retraits proposés sont détaillés dans [delta.json](delta.json).
- Les huit liens vers les preuves antérieures sont contrôlés dans Chromium. Le second contrôle de GRIL porte sur 19e5f602, dont L6 A72/33 vers A61/22. La cinquième carte jaune a déjà été éliminée avant A72.
- [Continuité SIC réussie](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48616356921) sur `d6fcb2df652e1616a35d0b8fc50c9093911c162e`. Les 30 tâches ont réussi, dont le rapprochement final de `npm run test:sic-continuity`. Le [relevé par niveau](continuity-pass-2.json) couvre 27 jeux, 175 niveaux et 8 551 commandes. La correction des teintes de HPDL est postérieure à ce gel et a son propre rejeu.

La remise [e0929f86](https://github.com/yannick-fontan-1981/sra-playground/commit/e0929f86b66e8f3f506a2019d1c34185a8c65cb2) a été relue sur GitHub. Les 18 fichiers compressés correspondent octet pour octet aux matrices vérifiées. Les 219 repères reprennent les numéros de la projection. Les 546 commandes de SS02 apparaissent aussi dans le contrôle de continuité. Elles ne comptent pas comme un nouveau rejeu éditorial.

## Point de départ de la troisième passe

Ouvrir **AS66 L7 A126/10 puis A127/11** avec le responsable des déplacements partagés. Comparer la destination ligne 2, colonne 9 avant et après Down. Le centre était déjà occupé et le départ attendu ne porte pas la couleur requise. Une confirmation de position ne permet pas encore d’annoncer un franchissement. Réutiliser la [contre-épreuve](series-21/README.md), puis rapprocher LS19 L6 A174/1 et SS02 L5 A252/66 des producteurs communs. Avant toute admission, confronter les propositions au registre de la source d’intégration et recontrôler les images et liens.

[Première passe](delivery-first-pass.md) · [Index historique](review-index.json) · [Reproduction de la version 382](pass-2.md)
