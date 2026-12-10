# Identité finale des sources du lot 4

Tête examinée : **78666b5195d8e41e6f8d094ecdf0677781bf1d03**. Base main : **966661d1a2537918c5bb9be20f980efafdabd2ef**.

**Chaque reçu est conservé sur son SHA source. Ce dossier établit une identité de fichiers et la frontière commune ; il ne revendique ni campagne commune sur 78666b51, ni admission du texte.**

## État des sources

Depuis d2bb, seuls `choice-feedback-trial-rationale.ts` (MIND) et `choice-symbol-contribution.ts` (CRAF) ont changé. Aucun fichier source n’a été supprimé. Tous les autres fichiers ciblés sont identiques à d2bb.

39/39 fichiers privés ou associés sont identiques à leur dernière source native individuelle. Le reçu 78666b51 valide les nouveaux parcours CRAF/MIND ; la revue de leurs textes reste distincte. Les anciens succès1bdb/57a sont conservés comme historiques.

| Jeu | Dernière source native vérifiée | Fichiers identiques à cette source | Statut |
|---|---|---:|---|
| GRIL | `2c1678a3` | 3/3 | Identité vérifiée ; reçu attaché à sa source |
| GARE | `ed3accf7` | 2/2 | Identité vérifiée ; reçu attaché à sa source |
| PIPE | `822f7bb7` | 3/3 | Identité vérifiée ; reçu attaché à sa source |
| GABA | `745d9eb4` | 2/2 | Identité vérifiée ; reçu attaché à sa source |
| HANO | `745d9eb4` | 2/2 | Identité vérifiée ; reçu attaché à sa source |
| CN04 | `1bdb9353` | 2/2 | Identité vérifiée ; reçu attaché à sa source |
| HPDL | `1bdb9353` | 2/2 | Identité vérifiée ; reçu attaché à sa source |
| MIND | `78666b51` | 2/2 | Identité vérifiée ; reçu attaché à sa source |
| PORT | `b525faab` | 2/2 | Identité vérifiée ; reçu attaché à sa source |
| S5I5 | `b525faab` | 3/3 | Identité vérifiée ; reçu attaché à sa source |
| SC25 | `b525faab` | 2/2 | Identité vérifiée ; reçu attaché à sa source |
| SERI | `57a94cee` | 2/2 | Identité vérifiée ; reçu attaché à sa source |
| CRAF | `78666b51` | 2/2 | Identité vérifiée ; reçu attaché à sa source |
| TICT | `f12a6fb9` | 4/4 | Identité vérifiée ; reçu attaché à sa source |
| ZIPP | `f12a6fb9` | 2/2 | Identité vérifiée ; reçu attaché à sa source |
| FOGW | `d2bb9230` | 2/2 | Identité vérifiée ; reçu attaché à sa source |
| WA30 | `d2bb9230` | 2/2 | Identité vérifiée ; reçu attaché à sa source |

CRAF utilise `choice-symbol-contribution.ts` / `symbol-contribution.ts`. SERI utilise `choice-visual-pattern.ts` / `visual-pattern.ts` ; son fallback conserve le helper commun. Les blobs exacts de chaque fichier sont dans le JSON.

## Résultats natifs, par source

| SHA source | Run | Résultats individuels | Trace / préfixes / budgets | sameEffects brut |
|---|---:|---|---|---|
| `2c1678a3` | 48470656875 | GRIL 74 actions / 6 niveaux | vrais pour les résultats listés | GRIL=true |
| `ed3accf7` | 48471529024 | GARE 56 actions / 6 niveaux | vrais pour les résultats listés | GARE=false |
| `822f7bb7` | 48469574987 | PIPE 84 actions / 6 niveaux | vrais pour les résultats listés | PIPE=false |
| `745d9eb4` | 48475744479 | GABA 447 actions / 6 niveaux ; HANO 60 actions / 4 niveaux | vrais pour les résultats listés | GABA=true ; HANO=true |
| `1bdb9353` | 48479980776 | CN04 240 actions / 6 niveaux ; HPDL 54 actions / 6 niveaux ; MIND 93 actions / 6 niveaux (historique, delta ultérieur) | vrais pour les résultats listés | CN04=true ; HPDL=true ; MIND=true |
| `b525faab` | 48479717980 | PORT 116 actions / 6 niveaux ; S5I5 252 actions / 8 niveaux ; SC25 153 actions / 6 niveaux | vrais pour les résultats listés | PORT=true ; S5I5=true ; SC25=true |
| `57a94cee` | 48478834894 | SERI 54 actions / 6 niveaux ; CRAF 106 actions / 6 niveaux (historique, delta ultérieur) | vrais pour les résultats listés | SERI=true ; CRAF=true |
| `f12a6fb9` | 48479074026 | TICT 58 actions / 6 niveaux ; ZIPP 101 actions / 6 niveaux | vrais pour les résultats listés | TICT=true ; ZIPP=true |
| `d2bb9230` | 48481898597 | FOGW 173 actions / 6 niveaux ; WA30 613 actions / 9 niveaux | vrais pour les résultats listés | FOGW=true ; WA30=true |
| `78666b51` | 48482958716 | CRAF 106 actions / 6 niveaux ; MIND 93 actions / 6 niveaux | vrais pour les résultats listés | CRAF=true ; MIND=true |

Tous les résultats individuels listés ont commencé au niveau 1 sur source propre, ont atteint leur cible et n’ont aucun recovery. Le JSON conserve les archives SHA256, les reçus SHA256 et les validations de chaque run. Le run 57a contient aussi un essai CN04 échoué : seuls ses résultats CRAF/SERI sont utilisés ici ; CN04 est rattaché à 1bdb.

GARE et PIPE gardent **sameEffects=false** dans les reçus bruts. La comparaison complémentaire à 822 localise les écarts au compteur de preuves (index 9 : 25 lignes GARE, 43 PIPE). GARE ed3 est aussi comparé à 822 : effets identiques entre ces deux sources, 56 commandes et tous les publics avant/après identiques. Cette preuve physique séparée ne réécrit aucun booléen brut.

## Frontière commune

Les 33 fichiers ciblés de grammaire, rendu, admission, entrée publique, prepared et retour commun restent identiques à main. Les 26 autres fichiers choice préexistants comparés restent aussi identiques.

Les cinq agrégateurs modifiés depuis main sont identiques entre d2bb et 78666b51. Leurs 96 déclarations conservées restent textuellement identiques à main ; seuls les blocs propres ont été retirés au profit de réexports. Les imports et autres statements de premier niveau sont inchangés. Cette vérification n’apporte aucune qualification aux autres blocs.

| Agrégateur | Bloc privé réexporté | Déclarations conservées identiques |
|---|---|---:|
| `choice-family-rationales.ts` | `export { feedbackChoiceRationale, type FeedbackChoiceFacts } from './choice-feedback-trial-rationale.ts';` | 21 |
| `choice-navigation-rationales.ts` | `export { supportChoiceRationale, type SupportChoiceFacts } from './choice-reception-access-rationale.ts';` | 11 |
| `choice-progress-rationales.ts` | `export { supportChoiceRationale, type SupportChoiceFacts } from './choice-ordered-support-rationale.ts';` | 20 |
| `choice-route-rationales.ts` | `export { cargoChoiceRationale, type CargoChoiceFacts } from './choice-pivot-cargo-rationale.ts';` | 26 |
| `choice-visual-rationales.ts` | `export { windowCoverageChoice } from './choice-window-coverage-rationale.ts';` | 18 |

`framedChoiceRationale` est explicitement identique à main malgré le changement de blob de son agrégateur. Cela garde l’analyse de propriété LS19 datée et précise ; cela ne transfère pas un reçu ou une note sur 78666b51.

## Ancres et reprise

`playground-anchors-source-bound.json/md` contient les A globales et locales de PORT/S5I5/SC25 sur b525 et AS66/LS19/SKBN/SS02 sur F, avec bornes de niveau, références et offsets. Les numéros locaux commencent à 1 ; les séquences sont contrôlées sur le parcours complet.

Conserver cet index avec chaque reçu sur son propre SHA et achever les revues éditoriales des derniers deltas CRAF/MIND. La campagne commune, l’intégration sur main et la publication restent à faire ensemble après rapprochement des cinq lots.
