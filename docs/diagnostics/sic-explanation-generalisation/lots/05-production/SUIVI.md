# 05 · Suivi de clôture

**Terminé le 11 décembre 2026.** Le [bilan](BILAN.md) fait foi.

- Source moteur testée `162f8ff85dab1dc49d22f42ab1d46203680b9d22`.
- Branche `experiment/sic-ebg-production-20261211`, tête `86df9c157379b6d0bd296068b7dad4ee3caafd27`. Le seul commit postérieur aux rejeux consolide leurs artefacts.
- Main vérifié `1e48ce6c03513fe87ef14be3f751fe5031a7fd01`, inchangé.
- Run `48713907139`, 20 jobs réussis. Consolidation `48716157006` réussie sans rejeu.
- G50T, dans SIC et Fallback, sept niveaux gagnés en 296 actions contre 301 en référence. Le privé retrouve exactement les 301 actions et l’empreinte de référence. Le gain de temps reste non établi.
- La compilation hors ligne reproduit 268 décisions avec le programme final. Trois erreurs ont motivé les révisions en ligne. Le vocabulaire et les observations du spécialiste sont conservés.
- Le contact n’est pas physiquement nécessaire à l’enregistrement dans les variations publiques. Les enregistrements sans contact n’ont aucune contribution démontrée.
- Continuité contrôlée sur 26 jeux et 170 niveaux par variante. Vingt-cinq trajectoires identiques, GABA avec une action de moins. Aucun jeu réservé.
- Une seule paire examinée, G50T–AS66, écartée. GABA reste un témoin secondaire à examiner dans une autre conversation.
- Trente et un tests et typage ciblé réussis. Le premier prototype ajoutait deux essais et a été corrigé.
- Aucun moteur intégré à main et aucun site publié.

La [reprise](../../REPRISE.md) doit être lue avant la prochaine étape. Pour les preuves, utiliser [replays.json](replays.json), [continuite.json](continuite.json), [decisions-ciblees.json](decisions-ciblees.json) et [validation.json](validation.json) par extraction ciblée.
