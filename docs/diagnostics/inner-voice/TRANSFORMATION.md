# Comment le SRA pourrait apprendre à réviser ses méthodes

[IV-03](iv03/transversal.json) rassemble les contre-exemples et prépare une règle écrite à la main. Elle reste désactivée. Les retours de développement servent uniquement à vérifier le protocole.

**Protocole proposé.** L’expérience décisive commence après avoir effacé la mémoire de la partie. Sur une nouvelle tâche, le SRA applique-t-il une meilleure règle de révision qu’il a lui-même extraite d’une explication antérieure ?

| Ce qui change | Exemple | Preuve à chercher |
| --- | --- | --- |
| Un fait | Je retire l’attribution de cette valeur. | Une proposition change de statut, avec sa preuve. |
| La conduite de la session | Je conserve une piste et je choisis une vérification différente. | Une autre décision utilise cette piste dans la partie. |
| La méthode de raisonnement | J’ai appris dans quels cas il faut dissocier deux effets. | La règle produite par le SRA survit à la remise à zéro et change un choix utile ailleurs. Son retrait supprime cette contribution. |

## CR01 · Quelle partie de mon attente a échoué ?

Dans [Prismes à A17](https://github.com/yannick-fontan-1981/sra-playground/blob/e25949f24133052bc1c7e2c659191b28da39748e/docs/diagnostics/sic-bca-experiment/LIVRAISON.md), les deux lecteurs passent d’une même source à deux sources distinctes. Aucune mesure n’est validée. Le [mécanisme actuel](../../../src/sic/measure-and-match.ts) supprime alors le rappel de la commande qui avait séparé les liaisons à A13. Dans le [banc IV-02](BILAN.md), une révision locale écrite à la main change le choix à A24. Le coût dans le moteur complet reste inconnu.

**Avant.** Dans ce cas, le verdict sur la mesure retire aussi la préférence de séparation.

**Après, règle candidate.** Pour chaque effet attendu, retrouver son témoin observable et les prémisses qu’il partage avec les autres effets. Si seule la mesure échoue, conserver la séparation constatée, laisser la valeur inconnue et garder le rôle de la commande comme hypothèse à retester. Si l’identité du lecteur est devenue ambiguë, suspendre aussi l’attribution de la séparation à ce lecteur. Un changement visible à lui seul ne prouve aucune causalité.

Le *Resolution Summary* pourrait présenter l’échange suivant si les opérations correspondantes ont eu lieu.

> **Question** — Did the failed reading also disprove the switch?
>
> **Answer** — No. Both readers pointed left before the click. Now they point to different sources. I still have no reading.
>
> **Revision** — I’ll keep this reader as a possible switch and test it again when both readers point to the same source.

Attendre le premier choix qui consulte effectivement cette hypothèse pour afficher *Used at*. Si elle n’intervient jamais, laisser *Still open*. Le texte de la révision exprime un engagement vérifiable.

## Faire produire la règle au système

1. **Retrouver l’erreur.** Relier chaque proposition verbalisée de *Why*, *Check* et *Observed* à son observation, sa date relative au geste, ses prémisses et sa conséquence. La question vise une discordance précise entre ce que le SRA rapporte et ce qu’il retire de sa mémoire. Sans preuve disponible, garder la question ouverte.
2. **Construire deux explications rivales.** Le SRA rejoue la révision globale et la révision par effet sur les mêmes faits. Il retire tour à tour les témoins de la mesure, de la séparation et de l’identité. Il cherche la plus petite combinaison qui justifie chaque conclusion et prédit quel choix ultérieur devrait changer.
3. **Abstraire.** Remplacer lecteurs, gestes et positions par des rôles. Enregistrer la règle antérieure, la règle proposée, les prémisses nécessaires, les objections, les cas d’abstention et les preuves sources. Conserver la trace des transformations produites par le moteur. Une règle écrite à la main sert de témoin de faisabilité. Pour établir l’apprentissage, retirer l’épisode formateur et contrôler ce que le système produit encore.
4. **Chercher activement un échec.** Rejouer un cas où les deux effets dépendent de la même prémisse démentie. La règle doit alors suspendre les deux. Un système qui conserve systématiquement toute préférence échoue à ce contrôle.

## Épreuve à l’aveugle et retour arrière

Geler moteur, règle, prédictions, coûts admissibles et plafonds avant la révélation des cibles. Préserver [l’essai BCA sur la provenance](https://github.com/yannick-fontan-1981/sra-playground/blob/e25949f24133052bc1c7e2c659191b28da39748e/docs/diagnostics/sic-bca-experiment/CHANTIER.md) et réserver à Inner Voice d’autres situations inédites. Rejouer l’original depuis L1 et au moins deux transferts indépendants, avec ambiguïté et contradiction. Modifier formes, couleurs, positions et commandes. Inclure deux histoires de coût égal et de vue finale identique où la preuve passée exige des décisions opposées. Exclure tout accès au nom du jeu, au niveau ou à un chemin témoin.

Comparer à budget égal la référence, le dialogue sans intervention, la règle apprise active et son retrait ciblé. Chaque session repart à froid avec la seule version de règle attribuée. Masquer également le texte à l’écran à règle active pour vérifier son indépendance du rendu. Relever le premier choix différent, le fait utilisé, l’effet physique, le crédit officiel, le temps et les recours au spécialiste. Si seul le récit change, le bénéfice reste éditorial. Si une autre famille récupère le parcours, documenter cette récupération.

- [G03](https://github.com/yannick-fontan-1981/sra-playground/blob/d464a323f17021ce858ffd580c3ac81c97369859/docs/diagnostics/sic-generalisation/G03/README.md) et [les histoires jumelles de G02](https://github.com/yannick-fontan-1981/sra-playground/blob/f8ce67dbf7e4df0eb8a3c65843015ea2c527006b/experiments/sic-g02-r04/jumeaux-g03.mjs) motivent le contrôle de CR03. Une géométrie mémorisée peut suffire à choisir entre répéter et changer. Faire aussi varier le gain d’information à géométrie constante.
- [EBG 07](https://github.com/yannick-fontan-1981/sra-playground/blob/d464a323f17021ce858ffd580c3ac81c97369859/docs/diagnostics/sic-explanation-generalisation/lots/07-priorite/BILAN.md) illustre la distinction entre effet utilisé et but atteint. La priorité apprise change le trajet et préserve des passages. Aucune des six continuations ne termine le niveau sous le plafond. Le [banc expérimental](https://github.com/yannick-fontan-1981/sra-playground/blob/570782c5565e378f6a0aee64ab37cfde18664612/.github/workflows/sic-ebg-priority.yml) sépare les modes avec et sans secours.

**Autorité.** Le système propose une version et la teste en parallèle. L’arbitrage conserve ses gardes et son budget. Si une preuve manque, si un parcours protégé régresse ou si le coût dépasse la limite annoncée, désactiver la candidate, restaurer la règle précédente et conserver le premier contre-exemple. Toute activation durable suit les [critères G06](https://github.com/yannick-fontan-1981/sra-playground/blob/d464a323f17021ce858ffd580c3ac81c97369859/docs/diagnostics/sic-generalisation/README.md) et le contrôle de continuité. Une nouvelle tentative exige une réserve neuve.
