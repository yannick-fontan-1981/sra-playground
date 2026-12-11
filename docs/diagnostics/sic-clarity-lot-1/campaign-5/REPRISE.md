# Lot 1 · Reprise après la cinquième campagne

Dépôt `yannick-fontan-1981/sra-playground`, branche `codex/sic-clarity-lot-1`. Lire `AGENTS.md`, relever la tête GitHub et comparer à main avant toute modification. Repartir du [bilan des 21 jeux](BILAN-21.md), des [contrôles](CONTROLES.md) et du [rapprochement avec le résumé ordinaire](../../sic-clarity-integration/lot-1-campaign-5.md). Les preuves originales sont conservées. Ne pas charger de journal complet.

## Références

| Étape | SHA distant |
|---|---|
| Dernière base C4 | `1381390f07d941f482e2058ce7f86a3c9ccb2bdf` |
| Comparateur des révisions | `b5a3f4a2ada8a61e5926c9d5f85ef0341a4ffc95` |
| Validation des deux vues | `7b868e3c352e94a62e663074d550e4fe31e18dc8` |
| Transport, sélecteurs, trajets et effets indirects | `bf7812641d2213a1a7e71cdd2252c7827e61e036` |
| Prédictions concurrentes et premiers arbitrages | `b6c4fbf220585a72aa5ec34a27666a5dd75e9523` |
| Premier gel, visibilité incomplète de 14 résumés | `0f8f4a7c10a51146d85d20d65130c7c207f8d6a6` · [48691662222](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48691662222) |
| Code corrigé, contrôle de toutes les correspondances | `0afd203eb9038067494cd384c3ba6aee8f5ff53a` · [48692838879](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48692838879) |
| Bilan et mesure du résumé ordinaire | `c8dca2770c2001c31c94648cd7376e96a3fb283a` |

L’intégration commune était à `68e774ac` au départ. Les branches 2 à 5 étaient à `73afc39d`, `3d239957`, `fa8709a3`, `3de14dbb`. La synchronisation finale est consignée dans les contrôles.

## État conservé

21 jeux, 136 niveaux, 3 886 commandes, un reset entre SS04 A130 et A131. 11 230 blancs sur 11 661, dont 3 761 Why, 3 841 Check et 3 628 Observed. 3 569 triplets blancs. Il reste 126 Why, 46 Check et 259 Observed orange. Les [notes](notes.json) donnent une moyenne de 4,49. Le [registre](decisions.json) contient 441 admissions et 55 révisions. Les [refus](refus.json) recensent les 431 champs restants par critère et commande. Conserver les 1 143 signatures communes, les trois champs du reset et les 217 revalidations. Aucun transport de texte de revue vers le résumé ordinaire n’est autorisé par cette seule comparaison.

## Première action de C6

Ouvrir `/sic-lot-1-review.html?campaign=5&game=G50T&action=30&view=reading` et comparer A29–33. Séparer l’unique contact atteignable, l’action encore exécutée par l’enregistrement et la position des deux sujets réellement vérifiable. Contrôler que le Why A280 cite encore le sol restauré par l’enregistrement au pas 11. Comparer chaque variante au texte C5 affiché.

Poursuivre par SS03 A161–169 et A6–7, DC22 A387–390 et REGN A83–84. Sur REGN les choix capturés manquent pour ces deux gestes. Ne jamais reconstituer leur motivation à partir du résultat. Si une nouvelle capture est requise, figer le producteur et repartir du niveau 1 sur GitHub Actions avec les budgets historiques. Conserver en particulier DC22 A194–196, SS03 A65–66, REGN A31, GORI A13, KLOT A14 et la séparation du reset. Revoir ensuite les autres jeux avec le même barème. Examiner THER A10–13 même si tout est blanc.

Les archives `public/sic-lot-1-review/campaign-2/fifth/` restent liées à leurs preuves et à leurs sceaux. Construire C6 contre cette lecture, en conservant chaque ancien champ commun. Après chaque série, mettre à jour le suivi et pousser les travaux cohérents. Terminer par une synchronisation de main vers le lot, sans fusion inverse ni publication. Fournir les notes des 21 jeux et un prompt autonome pour C7.

## Clôture

Le [run définitif](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48692838879) a validé les huit jobs, 396 tests et les 256 commandes sélectionnées. [Archive 16477732499](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48692838879/artifacts/16477732499). Résumé ordinaire accessible aux 256 ancrages, 83 composés et 688 préécrits sur 771 champs. La totalité des chronologies donne 1 146 composés et 10 515 préécrits. Le [relevé](controles.json) conserve les empreintes. Main intégré `1e48ce6c03513fe87ef14be3f751fe5031a7fd01`, sans retard. Les commits postérieurs au gel technique contiennent uniquement la documentation et les relevés.
