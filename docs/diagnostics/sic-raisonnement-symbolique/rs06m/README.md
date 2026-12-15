# RS-06M · Effets des changements sur les 111 jeux

[Protocole](PROTOCOLE.md) · [Campagne GitHub](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49333966734) · [111 jeux](jeux.csv) · [720 niveaux](niveaux.csv) · [28 cohérences](coherences.csv) · [3 108 couples jeu et cohérence](matrice.csv) · [Décisions](resultats.json)

**Les 720 crédits sont conservés en 19 568 commandes, soit 64 de moins que dans [RS-05P](../rs05p/README.md).** Les 109 autres jeux ont les mêmes empreintes de commandes et d’images. Aucun jeu ne coûte plus au total. Les deux campagnes comportent cinq réinitialisations comptées à part et aucune annulation. SS01 à SS09 figurent dans le catalogue. SS10, SS11 et PRSM en sont absents.

| Jeu | Avant | Après | Premier écart depuis L1 | Niveaux moins coûteux | Niveaux plus coûteux |
|---|---:|---:|---:|---|---|
| DICO | 71 | 52 | 8 | L2 −2, L3 −1, L6 −22 | L4 +2, L5 +4 |
| LP85 | 154 | 109 | 6 | L2 −10, L7 −4, L8 −36 | L3 +4, L4 +1 |

Les six gains totalisent 75 gestes. Les quatre hausses coûtent 11 gestes et 710 niveaux gardent leur coût. LP85 L3 atteint 22 gestes sur 23. Sur DICO, la [mémoire](../rs06d/README.md) puis la [valeur de l’information](../rs06e/README.md) expliquent les progrès constatés pendant le développement. Sur LP85, les essais portent sur la [priorité](../rs06g/README.md) et le [choix spatial](../rs06h/README.md). Ces gains étaient connus. Le comparatif ne révèle aucun progrès spontané sur les autres jeux.

## Attribution des commandes

Les lecteurs instrumentés donnent un signal positif sur 57 jeux. Huit cohérences sont reliées à **137 commandes distinctes sur 10 jeux**. Le statut des 20 autres reste ouvert. Les compteurs décrivent les lecteurs équipés. Ils ne couvrent pas toutes les stratégies de SIC.

- Sur 6 jeux, **42 choix diffèrent parmi 43 commandes comparées** après retrait local. Les 42 impliquent C13. C02 en partage trois, C20 trois et le même geste sur ONDE implique aussi C08 et C25. Une différence de proposition locale ne mesure pas une économie de gestes. Voir [K](../rs06k/README.md) et [L](../rs06l/README.md).
- Sur Les Relais et La Réserve, dix comparaisons au plan fixe gardent la commande initiale. Ce témoin mesure un autre mécanisme.
- COMB et TEQU partagent 84 commandes entre sept cohérences. Le [contrôle des sources](sources.csv) retrouve 78 effets confirmés et six crédits terminaux. Le retrait de l’intervention suspend la proposition. Le comportement du contrôleur privé de cette proposition reste à mesurer séparément.

Pour ces 84 commandes, une seule option sélective apparaît 29 fois. Sur 55 choix multiples, 33 ont des coûts égaux et 22 des coûts différents. Dans 14 de ces 22 cas, le minimum est unique. La première option de la liste coïncide toujours avec le choix. Cet accord sur les options déjà préparées ne justifie pas de supprimer leur préparation.

[RS-06N](../rs06n/README.md) mesure ensuite les effets du retrait de cette preuve commune jusqu’au crédit sur COMB et TEQU.

## Reproduction

Moteur testé sur `06eee9b9aede30df9666006a39d6e04581a64dba`. Le [détail des 27 lots](lots.csv) distingue le temps mural jusqu’au dernier contrôle, **14 min 8 s**, le pic de 19 rejeux simultanés et les 7 210 secondes de rejeu cumulées. Un seul travailleur par jeu et mêmes plafonds par niveau.

Conserver les répertoires `rs05b-*` des deux exécutions 49304076197 et 49333966734 dans deux dossiers distincts. Dans celui de M, enregistrer la réponse GitHub du run dans `run.json` et celle de ses jobs avec les étapes dans `jobs.json` (100 éléments par page). [Le comparateur](compare.mjs) relit les données avec Node 24, sans exécuter de jeu. Depuis la racine, lancer `node docs/diagnostics/sic-raisonnement-symbolique/rs06m/compare.mjs <P> <M> docs/diagnostics/sic-raisonnement-symbolique/rs06m`. Le script vérifie les fichiers existants ou les crée dans un répertoire de sortie vide.
