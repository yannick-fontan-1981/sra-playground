# SIC · Prédire la résolution d’un jeu inédit

**Plan G01–G06 · 11 décembre 2026 · Branche `docs/sic-generalisation-composition-20261209`**

**G03 · Premier contraste R04 établi** · [Prismes, bilan et exemple jouable](G03/README.md) · [Certificat](G03/certificat.json) · [Reprise](REPRISE.md)

**G02 · R04 clos sur le banc P09** · [Bilan](G02/README.md) · [Registre des qualifications](registre.json) · [Première sonde sur main](G02/MAIN.md)

**G01** · [Bilan initial](G01/README.md) · [20 hypothèses](G01/INDEX.md) · [98 épreuves proposées](G01/epreuves.csv)

| Règle examinée | Preuve | Décision |
| --- | --- | --- |
| R04 · Décider de répéter un essai | Sur le banc P09, plan distinct à A4, première lecture à A5, répétition stérile à A6. Sur main, écart à A1 avant l’occasion de décider. | Observation historique de degré 1. Préférence contredite pour ce composeur. Règle générale au degré 0, indéterminée sur main. [Préparation](G02/G03.md). |
| R04 · Prismes depuis L1 | 16 paquets communs, choix sûrs opposés. Le témoin visuel gagne 192 parties sur 192 et s’abstient dans 64 contrôles séparés. | Faisabilité du premier contraste. Une règle de branchement suffit encore. [Bilan G03](G03/README.md). |
| PRSM · Playground, édition humaine | SIC termine L1 deux fois et s’arrête à L2 après 104 gestes. [Rejeu](https://github.com/yannick-fontan-1981/sra-playground/blob/fd410e37cb1a95e567e024cf59c1920b224a16d7/docs/diagnostics/prismes-playground/replay.mjs). | Un niveau distinct validé sur six. A59 montre un choix improductif, A70 une interaction de navigation. Observation de développement hors qualification. |

Le registre complète les fichiers générés de G01 sans changer leur provenance. Les qualifications restent propres à la version, aux observations accessibles et à l’obligation. Les deux modèles préparatoires et le contraste contrôlé de Prismes restent sans essai moteur. L’observation du Playground concerne uniquement son édition humaine ARC-3. Les six tableaux humains partagent un seul mécanisme. Ils ne constituent ni six univers ni une réserve.

La question directrice est de savoir si, avant d’exécuter le moteur, on peut prévoir ses réussites, ses échecs et ses incertitudes à partir des raisonnements qu’un jeu exige. Chaque prévision doit préciser **quels faits le SRA saura acquérir, quelle décision ils justifieront et comment l’effet sera utilisé**. Une victoire par raccourci peut contredire notre explication du jeu tout en restant une victoire.

Le fil G porte sur le répertoire des capacités. Les [lots EBG](../sic-explanation-generalisation/REPRISE.md) fournissent des tests d’explication et de causalité. Les résultats du lot 07 restent clos. Son prolongement sur G50T est indépendant. Les [critères expérimentaux EBG](../sic-explanation-generalisation/CHANTIER.md) et [AGENTS.md](../../../AGENTS.md) s’appliquent aux essais pertinents.

## Ordre de travail et critères de passage

| Lot | Travail et sortie vérifiable | Décision de passage |
| --- | --- | --- |
| G01 · Inventorier | Rapprocher les 98 témoins et les 15 primitives proposées. Compter séparément les usages des familles de F. Rédiger des règles conditionnelles, leurs limites et les preuves contraires. | Toutes les lignes ont une provenance, les totaux sont reproductibles et les lacunes restent visibles. Une liste courte permet de choisir la première qualification. |
| G02 · Qualifier | Pour une règle à la fois, retrouver l’acquisition, la décision avant retour, le contrôle et la consommation de l’effet sur une version figée. Documenter spécialiste et secours. | Définir un domaine, un contre-exemple et une prédiction réfutable avant tout nouveau jeu. Une impossibilité de reconstruire la preuve est un résultat à inscrire. |
| G03 · Générer | Construire des jeux inédits jouables depuis L1, un évaluateur indépendant et une réserve scellée. Varier les dépendances causales et le mode d’acquisition. | Une politique fondée sur l’information publique gagne sous les plafonds. Les dépendances nécessaires, les ambiguïtés et les raccourcis sont vérifiés indépendamment du SRA. |
| G04 · Mesurer | Geler moteur, budgets, cas, prédictions et critères. Jouer la réserve sans correction, comparer les variantes à conditions égales. | Distinguer prédiction confirmée, échec inattendu, réussite par autre voie, abstention, coupure et cas invalide. Garder chaque premier écart et les preuves finales. |
| G05 · Corriger | Transformer un échec diagnostiqué en lot de développement. Isoler une seule cause, conserver un cas voisin où le choix opposé doit subsister. | La correction rétablit la contribution, résiste au retrait de ses indices superficiels et conserve les parcours protégés. Refaire G02–G04 avec une réserve neuve. |
| G06 · Remplacer | D’abord observer la décision générale en parallèle. Autoriser ensuite la décision dans le seul domaine vérifié, avec recours explicite au spécialiste. | Le retrait du spécialiste ne perd aucun cas protégé, respecte les tolérances figées de gestes et de temps et conserve les effets. Une décision distincte autorise toute intégration ou suppression. |

Un lot G02 peut avancer sur une compétence pendant que d’autres attendent leur preuve. Aucune campagne complète ni modification de production ne découle de l’inventaire. Chaque lot s’achève par sources, résultats, limites, prochain test et point de reprise poussé.

## Ce que signifie « maîtrisé »

La graduation s’applique à **une proposition délimitée, une version et un domaine**. Une preuve alimente seulement l’étape qu’elle observe. Conserver aussi séparément les faits acquis, l’effet local, la contribution utilisée, le progrès du niveau, l’intervention du spécialiste et les contre-exemples. Une preuve forte obtenue sur un banc à lois données ne qualifie pas à elle seule l’acquisition depuis les pixels.

| Degré | Assertion minimale à justifier |
| --- | --- |
| 0 · Hypothèse | Un déclencheur, une décision et un retour qui pourrait réfuter la proposition. |
| 1 · Observation | Un geste exécuté dans une session identifiée et un retour enregistré. Indiquer si la prédiction est absente, contredite ou confirmée. |
| 2 · Contribution | Sous le même préfixe et le même budget, retirer seulement la justification visée change la décision ou la commande et l’utilisation d’un effet. Consigner toute récupération. |
| 3 · Réemploi | La même justification et ses conditions sont retrouvées dans des situations distinctes, avec consommation effective. |
| 4 · Transfert autonome | Le moteur figé retrouve les rôles utiles depuis les observations publiques sur des jeux inédits, sans règle dédiée ni secours. Exiger l’original depuis L1 et au moins deux transferts distincts, ambiguïté et contradiction incluses. |
| 5 · Composition robuste | Les effets servent dans une composition nouvelle. Une dépendance inversée entraîne la révision attendue. Les cas voisins et les contre-épreuves tenus en réserve résistent. |

La graduation est cumulative pour une promotion. Un dossier incomplet conserve ses preuves partielles et son incertitude. Un échec attribuable à la perception, au budget ou à un protocole invalide ne suffit pas à réfuter une compétence de composition. Un mécanisme peut aussi réussir tout en étant redondant avec un autre.

## Première vague proposée

1. **Commencer sans horloge.** Tester la décision de répéter ou de changer une interrogation. Une commande acceptée peut ne réduire aucune incertitude. Une observation nouvelle ou un nouveau prérequis peut la rendre utile. Écarter du premier domaine les délais, les effets cumulatifs et les réponses aléatoires. Conserver les essais admissibles dont le résultat reste inconnu.
2. **Deux autres candidats.** Obtenir l’accès avant de mesurer un effet, puis préserver une ressource jusqu’à son dernier usage requis. Qualifier séparément leur découverte et leur exécution avant de les composer.
3. **Pilote G03.** Pour une règle, construire trois univers indépendants. Dans chacun, prévoir cinq situations dont au moins une ambiguë et une contradictoire. Ajouter cinq contre-épreuves à l’échelle de la règle. Affecter des structures entières à la réserve avant de régler le moteur. Vérifier que des changements cosmétiques ne sont pas comptés comme des univers. Suspendre l’extension si le pilote ne permet pas de départager la règle, le coût et les raccourcis.

   **Avancement du 11 décembre** · Prismes établit la faisabilité du premier contraste public avec un étalonnage payé et deux choix opposés à vue identique. Les variantes de son plateau restent dans le même univers. Le prochain contraste devra séparer la géométrie du gain d’information. Aucune structure réservée créée, aucun passage à G04.

4. **Extension conditionnelle.** Le scénario de dix règles et 200 situations reste une proposition de dimensionnement. La qualité des contrastes et la disponibilité de témoins conditionnent chaque nouvelle série.

Pour chaque mécanisme, croiser apparence conservée ou modifiée et dépendance conservée ou modifiée. Les identifiants, graines, solutions, coordonnées cibles, états internes du jeu et retours futurs restent hors du moteur. L’évaluateur ne peut transmettre aucune destination. La réserve doit rester inaccessible au développement jusqu’au gel. Conserver aussi des cas indécidables comme contrôles d’abstention, séparés des cas gagnables.

## Mesures et décisions d’architecture

- **Prédire avant le jeu.** Archiver version, domaine, préconditions observables, issue attendue (réussite, échec, incertain), mécanisme, point de réfutation et plafonds. Publier le nombre de cas par catégorie, la part avec prédiction, les deux types d’erreur, la réussite autonome et la réussite avec secours. Distinguer première tentative et reprise.
- **Isoler l’apport.** Comparer le spécialiste, le mécanisme général seul, le mécanisme général avec secours et le même mécanisme privé d’une justification. Compter le coût du préfixe et du secours dans le budget commun. Retrouver la première divergence de décision, de commande puis d’effet. Suivre la persistance, l’usage, la restauration, la récupération et la victoire.
- **Produire des lots.** Croiser rôles, dépendances, observabilité, ressources, ordre, réversibilité et révision dans un espace explicitement borné. Un croisement absent est à explorer. Un manque exige une situation publiquement résoluble, un échec reproductible et un diagnostic selon les onze causes du [chantier EBG, section 8](../sic-explanation-generalisation/CHANTIER.md). Traiter d’abord les causes isolées qui bloquent plusieurs compositions.
- **Décider du retrait.** Vérifier les dépendances partagées. Le mode SIC Fallback existant peut encore utiliser le même module. Mesurer quelles décisions et quelles commandes sont réellement prises sans spécialiste. Basculer avant engagement irréversible en cas d’incertitude, avec les faits et le budget restants. Aucun gain moyen ne compense la disparition d’un niveau protégé. Exiger les tests natifs et de continuité avant intégration. Conserver le comparateur historique et une marche arrière.

## Périmètre initial

Main de référence `1e48ce6c03513fe87ef14be3f751fe5031a7fd01`. Documentation avant G01 `5b1c1b1ac23b013083eb4d4c93b39c014e2bc73c`. Expérience EBG `570782c5565e378f6a0aee64ab37cfde18664612`. Ces versions sont distinctes. G01 utilise les archives et ne lance aucun jeu.
