# Revue des 21 opérations ouvertes et des 11 calculs partagés

[Feuille de route](../CHANTIER-COMMUN.md) · [Définition des opérations](../../sic-causal-111/architecture/fiches.md) · [Expériences initiales](../../sic-causal-111/architecture/raccordement.md)

Cette revue reprend le bilan de K.2 à K.7 et les validations ultérieures. Elle distingue les mécanismes testés des problèmes que les tâches rendent simplement visibles. Une opération encore ouverte peut déjà avoir une réalisation spécialisée dans une stratégie de SIC. Une opération ne devient pas un service commun par la seule présence d’un exemple.

| Opération | Preuve disponible | Décision |
|---|---|---|
| P03 · Appartenance | [K.2](../rs05k2/README.md) · Une observation et sa copie rattachées au même geste. | Garder la filiation. [08W](../rs08w/README.md) contrôle les positions des deux motifs et préserve les effets indépendants. L’identité individuelle de deux objets indiscernables reste à vérifier. |
| P04 · Restauration | [SS10 et WA30](../rs05k5/README.md) · Revenir à l’état antérieur peut coûter moins cher que le reconstruire. | [W](../rs06w/README.md) partage la transition entre deux stratégies. Les trois mouvements inverses de SKBN restaurent seulement la position de l’acteur. |
| P05 · Prémisse commune | [Graphe](../rs05k3/supports.json) · 87 décisions, 189 retraits locaux. [06K](../rs06k/README.md) rattache deux sources et trois règles au même clic sur ONDE. | [06N](../rs06n/README.md) change le geste envoyé et retrouve un gain de cinq gestes sur COMB et treize sur TEQU. [06O](../rs06o/README.md) calcule les implications et protège les retraits sur trois représentations. [08O](../rs08o/README.md) isole deux retraits nécessaires et une ouverture redondante avant le geste 7 de SS15 L4. [08P](../rs08p/README.md) retire séparément une preuve du L1 et le retour du L4 pour le même essai. |
| P07 · Information conservée | [K.5](../rs05k5/README.md) · Le souvenir départage certains choix sans économie nette sur K.5. [06D](../rs06d/README.md) économise 15 gestes sur DICO grâce au groupe mémorisé. | Pas de changement sur LP85 dans le contrôle 06D. |
| P09 · Étapes | [K.2](../rs05k2/README.md) · Proposition et exécution attribuées séparément. | [09J](../rs09j/README.md) distingue sélection, préparation et intervention sur 38 gestes natifs et 153 gestes relus. Tester séparément le débit et la réception retardée. |
| P10 · Obligation créée | [K.3a](../rs05k3/RESULTATS.md) · Les besoins d’un plan et un vide géométrique ont des sources distinctes. | Étendre les lecteurs, vérifier l’expiration du besoin. |
| P11 · Viabilité | [K.4](../rs05k4/native.json) · Le retrait de la recherche fait perdre deux crédits. | [08T](../rs08t/README.md) vérifie un prérequis visible et le budget avant une sélection. Le calcul complet de viabilité reste ouvert. |
| P12 · État intermédiaire | [SS10](../rs05k4/relay.json) · Les étapes de construction guident la recherche. | [08V](../rs08v/README.md) reconnaît une rive intermédiaire en mesurant les cases d’eau restant à traverser. [08W](../rs08w/README.md) calcule un emplacement de support qui relie les régions quand les objets peuvent changer de place. Généralisation à d’autres terrains à tester. |
| P13 · Réserve | [RSRV](../rs05k4/README.md) · 5 488 états développés contre 6 657 à gestes égaux. | Gain de calcul limité au modèle fourni. |
| P16 · Correction | [K.5](../rs05k5/pressure.json) · Le test suivi d’une réparation coûte 114 gestes au L2. | Préférer le passage direct dans ce cas. Aucune règle générale de correction établie. |
| P19 · Réception | [CWSE](../rs05k3/cwse.json) · Un retour local distingue les effets prédits. | [08Y](../rs08y/README.md) le changement inverse doit rétablir le dessin initial. Un miroir déplacé impose une seconde lecture distincte. Transfert non établi sur CGWL et ESCT. |
| P20 · Effet et information | [K.5](../rs05k5/README.md) · L’essai ajoute une mesure au prix de 24 gestes après annulation. | Mesurer un réemploi futur avant de payer. |
| P21 · Détour et attente | Les essais de restauration ne testent aucune échéance. | Prévoir un témoin où la durée du détour est la seule différence. |
| P22 · Synchronisation | Le maintien d’un contact dans K.4 ne fixe aucune fenêtre temporelle. | Exiger un cas où la même arrivée survient trop tôt ou trop tard. |
| P23 · Réaction | [K.3c](../rs05k3/RESULTATS.md) · Réponse orientée sur CWSE. | Ne pas en déduire la prévision générale d’une réaction autonome. |
| P24 · Histoires compatibles | [K.3d](../rs05k3/RESULTATS.md) · La politique garde les modèles encore possibles. | Mesure en simulation, à transférer. |
| P25 · Effet tardif | [Qualification temporelle](../../../../src/sic/inner-voice-experiment.ts) · Contrats de réception. | Une observation immédiate n’exclut pas des effets ultérieurs. Raccordement actif ouvert. |
| P26 · Réfutation locale | [LP85](../rs05k3/withdrawal.json) · Trois gestes deviennent quatre après retrait de la source utile. [06I](../rs06i/README.md) sépare absence de modèle et prédiction démentie. [06J](../rs06j/README.md) suspend puis rétablit une préférence sur ONDE. | Garder les contrôles avec une source étrangère et une source absente. |
| P27 · Option d’annulation | [SS10 L2](../rs05k5/README.md) · Après le test, l’annulation économise 29 gestes face à la réparation. | Séparer la valeur du retour de la valeur du test. |
| P29 · Comparaison appariée | [RLAI, RSRV et WA30](../rs05k5/README.md) · Convention conservée ou inversée. | Garder les deux sens d’inversion et les observations inconnues. |
| P31 · Progrès utile | [K.2](../rs05k2/README.md) · Effet et crédit séparés. | [06T](../rs06t/README.md) vérifie le maintien de l’acquis avant 32 continuations. Sa valeur pour le crédit reste à démontrer. |

## Calculs partagés

| Calcul | Limite constatée |
|---|---|
| P01 · Départager | CWSE distingue cinq prédictions au geste 3. Deux prédisent la même image immédiate. [06F](../rs06f/README.md) partage C13 entre deux familles. [06H](../rs06h/README.md) compare des essais encore sans modèle sur LP85. [06P](../rs06p/README.md) départage les commandes essayées dans une autre scène. [06R](../rs06r/README.md) distingue l’ordre de la colonne cinq fois sur MIND sans geste supplémentaire. |
| P02 · Choix commun | [09K](../rs09k/README.md) partage l’examen des premiers gestes viables entre navigation et effets conditionnels. Trois cartes construites récupèrent un choix précédemment perdu. Sur RSRV L3 un accord cache une suite impossible à choisir. Les parcours de GMAP, RLAI et RSRV conservent leurs crédits au même coût. La sécurité à plusieurs coups reste à établir sur les cartes. |
| P06 · Possibilité créée | [SS10](../rs05k4/README.md) et [HANO](../rs06v/README.md) ont préparé le contrôle des appuis. [08S](../rs08s/README.md) relie une condition nouvellement satisfaite à une interaction dans deux familles. Le passage au lecteur de compartiments conserve ses preuves et la mesure directionnelle change sur SS15. Le bénéfice global reste à démontrer. |
| P08 · Transfert de rôle | [SNAR](../rs05k6/README.md) et [08O](../rs08o/README.md) ont préparé la réapplication hors ligne. [08P](../rs08p/README.md) et [08Q](../rs08q/README.md) transmettent les preuves dans une famille. [08R](../rs08r/README.md) partage la réattribution entre les commandes ponctuelles et les projections, avec deux tests locaux sur UPST et deux sur SS13 et SS15. Parité avec la règle directe informée. [08X](../rs08x/README.md) transporte trois effets de SS15 L4 à L5. Les six observations d’origine sont référencées dans les tickets. Les conditions physiques restent propres aux lecteurs. |
| P14 · Relève | [08V](../rs08v/README.md) et [09D](../rs09d/README.md) partagent l’identification de la substitution. [09E](../rs09e/README.md) contrôle la couverture de l’effet avec deux lecteurs. SS15 L4 l’atteste jusqu’au passage. Sur SS11 L7 une sortie reste incertaine pendant l’échange. Une interruption insérée invalide la suite dépendante. [09J](../rs09j/README.md) distingue le changement d’occupant et le maintien du signal de SS13. Transfert hors de cette famille à mesurer. |
| P15 · Accès | Les lecteurs de K.4 fournissent la géométrie. [U](../rs06u/README.md) distingue accès nouveau et suite possible sur ETAG. |
| P17 · Composition | Une même recherche accepte plusieurs modèles. [U](../rs06u/README.md) partage la préparation entre HOLE et TEQU. [08U](../rs08u/README.md) réutilise les transitions et unifie le calcul d’occupation pour éprouver un contact distant. Les transitions dépendent toujours d’adaptateurs. |
| P18 · Contraintes conjointes | [SS11](../rs05k4/README.md) et [08X](../rs08x/README.md) lient plusieurs appuis à des conditions d’accès. [09C](../rs09c/README.md) partage le calcul des affectations entre SS15 et LOGI. L’action imposée se déplace dans une scène réfléchie et le retrait de C28 inverse le choix. MIND n’est contrôlé qu’en rejeu pour cette opération. |
| P28 · Interruption | Une recherche interrompue avant sa solution laisse la question ouverte. Ce contrôle ne suffit pas à démontrer un arrêt opportun en cours de jeu. |
| P30 · Qualification | Une lecture impossible reste indécidable. Un crédit terminal ne confirme pas automatiquement une prédiction locale. [08Y](../rs08y/README.md) confronte le miroir déplacé à sa position et vérifie les marques de portée qui le recouvrent. |
| P32 · Valeur de l’information | La mémoire déplace le coût sous inversion de convention. [06E](../rs06e/README.md) économise quatre gestes sur DICO. Égalité avec la règle directe informée. [06Q](../rs06q/README.md) sépare effet de la mémoire et gain propre d’une observation. [08T](../rs08t/README.md) conserve les sélections qui permettent une mesure. Les répétitions globales augmentent sur SS15 L4. |

## Prochaine expérience proposée

[RS-09K](../rs09k/README.md) documente le recouvrement des commandes et le contrôle des suites. Le [tableau](../rs09j/INVENTAIRE.md) suit les 28 conditions minimales et les 32 principes. La priorité suivante porte sur C12, P21 et P22.

## Protocole antérieur de la relève

[RS-09D](../rs09d/README.md) remplit les objectifs de parcours sur SS11. Deux acteurs et une charge échangent leurs rôles avec un premier but à préserver. [RS-09E](../rs09e/PROTOCOLE.md) confronte les phases de relève et les conditions de maintien avant le contrôle des autres terrains.

Le [journal SS11](../rs05k4/native.json) contient une recherche au L6 et aucune autre jusqu’à l’arrêt du L7. Le [lecteur raccordé](../rs04/ss11/adaptateur.mjs) attend une plaque unique. Le [pilote de révision](../rs04/revision/pilote.mjs) ouvre aussi les scènes à plusieurs plaques. Son parcours historique en 258 gestes jusqu’au L7 constitue un témoin de faisabilité.

1. Décrire le maintien d’une condition par son effet visible, les ressources qui peuvent prendre le relais et la condition de fin. Mesurer séparément les refus avant recherche et les recherches interrompues.
2. À partir du même état, comparer une règle directe informée, le pilote commun, le retrait de la relation de maintien puis le retrait du jugement de relève. Départager les possibilités par un retour public. Garder les hypothèses alternatives encore compatibles.
3. En cas de divergence, suivre jusqu’au crédit depuis L1. Conserver les six premiers crédits en 214 gestes, mesurer le septième et son coût. Vérifier SS10, SS12 à SS15 et PRSM, puis réserver une autre famille avant réglage. Un contre-exemple doit garder les mêmes formes en modifiant la condition de libération.
4. Conserver pour le Resolution Summary la condition, la relève envisagée, la preuve reçue, la décision et sa révision. La génération d’une phrase à partir de ces faits reste à réaliser. Aucun texte fixe ou interpolé n’est compté comme une capacité de raisonnement.
