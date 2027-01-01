# U798 · Le moment où une fonction doit rester disponible

[Relevé des gestes](U797-bilan.md) · [Observations](evidence/U798-observed.json.gz) · [Calcul commun](../../src/gsa/knowledge/common/service-interval.mjs) · [Examen](../../scripts/unified/service-interval-audit.mjs)

## Décomposer une assertion de maintien

À partir d’un ensemble de porteurs à chaque observation, le calcul étend le [service de K](../../src/gsa/knowledge/common/service.mjs). Une lecture masquée peut donner deux ensembles, les porteurs certains et ceux encore possibles. Les bornes doivent respecter l’inclusion. L’absence de borne n’autorise aucune conclusion. L’intervalle de test est fourni ou dérivé des usages du projet. Sa découverte reste distincte de l’interprétation.

| Propriété | Test sur les observations |
|---|---|
| Disponibilité | Au moins un porteur au dernier instant |
| Continuité | Au moins un porteur à chaque instant |
| Recouvrement successif | Chaque paire d’instants consécutifs garde au moins un témoin commun |
| Permanence | Il existe un même témoin présent d’un bout à l’autre |
| Retour | Au moins un témoin du début est présent à la fin |
| Renouvellement | Au moins un témoin final était absent au début |
| Partage | Au moins deux témoins à un même instant |

La disponibilité ne dit rien de la durée antérieure. Deux remplacements avec chevauchement peuvent même préserver le recouvrement successif sans qu’un témoin soit resté du début à la fin. Les identités sont locales à la représentation. Les unités non distinguées d’une même classe ne peuvent pas fournir de preuve d’identité physique.

Le calcul courant et l’examen exhaustif des lectures possibles concordent sur les sept prédicats, pour les 819 historiques de une à trois observations partielles de deux porteurs. Sur les histoires certaines de longueur quatre, le test vérifie séparément les distinctions à conserver pour prolonger les prédictions d’un pas. Il existe un cas indécidable dès qu’une réalisation compatible confirme la proposition et qu’une autre la réfute.

## Vérifications sur les seules données ouvertes

Le nouvel examinateur ne choisit aucun geste et n’ajoute aucun fait au pilote. Le [gel U795](U795-resultats.md) avait déjà des opérations de lieu, de continuité et de substitution. Les intervalles ci-dessous portent sur les états reconstruits par le modèle à partir des images publiques.

### DIM6

Sur les 27 usages datés d’un passage dans les projets initiaux ou révisés, 23 sont observés. Quatre propositions sont remplacées avant leur échéance. Les 23 conditions effectivement retenues concordent avec le parcours, 20 de maintien et trois de présence à l’instant utile. Un projet abandonné et son remplacement ne comptent pas deux réussites. Les changements de porteur observés aux gestes 39 et 59 arrivent après le dernier usage concerné.

- Au geste 136, K prévoit de maintenir la fonction du site 25. L’acteur occupe le site après le geste 139, la charge prend sa place au 140. Les huit lectures précédant l’entrée en 38 au geste 147 donnent une présence continue avec changement de rôle. Ni permanence ni recouvrement successif des porteurs. Les observations ne disent rien des instants intermédiaires au sein d’une commande.
- Au geste 260, le projet révisé demande une présence sur le site 13 au moment de l’entrée. L’acteur est sur ce site au 278, quitte ce site au 279, puis revient au 280. Entrée en 40 au 283. K avait conservé le motif de révision qui limite l’obligation à l’entrée. Une règle de maintien continu aurait récusé ce trajet réussi. Ce retour ne démontre pas à lui seul qu’une interruption serait toujours permise.

### SS02

Six épisodes associent une demande de placement explicite et une entrée mesurée, pour 13 obligations individuelles sur les marques. L’épisode du geste 52 présente deux lectures. Depuis la première occupation complète au geste 76, la condition de présence continue sur le site 126 est fausse. À partir de l’activation du geste 85, elle est vraie jusqu’à l’entrée du geste 95. Les douze autres lectures de marque ne séparent pas ces deux hypothèses. La lecture de la charge porte sur un rôle, sans attribution d’identité entre charges.

### SS02 et SS07

Sur les 32 appuis de [U797](U797-bilan.md), 31 gardent une disponibilité continue dans la représentation jusqu’à la relecture libre après usage par un acteur. Pour le site 108 de SS07, la lecture au geste 523 a explicitement utilisé la persistance supposée sous une charge. La continuité reste indécidable entre l’ajout au geste 488 et le contrôle au 524. Le retour est bien confirmé. Une hypothèse de permanence a donc un statut différent d’un constat de réapparition. Les autres propriétés physiques non mesurées ne sont pas extrapolées.

## Épreuve à construire

Apprendre en C quelles distinctions temporelles influencent une condition de réussite. Utiliser l’intervalle pour empêcher la fusion de deux histoires aboutissant au même état visible quand une obligation encore ouverte les distingue. Retirer le lien appris et comparer au stockage intégral, au calcul direct et à la règle de fin seule. Inclure les cas où le changement de porteur est nécessaire, neutre ou interdit, les apparences trompeuses et les inversions indécidables. Aucune de ces données natives ne constitue une mémoire de départ pour C.

```sh
node scripts/unified/service-interval-audit.mjs
node --test tests/unified/common-service-interval.test.mjs tests/unified/common-service.test.mjs tests/unified/common-interval-proofs.test.mjs tests/unified/common-distillation-continuations.test.mjs
```
