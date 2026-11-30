# Cycle 24 — Validité d’un appui entre deux mécanismes

Le point de départ est l’état commun du cycle 23, `69c17885`. Le critère de réussite reste neuf victoires sur les mêmes neuf arènes physiques. Le rejeu part de l’état initial de chacune avec un budget de 96 opérations et 180 secondes actives. Undo et reset sont des opérations publiques incluses dans ce quota. La qualification des arènes, le moteur et les parties officielles SS10 à SS25 restent séparés. [Référence et reçus des neuf arènes](cycle-23-recu-pixels.json)

## Autorité d’une preuve d’appui

La preuve locale associe une empreinte de surface et une référence d’acquisition à un site. Un nouveau retour distingue quatre états. Le motif est visible, il est couvert dans la même phase, il est devenu indécidable sous le masque, ou la surface a disparu. Un changement de phase retire l’autorité d’un appui masqué. Une observation ultérieure du motif exact peut la restaurer. Un changement d’acteur sans changement du circuit ne retire pas une preuve sous un acteur.

Une proposition qui utilise un appui mesuré cite son acquisition et la dernière observation qui le revalide. Le garde relit le site avant d’autoriser le geste. Le runtime restaure le point de contrôle public au retour d’un undo et l’entrée de niveau après un reset. La vérification locale s’effectue sur l’observation restaurée. Une preuve acquise depuis le point abandonné ne confère aucune autorité sur l’état restauré. [Registre](../../../src/sic/observed-support-ledger.ts) · [Consommation native](../../../src/sic/observed-actor-composition.ts)

Les sondes locales de transformation et de déplacement d’appui peuvent désormais travailler dans une scène qui contient un circuit. Leur calcul de préparation traite un contrôleur ou une barrière visible comme une limite géométrique. Les gestes qui citent un appui mesuré sont confrontés à son empreinte et à la phase courante.

## Rejeu sur le moteur publié

| Famille | Référence | `91909edf` |
| --- | ---: | ---: |
| Appui mobile avec maintien d’une charge | 0/3 | **2/3** |
| Rayon et appui temporaire | 0/3 | 0/3 |
| Rayon et cascade de piston | 0/3 | 0/3 |

`mobile-W` gagne en 44 gestes et `mobile-M` en 42. Chacune des deux parties contient quatre retours qui confirment le mécanisme et quatre gardes qui revalident un appui avant un geste. `mobile-T` confirme et revalide des appuis pendant la partie, puis épuise ses 96 opérations. La mesure totalise 749 opérations, sept resets et zéro undo. Le test ciblé d’undo exerce la revalidation à partir de la preuve du point restauré. [Reçu des neuf parties et des quatre témoins](cycle-24-recu-appui.json)

Les quatre témoins du cycle 23 restent gagnés en 35, 35, 12 et 12 gestes. TypeScript et les 33 tests ciblés passent. Deux essais de planification sur des modèles de circuit encore hypothétiques ont dégradé la continuité ou perdu les deux nouvelles victoires. Le moteur publié retient le contrôle de la preuve et les expériences locales.

Un relevé de diagnostic distinct observe une création d’appui puis une fermeture de piston sur `piston-M`. Obtenir ces effets dans la même partie laisse le franchissement en suspens. Le prochain test doit établir, à un point de reprise identique, quel appui dépend du circuit, quel acteur peut conserver la charge sur le contrôle et quelle action du partenaire reste autorisable pendant ce maintien. Le critère du chantier reste **9/9**.

## Reproduction

```sh
node scripts/measure-sic-physical-transfer.mjs qualify cycle-22-reserve.json
node scripts/measure-sic-physical-transfer.mjs recover cycle-24-candidat.json cycle-22-reserve.json
node --test tests/sic-support-ledger.test.ts tests/sic-generated-hazard-recovery.test.mjs tests/sic-recovery.test.ts
npm run typecheck
```
