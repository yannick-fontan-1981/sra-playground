# SIC · lot 4 · campagne 7 en cours

## Demande 48 · 69478c025f7807fc963c1c806ea59395c6b9a4bd

Rejeu 48700841641, 19 jeux et LS20 terminés. Deux arrêts de sérialisation sur Up, WA30 L2 A74 et AS66 L4 A30. Continuité 48700841635, 28/30, même exception sur oriented-delivery puis rejet de l’agrégat. 343 tests locaux après correction du reçu et de l’accord des cartes GRIL A51 et A55. Prochaine action de la demande 49, vérifier en premier les deux préfixes interrompus et les deux accords, puis les 21 parcours, LS20, les 447 décisions Chromium et la continuité sur le nouveau gel.

[Suivi et contrôles](pass-7/journal.md). Le dernier état qualifié reste celui de la sixième campagne.

# SIC · lot 4 · sixième campagne terminée

[Bilan](pass-6/README.md) · [21 notes et prochaines actions](pass-6/review.md) · [Choix éditoriaux](pass-6/decisions.json) · [433 exemples](pass-6/examples.md) · [Preuves par série](pass-6/series.md) · [Journal intermédiaire](pass-6/journal.md) · [Admission commune](common-integration.md)

## État vérifié

Branche `codex/sic-clarity-lot-4`. Le [gel 863b86ea5edc8457321c5f7cee76033479e14b86](https://github.com/yannick-fontan-1981/sra-playground/commit/863b86ea5edc8457321c5f7cee76033479e14b86) porte le [rejeu avec Chromium](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48691148926) et la [continuité](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48691148503). La [qualification](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48693549944) relie les 9 634 certificats à leurs reçus. Artefact 16477383170. Les 21 jeux conservent 136 niveaux et 3 882 commandes. LS20 témoin retrouve sept niveaux et 393 commandes. Les 30 tâches de continuité confirment les 175 lignes protégées et 4 945 poursuites.

Les 11 646 champs se composent. Les 2 921 Why, 3 704 Check et 3 009 Observed proposés représentent 82,72 %. Les 2 012 réserves sont distinctes des 9 319 champs orange affichés. Les 1 084 formulations modifiées concernent 977 gestes. Il reste 292 Why au-dessus de 500 caractères. Lire les [couleurs réelles](pass-6/playground.md) avant de comparer les notes. Les 94 Check revenus en orange malgré un texte identique sont tous associés à un Why réécrit.

## Synchronisation

Après la campagne complète, la [comparaison distante](pass-6/sync.json) confirme main `1e48ce6c03513fe87ef14be3f751fe5031a7fd01` et le lot `6cc24c5d7ce8fccee0451122497519beb3c1bd48` à 102 commits devant et zéro derrière avant la remise documentaire. La branche d’intégration commune `codex/sic-clarity-integration-109` est incluse dans main, cinq commits derrière. Aucun producteur modifié depuis le gel. Aucun commit de fusion requis. La remise documentaire ajoute un commit. Le [contrôle de la remise](https://github.com/yannick-fontan-1981/sra-playground/actions/workflows/sic-lot4-verify-pass6.yml?query=branch%3Acodex%2Fsic-clarity-lot-4) indique le SHA complet vérifié dans son résumé. Aucun changement de registre, aucune fusion vers main et aucune publication du site.

## Septième campagne

Vérifier les références distantes et les admissions communes. Réutiliser les [reçus](pass-6/receipts.json), les [certificats](pass-6/certificates/) et les [comparaisons ciblées](pass-6/examples.md). Depuis la racine, utiliser `python3 docs/diagnostics/sic-clarity-lot-4/pass-6/verify.py AS66 1 4 8 19 46 83 137`. Lire uniquement les gestes utiles. Utiliser le même script sans argument pour vérifier l’ensemble. Les [consignes de qualification](common-integration.md) expliquent les 1 169 anciennes pertes et les 178 nouvelles.

Reprendre d’abord AS66 A1 et A4, A19 et A83, les ouvertures A35–60 et A65–75 et le rappel manquant de A46. Comparer SS02 A94, A226–227, A242–243, A252, A525–526 et A542. Localiser la preuve du changement de couleur de LS19 A174–175. Sur WA30, distinguer les silhouettes de A74–80, l’attente de A379 et les réceptions de A612–613. Sur GABA, revoir l’égalité de A357. Rechercher pourquoi la garde du retour final de SC25 A153 ne restitue pas le changement local des 16 pixels. Ne pas déduire le contact de la seule progression. Les [suites par jeu](pass-6/review.md) couvrent aussi les trois jeux sans réserve, CRAF, MIND et HANO. Sur le prochain gel commun aux rejeux et à la continuité, refaire les comptages d’affichage effectif avant toute décision d’admission.

- AS66 et WA30 · Localiser les retours et identifier les commandes comparées · 21 tests locaux · [controle](pass-7/controle.md) · parent 26ae59a48d

- SS02 et SKBN · Distinguer silhouettes appuis et passage · 17 tests locaux · [contacts-placement](pass-7/contacts-placement.md) · parent 8d9ece0a71

- WA30 et GARE · Séparer porteur charge et décompte des réceptions · 9 tests locaux · [transport](pass-7/transport.md) · parent d5edf291ed

- LS19 et CN04 · Conserver les échéances et les appariements · 12 tests locaux · [transformations](pass-7/transformations.md) · parent 27395d7f9a

- GABA et SC25 · Relier la zone observée au contact sans inférer la victoire · 43 tests locaux · [contacts-preuves](pass-7/contacts-preuves.md) · parent aad6dfd72c

- PIPE HPDL et TICT · Comparer les états intermédiaires et la région modifiée · 7 tests locaux · [transformations-reglages](pass-7/transformations-reglages.md) · parent d0f27d51fd

- GRIL SERI et PORT · Situer la preuve intermédiaire et le coût du passage · 33 tests locaux · [transport-vues](pass-7/transport-vues.md) · parent 59026aae54

- CRAF S5I5 et ZIPP · Distinguer copies direction et contraintes locales · 32 tests locaux · [contraintes](pass-7/contraintes.md) · parent b3555886a1

- FOGW MIND HANO · Montrer la persistance et les étapes déjà réalisées · 23 tests locaux · [enchainement](pass-7/enchainement.md) · parent f792c8ae8b
