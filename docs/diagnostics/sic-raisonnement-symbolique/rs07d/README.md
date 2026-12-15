# RS-07D · Une présupposition vérifiable pour chacune des 28 cohérences

[28 témoins complets](temoins.json) · [Contrôle autonome](verify.mjs) · [Conditions minimales](../rs06y/TABLEAU.md) · [Accès commun](../../../../src/sic/expected-coherences.ts)

Chaque ligne part d’un indice que l’agent peut relier à une question. Sa réponse reste inconnue à ce stade. Les témoins réunissent des versions et des modes différents, notamment des projections, des animations et des observations guidées. Ils documentent le déclenchement. La mesure du gain demande un retrait dans le choix et une comparaison des parcours.

## Les 28 cas

| Règle | Jeu | Disposition ou relation disponible | Question ouverte |
|---|---|---|---|
| C01 · Correspondance | COMB | Un réglage et une carte portent la couleur 9. | Changer le réglage aura-t-il une répercussion sur la carte ? |
| C02 · Complétude | CONN | Un motif répété laisse une place libre en (47,22). | Compléter cette place rétablit-il la série ? |
| C03 · Symétrie | SYME | Un axe horizontal et une case hors de l’axe en (5,3) sont visibles. | Où devrait être son reflet ? |
| C04 · Conservation | HANO | La pièce à transférer mesure sept unités de large. | Sa largeur sera-t-elle conservée ? |
| C05 · Continuité | GARE | Un trajet atteint (4,2), point de départ d’un autre. | Le déplacement peut-il se poursuivre à la jonction ? |
| C06 · Exclusivité | HANO | Deux pièces visent le même emplacement délimité. | Placer l’une empêche-t-il d’y placer l’autre ? |
| C07 · Complémentarité | SMLP | Deux trajets fournissent des arrivées différentes au même récepteur. | Ces contributions doivent-elles se combiner ? |
| C08 · Dépendance | SS10 | Une plaque et une fermeture de passage portent la couleur 7. | L’appui modifie-t-il le passage ? |
| C09 · Utilité fonctionnelle | KEYD | Une interaction devient accessible sur un site nouvellement atteint. | L’utiliser produit-il un effet utile ? |
| C10 · Progression | SYME | Une obligation est satisfaite en (11,21) et une autre reste en (11,33). | Peut-on poursuivre en gardant la première ? |
| C11 · Cohérence causale | COMB | Une commande et un changement de 4 à 9 sont observés dans le même intervalle. | Répéter l’intervention reproduit-il une réponse liée ? |
| C12 · Cohérence temporelle | SMLP | Deux intervalles de trois instants présentent la même succession. | Le prochain déplacement suivra-t-il la même cadence ? |
| C13 · Information | COMB | Pour la même commande, un modèle prévoit la stabilité et l’autre une variation. | Mesurer le retour les départage-t-il ? |
| C14 · Cohérence du but | SMLP | Deux arrivées fournissent deux critères pour un récepteur commun. | Les deux critères participent-ils au même but ? |
| C15 · Consensus | MIND | Les lectures par séquence et par colonne recommandent le même choix. | Leur accord tient-il à l’essai ? |
| C16 · Réciprocité | GARE | Un mobile affecte un autre mobile capable d’agir. | Le second peut-il agir en retour sur le premier ? |
| C17 · Réversibilité | SKBN | Une transition a eu lieu et une commande opposée est disponible. | L’état de départ peut-il être restauré ? |
| C18 · Compensation | RECR | Deux contributions se partagent un total borné, dont une varie. | L’autre contribution compense-t-elle la variation ? |
| C19 · Substitution | HANO | Un support occupé est aussi compatible avec une autre pièce. | La seconde y remplirait-elle le même rôle ? |
| C20 · Équivalence fonctionnelle | UPST | Deux commandes de même encre mesurent 1 × 2 et 2 × 1. | Produisent-elles des effets équivalents malgré leur orientation ? |
| C21 · Composition | KEYD | Une opération offre la ressource requise par une porte. | Peut-on enchaîner ces opérations ? |
| C22 · Propagation | SK48 | Une impulsion disponible est orientée vers un corps au contact. | Le mouvement se transmettra-t-il ? |
| C23 · Synchronisation | SMLP | Les deux arrivées au récepteur peuvent varier. | Le décalage entre elles change-t-il le résultat ? |
| C24 · Provenance | COMB | La valeur 9 d’un réglage a une source et sert au prochain essai. | La proposition tient-elle si cette source disparaît ? |
| C25 · Persistance conditionnelle | SS10 | La porte est ouverte, la plaque est occupée et une traction peut la libérer. | La porte se refermera-t-elle ou restera-t-elle ouverte ? |
| C26 · Déblocage | KEYD | Une fermeture, une commande et un indice de liaison sont repérés. | L’opération dégage-t-elle le passage ? |
| C27 · Minimalité | SYME | Une contrainte est satisfaite en (5,27) et insatisfaite en (53,27). | Peut-on corriger la seconde en préservant la première ? |
| C28 · Hiérarchie des contraintes | KEYD | Une opération exige une ressource absente qu’une autre peut fournir. | Faut-il d’abord obtenir cette ressource ? |

## Ce qui change effectivement

Les [3 788 questions précédentes](../rs07c/README.md) sont complétées par 56 relevés ciblés. Chaque témoin est un exemple parmi les relevés de sa règle. C15 est reconstruit sur les avis conservés. Les identifiants de scène de CONN et UPST décrivent l’image et les commandes disponibles. Ils sont rapprochés des tickets par l’empreinte de l’image. Les nombres de questions ne mesurent pas une fréquence de décisions.

| Premier niveau depuis le départ | Gestes | Questions recueillies | Retrait local |
|---|---:|---|---|
| SYME | 9 | C03 × 8, C10 × 28, C27 × 2 | [T](../rs06t/README.md) compare séparément les calculs de correction. Aucune nouvelle attribution de commande dans D. |
| CONN | 8 | C02 × 12 | C02 change les commandes 6 à 8. Quatre places envisagées par scène. Le retrait porte sur le lecteur, sans isoler une place unique. |
| UPST | 18 | C20 × 6 | C20 change les commandes 16 et 17. La commande choisie figure dans la paire correspondante. |

Les trois premiers niveaux retrouvent exactement les effets et empreintes de [M](../rs06m/README.md). Le retrait de C13 donne la même solution de repli sur les cinq décisions comparées. Le retrait d’une prémisse dans un témoin, le retrait dans une décision locale et la perte d’un crédit sont trois résultats distincts. Aucune nouvelle campagne des 111 jeux ni aucun nouveau crédit dans cette étape.

## Contrôle léger

```powershell
$lot='docs/diagnostics/sic-raisonnement-symbolique/rs07d'
node "$lot/verify.mjs"
```

Ce contrôle utilise le fichier joint au dépôt. Il compare la question, ses faits, les rôles et les prévisions. Il retire ensuite les 75 prémisses une par une et les déplace aussi vers une observation étrangère. Pour reproduire l’extraction sur les archives locales, exécuter `node "$lot/extract.mjs" .sic-iv08`. Les trois relevés complémentaires utilisent [l’observateur](native.mjs) et le contrôle chronologique SIC actif avec une cible de 1. Le témoin de chaque règle conserve sa provenance.
