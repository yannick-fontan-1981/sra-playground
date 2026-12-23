# AN709–720 · Conditions de victoire, puis apprentissage des méthodes

**Décision.** Conserver le contrôleur AN704 comme référence expérimentale. Zéro nouveau niveau et zéro perte sur le banc court. Aucune deuxième victoire indépendante par analogie. Les investigations AN721–727 ont commencé sur le nouveau programme de recherche. [Audit critique de SIC, GSA, AN696, sources scientifiques et feuille de route](APRES-AN720.md).

## Victoires et attribution

[Protocole](AN709-PLAN.md) · [Décision gelée](AN715-PLAN.md) · [Banc natif](an716.mjs) · [Mesures](AN718.json) · [Interventions](AN719.json) · [Réplication](AN719-alt.json) · [Synthèse](AN720.json).

Deux séries des 137 premiers niveaux de la cohorte historique. L’ajout simultané de HDDM au catalogue courant porte sa population à 138. [I4](i4-memory.mjs) reconstruit désormais les familles uniquement sur la population enregistrée dans I3B, avant de vérifier les empreintes historiques inchangées. Les 137 identités concordent avec AN313. HDDM n’a pas été testé ici. AN711 rejoue les 3 094 gestes communs de chaque série, contrôle les empreintes publiques et exige la progression du compteur de niveaux. AN716 remplace uniquement le dernier essai des 24 délégations AN705. Les 113 autres gardent la trajectoire vérifiée. Au plus trois essais de huit gestes. Les 19 diagnostics longs disposent séparément de 256 gestes supplémentaires après deux essais. Tout redémarrage paie le préfixe. Les relectures de contrôle restent hors budget de décision. Les deux séries donnent le même bilan. Seuls six départs observés diffèrent. Les niveaux sont historiques, y compris les familles écartées de l’apprentissage.

| Banc par série | Référence AN705/706 | Nouveau transfert | Local équilibré | Rôles perturbés | Sans reprise de suffixe |
|---|---:|---:|---:|---:|---:|
| Court | 22/137 | 22/137 | 22/137 | 22/137 | 22/137 |
| Hors développement court | 10/35 | 10/35 | 10/35 | 10/35 | 10/35 |
| Long séparé | 2/19 | 2/19 | 1/19 | 2/19 | 2/19 |
| Gestes supplémentaires longs | 4 537 | 4 550 | 4 636 | 4 519 | 4 480 |
| GMAP | 95 | 166 | échec | 83 | 95 |
| SMLP | 95 | 38 | 38 | 93 | 38 |

Les 22 passages courts à 3 104 gestes sont AMZE, AS66, COMB, DICO, DNOI, ELAS, FITE, GRAV, HANO, LP85, LS19, ONDE, PIPE, POLA, REGN, RLAI, RSRV, SP80, SPOR, TICT, TRIA et VC33. Aucune délégation active n'ajoute de passage. Les deux résultats longs ne s'ajoutent pas aux 22.

AN713 reprend une suite de rôles quand une réponse non silencieuse s'aligne sur une transition sensible dans une autre famille. AN714 pénalise temporairement les modalités souvent silencieuses. La décision change sur 21 des 24 trajectoires courtes et 13 des 19 longues. Sur ces dernières, 472 interventions sur 2 599 reçoivent un appui de suffixe. Les annonces de victoire passent de 1 vrai et 117 faux positifs à 0 et 49. Les deux victoires sont manquées par le prédicteur. Diminuer les annonces a donc coûté tout le rappel.

AN719 rejoue les quatre parcours distincts gagnants par série, avec suppression et substitutions. Chacun possède au moins une position sensible. Sur GMAP, retirer la famille 15 (AS66) suffit à faire échouer le nouveau transfert. La perturbation gagne plus vite. Cette nouvelle variante ne remplit donc pas le critère exclusif. SMLP reste accessible sans transfert. Le résultat antérieur AN708 est propre à ses témoins et son ordre de recherche.

## Ce que l'on sait du but

- AN710–712. 56 procédures de 16 jeux de développement. Sur 232 substitutions du préfixe, 174 détruisent le passage et 58 le conservent. Une substitution négative établit la sensibilité du plan à une intervention précise. [Comparaison](AN712.json) sur 935 événements, quatre classes et retrait successif d'une famille. La fréquence constante obtient 0,652 de perte quadratique multiclasses moyenne contre 0,664 pour le meilleur arbre non constant. Un passage antérieur après substitution ne fournit pas une nouvelle preuve de nécessité. Le classifieur a été écarté avant le banc.
- AN717. 5 779 gestes de diagnostic. Reproduction exacte des 703 exemples AN698, puis 367 gestes finaux différents au même préfixe. Sept passages alternatifs dans cinq procédures. Le menu d’alternatives est échantillonné. La plupart des gestes sont spécifiques au contexte, aucune suffisance générale n'en découle.
- AN720. Pour chaque signature s, le minimum empirique d'erreurs de tout verdict déterministe basé sur cette seule signature est la somme des min(succès, échecs) par classe. Sur 1 070 observations, 214 erreurs au minimum avec menu et rôle, 36 avec les faits, 30 en ajoutant la trace des rôles et effets. Les 25 classes ambiguës de faits appellent une nouvelle représentation. En conservant grille, menu, commande exacte et identité du niveau, aucune collision contradictoire n'est observée. C'est un diagnostic de perte d'information. La mémorisation par identité est exclue du pilote et le test ne prouve pas l'absence d’état caché.
- AN725–726. Même ensemble rejoué, identité vérifiée après retrait des nouveaux champs. [Relations](../../../../../src/gsa/relative-context.mjs) entre objets, direction, voisinage, recoloration et alignement. Le minimum descend à 27 erreurs avec ces relations et à 22 avec la trace en plus. [Test de transfert](AN726.json) sur le seul verdict final avec une famille écartée à tour de rôle. Perte 0,466 contre 0,376 pour la constante, un vrai positif et 16 faux. Réparer une ambiguïté dans les exemples ne garantit pas une meilleure prédiction ailleurs. Les pertes AN712 et AN726 concernent des tâches différentes.

## AN721–727 · Transformer la manière d’apprendre

[Traces SIC](AN721.json) · [Journal des révisions](AN722.json) · [Apprenant et simulation](../../../../../src/gsa/method-learning.mjs) · [Contrôle de copie](AN723.json) · [Transfert](AN724.json) · [Révision](AN727.json).

1. Le professeur SIC joue 31 premiers niveaux en développement (deux familles, 48 gestes maximum, graine 12345 lorsque le moteur utilise le tirage intercepté). 1 329 décisions, 12 passages. Le banc natif sans pont historique est limité à ces jeux. Deux sondages de compatibilité sur COLM et SEQN ont demandé le pont historique et restent hors corpus. Sur les 879 appels de composition d’acteurs, 247 d'exploration publique et 107 de route couplée, chaque famille de stratégie porte quatre derniers gestes gagnants. Aucun classement causal ne se déduit de cette dernière position. Les stratégies et codes sont retirés des entrées de l’élève.
2. La [grammaire](../../../../../src/gsa/method-learning.mjs) raffine récursivement les partitions d'événements. Chaque enfant ajoute un test sur le rôle, un effet ou une répétition à un délai accessible depuis le parent. Les distributions se replient sur le parent avec quatre pseudo-observations. Validation sur 11 jeux après apprentissage sur 20. Une amélioration de plus de 0,001 et une dégradation maximale de 0,0001 sur le crédit sont exigées à chaque révision. Quatre ajouts retenus dans l'ordre, rôle courant, effet précédent, effet deux gestes avant, rôle précédent. Cinquième révision refusée. Le choix des transformations reste programmé.
3. Perte sur les 456 événements de validation de SIC, 0,547 pour les fréquences, 0,355 avec le rôle seul et 0,319 après révision. Sur les 297 gestes des démonstrations AN710 de 12 autres familles, 1,071, 0,748 et 0,783 respectivement. La prévision du crédit se dégrade aussi (0,186 à 0,188). Ces trajectoires positives ne représentent pas le jeu libre. Aucune autorisation de piloter les parties réelles avec cette mémoire.
4. AN723, après gel du programme au commit 1142426a. 96 micro-univers déterministes, 24 trajectoires locales de quatre gestes au plus puis un essai de trois. Transférer la forme de mémoire et réapprendre ses tables donne 92/96 contre 43 avec le seul rôle, 75 par révision locale et 92 par copie du meilleur suffixe. L’ordre inversé des prédicats fait aussi bien. Ce test laisse une explication par imitation.
5. AN724, expérience exploratoire durcie. 96 tirages dont trois réaffectations identiques exclues. 125 séquences de trois gestes par source, cinq sondages unitaires dans la cible et un essai de trois gestes. Le vocabulaire d'effets et la fonction du geste de validation sont partagés. Le modèle local prédit les effets. Le modèle source prédit la probabilité de crédit conditionnelle. Le planificateur additionne la probabilité de succès immédiat et l'espérance de succès futur conditionnelle à l'échec, puis recalcule après chaque observation. Sans démonstration gagnante cible, la réaffectation des commandes conserve 93/93 passages contre 4 par copie et 0 avec effets inversés ou mémoire d'un seul effet. Le même mécanisme avec deux effets choisis à la main atteint aussi 93. Aucun avantage exclusif de SIC. Si le but change, 0/93 contre 11 par copie. Le générateur partage délibérément une structure. Ce ne sont ni des niveaux ARC ni 93 familles de mécanismes.
6. AN727. [Réparation après réfutation](../../../../../src/gsa/binding-repairs.mjs). Garder le geste terminal, essayer les liaisons exactes puis les renommages injectifs des effets, puis relâcher l'égalité et la différence. Chaque échec écarte un plan concret, une interruption laisse la question ouverte. Sous douze essais de trois gestes après les mêmes sondages, le but modifié passe dans 69 cas contre 63 pour l'énumération libre. Si le but exige deux effets identiques là où la source en exigeait deux différents, la priorité injective donne 0 contre 45. À 25 essais les deux méthodes couvrent tout le menu. Ce dernier résultat est de l'énumération exhaustive. Les trois régimes de réparation sont programmés, leur ordre reste à apprendre.

### Reprise

AN728–732. Remplacer la priorité fixe par un choix entre relations préservées, relâchées et inconnues. Chercher une expérience qui distingue ces modèles tôt. Ne jamais attendre de vider un espace entier avant de considérer une autre famille. Mesurer le regret face à la recherche locale, puis exiger une différence de victoire sur ARC. Garder les niveaux déjà examinés à part et réserver de nouvelles familles après gel.

Le [bilan HID-10](https://github.com/yannick-fontan-1981/sra-playground/blob/c915027d/docs/hid/HID-10/README.md) annonce séparément 177/923. Il ne mesure pas les lots AN. Quatre tests du démarrage direct de GSA ont révélé une initialisation manquante dans Inquiry. Le constructeur initialise désormais la session comme lors du premier changement de frontière. Aucun changement des décisions AN, aucune modification de SIC, aucun déploiement. La campagne HID complète n'a pas été rejouée après ce correctif.

## Reproduction

Node 24.22.3, PowerShell, racine du dépôt. Les scripts de mesure comparent par défaut aux reçus versionnés. AN711 requiert `--record` au lieu de `--write` uniquement pour réécrire ses reçus. Les variantes de collecte ne doivent pas être fusionnées.

```powershell
$lab = 'docs/diagnostics/gsr-algebra/cooperation/integration'
foreach ($i in 0..2) {
  node "$lab/an710.mjs" --part=$i
  node "$lab/an698.mjs" --part=$i --contrast
  node "$lab/an698.mjs" --part=$i --relations
}
node "$lab/an712.mjs"
foreach ($mode in @('base','replicate')) {
  $extra = @()
  if ($mode -eq 'replicate') { $extra = @('--replicate') }
  foreach ($i in 0..2) {
    node "$lab/an711.mjs" --part=$i @extra
    node "$lab/an716.mjs" --part=$i @extra
  }
  node "$lab/an719.mjs" @extra
}
foreach ($i in 718,720,722,723,724,726,727) { node "$lab/an$i.mjs" }
node --test --test-concurrency=2 "$lab/*.test.mjs"
node --test tests/gsa-causal-inquiry.test.mjs "$lab/a11.test.mjs" "$lab/an724.test.mjs"
```

AN721 est fourni sous forme de [corpus compact](AN721.gz) sans images. La collecte optionnelle ci-dessous utilise la répartition du dépôt au moment de l'expérience. Les temps d'exécution du professeur peuvent influer sur ses choix. Conserver une nouvelle acquisition séparément en cas de désaccord.

```powershell
$env:TEACHER_BANK = Join-Path $env:TEMP ([guid]::NewGuid().ToString())
New-Item -ItemType Directory -Path $env:TEACHER_BANK | Out-Null
$env:SIC_STUDY_SOLVER = 'sic'
$games = (Get-Content "$lab/AN313.json" -Raw | ConvertFrom-Json).games
$dispatcher = Get-Content src/runtime/native-game-dispatcher.ts -Raw
$list = ($games | Where-Object { $_.split -eq 'development' -and $dispatcher.Contains("case '"+$_.code+"'") }).code -join ','
foreach ($i in 0..2) {
  node --import "./$lab/an721-observe.mjs" scripts/compare-source100.mjs . . "$env:TEACHER_BANK/teacher721-$i.jsonl" $list 1 1 48 "$i/3"
}
node "$lab/an721.mjs"
```

Le contrôle final combinant les 497 tests d’intégration et les six tests HID-10 passe intégralement (503/503). Le contrôle ciblé passe également (21/21, déjà inclus). Le contrôle séparé `npm run test:sic-continuity` a démarré sans reçu réutilisable sur ses 36 parcours. Ne pas déduire son verdict des autres tests.
