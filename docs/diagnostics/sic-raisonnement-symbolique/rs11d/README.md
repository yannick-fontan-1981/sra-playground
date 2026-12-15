# RS-11D · Quel appui est indispensable au passage de toute une équipe ?

Le 15 décembre 2026, GSR termine HDL2 du niveau 1 au niveau 5 en 202 gestes sur le moteur [c396778a3](https://github.com/yannick-fontan-1981/sra-playground/commit/c396778a36f3c2dd6fed1b670b2a53d109af110e). Le niveau 5 ajoute 55 gestes. Les quatre premiers gardent exactement la même empreinte en 48, 41, 8 et 50 gestes. Le site local affiche les cinq crédits dans la même session. [Partie native](HDL2.json) · [Images et commandes observées](HDL2.observations.gz).

## La décision à expliquer

Au départ, deux acteurs tiennent déjà une charge. Les envoyer tester les appuis risque de défaire le groupe. Un autre acteur et une seconde charge sont disponibles. La version précédente n’émettait [aucune proposition](../rs11c/next.json) devant deux appuis et un passage de trois cases.

- **BCA** · La correspondance des marques et une dépendance possible (C01, C08) font envisager une synchronisation (C23). Chaque case du passage garde quatre hypothèses au départ. Il pourrait suffire du premier appui, du second, de l’un ou l’autre, ou il pourrait falloir les deux. Une ressemblance ne prouve aucune ouverture.
- **Inner Voice** · La complémentarité (C07) et les contraintes conjointes (P18) réservent le groupe de porteurs. Le moteur cherche des affectations distinctes, classe leur coût et prépare les essais sans changer le type du soutien maintenu. L’affectation choisie laisse le troisième acteur libre pour commencer.
- **Comparaison** · Aux gestes 9 et 19, chaque appui pris seul laisse les trois cases fermées. Les deux ensemble les ouvrent au geste 27. Le retrait du premier appui au geste 10 a séparé les essais. C13 encadre les prévisions. P29 vérifie pour chaque appui le contraste entre la combinaison et l’essai qui l’omet. La conclusion vaut pour ces configurations et les hypothèses monotones considérées.
- **Contrôle** · Les deux porteurs et la charge occupent ensemble les trois cases au geste 31. Le transfert du geste 35 exige les deux observations du L1, l’une sur un acteur et l’autre sur une charge. Au geste 39, retirer un soutien referme le passage. C25 oblige à anticiper ce changement.
- **Verbalisation** · Le moteur conserve l’affectation proposée, les prévisions par case et les références nécessaires au contrôle. Aucune phrase dynamique supplémentaire du Resolution Summary n’est revendiquée. Le texte de ce bilan est rédigé pour le lecteur.

## Ce que les retraits montrent

[Contrôle de la trace](verify.mjs) · [Résultats](verification.json) · [Retraits locaux](impact.mjs) · [Tableau par niveau des 28 cohérences et 32 principes](TABLEAU.md) · [Mesures brutes](impact.json).

| Élément retiré sur le L5 | Phases modifiées | Effet |
| --- | ---: | --- |
| C23 | 1 | Il ne reste aucun plan au départ. |
| C07 | 16 | L’affectation ne justifie plus le plan. |
| C13 | 6 | Trois préparations et trois retours changent. |
| P18 | 17 | Les propositions dépendant de l’affectation disparaissent. |
| P26 | 7 | Six retours de pression et un transfert sont suspendus. |
| P29 ou validation du transfert EBG | 5 chacun | Les mêmes cinq plans disparaissent, à partir du geste 28. |

Dix cohérences modifient au moins une phase du L5. Aux quatre du tableau s’ajoutent C01, C08, C11, C14, C21 et C25. Treize ont cet effet sur l’ensemble des cinq niveaux. Les retraits incluent aussi P30, sans effet mesuré au L5. Quatre principes ont été instrumentés sur les 32. Chaque retrait porte sur une seule phase, puis la trace réelle reprend. Les décomptes se recouvrent. Ils mesurent des plans perdus ou des suspensions, sans démontrer combien de niveaux seraient perdus ou quelle autre action gagnerait.

**Réfutation locale.** En remplaçant sur une copie de l’image après le geste 27 une seule ouverture par sa couleur de mur, la cellule concernée perd son dernier modèle. Les deux autres gardent le leur. La traversée est suspendue et les acquis de transport sont conservés. L’expérience est faite pour chacune des trois cellules. Quand une cellule devient illisible, son dernier état de connaissance reste intact. Substituer la commande, l’origine ou l’objet d’un essai invalide aussi son attribution.

**Généralisation par l’explication.** La forme apprise au L2 relie la réussite complète à l’échec quand un seul rôle manque. Au L5, enlever une des observations locales des gestes 9, 19 ou 27 sur l’une des trois cases bloque le plan. Une justification incohérente le bloque également. Retirer une référence exigée par la commande de traversée fait échouer son contrôle. En revanche, effacer entièrement la mémoire du L2 avant le geste 28 laisse le moteur reconstruire la même justification à partir des contrastes locaux. Les gestes 28 à 31 sont identiques. Ce résultat distingue la vérification de l’explication du bénéfice propre de la mémoire.

**Autre famille.** Sur les observations archivées des deux sorties de SS15 L5, le schéma hérité de HDL2 L2 permet de vérifier la nécessité des appuis. Réciproquement, chacun des deux schémas issus de SS15 justifie les trois sorties du L5 de HDL2 et conserve les quatre gestes jusqu’au franchissement. Retirer une prémisse source coupe la justification transférée. Le [contrôle précédent](../rs11c/outside.mjs) retrouve les huit retours de SS15. Ces essais portent sur les observations déjà enregistrées. Ils ne mesurent aucun gain de niveau dans SS15.

## Variantes et limites

Les [deux variantes](transfer.mjs) changent la palette, le contour et l’orientation. Après un quart de tour avec un appui déplacé, le moteur termine en 57 gestes. Après un demi-tour avec une cible déplacée, il termine en 54 gestes. Les deux [traces](transfers.json) utilisent les mêmes acquis des niveaux 1 à 4. Ces parcours expérimentaux ne comptent pas comme nouveaux crédits.

La [variante adjacente du L4](adjacent.mjs) qui bloquait au geste 41 se termine en [49 gestes](adjacent.json). Le lecteur utilise une empreinte de prise apprise au geste 9 pour expliquer deux pixels masqués sur la station. Il refuse le geste si cette preuve disparaît ou si le contour change sans explication.

Le lecteur de poignées et la recherche de chemin restent spécialisés. Les calculs communs portent sur les affectations, les prévisions, la révision et les justifications. Ces essais n’établissent aucune supériorité sur une règle directe à connaissances égales.

## Première question pour RS-11E

Sur la [première image du niveau 6](next.json), le lecteur distingue deux acteurs, trois charges et deux cibles. Il ne propose aucun geste. Sur les [vues modifiées séparément](layers.json), déplacer uniquement le bouton suffit pour retrouver le troisième acteur. Retirer uniquement la poignée laisse le compte à deux. La couleur de l’acteur occupe 10 pixels sur 25 sur le bouton, sous le seuil majoritaire. Déplacer uniquement la cible permet de retrouver la troisième cible sans restaurer l’acteur. Ces [expériences de perception](layers.mjs) modifient la salle uniquement dans le banc d’essai. Le moteur reçoit son image. Il reste à dériver une hypothèse vérifiable à partir de la superposition initiale. Opposer plusieurs explications compatibles (P24), choisir un geste discriminant (C13) et réfuter localement (P26). Aucun geste du L6 n’a été exécuté par [cette sonde](next.mjs).

## Contrôles de livraison

La [campagne GitHub](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49611653957) a mesuré les 34 jeux protégés et PRSM sur le moteur figé. SNAR s’est arrêté au L6 à 161 gestes sur la limite de 17 secondes. Les cinq premiers crédits sont conservés. La reprise locale du seul SNAR, avec la même signature et le même budget, termine en 163 gestes. Le L6 prend 15 811 ms de temps actif sur 17 000. La marge de temps reste faible. Le premier contrôle distant ne dispose pas de cette reprise locale.

Les 35 empreintes, les 244 crédits et les 11 162 gestes sont identiques à ceux de RS-11C. SS10 conserve huit niveaux en 562 gestes, SS11 huit en 325 et PRSM six en 26. Le contrôle de continuité réutilise 31 résultats sans démarrer de jeu. Ce périmètre ne couvre pas tout le catalogue.

Les 20 lots GitHub ont pris 11 min 20 s du premier départ à la dernière fin, avec 20 lots simultanés au maximum et 88 min 12 s cumulées, installation comprise. Ce temps exclut la reprise locale de SNAR et le contrôle final.
