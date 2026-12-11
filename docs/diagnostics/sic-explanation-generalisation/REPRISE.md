# Reprendre le chantier de généralisation à partir des explications

**Lot 05 clos.** 11 décembre 2026. Le [bilan](lots/05-production/BILAN.md) présente les résultats, les réfutations et les limites. Aucun test en attente.

## Références vérifiées

- Main `1e48ce6c03513fe87ef14be3f751fe5031a7fd01`, inchangé.
- Branche moteur `experiment/sic-ebg-production-20261211`, tête `86df9c157379b6d0bd296068b7dad4ee3caafd27`.
- Source moteur testée `162f8ff85dab1dc49d22f42ab1d46203680b9d22`. Le commit suivant ajoute seulement une consolidation sans rejeu.
- [Run 48713907139](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48713907139), 20 jobs réussis. [Consolidation 48716157006](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48716157006) réussie.
- [Protocole](lots/05-production/PROTOCOLE.md), [mécanisme](lots/05-production/MECANISME.md), [suivi](lots/05-production/SUIVI.md).
- Extractions durables dans [replays.json](lots/05-production/replays.json), [continuite.json](lots/05-production/continuite.json), [decisions-ciblees.json](lots/05-production/decisions-ciblees.json) et [validation.json](lots/05-production/validation.json).

## Résultat et frontière

G50T gagne ses sept niveaux en 296 gestes avec SIC candidat et Fallback candidat. Référence et privé gagnent en 301 gestes avec exactement la même empreinte. A28 reste expérimentale, le premier besoin apparaît à A29 et la première commande modifiée est A60. Aucun gain de temps établi.

Le compilateur hors ligne reproduit 268 décisions avec son programme final, après trois erreurs de prédiction en ligne. Il remplace une condition d’admission. Son vocabulaire et les observations du spécialiste sont conservés. Le contact est physiquement dispensable dans les variations publiques, sans contribution démontrée des enregistrements sans contact.

Les 26 témoins de continuité gagnent leurs 170 niveaux dans les deux variantes. Vingt-cinq trajectoires sont identiques. GABA gagne un geste au L6, encore non étudié comme paire. G50T–AS66 reste un contraste, comme les comparaisons antérieures 04 et 04b.

Trente et un tests ciblés et le typage du runtime passent. Les observations inconnues et les interfaces distinctes sont traitées. Les réserves SS10–SS25 restent fermées. Le retrait Fallback laisse actif un autre membre du même module spécialisé. Aucune qualification générique entre jeux, aucune intégration à main, aucune publication.

## Prompt de continuation

```text
Reprends le chantier EBG dans yannick-fontan-1981/sra-playground.

Branche documentaire
docs/sic-generalisation-composition-20261209

Branche expérimentale
experiment/sic-ebg-production-20261211

Dernière tête expérimentale vérifiée
86df9c157379b6d0bd296068b7dad4ee3caafd27

Source moteur testée
162f8ff85dab1dc49d22f42ab1d46203680b9d22

Main de départ
1e48ce6c03513fe87ef14be3f751fe5031a7fd01

Vérifie les références distantes. Lis AGENTS.md, puis
docs/diagnostics/sic-explanation-generalisation/REPRISE.md
et les seules sections utiles de lots/05-production/BILAN.md,
MECANISME.md et PROTOCOLE.md.

Le lot 05 est terminé. Réutilise les reçus du run 48713907139
et la consolidation 48716157006. Ne relance pas les contrôles
identiques sur la même source.

Résultats à préserver
- G50T, SIC et Fallback, 7/7 en 296 actions contre 301.
- Les privés retrouvent exactement la référence.
- Premier besoin A29, premier geste divergent A60.
- Le contact n'est pas nécessaire à l'enregistrement.
- Compilation partielle hors ligne, vocabulaire fourni,
  reconnaissance et planification spécialisées encore présentes.
- Fallback retire verify_remote_replay mais conserve
  learn_remote_replay, qui utilise le même module.
- 26 témoins de continuité, 170 niveaux par variante,
  25 trajectoires identiques. GABA passe de 447 à 446 gestes
  grâce à un seul écart au L6, encore inexpliqué.
- G50T–AS66 reste un contraste. Les lots 04 et 04b restent clos.

Creuse le passage du Resolution Summary à un programme
généralisé qui puisse remplacer une partie supplémentaire
de la décision spécialisée, en conservant ses obligations,
ses conditions et les vérifications de ses effets.

Commence par localiser et expliquer l'unique écart GABA L6
dans les reçus existants. Ne le déclare pas transfert avant
d'avoir vérifié une même dépendance de contribution.
G50T–GABA est la seule nouvelle paire éventuellement autorisée.

Choisis ensuite une seule unité de décision à compiler.
Distingue ce qui est fourni par l'analyste, reconnu par le
spécialiste, appris dans le préfixe et déduit par le programme.
Masque les retours futurs. Ne transforme pas la production
d'un effet en preuve de son utilité ou de sa nécessité.

Fige le protocole avant de modifier le moteur. Reste sur
une branche expérimentale depuis une référence vérifiée.
Compare référence, candidat et privation de la seule nouvelle
dépendance, en SIC et Fallback, depuis L1 et à budget identique.
Préserve les observations inconnues et les expériences admissibles.

Une seule hypothèse et une seule paire éventuelle.
Aucun SS10–SS25, aucune campagne de 109 jeux, aucune intégration
à main et aucune publication. Extractions ciblées uniquement.
Commits réguliers, bilan argumenté puis prompt de continuation.
```
