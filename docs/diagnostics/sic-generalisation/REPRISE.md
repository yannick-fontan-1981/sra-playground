# Reprendre la généralisation SIC

**11 décembre 2026 · G03 · R04 · Premier contraste de développement terminé. Le pilote reste à construire.**

[Plan](README.md) · [Registre](registre.json) · [Bilan Prismes](G03/README.md) · [Sources et reproduction](G03/SOURCES.md) · [Certificat](G03/certificat.json) · [Reprise précédente, G02](https://github.com/yannick-fontan-1981/sra-playground/blob/d2244f106b4d5d1f040d352cb99c753901dfa6e4/docs/diagnostics/sic-generalisation/REPRISE.md)

## Où reprendre

**R04 demeure de degré 0 sur main.** La [sonde G02](G02/MAIN.md) ne rencontrait pas la décision. Prismes établit qu’il est possible de la poser depuis L1 à un témoin spécialisé limité aux observations visuelles. Deux histoires avec la même entrée courante et le même coût demandent des clics opposés. La seule géométrie des liaisons et la mémoire du premier côté suffisent encore dans les cas clairs. C’est la limite à éprouver ensuite.

| Branche | Derniers points vérifiés |
| --- | --- |
| docs/sic-generalisation-composition-20261209 | `6a0f951cc7d8fadf94e2925e7c57010bff3261c3` pour le certificat. `3a0cdff8f83ac37fd9aae0c97676264d35bf2383` pour le bilan. Le plan, le registre et cette reprise suivent ce bilan. |
| experiment/sic-g03-r04-prismes-20261211 | `823c905f083f7b93c2175f8291ccf12eaadbe510` pour le gel, `f1f118d41fb91ce0370d062538be6c5c0645419d` pour le premier essai. Les six tableaux sont à `1f281c150218840ef8806200bf1fcc916ae515d6`. Tête vérifiée `cfe78bac3422eb31f6ad17e2cdf01352db7f628a` avec les rivaux. |
| experiment/sic-g02-r04-public-20261211 | `f8ce67dbf7e4df0eb8a3c65843015ea2c527006b` inchangé, ancêtre de Prismes. |
| main | Base initiale `1e48ce6c03513fe87ef14be3f751fe5031a7fd01`. Prismes intégré à `7a2ff5950a1dcd0eb5a18fb483719ae0952e9fb6`, lot 1 inclus. |
| experiment/prismes-sra-playground-20261211 | `e482ed32cf2f697ee77f3921f04724985174ec9b`, run 48870332852. Site privé 385, source `a1f943ad21608134999014bb5728e04099567b76`. |
| experiment/sic-ebg-production-20261211 | `570782c5565e378f6a0aee64ab37cfde18664612` inchangé. |

Les [16 paires](G03/certificat.json) valident le contraste, les [quatre rivaux](G03/rivaux.json) séparent garantie et devinette et les [six tableaux](G03/tableaux.json) matérialisent une progression humaine. Tous restent publics et exclus de la réserve. Une seule structure de développement. Le contraste contrôlé reste sans essai moteur. Seule l’édition humaine de PRSM a été intégrée au Playground. Aucun correctif de SIC.

### Essais du Playground hors protocole

[Prismes, version 385](https://sra-playground.yannick-fontan.chatgpt.site/?game=PRSM&level=1#playground) · [Bilan et vérificateur](G03/PRSM.md) · [PR 326](https://github.com/yannick-fontan-1981/sra-playground/pull/326). Sur le site, SIC valide le L1 en 34 gestes. Le parcours complet dans Chromium s’arrête au L2 en 589 gestes. Dans les 555 gestes natifs, le L2 ouvre les réponses 18 fois sans sélection active. Conserver séparés le choix de la prochaine mesure en A59 et l’exploitation de la réponse après A123. Le résultat ne localise pas un défaut de mémoire et ne qualifie pas R04.

**Première édition avec voyants passifs avant la synchronisation du lot 1** · Source `c40905de9c99e4f48f1adf3064c3f7adc55366a6`, run `48864740993`. La liste **Experimental** contient PRSM en dernière position. Le parcours manuel sous Chromium réussit les six tableaux en 26 gestes. SIC termine L1 en 34 gestes, puis reste au L2 jusqu’à la limite de temps actif. En natif, 563 retours et 19 ouvertures sans clic sur une réponse active. Dans Chromium, 596 actions et un seul niveau crédité. L3 à L6 ne sont pas évalués pour SIC. Les deux gestes à distinguer sont le choix du lecteur en A59 et l’utilisation de la réponse après A123. Aucune conclusion sur le transfert EBG à partir de cette observation.

**Historique avec navigation**


L’édition humaine ARC-3 avec indices et relectures libres a fait l’objet d’un essai distinct sur la branche `experiment/prismes-sra-playground-20261211` à `fd410e37cb1a95e567e024cf59c1920b224a16d7`. [Trace de 104 clics](https://github.com/yannick-fontan-1981/sra-playground/blob/fd410e37cb1a95e567e024cf59c1920b224a16d7/docs/diagnostics/prismes-playground/trace.json) et [contrôle des deux lecteurs](https://github.com/yannick-fontan-1981/sra-playground/blob/fd410e37cb1a95e567e024cf59c1920b224a16d7/docs/diagnostics/prismes-playground/replay.mjs). Sur le Playground, SIC termine le L1 en 34 clics. Il choisit de changer de lecteur en A59 alors que répéter ouvrirait les réponses au L2. A70 le ramène au L1 par le voyant du niveau. Après un second passage du L1, Solve All s’arrête avec un seul niveau crédité. Aucun constat sur L3 à L6. Le score du jeu humain ne change pas la qualification de R04.

## Prompt de reprise proposé

```text
SRA — Généralisation G03 — R04 — Quand suivre le fil manquant ne suffit plus

Reprends yannick-fontan-1981/sra-playground.
Branche docs/sic-generalisation-composition-20261209.
Dernier bilan 3a0cdff8f83ac37fd9aae0c97676264d35bf2383 suivi du registre,
de REPRISE.md et du plan. Prismes sur experiment/sic-g03-r04-prismes-20261211
à cfe78bac3422eb31f6ad17e2cdf01352db7f628a.
Référence initiale 1e48ce6c03513fe87ef14be3f751fe5031a7fd01.
PRSM humain livré dans main à 7a2ff5950a1dcd0eb5a18fb483719ae0952e9fb6.
Site 385, source a1f943ad21608134999014bb5728e04099567b76.
Bilan de référence des deux traces 306768839bb5ee96c50e92729299c2e76e177173,
suivi du bilan de publication et du registre.
Laisser intactes les branches expérimentales G02, Prismes et EBG.
Vérifie les références et leurs écarts avant modification.

Lis AGENTS.md puis docs/diagnostics/sic-generalisation/REPRISE.md,
README.md, registre.json, G03/README.md et G03/SOURCES.md.
Réutilise les certificats et les reçus des rivaux. Ne rejoue ni P09
ni la sonde A1. Aucun verdict SIC ne découle du témoin de Prismes.
Ne confonds pas le contraste G03 avec le parcours PRSM de l’édition
humaine dans le Playground. Lis G03/PRSM.md et réutilise les runs
48870332852 et 48864740993 avec la trace PRSM-clics.json. Le run 48861814609 porte sur une ancienne
interface. Les voyants de progression sont désormais passifs. Sépare la
reconnaissance du moment où une réponse devient possible, le choix qui
l’a rendu possible et l’engagement de cette réponse.

Reste en G03. Conçois sur une branche neuve un deuxième contraste public
de développement pour la même question R04. Premier problème à réfuter,
un témoin qui se borne à suivre le fil du côté manquant. À géométrie
conservée, fais varier par une preuve antérieure ce que la prochaine
lecture peut encore départager. Ne confonds pas changement de dessin
et indépendance de la dépendance causale. Si le contraste est redondant,
documente cette limite avant tout élargissement.

Fige avant essai les versions, le préfixe payé depuis L1, les plafonds
propres à ce jeu, les prédictions, le rival et les réfutations.
Sans délai, cumul, hasard ni évolution autonome. N’envoyer au sujet
que des observations visuelles ordinaires et les commandes admissibles.
Conserve des histoires de même paquet courant et de même coût aux choix
sûrs opposés. Éprouve ambiguïté, contradiction, changement de rôles et
retrait d’une preuve. Énumère les historiques publics et les actions,
y compris les devinettes. Distingue perception, décision, consommation,
contrôles d’abstention et victoire garantie. Documente le premier obstacle.

Conçois le jeu pour une personne, avec au moins six tableaux progressifs,
des indices morphologiques et des premiers tableaux qui font découvrir
les mécanismes. Distingue ce parcours de l’épreuve à l’aveugle.
Ne réserve aucune structure de développement connue. N’ouvre ni G04,
ni SS10–SS25, ni EBG ou G50T. Aucun correctif de SIC, campagne générale,
fusion à main ou publication. Extractions ciblées, commits réguliers
poussés et vérifiés, bilan, registre et prompt de reprise.
```
