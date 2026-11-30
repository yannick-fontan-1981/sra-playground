# Cycle 26 — attribution des déplacements et appuis superposés

Le moteur `443108f7` gagne les neuf arènes physiques depuis les pixels publics. La référence `369f4daf` en gagne quatre. Chaque arène repart de son état initial avec 96 opérations et 180 secondes actives. Undo et reset sont des actions publiques débitées de ce quota. Les parties officielles SS10 à SS25 restent sous scellés. [Reçu de référence](cycle-25-recu-circuits.json)

## Attribution et superposition

Une action directionnelle dont le retour conserve le corps actif et la charge peut réfuter la poussée simple lorsqu’une case sèche libre derrière la charge est visible. Une traction est acquise lorsqu’une charge ou un partenaire proche reprend la place que l’acteur actif vient de libérer, avec les déplacements et les marques observés. Les déductions restent liées aux acteurs concernés. Les observations positives et les refus ont leurs références propres.

Une forme matérielle connue et un réflecteur peuvent occuper la même case. Le système combine l’opacité du réflecteur mesuré et l’empreinte de la surface connue. Les zones transparentes doivent confirmer deux pigments distincts du substrat et une seule composition doit correspondre. Le réflecteur et l’appui restent alors deux faits utilisables. Une phase de porte masquée est représentée comme non observée. Le retour distingue une prémisse contredite d’une prémisse partiellement cachée.

Un contour connu peut conserver sa signification de destination alors que son centre signale une commande. Le moteur vérifie le contour et le centre ensemble, puis mesure si la commande est occupée à partir des corps et des charges. Sur `temporary-W`, ce changement permet de reconnaître à la fois la destination au-delà de la plateforme et la commande superposée à l’autre destination. Sur une vue restaurée, une empreinte identique au terrain antérieur signale la réapparition du sol et retire l’autorité d’un appui devenu absent.

## Rejeu à budget égal

| Famille physique | Référence | Moteur `443108f7` | Opérations du moteur |
| --- | ---: | ---: | ---: |
| Rayon et appui temporaire | 2/3 | 3/3 | 26, 28, 79 |
| Rayon et cascade de piston | 0/3 | 3/3 | 35, 35, 88 |
| Appui mobile et charge retenue | 2/3 | 3/3 | 31, 38, 29 |
| **Total** | **4/9** | **9/9** | **389** |

Le total de la référence est de 600 opérations, dont cinq resets. Le moteur final dépense 385 commandes de jeu et quatre resets. Les deux moteurs disposent aussi d’undo. Aucun undo n’est joué pendant les neuf victoires. Le test de reprise exerce l’undo séparément, impose une nouvelle vérification de l’appui sur l’image restaurée et confirme qu’un reset de niveau retire les appuis acquis plus tard. [Reçu des neuf rejeux](cycle-26-recu-appuis.json)

Les quatre arènes de continuité conservent leurs victoires et leurs comptes respectifs de 35, 35, 12 et 12 commandes. Deux empreintes de trajectoire concordent avec la référence et deux changent. Les 37 tests ciblés, quatre tests natifs de récupération et le contrôle TypeScript passent. Cette mesure porte sur les neuf arènes déjà qualifiées et utilisées dans la boucle d’amélioration. La capacité à transférer à une nouvelle famille et le score des jeux sous scellés restent à mesurer.

## Commandes

```sh
node scripts/measure-sic-physical-transfer.mjs qualify reserve.json
node scripts/measure-sic-physical-transfer.mjs recover cycle-26.json reserve.json
node scripts/check-sic-crossing-model.mjs reserve.json
node --test tests/sic-pixel-transport.test.ts tests/sic-conditional-crossing.test.ts tests/sic-support-ledger.test.ts
node --test --test-name-pattern="RESET|undo|same-level reset" tests/v6-native-runtime.test.ts
npm run typecheck
```
