# RS-11G · Reconnaître une condition manquante avant de répéter une expérience

Le 15 décembre 2026, le [moteur figé](https://github.com/yannick-fontan-1981/sra-playground/commit/83d3389494c227e8db2b74ba3b1792407f6dd664) obtient deux nouveaux crédits dans deux séries natives en continu. Le moteur reçoit les images et les commandes publiques. Les jeux restent inchangés.

| Série | Gestes par niveau | Cumul | Vérification dans le lecteur local |
| --- | --- | --- | --- |
| [HDL3](HDL3.json) | 29, 49 | 78 | 2 niveaux, 32 plans |
| [HDL2](HDL2.json) | 48, 41, 8, 50, 55, 45, 43 | 290 | 7 niveaux, 184 plans |

Le lecteur local a démarré au niveau 1 en mode SRA Agent Native TS, GSR, avec Run to next level sans réinitialisation. Le [contrôle des observations](verify.mjs) reconstruit la mémoire sur les [images de HDL3](HDL3.observations.gz) et de [HDL2](HDL2.observations.gz), compare les empreintes et les commandes, y compris les coordonnées de sélection. Il vérifie les propositions et les retours des deux nouveaux niveaux jusqu’au signal officiel. [Détail](verify.json).

## HDL3 · À quel moment utiliser Espace ?

La [partie historique de L1](../rs11f/README.md) comptait 51 images inchangées en 80 commandes. Sur les six essais d’Espace, aucun ne changeait le plateau. Le premier correctif de RS-11F conserve ici ses 29 gestes. Les jonctions apparaissent aux gestes 2, 13 et 26. Les transformations de profil ont lieu aux gestes 10 et 23. Le premier transport au geste 3 fournit le témoin réutilisable.

Au [L2 avant cette étape](../rs11f/next.json), le lecteur isolé obtenait des jonctions à répétition sans transporter la moindre charge. Il lui manquait une représentation de l’effet d’une rotation sur la possibilité de transporter ensuite.

| Geste de L2 | Observation et décision |
| --- | --- |
| 2 et 3 | Jonction, puis déplacement conjoint. Le retrait de C21 ou C28 fait partir le premier plan de transport vers la gauche au lieu du bas. |
| 11 | Deux participants occupent des marques de même motif. Espace permet de comparer immobilité, quart de tour dans chaque sens et demi-tour. Les deux profils observés confirment le même quart de tour. |
| 14 et 15 | Nouvelle jonction puis transport. |
| 24 à 26 | Trois quarts de tour constatés successivement sur un seul participant. La configuration change à chaque commande. |
| 31, 37 et 40 | Nouvelle jonction, rotation simultanée de deux participants, puis dernier emboîtement. |
| 41 à 49 | Dernière série de transports et crédit. |

La [recherche géométrique](../../../../src/sic/contour-change.ts) examine un porteur et une charge à la fois, sur des sites portant un motif répété. Une première simulation privilégie le quart de tour positif en l’absence de preuve. C’est une hypothèse de recherche spécialisée. [Inner Voice](../../../../src/sic/inner-voice-reorientation.ts) doit distinguer les réponses et vérifier les profils observables avant de réutiliser le sens mesuré. Sur les cinq interventions, une image inchangée retire la piste et une image masquée ne permet aucune conclusion.

## HDL2 · Réunir les rôles avant de quitter la zone

Après la [première poussée de RS-11F](../rs11f/neighbor.json), la relecture s’étend au voisin dégagé. Au geste 2, Espace ajoute une prise. Le [calcul des rôles](../../../../src/sic/handle-coalition.ts) cherche si une poussée individuelle et une paire de prises latérales peuvent produire la même translation. La proposition exige les témoins de ces deux rôles. Le déplacement réel doit ensuite départager la translation et l’immobilité.

Au geste 3, le [lecteur du terrain](../../../../src/sic/handle-passages.ts) rapproche un bord à deux pigments, un appui occupé et un second emplacement partiellement masqué. La conjonction reste une présupposition. Un pixel manquant invalide la proposition. L’agent sélectionne le troisième acteur puis pousse la charge disponible. La modification visible des trois cases au geste 4 établit l’ouverture. Cette intervention seule ne démontre pas la nécessité indépendante de chaque appui.

La [composition du trajet](../../../../src/sic/handle-composition.ts) garde les deux appuis occupés. Passage collectif au geste 12, reconfiguration au 15, placement au 21. Au 22, la prise masque deux des seize pixels du bord. La décision passe si les pixels visibles concordent et le profil est complet. Masquer un pixel du profil ou du bord restant empêche la décision. Le groupe libère le passage et renvoie un acteur à la zone de travail au geste 27. Les trois cases se referment au 35. Sur celle du milieu le lecteur constate le changement sans attribuer de nouvelle cause. Dernier placement au 43.

## Quelles connaissances changent les propositions ?

Le [retrait local](impact.mjs) teste les 28 cohérences, P18, P24, P26, P29, P30 et la réutilisation EBG. À chaque phase, la version intacte fournit l’état de départ. On retire une opération sollicitée puis on compare le plan ou la validation du retour. Une absence de proposition concerne ce lecteur. Cette mesure ne donne pas le score final que feraient les autres stratégies sans cette opération.

| Niveau | Cohérences sensibles au retrait | Principes sensibles parmi les cinq instrumentés |
| --- | --- | --- |
| [HDL3 L2](impact.json) | C01, C09, C11, C13, C21, C22, C24, C27, C28 | P24, P26 |
| [HDL2 L7](team-impact.json) | C01, C07, C08, C09, C13, C14, C23, C24, C28 | P24, P26 |

Les deux niveaux réunissent 13 cohérences distinctes. Sur HDL3 L2, retirer C09 empêche de proposer Espace au geste 11. Retirer P24 empêche de départager les réponses et retirer P26 suspend la validation. Sans le transfert EBG, le plan du geste 3 passe de huit commandes à une, de même direction. Sur HDL2 L7, sans C07 le lecteur se tait au geste 3. Sans C23 il va à droite. Sans C14 il sélectionne un acteur au lieu de transporter au geste 10. Ces expériences ne démontrent ni la nécessité globale des treize cohérences ni la couverture des 32 principes.

Les [deux variantes de HDL3 L2](transfer.mjs) changent les couleurs et tournent la vue ainsi que les commandes. Toutes deux atteignent le [crédit en 49 gestes](transfers.json). Les douze premiers transports citent la preuve du L1. Les neuf suivants disposent aussi d’un témoin local. Les [trois variantes de HDL2 L7](team-transfer.mjs) changent les couleurs, la vue, les directions et les coordonnées des clics. Elles atteignent toutes le [crédit en 43 gestes](team-transfers.json). Ces essais utilisent le lecteur avec les vraies dynamiques et la mémoire précédente. Ce sont des variations de présentation au sein de la même famille.

## Undo, retour direct et Reset

Au L1, les [deux occasions manquées](../rs11f/return.json) coûtaient chacune deux gestes par retour direct ou par Undo suivi d’Espace. Au L2, le [contrôle séparé](recovery.mjs) introduit une activation excédentaire juste après celle du geste 11. L’image précédant l’erreur est restituée par **un Undo ou trois activations**. Reset ramène à l’image initiale du niveau. La trace de provenance distingue la rotation déjà mesurée et la réponse supplémentaire. Le calcul P27 préfère Undo si ces preuves sont transférables. Si la perte des preuves reste possible sans solution de secours, il refuse ce pari. La mémoire restaurée propose la même commande suivante que le parcours natif. [Mesures](recovery.json).

Le test choisit lui-même le détour et exécute les branches en laboratoire. Les deux parcours natifs gagnent sans Undo ni Reset. Le contrôle de remise à zéro du jeu est distinct des sept actions proposées. La sélection autonome d’un retour pour ce lecteur reste à construire. Aucun changement de verbalisation du Resolution Summary.

### Comparaison avec SS05

Le [contrôle de SS05](../rs10j/verify.mjs) a été appliqué aux archives de RS-10J avec cette version du code. Il retrouve six annulations sur l’ensemble des 610 commandes documentées, et les premières décisions sensibles au retrait aux révisions 5, 6 et 19. Ces annulations appartiennent aux vues modifiées, pas aux huit niveaux du parcours original. La [gestion des ressources](../../../../src/sic/inner-voice-conversion.ts) et le détour de HDL3 utilisent le même comparateur P27. Le lecteur de SS05 l’emploie dans le choix réel. Le lecteur de HDL3 ne lui fournit pas encore automatiquement le coût des suites. Seule la comparaison de coûts est commune ici. La capacité nouvelle à réorienter des prises reste mesurée dans la même famille.

### Reproduire sans rejouer les campagnes

Depuis le dossier de ce bilan, avec Node 24, les commandes suivantes relisent uniquement les traces et leurs témoins.

```sh
node verify.mjs
node impact.mjs HDL3
node impact.mjs HDL2
node ../rs10j/verify.mjs
```

Les fichiers [recovery.mjs](recovery.mjs), [transfer.mjs](transfer.mjs) et [team-transfer.mjs](team-transfer.mjs) pilotent des expériences distinctes avec les jeux. [next.mjs](next.mjs) compare seulement des images initiales. Pour retrouver les limites du lecteur précédent, exécuter les diagnostics historiques sur leur commit de référence.

## RS-11H · Séparer les rôles et vérifier ce qui survit à une annulation

Sur HDL3 L3, le [contrôle de quatre scènes](next.mjs) isole un défaut du lecteur avant tout mouvement. Deux creux sur des faces différentes font échouer la lecture de la charge même si on enlève le second acteur. Enlever seulement le second creux rétablit une proposition mais un seul acteur est alors reconnu. [Résultat](next.json). Aucun crédit supplémentaire revendiqué.

La prochaine expérience doit distinguer les prises par face, identifier les porteurs possibles, proposer une affectation à partir de C07, C14 et C28, puis départager les rôles par P18, P24 et P26. Sur un détour réversible, comparer par C17, C24 et P27 le coût de poursuivre, de revenir par mouvement, d’annuler et de recommencer. Distinguer les faits de position à réobserver des lois dont les preuves restent valides. Mesurer le premier choix modifié et le crédit depuis L1. Ne jamais provoquer une erreur dans une partie comptée pour forcer l’emploi d’Undo.


## Périmètre de livraison

Les 20 lots de la [mesure de développement](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49629931913) couvrent une fenêtre de 9 min 27 s, hors inventaire et vérification finale. Les [35 empreintes](compare.json) restent identiques à celles de la version précédente. Elles représentent 244 crédits et 11 162 gestes, dont huit niveaux en 562 gestes sur SS10, huit en 325 sur SS11 et six en 26 sur PRSM. Le contrôle de continuité a réutilisé 31 parties et démarré zéro partie. Les deux séries expérimentales sont comptées séparément. Cette comparaison ne s’étend pas à tout le catalogue.