# Analyse de SPOR–UPST et M0R0–ESCT : composition, maintien et expérimentation

## Conclusion de l'analyse

**SPOR–UPST est écartée comme paire pilote d'une même stratégie causale. M0R0–ESCT fournit une hypothèse précise de sous-principe : immobiliser sélectivement une entité, laisser une autre évoluer, puis lever la contrainte lorsque sa dépendance a été consommée. Cette paire ne constitue pas encore une stratégie commune démontrée.**

Le rapprochement de M0R0 et ESCT devient intéressant au niveau des opérateurs, mais échoue si l'on fusionne leurs rôles : dans M0R0, la pièce immobilisée maintient l'accès nécessaire à l'autre ; dans ESCT, la pièce immobilisée est le bénéficiaire protégé pendant que le curseur prépare son accès. Ce renversement doit rester explicite. Si le critère impose deux jeux portant déjà la même chaîne causale complète, **aucune des deux paires étudiées n'est actuellement validée**.

On peut néanmoins mener une analyse poussée maintenant. Les producteurs et les faits des retours permettent déjà de distinguer l'établissement d'une condition, son maintien pendant plusieurs actions, sa consommation et sa libération. La prose anglaise actuelle n'est pas assez mûre pour être la source unique de cette extraction. ESCT fournit même un cas concret où une action ultérieure confirmée ne confirme pas rétroactivement une condition toujours masquée.

## Périmètre et provenance

- Source inspectée : `6f7c4cda8648ab2e91ac9b6a4273764de80da0fc`, dépôt `yannick-fontan-1981/sra-playground`.
- SPOR et ESCT : reçus locaux G propres, source `81e97572a31cb2b1592d21ab0f71e86de0d32066`, respectivement 121 et 118 actions sur six niveaux. Ce sont des témoins de développement, pas une mesure de transfert.
- M0R0 et UPST : reçus natifs F propres, source `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`, respectivement 210 et 72 actions sur six niveaux. Aucun reçu natif G n'est utilisé pour ces jeux.
- Les captures intégrales de M0R0 L6 n'ont pas été réextraites ici. Pour cette séquence, l'analyse associe le reçu F, ses libellés d'actions, la qualification historique et le code. Elle ne prétend pas avoir relu chaque pixel de ces retours.
- Le paquet `esct-g-editorial-source-proof.json.gz` annonce 101 choix de route reconstruits pour la revue ; il conserve leurs faits, leurs captures préalables, leurs retours et les positions dans les journaux. Il ne constitue pas un nouveau rejeu. Les exemples 81–86 ont été examinés directement.
- Le SHA-256 de `src/sic/observed-route-intervention.ts` à la source inspectée est `844d8781188dd38c4c63a4a2f64f53ba432016495baf5c88737c55c1c3f854ba`, identique à celui indiqué dans ce paquet G. Cela raccorde ce producteur précis à la preuve G ; cela ne certifie pas l'identité de tout le moteur.
- Aucun SS10–SS25, aucun niveau réservé, aucune campagne, aucun rejeu de jeu ni modification du moteur. Huit sondes de fonctions pures ont été exécutées ; leur portée est détaillée plus bas.

Les empreintes et URL des 17 fichiers retenus sont dans `source-manifest.json`. Les extraits locaux `esct-temporal-facts.json`, `m0r0-native-receipt-selection.json` et `upst-native-receipt-selection.json` permettent de retrouver les témoins sans relire des rapports entiers.

## Comparaison des deux paires

| Dimension | SPOR–UPST | M0R0–ESCT |
| --- | --- | --- |
| Rôles réellement utilisés | SPOR : compartiment marqué, stock, mélange, traitement en attente, sortie confirmée. UPST : groupe, ressource, acteur activé, acteur croissant, référence isolée, portes et réserve de tours. | M0R0 : paire sous commandes communes, plaque, passage associé, butée sélectionnable. ESCT : curseur, porteur autonome, indication du prochain déplacement, rival, mur local et sortie. |
| Condition décisive | SPOR : disponibilité et priorité de compartiment, source de lot encore inutilisée. UPST : connectivité, taille relative et budget avant rencontre. | M0R0 : un occupant doit encore soutenir la plaque pendant la traversée. ESCT : le porteur doit rester arrêté pendant la préparation, puis annoncer le passage ouvert avant sa libération. |
| Dépendances | SPOR gère un lot et des usages de sources ; UPST prépare un graphe d'accès pour produire une taille suffisante. Aucun même objet causal n'a été établi derrière ces deux chaînes. | Géométrie de blocage → arrêt sélectif → autre progression → levée sous garde. Le lien entre l'arrêt et le sous-but diffère entre les deux jeux. |
| Effets secondaires | Chaque clic SPOR peut modifier un autre compartiment ; l'identité du matériau n'est pas automatiquement conservée. Les bascules UPST changent la connectivité et font avancer le temps ; certaines ne servent qu'à laisser grandir sans casser une connexion. | Une commande commune M0R0 peut déplacer deux pièces, ouvrir et fermer plusieurs passages. Une commande ESCT déplace le curseur ou change un mur pendant que porteur et rivaux évoluent ; l'ouverture peut modifier la prochaine direction annoncée. |
| Ordre et maintien | SPOR utilise des priorités 4/3/2/1 et une mémoire de lot, pas un graphe causal général acquis. UPST retarde la rencontre et préserve des connexions pendant la croissance. | M0R0 doit établir l'ouverture avant l'entrée et la préserver jusqu'à la sortie. ESCT doit observer l'ouverture préparée, revenir au porteur, vérifier sa marque, libérer, puis refermer après son départ. |
| Révision | SPOR conserve les essais effectués et ne marque la source utilisée qu'après un changement local ; ce changement ne prouve pas un transfert. UPST arrête sa proposition locale lorsque son contrôle ne confirme pas l'effet attendu. | M0R0 vérifie les positions et les passages ; ESCT abandonne la phase d'abri si le retour est contradictoire, mais conserve une hypothèse lorsque le résultat est indécidable. |
| Verdict | Rejet comme même principe de composition. Une classe très générale « profiter d'un tour pour un autre effet » serait trop peu discriminante à ce stade. | Meilleure piste des deux pour étudier un sous-principe de maintien sélectif. Pas de fusion des stratégies complètes ; pas encore de transfert démontré. |

La différence graphique entre les membres de ces paires n'a pas été qualifiée par une comparaison de leurs images dans cette étude. Les différences de représentations du code sont des indices, pas une qualification visuelle.

## 1. Pourquoi SPOR–UPST ne convient pas encore

Dans `marked-compartment-flow.ts`, SPOR ordonne les candidats à partir de quatre priorités : sortie confirmée contenant de la matière, mélange aligné proche de la sortie, source inutilisée du lot, puis matière disponible. Le départage utilise ensuite l'avancée vers la sortie et des coordonnées. `flow` retient les sources utilisées et un traitement en attente ; l'attente explicite est bornée à deux actions. Un retour modifiant la région sélectionnée peut suffire à confirmer localement l'opération et à faire évoluer cette mémoire.

La revue G montre pourquoi cette granularité ne permet pas de déduire une loi universelle de transport. Aux actions 31 et 48, le compartiment perd deux pixels gris tandis que la sortie reçoit trente pixels verts. La phrase Observed distingue correctement les deux changements et laisse le transfert non confirmé. À 23, le compartiment reste vide et seule une petite marque change. Le second clic à 24 manque encore d'une question discriminante explicitée. Le chantier expérimental concret consiste ici à séparer trois hypothèses : transfert de contenu, transformation de contenu, ou commande d'un processus distant.

UPST possède une structure différente dans `compartment-growth.ts` et `timed-compartment-growth.ts`. Les retours apprennent des rôles de nourriture, acteur initial, acteur activé, croissance et référence. Le plan calcule l'accès par portes, protège la région de la référence et compare les aires. Une bascule éloignée peut faire avancer le temps sans interrompre l'accès à un participant utile. Le reçu F atteste par exemple l'action globale 40 : dépenser un tour en préservant cet accès ; l'action 41 connecte ensuite la route préparée à la rencontre. Ce sont les actions du niveau 4 dans ce reçu F, dont le niveau 1 compte 19 actions ; les anciens rapports à 30 actions au premier niveau restent des historiques distincts.

**Ce qui manque pour une paire positive :** une même relation causale entre un état conservé, un effet secondaire permis et un événement terminal, établie dans les deux jeux. « Traiter des ressources » ou « choisir des portes/compartiments » ne suffit pas. Le résultat utile de cette comparaison est une frontière : SPOR demande d'abord un modèle d'identité et de transformation des contenus ; UPST demande surtout de représenter une évolution autonome sous conditions de connectivité, taille et temps.

## 2. M0R0 : la contribution précise de la butée

Le reçu F compte 210 actions, toutes dans `sic_verify_coupled_route`, avec trace `d52f4f1d457c15cef26f2e207f68d5aa33b6df93ca2d756f9a095580200dfa53`. Les niveaux 1 à 5 totalisent 163 actions. Le niveau 6 comporte donc les actions globales 164–210.

| Global / local L6 | Fait retenu et portée |
| --- | --- |
| 164–167 / 1–4 | Mesurer à nouveau l'effet de chaque direction sur les deux pièces. |
| 169 / 6 | Comparer l'état des passages lors de l'arrivée sur les plaques. |
| 170 / 7 | Sélectionner la butée mobile. |
| 171–179 / 8–16 | Déplacer la butée pendant que les deux pièces restent en place ; à 175/12 elle traverse un passage ouvert. La qualification historique situe la pose finale sous la pièce gauche à 179/16. |
| 180 / 17 | Rendre les commandes directionnelles à la paire. |
| 181–184 / 18–21 | Garder une pièce sur sa plaque tandis que l'autre descend ; la qualification historique situe l'entrée dans le passage droit à 184/21. |
| 185–189 / 22–26 | Reprendre la butée, la déplacer, puis rendre le contrôle à la paire. La contrainte a une durée utile ; ce n'est pas une immobilisation définitive. |

Le mécanisme est matérialisé dans `planPressureWithStop` : la recherche porte sur les deux positions, la position de la butée et le contrôle actif. Lorsqu'elle contrôle la paire, la butée empêche seulement le membre dont la destination projetée coïncide avec elle. `projectPressureControl` recalcule l'ouverture après le déplacement et refuse tout état où un membre occuperait un passage devenu fermé. Il vérifie aussi l'ouverture avant d'autoriser l'entrée.

La contribution à expliquer est donc : **le bloc modifie l'effet conjoint d'une commande, ce qui conserve l'occupation d'une plaque, ce qui maintient un passage disponible au second membre**. « Le bloc aide à gagner » ne contient aucune de ces dépendances. Le fait qu'une étape apparaisse dans le chemin retenu ne prouve ni sa nécessité universelle, ni l'optimalité du chemin.

## 3. ESCT : maintenir, préparer, libérer et refermer

L'extrait G donne une chaîne particulièrement exploitable au niveau 5. La grille interprétée mesure 12 × 10 cellules. La cellule 28 est à ligne 3, colonne 5 ; la cellule 40 à ligne 4, colonne 5. Ces coordonnées servent à auditer ce témoin, jamais à définir le principe.

| Action globale / locale | Condition avant action | Effet et statut du retour |
| --- | --- | --- |
| 81 / 5 — `hold` | Curseur et porteur ensemble en 28 ; la marque du rival vise cette case. | Space ; porteur immobile, rival absent de cette case. `matched:null`, `experimentVerdict:undecided` : le porteur masque le mur supposé. |
| 82 / 6 — approche `prepare` | Immobilisation retenue comme hypothèse ; une issue candidate en 40, route de longueur 9 parmi les options comparées. | Curseur 28→40 ; porteur en 28. Déplacement confirmé, mur sous porteur toujours masqué. |
| 83 / 7 — ouverture `prepare` | Curseur en 40 ; porteur en 28 ; conservation du maintien requise. | Passage 40 ouvert, porteur immobile. L'ouverture visible est confirmée. |
| 84 / 8 — retour `release` | Passage 40 ouvert ; curseur encore éloigné du porteur. | Curseur 40→28 ; la nouvelle marque du porteur vise maintenant 40. |
| 85 / 9 — libération `release` | Curseur en 28 et marque du porteur vers l'issue préparée en 40. | Case 28 ouverte ; porteur 28→40. |
| 86 / 10 — `seal` | Porteur sorti de 28. | Case 28 refermée ; porteur 40→52, ce qui conserve sa progression et coupe l'accès derrière lui. |

Session : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9`. L'action 81 part de `epoch:5:revision:81:frame:fd63d8e0a45d5ff2` et retourne `revision:82:frame:843a4084a3a0ce06`. L'action 85 part de `revision:85:frame:65e76c5bea830870` et retourne `revision:86:frame:f54831fbb2ca9993`. Les références complètes, empreintes et positions des journaux pour les six actions figurent dans `esct-temporal-facts.json`.

### Ce que les phrases doivent conserver

1. **La portée du savoir.** À 81, immobilité constatée et absence locale du rival n'équivalent pas à une loi de maintien confirmée. La liste `walls` projetée peut contenir la case 28 sans que ses pixels soient visibles.
2. **La durée de l'obligation.** Le maintien doit rester valable durant l'aller vers 40, son ouverture et le retour vers 28. Ce n'est pas seulement la précondition de 82.
3. **Les faits qui changent la décision.** L'ouverture observée à 83 justifie le retour à 84 ; la nouvelle marque observée à 84 justifie la libération à 85 ; le départ observé à 85 autorise la fermeture à 86.
4. **La garde exacte.** `shelterChoice` ne libère que si la marque vise l'issue préparée et ne referme que si le porteur a quitté sa case. Un numéro d'étape ne remplace pas ces conditions.
5. **Les limites du modèle.** Une seule issue comparée ne prouve aucune optimalité globale. La route écarte les positions et marques de rivaux visibles, pas toutes leurs évolutions possibles.

Le Why82 exprime encore l'incertitude du maintien. Le Why83 ne la reprend plus, bien que la case sous le porteur reste masquée. Le code pose `lastMatched:true` après un déplacement compatible ; ce booléen porte sur la proposition contrôlée, pas sur toutes les hypothèses anciennes. **C'est un besoin de représentation de la dépendance et de sa preuve**, pas seulement une maladresse d'anglais.

## 4. Ce qui est réellement factorisable, et ce qui reste distinct

Un candidat minimal serait :

> Si une transition ferait perdre une condition utile, chercher une intervention qui neutralise uniquement sa composante dangereuse, vérifier que les autres effets nécessaires restent disponibles, conserver cette intervention pendant la dépendance, puis la retirer sous une garde observable.

Cette formulation implique une signature d'opérateur : entité immobilisée, intervention, effets conservés, condition protégée, consommateur de cette condition, début et fin de l'obligation, preuve et inconnues. Elle n'implique pas une phrase ou une fonction unique pour toute la résolution.

Dans M0R0, le membre immobilisé est **le support**, la plaque active est **la condition**, et l'autre membre **le consommateur**. Dans ESCT, le porteur immobilisé est **le bénéficiaire**, le mur supposé est **l'intervention**, et le curseur **le préparateur**. Faire correspondre « pièce immobile » suffit pour rapprocher un effet local ; cela ne suffit pas pour identifier les autres rôles. L'analyse doit accepter de séparer les deux schémas si cette correspondance exige de supprimer leurs conditions décisives.

L'expérimentation nécessaire concerne notamment : la sélectivité du blocage, sa persistance, les effets sur l'autre entité, la réversibilité, et la différence entre un arrêt causé par l'intervention et un arrêt spontané. Dans ESCT, un manque de capacité à rendre le mur observable est un manque expérimental possible ; une succession de retours compatibles n'est pas automatiquement une expérience discriminante.

## 5. Sondes effectuées et frontière expérimentale

`probe-temporal-guards.mjs` charge le code TypeScript inspecté, sans modifier ces fichiers. Il utilise un petit état abstrait de pression et les faits ESCT G archivés de 85 et 86. Les huit contrôles passent sous Node `v24.22.3` ; le détail est dans `temporal-guard-probe-results.json`.

- Sans butée, une commande qui libère la plaque au moment où l'autre membre entre dans le passage est refusée.
- Avec une butée qui retient uniquement le support, la même commande est projetée avec passage franchi et plaque conservée.
- Le départ du support devient admissible quand l'autre membre quitte le passage.
- Une ouverture établie au cours de la commande ne permet pas à l'autre membre d'entrer comme si elle était déjà ouverte avant la commande.
- Les branches ESCT 85 et 86 sont reproduites à partir de leurs faits retenus.
- Modifier uniquement la marque préalable à 85 supprime la proposition de libération ; replacer le porteur sur sa case avant 86 supprime la fermeture.

Ces sondes prouvent la sensibilité de ces fonctions à leurs gardes. **Elles ne constituent ni des nouveaux jeux ARC, ni une preuve que les lois physiques supposées sont correctes sur un jeu inédit, ni un résultat de transfert.**

## 6. Expérience de généralisation préparée par cette analyse

Le premier jeu construit doit demander un arrêt sélectif vérifiable pendant une préparation ; un second doit présenter le même opérateur et le même type de dépendance sous un autre rendu. L'inversion support/bénéficiaire serait ensuite une généralisation additionnelle, à mesurer séparément.

Le croisement aspect × structure devra comprendre : même effet et rendu différent ; rendu identique avec maintien devenu inutile ; blocage qui arrête les deux entités ; maintien qui expire ; ouverture persistante après départ du support ; dépendance encore active après une première traversée ; libération devenue possible après un événement différent. Ces contrastes distinguent la relation causale d'une suite fixe d'actions.

Il faudra modifier l'ordre de préparations indépendantes, introduire deux dépendances simultanées ou un conflit entre maintien et préparation, et conserver des épisodes où une expérience révèle que le modèle de maintien était faux. La réussite devra être reliée à l'invariant correct, aux choix expérimentaux et aux révisions, en plus du gain officiel. Un solveur de référence ou une recherche exhaustive sur les petites instances devra rechercher des chemins de contournement ; faire échouer quelques heuristiques ne prouvera pas l'absence de tout raccourci.

**Travail utile immédiatement :** établir un petit registre de faits et obligations temporelles à partir de M0R0 et ESCT, conserver séparément observation directe, hypothèse compatible et loi testée, puis faire exprimer ces distinctions par les phrases. La maturité du langage et celle de la représentation progresseront ainsi sur un problème mesurable. Il serait prématuré de laisser un regroupement automatique de formulations anglaises décider seul de la factorisation.

## Sources principales

- [Producteur SPOR](https://github.com/yannick-fontan-1981/sra-playground/blob/6f7c4cda8648ab2e91ac9b6a4273764de80da0fc/src/sic/marked-compartment-flow.ts), notamment `propose`, `after`, `record`.
- [Producteur UPST](https://github.com/yannick-fontan-1981/sra-playground/blob/6f7c4cda8648ab2e91ac9b6a4273764de80da0fc/src/sic/compartment-growth.ts) et [planification temporisée](https://github.com/yannick-fontan-1981/sra-playground/blob/6f7c4cda8648ab2e91ac9b6a4273764de80da0fc/src/sic/timed-compartment-growth.ts).
- [Producteur M0R0](https://github.com/yannick-fontan-1981/sra-playground/blob/6f7c4cda8648ab2e91ac9b6a4273764de80da0fc/src/sic/coupled-motion.ts), [projection des passages](https://github.com/yannick-fontan-1981/sra-playground/blob/6f7c4cda8648ab2e91ac9b6a4273764de80da0fc/src/sic/pressure-coupled-route.ts) et [butée mobile](https://github.com/yannick-fontan-1981/sra-playground/blob/6f7c4cda8648ab2e91ac9b6a4273764de80da0fc/src/sic/pressure-movable-stop.ts).
- [Producteur ESCT](https://github.com/yannick-fontan-1981/sra-playground/blob/6f7c4cda8648ab2e91ac9b6a4273764de80da0fc/src/sic/observed-route-intervention.ts), notamment `shelterChoice`, `verifyIntervention`, `record`.
- [Preuve de revue ESCT G](https://github.com/yannick-fontan-1981/sra-playground/blob/6f7c4cda8648ab2e91ac9b6a4273764de80da0fc/docs/diagnostics/sic-choice-rationale-109/esct-g-editorial-source-proof.json.gz) et [revue finale ESCT G](https://github.com/yannick-fontan-1981/sra-playground/blob/6f7c4cda8648ab2e91ac9b6a4273764de80da0fc/docs/diagnostics/sic-choice-rationale-109/esct-g-final-review.md).
- [Revue finale SPOR G](https://github.com/yannick-fontan-1981/sra-playground/blob/6f7c4cda8648ab2e91ac9b6a4273764de80da0fc/docs/diagnostics/sic-choice-rationale-109/spor-g-final-review.md).
- [Reçu F M0R0](https://github.com/yannick-fontan-1981/sra-playground/blob/6f7c4cda8648ab2e91ac9b6a4273764de80da0fc/docs/diagnostics/sic-choice-rationale-109/candidate-f-native-receipts/M0R0.json) et [reçu F UPST](https://github.com/yannick-fontan-1981/sra-playground/blob/6f7c4cda8648ab2e91ac9b6a4273764de80da0fc/docs/diagnostics/sic-choice-rationale-109/candidate-f-native-receipts/UPST.json).
- [Qualifications historiques](https://github.com/yannick-fontan-1981/sra-playground/blob/6f7c4cda8648ab2e91ac9b6a4273764de80da0fc/docs/architecture/sic-v8-validation.md), sections « M0R0 niveau 5, maintenir les passages avec des commandes communes » et « M0R0 niveau 6, tenir une plaque avec un bloc mobile ».
