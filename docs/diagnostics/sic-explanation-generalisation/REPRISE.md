# Reprendre la généralisation à partir des explications

**Lot 06 clos le 11 décembre 2026.** [Bilan](lots/06-obligations/BILAN.md) · [GABA](lots/06-obligations/GABA.md) · [Protocole](lots/06-obligations/PROTOCOLE.md) · [Mécanisme](lots/06-obligations/MECANISME.md) · [Six reçus](lots/06-obligations/validation.json) · [Artefacts](lots/06-obligations/run.json).

## Références et résultat du lot 06

- Documentation `docs/sic-generalisation-composition-20261209`. Bilan `804b798de83001b57520f46dcdbd6d91a53361b7`. La présente fiche est le commit suivant.
- Branche `experiment/sic-ebg-production-20261211`, tête et source testée `2ad16568d5badde9c89e3abbaf67960b74b8856e`.
- Main `1e48ce6c03513fe87ef14be3f751fe5031a7fd01`. Aucune intégration, aucune publication.
- [Run 48787233717](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48787233717) réussi. Six parcours natifs depuis L1. 49 tests ciblés et typage ciblé réussis. Aucun contrôle restant.

GABA L6 est expliqué par une seconde lecture déjà réfutée sur A346, réessayée à A347 seulement par la référence 05. Les 100 gestes de transport suivants sont identiques. Aucun transfert de contribution démontré entre G50T et GABA.

Le programme construit la liste des cibles avant le calcul des trajets de la première contribution. L'ordre « mesurer avant de maintenir » est induit de L3 à partir du Summary. Une erreur initiale, puis quatre prédictions justes, dont trois à L5 sans ajustement. La reconstruction finale porte sur cinq choix en SIC et les mêmes cinq choix en Fallback. La suppression matérielle des retours futurs conserve exactement le programme et le journal. La reconnaissance des rôles et la génération des routes restent spécialisées.

Les six cellules retrouvent le candidat 05, 7/7 en 296 gestes. La privation de l'ordre ajoute quatre cibles réparties sur A60, A155 et A156, sans changer la commande. Les recherches supplémentaires ne trouvent pas de route ou trouvent une route plus longue. Le résultat établit la substitution et l'effet sur l'ensemble des cibles. La nécessité de la priorité pour accomplir le parcours reste indéterminée. Au L5, les déplacements A155 et A161 se reproduisent à A165 et A171, ouvrant les entrées A170 et A176. La première traversée du passage lié au maintien est A200.

## Résultats antérieurs à conserver

[Lot 05](lots/05-production/BILAN.md), source `162f8ff85dab1dc49d22f42ab1d46203680b9d22`, [run 48713907139](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48713907139) et [consolidation 48716157006](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48716157006). Le gain de 301 à 296 gestes vient de la priorité du lot 05. Son privé revient à 301, celui du 06 à 296. A28 conservée, besoin à A29, première commande divergente à A60 face à la référence 05. Le contact est physiquement dispensable dans les variations examinées. Le module commun reste actif en Fallback après retrait de la famille de vérification. Les 26 témoins, 170 niveaux par variante, valent pour 05 seulement. Les contrastes 04, 04b et G50T–AS66 restent clos.

## Prompt de continuation

```text
Reprends EBG dans yannick-fontan-1981/sra-playground.
Documentation docs/sic-generalisation-composition-20261209, bilan 804b798d puis fiche de reprise.
Expérience experiment/sic-ebg-production-20261211, source 2ad16568d5badde9c89e3abbaf67960b74b8856e.
Main 1e48ce6c03513fe87ef14be3f751fe5031a7fd01.
Vérifie les références distantes. Lis AGENTS.md, puis docs/diagnostics/sic-explanation-generalisation/REPRISE.md
et les sections utiles de lots/06-obligations/BILAN.md, MECANISME.md et PROTOCOLE.md.
Réutilise les six reçus du run 48787233717, sans relancer les contrôles identiques.
Conserve les résultats du lot 05 et les limites du lot 06.

Une seule question sur G50T. La priorité apprise « mesurer avant de maintenir »
protège-t-elle une contribution lorsque le maintien est strictement moins coûteux ?
Pars de L3 A60 et L5 A155–156. Commence par les alternatives et les gardes des reçus.
Cherche ensuite un préfixe public admissible depuis L1 qui inverse les coûts.
Fige avant expérience la borne de recherche, les données disponibles et les critères de réfutation.
Garde inconnus les retours manquants. Aucun accès à l'état caché ni injection d'une cible.
Si une situation discriminante est atteinte, compare à préfixe et budget identiques
spécialiste, programme et privation de la seule priorité en SIC et Fallback.
Mesure la première commande différente, la persistance, la restauration, le rejeu,
la traversée et la récupération éventuelle. Sépare les essais hors score du parcours officiel.
Si la recherche bornée ne tranche pas, documente sa couverture sans conclure à l'impossibilité.
Aucun autre jeu, aucune nouvelle paire, aucun SS10–SS25, aucune campagne générale,
aucune intégration à main et aucune publication. Commits réguliers, bilan puis prompt de reprise.
```
