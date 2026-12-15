# RS-09C · Distinguer une exigence commune d’une solution garantie

[Protocole](PROTOCOLE.md) · [Diagnostic avant adaptation](DIAGNOSTIC.md) · [Parcours figés](frozen.json) · [Tickets de LOGI](active.json) · [Contrastes](contrastes.json) · [SS15](ss15.json) · [MIND hors ligne](symboles.json)

**P18 est le neuvième calcul partagé sur 32.** [Inner Voice](../../../../src/sic/inner-voice-joint-assignments.ts) vérifie les contraintes sur un état commun. Une valeur est imposée si chaque affectation qui réussit dans au moins un modèle porte cette valeur. Une affectation réussit de façon robuste si elle réussit dans tous les modèles qui lui sont compatibles. Une possibilité peut donc être obligatoire sans suffire à garantir le résultat. Le calcul fournit un exemple et, quand il existe, un contre-exemple. En cas de conflit, il indique le premier objectif qui rend les exigences précédentes impossibles à satisfaire ensemble. Une recherche incomplète ne conclut ni au conflit ni à la nécessité.

## Avant et après

| Jeu | Avant | Après | Interprétation |
| --- | --- | --- | --- |
| LOGI | 6 crédits en 30 gestes | 6 en 30 | Mêmes commandes et retours depuis L1. 16 décisions de circuit vérifiées avec le calcul partagé. |
| SS15 | 8 en 661 | 8 en 661 | Huit empreintes de parcours et de tickets conservées, y compris les 129 gestes du L8. |
| MIND | 6 en 93 | 34 ensembles de réponses reproduits hors ligne | Le lecteur actif du jeu garde sa recherche historique. Aucune deuxième partie comptée. |

Le témoin [5cfd525f1](../rs09b/README.md) n’appelle jamais la traversée de SS15 sur LOGI ou MIND. Ces réussites existaient déjà. Le [remplacement dans la traversée](../../../../src/sic/motion-bank.ts) et le [branchement sur les circuits](../../../../src/sic/joint-cascade.ts) sont des adaptations de l’architecture. Le lecteur de chaque scène fournit encore les variables et les modèles locaux. Il n’y a ici ni nouveau crédit ni économie de gestes, ni démonstration que le moteur découvre ces représentations seul.

### LOGI · Si le même signal est partagé, il ne peut pas prendre deux valeurs

Au septième geste du L4, six réglages satisfont les sorties dans au moins un modèle. Trois valeurs sont imposées. Seul le premier bouton est à corriger. Le réglage 22 garde un contre-exemple. Au retour du clic il devient robuste dans les modèles restants. Les sept références des observations qui ont servi au choix sont désormais conservées. Retirer la deuxième donne 16 réglages possibles et supprime l’obligation de changer le premier bouton.

C28, la hiérarchie des contraintes, met le changement manquant en priorité aux gestes 14 et 16. Sur les 23 observations de circuit, retirer uniquement C28 garde le même clic. Dans la variante réfléchie, déplacée et recolorée, le premier clic proposé à gauche passe à droite avec C28. Son retrait rétablit le choix initial. Le retour transformé confirme le réglage attendu après le clic de droite. Une seconde transformation sans réflexion conserve le choix. Ce sont deux variations des observations, pas deux parties autonomes. Le retour du clic rival sur le plateau inversé n’a pas été joué.

À partir du troisième geste du L6, une jonction n’a aucun modèle compatible. Les sept derniers choix restent exploratoires. La réussite finale ne résout pas cette lacune. Les [tests](../../../../tests/sic-joint-assignments.test.ts) couvrent aussi deux sorties qui exigent des valeurs opposées d’un signal commun, une dépendance inconnue, une recherche interrompue et deux objectifs qui se disputent une ressource exclusive.

### SS15 · Une seule entrée indispensable parmi trois

Au geste 20 du L8, quatre règles restent compatibles. L’appui de l’autre rive est obligatoire. Seule l’occupation des trois positions convient à toutes les règles. Retirer le dernier constat de fermeture fait disparaître la nécessité du premier appui. La décision de préparer les deux autres conserve sa justification de prudence. Aucun autre appui n’est présenté comme nécessaire. La comparaison privée des conditions est retirée du lecteur de traversée. Les lecteurs de contact et de coin sont examinés dans l’étape suivante.

### MIND · Un même sens des marques pour tous les essais

Au geste 88, les deux réponses possibles s’accordent sur les première et troisième positions. Le cinquième symbole est déjà affiché. Retirer chacun des trois essais à tour de rôle rétablit 13, 21 ou 12 réponses. Le calcul direct et le calcul commun coïncident sur les 34 décisions comportant un ensemble de codes candidats. Ils partagent la définition des retours de symboles. Aucun effet causal sur le clic autonome n’est attribué à ce contrôle.

## Reproduire

Moteur commun `b3c95c4e3e295f9d22f29ba3a7efe4e6e9d65ffc`, SIC actif, un travailleur par parcours. [LOGI](observe.mjs) et MIND utilisent les budgets historiques. SS15 reprend les 240 commandes par niveau de RS-09B avec le [même observateur](../rs09b/observe.mjs). Les [traces](collect.mjs) séparent les commandes, leurs sources et les calculs en amont. 289 tests ciblés réussis et typage TypeScript validé. Le contrôle de continuité réutilise 27 archives de 28 jeux et 182 niveaux. Aucune campagne nouvelle des 111 jeux.

Avec Node 24, lancer ces commandes depuis la racine, en préfixant chaque nom de fichier par `docs/diagnostics/sic-raisonnement-symbolique/rs09c/`.

- `node direct.mjs` vérifie physiquement les deux témoins et recalcule les contrastes directs.
- `node contrast.mjs` vérifie les clics actifs, les retours, les références et les variantes de LOGI.
- `node symboles.mjs` compare les 34 ensembles et les trois retraits.
- `node ss15.mjs` compare les empreintes et les conditions. Avec le dossier des journaux natifs locaux en argument, il contrôle également les 661 commandes, les 129 gardes du L8 et chaque référence du plan. Le [rejeu physique existant](../rs09b/receipt.mjs) correspond aux mêmes empreintes. Les journaux bruts ne sont pas inclus.

## Suite

**Priorité · RS-09D** · Réexaminer SS11 depuis L1 avec le moteur commun. Localiser la première divergence au L6, puis viser la relève au L7. Partager la vérification des appuis obligatoires entre les lecteurs de contact, y compris le cas inverse. Comparer à savoir égal, sans injecter le pilote historique. Isoler l’effet de P18 et de C19 avant de conclure au transfert de P14.
