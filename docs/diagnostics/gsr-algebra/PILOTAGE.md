# Pilotage de l’algèbre symbolique commune

**[Intégration de 𝓖 au joueur ARC 3](cooperation/integration/README.md)** · État I0, bibliothèque opérationnelle, mémoire par analogie, distillation et solutions indépendantes.

**[Chantier prioritaire U0–U9 · Moteur symbolique universel](cooperation/MOTEUR-UNIVERSEL.md)** · Couverture des capacités, transfert autonome et coopération. Les résultats de résolution ci-dessous servent de repères historiques.

## Où le raisonnement fait-il gagner un niveau ?

[Chantier détaillé et exemple exécutable de coopération des quatre capacités](cooperation/README.md)

Bilan du 16 décembre 2026 · Moteur `ad7670a48` · Dossier de mesures `f7fb732f9` · Branche `feat/gsa-world-models`

**Une capacité devient décisive quand elle fournit à la suivante ce dont elle avait besoin.** SS12 en donne une preuve locale. SS18 montre qu’un simple changement de priorité peut aussi suffire. Le meilleur investissement me paraît être le lien entre une expérience et le trajet qu’elle rend possible.

## Trois résultats qui distinguent les explications

| Expérience | Observation | Ce qu’on peut conclure |
|---|---|---|
| [17 jeux incomplets](sic-01/README.md) | Avec ou sans le premier pilote GSA, 29 niveaux crédités sur 136 dans chaque série, malgré 121 gestes du pilote. | Faire intervenir plus de mécanismes ne garantit rien. |
| [SS18](world-01/ablation/README.md) et [SS15](causal-01/README.md) | Sur SS18, une fois le lecteur autorisé sur la grille, modifier la priorité de l’ancien GSR suffit pour gagner en 40 gestes. La version complète gagne en 41. Sur SS15, le passage de 45 à 41 est reproduit par le coût seul. | Toujours comparer la nouvelle construction à une modification simple du moteur existant. |
| [SS12 L1](models/M06.md) | Victoire en 77 gestes. Retirer séparément la recherche de désaccord, la simulation d’un transfert hypothétique, la révision du plan ou la lecture d’une charge superposée conduit chaque fois à 0 crédit en 240 gestes. Sans mise à jour du réflecteur, succès en 76. | Quatre contributions conditionnelles à **une seule victoire**. Le suivi du réflecteur améliore l’explication sans faire gagner de geste ici. |

Au geste 9 de SS12, le mouvement local est conforme et un objet distant dément la simulation. L’agent conserve les rôles étayés, interrompt la série et recalcule la suite. C’est le passage entre perception, modèle, critique et planification qui mérite d’être reproduit ailleurs. Le simulateur connaissait déjà l’opération de transfert possible. Le planificateur peut désormais préparer l’essai de cette opération avant de l’avoir vérifiée. La découverte d’une physique entièrement nouvelle reste à établir.

**Périmètres distincts.** [RS-10T](../sic-raisonnement-symbolique/rs10t/README.md) est une mesure historique sur 111 jeux. [RS-11I](https://github.com/yannick-fontan-1981/sra-playground/blob/c90656f17/docs/diagnostics/sic-raisonnement-symbolique/rs11i/RAPPORT-AVANCEMENT.md) est en pause sur une branche distincte. Le [contrôle local M06](models/continuite.json) valide 202 niveaux déjà protégés et SS12 L1 sur 32 jeux. Ces périmètres se recouvrent. On ne peut en déduire un nouveau total sur le catalogue.

## Tableau de progression

Les notes ci-dessous représentent **la meilleure preuve obtenue pour la capacité précise de la ligne**. Elles ne sont pas des pourcentages de maîtrise. Un domaine peut être solide sur une grille et fragile ailleurs. Les notes sont une proposition de pilotage.

- **0** · À démontrer. Aucun essai concluant identifié sur cette fonction.
- **1** · Calcul vérifié en laboratoire, sur archive ou en observation seule.
- **2** · Utilisation en partie réelle avec un retour vérifié.
- **3** · Un témoin permet d’isoler une différence de choix, de coût ou de comportement en partie réelle.
- **4** · Le retrait ciblé fait perdre un crédit sur le même départ à budget égal.
- **5** · Un gain de crédit attribuable à la même opération se reproduit sur une autre famille réservée avant les réglages, sans perte sur les acquis. Aucune ligne ci-dessous n’est portée à 5 sur les seules données de ce bilan.

| Capacité | Note | Preuve et limite |
|---|---:|---|
| Représenter des faits, relier les preuves, interroger le passé | 1 | [2 280 requêtes PRSM](02/README.md) reproduisent les épisodes et leurs sources. Le gain de décision propre à l’index commun reste à mesurer. |
| Reconnaître et suivre des objets en général | 1 | [06B → 06C](06c/README.md) passe de 198 à 245 prévisions confirmées sur huit jeux. 16 identités retrouvées. Observation seule, avec davantage de retours illisibles. |
| Distinguer objet et support masqué | 4 | [SS12](models/M06.md) perd le crédit sans cette lecture. Elle exige un support vu auparavant et un motif reconnu. |
| Former des buts et des tests à partir des cohérences | 3 | [RS-10T](../sic-raisonnement-symbolique/rs10t/BILAN.md) observe 27 cohérences avant action, 21 liées à une commande et 5 avec choix modifié par retrait intégré. Les ensembles diffèrent. 31 des 32 principes ont une opération observée. |
| Construire des explications concurrentes et chercher leurs désaccords | 4 | [M03](models/M03.md) passe de 0 à 7 rôles isolés sur 8, sans gain de niveau à ce stade. Le retrait de cette recherche fait ensuite perdre SS12 L1. |
| Induire une loi ou une variable cachée absente de la description | 1 | [M05](models/M05.md) apporte 93 prévisions justes supplémentaires sur 39 600 en laboratoire. Sur RLAI, les deux méthodes font 24 sur 24. |
| Simuler une loi plausible avant d’en avoir la preuve | 4 | [M06](models/M06.md) prépare un transfert vérifiable après une série d’actions. La loi reste choisie parmi des possibilités déjà représentables. |
| Réviser le plan en conservant les faits valides | 4 | [M04](models/M04.md) passe de 912 à 944 réussites sur 1 152 en laboratoire. [M06](models/M06.md) donne un effet sur le crédit réel. Les deux expériences testent des formes différentes de révision. |
| Comparer des suites en fonction du but et de leur coût | 3 | [SS15](causal-01/README.md) économise quatre gestes. Le score enrichi n’a pas démontré d’avantage sur le coût seul. Il exclut encore les scènes à portes. |
| Exécuter un plan par étapes et interrompre une préparation démentie | 3 | [SS12 L2](models/m06.json) passe de 188 à 45 clics. Vingt essais de contact supplémentaires après la divergence, six motifs modifiés, zéro crédit supplémentaire. |
| Transférer un rôle avec ses conditions de validité | 3 | [RS-11H](../sic-raisonnement-symbolique/rs11h/README.md) montre des prévisions raccourcies par retrait. Sur SS12 L2, neuf mouvements prévus correctement. Changer une palette sur le même niveau est une épreuve plus faible qu’un transfert entre familles. |
| Choisir entre procédures apprises et gérer leurs exceptions | 1 | [07C](07c/README.md) gagne 14 réponses justes et crée 4 erreurs à la place d’abstentions. Sur PORT, 26 bonnes réponses sont perdues. Conserver 07B comme témoin. |
| Relier une expérience au déblocage d’un trajet | 2 | [Des prérequis](../../../src/sic/inner-voice-prerequisite.ts) et [des continuations communes](../../../src/sic/inner-voice-continuations.ts) existent. La sélection générale de l’expérience par son effet futur sur le but reste à isoler. |

## Quelle part de l’algèbre est raccordée ?

Le [relevé reproductible](mesurer-imports.mjs) suit les imports locaux de code depuis le moteur natif V6 après effacement des types. Il s’agit de fichiers TypeScript du dossier `src/sic/algebra`. Un chemin possible peut rester désactivé. Une fonction équivalente peut déjà exister ailleurs dans GSR.

| Étape | Fichiers accessibles | Total | Nouveaux chemins depuis la ligne précédente |
|---|---:|---:|---|
| 07C · `2e3fe75df` | 6 | 16 | Expérimentation et transitions, avec leurs dépendances |
| Comparaison des 17 jeux · `6df543edb` | 6 | 17 | Aucun |
| Pertinence · `fd0087142` | 9 | 20 | Continuations, contribution causale, opérations de cohérence |
| M06 · `f7fb732f9` | 10 | 23 | Prévisions concurrentes |

Les 13 fichiers sans chemin détecté comprennent la permanence générique des objets, les horloges, les épisodes et les exceptions. Les raccorder tous serait un mauvais objectif. Choisir celui qui corrige une décision ratée, vérifier son effet puis retirer le doublon s’il devient inutile.

Pour reproduire la mesure depuis la racine, utiliser Node 24, les dépendances du projet et un dépôt qui contient les quatre commits.

```powershell
node docs/diagnostics/gsr-algebra/mesurer-imports.mjs 2e3fe75df 6df543edb fd0087142 f7fb732f9
```

## Priorité proposée pour la suite

**La question de décision est la suivante. Quelle observation, si je pouvais l’obtenir maintenant, changerait le plan que je peux encore exécuter ?**

Quatre capacités générales restent incomplètes. Elles peuvent réutiliser les mécanismes actuels.

1. **Représenter plusieurs états possibles du monde.** Sur [SS20](models/M03.md), le même clic sur deux images apparemment identiques produit deux retours différents. Conserver plusieurs interprétations de l’histoire et vérifier sur de nouveaux épisodes si une mémoire plus longue améliore les prévisions. Un seul désaccord ne démontre pas un compteur.
2. **Remonter du but à ses prérequis.** Pour chaque trajet, indiquer la première condition manquante, les opérations qui pourraient l’établir et ce qu’elles risquent de détruire. Si la recherche s’arrête faute de budget, conserver le verdict « inconnu ».
3. **Arbitrer entre agir et tester.** Chercher un plan valable sous plusieurs hypothèses. En cas de désaccord qui change le trajet, comparer l’essai et ses suites possibles au meilleur trajet sans essai.
4. **Enrichir le vocabulaire des hypothèses.** Si tous les rôles connus se trompent, proposer une propriété nouvelle, par exemple « relié au même support » ou « déjà activé depuis le dernier déplacement ». Demander quelle observation la réfuterait. Éprouver la règle sur des cas tenus à l’écart avant de la réutiliser. La [recherche de conditions](03/README.md) et les [exceptions](07c/README.md) donnent une base et des contre-exemples.

### Première expérience à financer

Sur **SS17**, une porte s’ouvre alors que deux plaques sont occupées. La seconde suffit-elle ? Si le chemin vers la cible peut conserver les deux, le moteur peut avancer. S’il doit libérer la première, vérifier si cette libération ferme la porte devient utile. Il faut compter le coût de se remettre en position et le risque de perdre une issue. Cette expérience reste à mener.

Pour noter une expérience, estimer le **gain de faisabilité**. Comparer le meilleur plan sans essai au meilleur plan qui commence par l’essai. Inclure son coût dans le budget et considérer tous les retours encore plausibles. Les actions qui suivent doivent dépendre des observations disponibles, jamais de l’identité secrète de l’hypothèse. Deux modèles qui prédisent le même retour doivent recevoir la même décision à ce stade. Un gain fort est obtenu si le nouveau plan garantit le but sous tous les retours et si le plan précédent n’offrait pas cette garantie. Conserver séparément les buts garantis, les acquis menacés, les résultats inconnus et le nombre de gestes. Une somme arbitraire de ces valeurs peut masquer une impasse.

### Ordre et décisions d’arrêt

| Étape | Essai | Décision |
|---|---|---|
| 1 · Diagnostic | Rejouer les premiers échecs de SS17 L1, SS12 L2 et SS20 L1. Enregistrer fait manquant, hypothèses, premier prérequis bloqué et alternative. | Si le fait est invisible au moteur, améliorer le lecteur avant de changer le classement. Si un bon plan existe déjà, vérifier pourquoi il est écarté. |
| 2 · Comparaison | Version figée, changement simple de priorité ou de coût, puis mécanisme proposé. Même départ L1, mêmes limites de jeu et de recherche. | Vérifier le premier choix différent, l’effet obtenu et le crédit final. Si les trajets restent identiques, suspendre cette piste. |
| 3 · Contre-épreuve | Sur la meilleure piste, croiser deux mécanismes, chacun activé ou retiré. Figer le code avant l’essai sur une famille indépendante réservée. | Si la version simple gagne autant à coût moindre, la préférer. Un résultat sur une variante du même jeu reste local. |
| 4 · Qualification | Après un gain, contrôler les 203 niveaux protégés, les séries physiques et le parcours livré. Étendre ensuite la mesure au catalogue selon le protocole du projet. | Protéger le nouveau crédit. Documenter les pertes, les coûts et les limites du transfert. |

**Critère du prochain chantier** · Au moins un nouveau crédit à budget constant, avec un témoin simple et une différence de décision dont on a vérifié la contribution. Les métriques intermédiaires servent à choisir le chantier suivant. Elles ne remplacent pas ce résultat.
