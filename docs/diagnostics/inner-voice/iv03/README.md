# IV-03 · Ce que le SRA savait avant d’agir

[Relecture interactive](IV-03.html) · [SS11](ss11.md) · [Prismes](prsm.md) · [LIFE](life.md) · [SS10 et SS11 L2](ss10.md) · [Reprise IV-04](../PROMPT-IV-04.md)

**Le SRA choisit les trois essais de SS11 avant de refaire les sept pas.** Pourtant, il peut refaire une expérience physique qu’il a déjà menée en poursuivant un autre but. L’explication immédiate du déplacement ne suffit pas à repérer cette répétition. Il faut lui rattacher le plan, la commande terminale et les retours acquis sous d’autres objectifs.

En observation, les **462 gestes** des quatre comparaisons restent identiques. Ils comprennent 29 gestes de Prismes, 46 de LIFE, 307 de SS10 et 80 de SS11. Les niveaux et les plafonds diffèrent. La somme décrit la taille de la comparaison. Elle ne mesure pas une couverture de 462 délibérations ni un taux global de réussite.

## Épisodes et interventions à froid

| Jeu | Avant et après | Premier usage vérifié et effets |
| --- | --- | --- |
| [SS11 L1](ss11.json) | A17 contient déjà Left, libéré avec le trajet à A18. À A36 le plan prévoit Right, à A54 Space. Les retours A25, A43 et A61 confirment la réalisation des essais. Seul Right amène la pièce sur la cible. | A18 réutilise la sélection A17. Une intervention distincte utilise A27 avant A36. Space avance de A61 à A43 et celui de l’autre côté recule de A70 à A74. À 80 gestes, 52 transitions publiques distinctes au lieu de 48, 21 plans clos au lieu de 20, toujours zéro crédit. Le retrait de la preuve A27 rend le parcours initial. |
| [Prismes](prsm.json) | A2 et A6 comparent la source visée par le même lecteur. À A17, le clic sépare les liaisons sans valider la mesure. A18 ne met pas le rôle à l’épreuve. A20 contredit la règle large. | A24 lit la preuve A17 seulement dans la session révisée. La proposition et la commande passent de gauche à droite. Six crédits en 28 gestes contre 29 dans SIC complet. Sans le lien, le témoin de séparation ou l’identité, 29. Les dix conditions isolées antérieures restent intactes. |
| [LIFE L1–3](life.json) | A34 fixe la demande. A37 confirme l’orientation. A38 livre dans ce cadre et le niveau continue. A45 puis A46 séparent à nouveau ajustement, livraison et crédit. | A38 et A46 lisent les marques. Sans le modèle acquis, le spécialiste perd la proposition A38. Quand le cadre change pendant le tour, SIC suspend déjà la suite. Aucun geste gagné. Le parent explicite des transitions 37–39 appartient à un autre chemin V6. |
| [SS10 L1–5](ss10.json) | T198 forme un appui, T199 prépare et T200 atteint l’accès. T295 vérifie le maintien autonome. T301 confirme le transfert en laissant l’expérience ouverte. T307 donne le crédit. | T296 exploite l’accès vérifié à T295. Sans le lien, le vert ne descend plus et un clic sélectionne le rouge. Le L5 passe de 18 à 59 gestes, le total de 307 à 348. Avec restauration à partir du retour, 307 gestes et 115 séries identiques. Les 41 gestes évités concernent une panne injectée. |

**SS11, archives distinctes.** Le précédent L1 à 160 commandes comportait 39 répétitions selon son propre réducteur. Le L2 historique a été chargé directement. Les appuis formés aux gestes 17 et 31 sont empruntés à 31 et 32. Le crédit intervient à 35. Les six substitutions échouent à continuation fixée. La suppression des 18 commandes restantes après le premier appui permet un recalcul en 18 gestes. Ces données ne renseignent pas sur un passage du L1 au L2.

## Ce qui est commun

1. Les adaptateurs figent avant le geste les données utilisées par Why et Check. Ils distinguent l’offre, le préfixe effectivement autorisé et le ticket unitaire. À l’acquisition, ils relient Observed au retour, au sujet et à la portée du test.
2. Le [contrôleur](common.mjs) traite les noms des propositions comme des clés opaques. Il évalue les prémisses communes et privées, vérifie qu’un test a réellement eu lieu puis cherche un témoin lisible. Il distingue confirmation, contradiction, incertitude, absence d’épreuve et suspension. Aucun nom de jeu, chemin, numéro de niveau, numéro de geste ou pixel ne sélectionne une règle. L’ordre et l’identité des observations servent à vérifier les liens.
3. Une tension non traitée en fin de décision ou la répétition d’une approche peut déclencher une question. Le retour fournit ce qui doit être gardé, rouvert ou suspendu. Une réponse anglaise peut signaler une incertitude. Le mécanisme propriétaire garde ses gardes et son budget. Le banc n’insère aucune commande.
4. Le contrôle du réemploi distingue absence de lien, citation, lecture de la bonne version et changement sur retrait ciblé. Une ancienne preuve présente dans la mémoire ne suffit pas. À A62 de SS11, le choix cite A61. Lui retirer les traces de A61 ou de A43 sur copie laisse Right. Aucun lien causal n’est créé. La disparition de la reprise explicite A17 → A18 laisse également le même trajet recalculé.
5. Les interventions sont des expériences séparées. Prismes modifie un rappel. SS11 écarte une possibilité sur la foi d’une entrée déjà observée. SS10 reconstruit une référence effacée sous contrôle. LIFE teste des variantes sur copie. Leurs politiques de correction demeurent spécifiques aux types de preuves.

## Questions, silences et coûts

| Observation seule | Questions effectivement produites par le banc | Silences | Temps direct mesuré |
| --- | --- | --- | ---: |
| Prismes | 8 avant, 1 après. A17 porte les deux. | 21 gestes sans dialogue | 11,17 ms + 10,51 ms de sondes |
| LIFE | 2 questions de portée, à A37 et A45 | 4 sur 6 retours pertinents | 31,51 ms hors copie |
| SS10 | 0 objection sur le trajet intact | 31 fins de série pertinentes, 32 étapes internes examinées | 13,67 ms avec copie |
| SS11 | 4 avant, 3 après. Les contradictions sont A16, A61 et A70. | 73 gestes sans dialogue | 10,71 ms avec copie |

Les huit questions préparatoires de Prismes et les deux questions de LIFE explicitent un choix ou une distinction déjà pris en charge. Elles seraient superflues comme interruptions correctrices. Pour SS11, deux questions supplémentaires portent sur les approches symétriques A44 et A63. Elles sont fondées sur les plans, leur utilité pour le lecteur reste à mesurer. Les sept questions vérifiées ne déclenchent aucun veto en observation. Dans SS10, les cinq réponses explicatives ordinaires du lecteur se consultent à la demande. Elles ne comptent pas comme objections autonomes.

Aucune fausse objection identifiée sur les témoins annotés. L’évaluation utilise les critères des concepteurs et une série de cas connus. Elle ne fournit ni précision indépendante ni taux de questions manquées. Les contrôles de réemploi rejettent les substitutions de sujet, de session, de version et de temps. Les notes par jeu détaillent les retraits avec et sans changement. Les durées sont des mesures ponctuelles avec des frontières d’instrumentation différentes. Aucun gain de temps mural déduit. Les tentatives interrompues par manque de mémoire sont documentées dans les notes. La comparaison LIFE s’arrête au L3.

## Lecture et transformation

Télécharger [IV-03.html](IV-03.html) et ouvrir le fichier dans un navigateur. Commencer par SS11 A36, puis A54 et A61. Pour le lien causal, choisir Prismes avec révision, A17, Réemploi, puis A24. Les 150 lignes comprennent deux chronologies de Prismes, les 80 gestes de SS11, six décisions LIFE et sept tickets SS10. La relecture distingue les révisions proposées et appliquées. Les variantes construites sont identifiées séparément. Les contrôles Chromium 141 couvrent 450 vues par largeur, 1 280 et 390 pixels, dont l’aller-retour au clavier. Une première version du contrôle recherchait une formulation obsolète, puis une page a été interrompue. Après correction du test et réduction du tas, le contrôle complet a réussi sur les deux largeurs. La lecture ordinaire du Site et une évaluation auprès de nouveaux lecteurs restent à faire.

Les explications préécrites restent orange. Chaque champ conserve son statut. Les 240 champs SS11 correspondent au résumé archivé. Les 87 de la référence Prismes restent préécrits. Sur les 138 champs LIFE, 5 Why et 9 Check sont déjà qualifiés. Les répliques nouvelles ne reçoivent aucun blanc. Aucune phrase anglaise n’est réinterprétée par un modèle de langage. Les propositions qui servent à rédiger et celles qui servent à juger partagent leurs preuves. Les retirer peut changer la décision, masquer le dialogue de Prismes ne supprime pas le gain.

Le [contrôle transversal](transversal.mjs) vérifie l’invariance à la permutation et au renommage sur 243 contrats construits. Le [préparateur](transformation.mjs) extrait sept retours mêlant confirmation et contradiction dans les projections retenues. Un tour LIFE peut réussir sans obtenir encore l’orientation. Une commande SS11 peut être exécutée sans entrée sur la cible. Le [candidat désactivé](transversal.json) propose de préserver les effets confirmés indépendamment. Le mélange des verdicts signale une occasion de contrôle. Il ne prouve pas une erreur de SIC. Le filtre et la règle sont écrits à la main. Aucun apprentissage autonome ni transfert aveugle n’est établi.

**Verdict.** Les opérations d’examen des preuves se réutilisent sur quatre mécanismes. La règle de répétition opère sur deux domaines. Le gain autonome sur comportement intact se limite ici à Prismes avec activation expérimentale. Le succès de SS10 concerne une défaillance provoquée. SS11 change l’ordre de l’exploration sans réussir le L1 sous ce plafond. Ces résultats ne justifient pas une activation générale. Le corpus de 109 jeux et la réserve indépendante de BCA sont inchangés.

[Commandes et références de reprise](../REPRISE.md)
