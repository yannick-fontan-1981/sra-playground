# Livraison de GSR sans double exécution

**GSR — General Symbolic Reasoning** est le nom public. L’identifiant interne `sic` et les références de tickets restent stables. Un appel autonome à `sic` choisit par défaut les relations actives. Le moteur de présupposition, l’arbitrage et Inner Voice travaillent avec les lecteurs existants. Des stratégies spécialisées subsistent. L’observation passive et le retrait de famille restent des témoins de laboratoire hors du sélecteur public.

## Ce que réutilise la livraison

- Le [registre](receipts/index.json) lie chaque fichier comprimé à son empreinte, son origine et aux entrées de calcul du jeu. [Le constructeur](freeze.mjs) vérifie les 27 archives de la campagne par leurs empreintes GitHub et compare leurs membres aux données exploitées. Les contrôles locaux indiquent leur révision propre. Les résultats restent consultables après expiration des artefacts.
- Le [lecteur](../../../../scripts/sic-active-receipts.mjs) vérifie le moteur, les déclarations, les ressources, le code des jeux, les plafonds demandés, l’autorité, les victoires, la chronologie et les empreintes. Une partie standard déjà mesurée se réutilise par jeu. Les exécutions ordinaires locales peuvent être partagées entre les worktrees du même dépôt. Une instrumentation personnalisée qui exige des fichiers supplémentaires doit produire ses propres témoins.
- Pour la migration, les appels mesurés étaient déjà explicitement actifs. L’ancienne omission de mode ne constitue jamais une preuve de relations actives. L’équivalence compare les entrées de calcul et les deux écritures du réglage explicite. L’inscription d’une autre route isolée, la page d’accueil et les rapports n’invalident pas un moteur inchangé.
- Le [contrôle de continuité](../../../../scripts/verify-sic-continuity.mjs) rapproche les tickets actifs et les témoins physiques archivés. Il vérifie 9 225 gestes de 31 jeux. Le nom aléatoire de session peut différer. Niveaux, actions, coordonnées, révisions, empreintes de retour, famille, rapprochements et clôtures doivent correspondre. Chaque reprise explique une rupture de continuité. Un parcours plus long couvre un préfixe si chaque niveau respecte le plafond demandé. Les budgets mesurés restent lisibles dans le fichier dérivé.
- Les [contrôles GitHub](../../../../scripts/sic-replay-reuse.mjs) préparent d’abord les fichiers attendus pour les dix parcours stricts, les deux parcours d’acteurs et les 30 groupes de continuité. Si la couverture est complète, les tâches de rejeu restent inactives. Les contrôles finaux lisent les fichiers produits et restent obligatoires. En cas de couverture partielle, la recherche et la récupération continuent par jeu. Un contrôle qui échoue sur une preuve corrompue doit être diagnostiqué.
- Les échecs déterministes au plafond d’actions sont mémorisables pour une configuration identique. Ils ne valent jamais un crédit. Les erreurs d’infrastructure ne qualifient aucune partie.
- PRSM réévalue les prévisions et leurs retours sur les observations publiques associées aux commandes déjà exécutées. Le contrôle navigateur d’une nouvelle interface mesure dans la même session la victoire, les gestes et les champs du résumé.

## Livrer en moins de cinq minutes quand les parties sont disponibles

La mesure va de l’envoi de la révision prête à intégrer à la disponibilité du site, puis on note séparément la vérification de l’écran. Préparer la compilation en parallèle. Garder le même arbre Git entre la version testée, la fusion et la source du site. Conserver la version publiée et les liens des contrôles.

1. Pendant le développement, garder les parties originales, les niveaux et les plafonds. Lancer la vérification ci-dessous en lecture seule. Un manque signale précisément la preuve à acquérir. Les tests unitaires restent à la demande pendant le développement.
2. GitHub récupère les répertoires utiles et contrôle la provenance des parties dans la tâche de classification. La continuité vérifie les gestes sur place si la couverture est complète. Le contrôle final rapproche les empreintes, les jeux, les plafonds et la révision de la livraison. Un échec de vérification bloque la fusion.
3. Pour PRSM, conserver les rapports de Chromium avec `node docs/diagnostics/sic-raisonnement-symbolique/rs10t/prismes-browser.mjs capture` dans une copie propre au commit mesuré. La commande `find` vérifie l’essai manuel, la victoire continue et les champs visibles. Elle compare l’application, les pilotes du navigateur et la configuration de construction. Les scripts d’analyse hors navigateur sont indépendants. Les nouveaux résultats sont mis en cache pour la PR. La preuve initiale provient de [Chromium #49554034162](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49554034162), archive SHA-256 `4151784e2ac0d9476786705d78a4bc7eedeec27b7f81ad200af9957fd126c360`. Un champ visible peut être préécrit.
4. Fusionner la révision qualifiée et publier la compilation correspondante. Contrôler le chargement de GSR au niveau 1 sur le site. Une file d’attente externe ou une partie manquante peut dépasser les cinq minutes.

La [préparation des preuves du développement](../../gsr/README.md) regroupe ces contrôles dans `node scripts/gsr-delivery.mjs --prepare`.

## Vérifier sans jouer

Depuis la racine avec Node 24, ces commandes PowerShell refusent tout démarrage de partie si une preuve manque.

```powershell
$env:SIC_REUSE_ONLY = '1'
$env:SIC_REPLAY_REFERENCES = 'docs/architecture/sic-replay-reference-levels-20261126.json'
npm.cmd run test:sic-continuity
node scripts/check-sic-chronological.mjs GARE,SMLP auto resultats.jsonl 1 sic
```

Choisir un nouveau fichier de sortie pour chaque relevé, car le lanceur écrit au fil de l’eau. Les journaux indiquent `reused` pour une preuve reprise et `started` pour un démarrage. La variable de vérification peut ensuite être retirée avec `Remove-Item Env:SIC_REUSE_ONLY`.

**Limite importante.** La comparaison des entrées est conservatrice pour les fichiers de raisonnement partagés. Un changement du moteur commun peut invalider plusieurs jeux. Un nouveau rendu dans le navigateur exige une vérification visuelle distincte. Les essais avec d’autres observations, plafonds, ablations, niveaux de départ ou instruments de mesure ne sont pas interchangeables.
