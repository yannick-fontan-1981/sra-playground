# DNOI — proposition isolée pour le producteur partagé

**Non raccordée en production.** Ce paquet ne change ni `field-repair.ts`, ni `fieldRepairChoice`, ni le rendu, ni l’admission. SYME utilise les mêmes producteurs : leur intégration relève du rapprochement des cinq lots. Aucun routage par code jeu n’a été ajouté.

## Sources et périmètre

Base de code lue : main 966661d1a2537918c5bb9be20f980efafdabd2ef. F : 4f9d2632957dfafcb9752a870435ca91d6ac4bc4, 59 actions sur 6 niveaux (3, 6, 8, 12, 18, 12), famille sic_field_repair. Notes et reçus F relus avant toute préparation. Les quatre entrées conservées ici sont A1, A12, A48 et A59 ; ce document ne remplace pas la revue chronologique native effectuée séparément. Palette publique extraite de DNOI sur b2094b937aa7d163b4b596fdf704271511840e4f, sans utiliser ses retours pour composer les raisons F.

La note historique F 1,6/5 reste inchangée. Ce candidat non actif ne contribue à aucune note ou couverture native. Aucun panneau de preuve DNOI n’a été inspecté dans ce paquet.

## Premier lien laissé au lecteur

A1 choisit le clic dont la cellule commence au pixel source (23, 3), actuellement jaune ; le témoin correspondant (35, 3) est rouge. Les cinq modèles retenus prédisent rouge. Deux réparations ont le même support ; l’ordre colonne puis ligne départage les deux. Le texte F garde les nombres mais retire les positions, puis emploie « agree the … color » et « differs the … color ». Le Check composé est absent alors que le Check hérité exige jaune→rouge et la préservation du motif.

Le candidat lit directement ces valeurs du certificat. Les pixels du rendu commun sont comptés à partir de 1 : (23, 3) devient pixel (24, 4). Ce repère désigne la cellule ; la commande publique clique son intérieur, pas nécessairement ce coin.

## Avant / après isolé, même action

### A1, niveau 1, action 1

Why F : 5 retained models agree the red color at the selected cell. The yellow color differs the red color. 1 corresponding cell shows the red color. 2 eligible repairs have the equal support. The column-then-row order ranks the selected repair first among 2 eligible repairs. Check whether the click restores the correspondence in place.

Why candidat : The cell at pixel (24, 4) is yellow. 5 retained models predict red at the cell at pixel (24, 4). The corresponding cell at pixel (36, 4) is red. The selected repair has 1 corresponding source. 2 eligible repairs have equal support. The column-then-row order ranks the selected repair first among 2 tied repairs. Check whether the click restores the correspondence in place at the cell at pixel (24, 4).

Check candidat : Check whether the cell at pixel (24, 4) changes in place from yellow to red and the rest of the pattern stays unchanged.

Preuve : point [23,3], before=11, expected=8, source [35,3] de valeur 8, fits=5, deux candidats de support 1. Référence sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:1:revision:1:frame:fe8185baa681f8b6.

Observed F : 28 pixels changed. The return supported the prediction after Click. Le retour hérité dit que la cellule est devenue rouge, que le motif restant est intact et que la périphérie a aussi changé. La phrase générique reste orange ; le candidat n’invente pas un nouveau retour.

### A12, niveau 3, action locale 3

Why candidat : The cell at pixel (45, 23) is yellow. 4 retained models predict orange at the cell at pixel (45, 23). The corresponding cell at pixel (9, 11) is orange. The corresponding cell at pixel (9, 23) is orange. 15 corresponding cells show orange. The selected repair has 15 corresponding sources. 2 eligible repairs have equal support. The column-then-row order ranks the selected repair first among 2 tied repairs. 1 independent return supported the local cell rewrite from yellow. Check whether the click restores the correspondence in place at the cell at pixel (45, 23). The next prediction uses the unchanged cells of the source without the edited cells.

Check candidat : Check whether the cell at pixel (45, 23) changes in place from yellow to orange and the rest of the pattern stays unchanged.

Preuve : jaune→orange au point [44,22], témoins [8,10] et [8,22], 15 correspondances, deux réparations de support 15 devant quatre de support 14. Le retour de A11 est conservé au site [12,50]. La continuation est autorisée avec des sources qui ne sont pas les cellules modifiées par le préfixe. Un seul retour indépendant ne suffit pas à déclarer l’effet généralisé connu.

### A48, entrée du niveau 6

Why candidat : The cell at pixel (17, 15) is red. 3 retained models predict cyan at the cell at pixel (17, 15). The corresponding cell at pixel (17, 27) is cyan. The corresponding cell at pixel (17, 39) is cyan. 15 corresponding cells show cyan. The selected repair has 15 corresponding sources. 6 eligible repairs have equal support. The column-then-row order ranks the selected repair first among 6 tied repairs. Check whether the click restores the correspondence in place at the cell at pixel (17, 15).

Le producteur réinitialise ses retours par niveau. Le candidat ne transforme pas les réussites du niveau précédent en faits retenus dans ce certificat : priorRewrites=[] et effectKnown=false.

### A59, niveau 6, action locale 12

Why candidat : The cell at pixel (45, 23) is blue. 5 retained models predict cyan at the cell at pixel (45, 23). The corresponding cell at pixel (37, 15) is cyan. 4 independent returns supported the local cell rewrite from blue. 2 of 4 independent returns showed cyan. Use the observed cell rewrite to restore the correspondence at the cell at pixel (45, 23).

Check candidat : Check whether the cell at pixel (45, 23) changes in place from blue to cyan and the rest of the pattern stays unchanged.

Les quatre antécédents ont la même couleur initiale bleue ; deux aboutissaient au rouge et deux au cyan. Affirmer quatre précédents bleu→cyan serait faux. Le retour de complétion hérité confirme le changement attendu et le reste du champ intact ; « SIC completed level 6 » seul le perd.

## Portée exacte de l’effet observé

Dans createSicFieldRepair.propose, analogous filtre known par example.before === repair.before. independentPredictionSupport conserve les réussites à des adresses ET des références de retour distinctes. effectKnown exige au moins deux telles réussites et au moins une dont expected égale la couleur cible actuelle. La cible n’a donc pas à être identique dans tous les antécédents. Les faits du candidat rendent cette portée explicite. La confiance ne vient pas d’un clic quelconque réussi ni d’un seul couple de couleurs répété.

## Vérifications et cas à intégrer en commun

Sept tests passent avec le vrai compositeur typé et la frontière de capture. Ils couvrent les quatre faits natifs F, une source de mauvaise couleur qui doit cesser d’être citée comme témoin, la mutation après capture et le refus de références futures. Le septième test interroge le vrai producteur non raccordé sur le premier paquet public DNOI et vérifie cinq contre-exemples : autre couleur initiale, même site, même référence, aucun antécédent à la cible actuelle, et succès valide à cibles finales différentes. La première commande reste identique. Le contrôle de types ciblé du candidat passe.

L’intégration commune devra aussi conserver les observations physiques dans un candidat Observed : cellule devenue rouge/orange/cyan, autres cellules inchangées, changements périphériques séparés, et complétion avec ou sans image finale vérifiable. Ajouter un retour contradictoire (mauvaise couleur ou autre cellule modifiée) et une complétion sans image témoin ; aucun de ces cas ne doit devenir une confirmation fabriquée.

L’admission des Why/Check/Observed devra être séparée après le câblage partagé et les rejeux DNOI + SYME depuis le niveau 1. Les alternatives Observed du moteur ne doivent pas être concaténées comme si Playground les affichait ensemble.

## Reprise exacte

Branche de livraison : codex/sic-clarity-lot-2. Sauvegarder ces fichiers sans brancher le candidat. Root conserve la revue des 59 actions réellement actives sur b2094b93 ; la prochaine action d’intégration commune est de décider le raccordement au producteur partagé, rejouer DNOI et SYME depuis L1, puis relire A1, A12, A14–17, A23–24, A42, A48 et A59 avec leurs témoins. Dans Playground, ces numéros sont des numéros globaux de session ; A12 est L3 action 3, A48 est L6 action 1 et A59 est L6 action 12.
