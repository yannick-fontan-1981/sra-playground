# HID-07 · Transfert du pilote autonome

**Un jeu progresse, aucun ne recule.** Les quatre niveaux supplémentaires proviennent de CAVA, utilisé pendant la conception. Sur les 136 autres jeux, la politique de déplacement s'abstient à chaque décision. On n'a donc démontré aucun gain de transfert entre jeux. Ce résultat justifie de conserver la capacité dans GSA avec ses conditions d'admission actuelles et de tester séparément ce qui limite son emploi.

| Du premier écran jusqu'à l'arrêt | Témoin | Observation passive | HID actif |
|---|---:|---:|---:|
| Jeux terminés sur 137 | 15 | 15 | 16 |
| Niveaux franchis sur 923 | 147 | 147 | 151 |
| Niveaux effectivement abordés | 269 | 269 | 272 |
| Actions | 8 722 | 8 722 | 8 764 |
| Actions sur les 147 niveaux gagnés en commun | 2 582 | 2 582 | 2 582 |
| Niveaux franchis hors CAVA sur 917 | 145 | 145 | 145 |
| Durées cumulées de jeu (s) | 629,003 | 674,316 | 639,313 |
| Durées cumulées avec chargement et processus (s) | 867,441 | 921,961 | 884,117 |

La campagne active s'arrête 118 fois sur le plafond d'actions, deux fois faute de proposition et une fois sur une défaite du jeu. 91 jeux restent bloqués avant le premier crédit. Les 651 niveaux non atteints ne fournissent aucune observation sur le transfert. La durée cumulée de jeu augmente de 10,310 s, dont 11,533 s hors CAVA sur les mêmes trajectoires. Une mesure par version sur des machines partagées ne permet pas d'isoler un surcoût de calcul.

## Ce qui change

Sur CAVA, les deux versions dépensent 7 puis 12 clics. Le premier écart est le geste 20, à l'entrée du niveau 3. Le clic du témoin en (13, 27) ne modifie pas la grille. Celui de HID en (35, 22) la modifie. Le témoin épuise les 22 actions de ce niveau. HID le termine en 17 puis franchit les niveaux 4 à 6 en 12, 15 et 20 actions. Cela explique la totalité du passage de 41 à 83 gestes. Aucun parcours commun victorieux ne coûte plus de gestes.

La politique s'engage 83 fois. Les retours comptent 77 confirmations et 6 crédits anticipés aux gestes 7, 19, 36, 48, 63 et 83. Aucune annonce erronée de crédit immédiat, aucun crédit imprévu lors de ces propositions et aucune réfutation. Ces résultats ne prouvent pas que chaque hypothèse interne était unique. En mode passif, 19 des 20 propositions coïncident avec la commande réelle. À la divergence, le suivi est suspendu pour le niveau. Le retour d'une autre action ne peut valider la proposition.

Sur les autres jeux, les **8 681 actions** et leurs empreintes de retour sont identiques. Zéro déclenchement hors CAVA signifie qu'on ne peut estimer ni la précision sur un autre jeu ni le taux de faux négatifs sans annoter les occasions pertinentes. Le prochain test utile consiste à enregistrer séparément les refus de lecture de grille, d'identification du mobile, de validation du mouvement et de recherche d'un chemin. Un seul de ces refus suffit à masquer une compétence réutilisable.

| Groupe du catalogue | Jeux | Niveaux | Avant | Après |
|---|---:|---:|---:|---:|
| official | 25 | 183 | 18 | 18 |
| custom | 25 | 150 | 48 | 48 |
| custom_2 | 25 | 153 | 23 | 23 |
| custom_3, dont CAVA | 25 | 150 | 28 | 32 |
| custom_4 | 25 | 200 | 8 | 8 |
| experimental | 12 | 87 | 22 | 22 |

## Périmètre et vérification

- Test rétrospectif sur le catalogue connu, une graine par jeu, avec les 80 groupes d'exclusion d'I9. Chaque partie commence à L1 dans un nouveau processus de décision. Les plafonds historiques sont appliqués niveau par niveau sans saut, relance ni reprise d'une trace.
- Le parent exécute le jeu et connaît son nom. Le pilote reçoit la grille publique, l'avancement, les actions disponibles, les plafonds et le groupe d'exclusion. Mode GSA seul, aucune commande SIC autorisée, aucune intervention de Codex, d'un oracle ou d'un humain pendant la décision. Les utilitaires GSA communs du répertoire `src/sic` restent utilisés. Les durées historiques répartissent le travail entre machines. Les traces de référence servent au contrôle après exécution.
- [Comparaison active](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/51370678853) sur les sources figées `6a324d75` et `dfeb99a8`. 48 lots réussis en 178 s, pic de 20. Les crédits, motifs d'arrêt, nombres d'actions par niveau et stratégies du témoin concordent avec AN228c actif. Le témoin prive le pilote de l'ensemble de la nouvelle politique. Il ne sépare pas les contributions individuelles de Yannick, de Codex et des oracles à la conception.
- [Contrôle passif](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/51370993009) sur `6eb91a3f`, après synchronisation avec AN620. 24 lots réussis en 201 s, pic de 18. Les 137 suites de commandes, états publics et crédits sont identiques au témoin. Les deux campagnes se chevauchent sur une fenêtre totale de 290 s, pic global de 20 lots. Les ajouts AN613 à AN624 synchronisés ensuite ou pendant la campagne ne sont pas importés par ce pilote.
- L'[export par jeu et groupe](HID-07.json) donne les empreintes, actions, crédits, coûts et premières divergences. L'[archive des 411 reçus](HID-07-receipts.tar.gz) contient les entrées du vérificateur, y compris les métadonnées de durée des lots. Les temps sont ceux de ces exécutions et peuvent varier à la relance.

Pour reconstruire le bilan depuis la racine sur Node 24, utiliser un dossier vide.

```sh
mkdir hid07-data
tar -xzf docs/hid/HID-07-receipts.tar.gz -C hid07-data
node scripts/hid/transfer-report.mjs hid07-data bilan.json
```

Le vérificateur refuse les reçus manquants, dupliqués ou altérés, les ouvertures ou budgets dissemblables, les divergences passives et les crédits incohérents. Le [banc d'exécution](../../scripts/hid/transfer-run.mjs) et les deux workflows figent les configurations. Les essais sur grilles transformées et les limites de la modélisation sont détaillés dans [HID-03 à HID-06](HID-03-06-pilote.md).
