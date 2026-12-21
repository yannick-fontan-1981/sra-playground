# AN193–AN204 · Une représentation du sens avant l’observation

**Premier résultat opérationnel.** Sept attentes sémantiques préexistent au premier geste. Elles engendrent des hypothèses reliées à des éléments de l’image. Le pilote peut classer une sonde selon ce qu’elle permet de vérifier. **Aucun crédit gagné ni perdu** sur la campagne comparative. Le graphe ne construit pas encore un modèle causal complet.

[Code évalué](https://github.com/yannick-fontan-1981/sra-playground/commit/e25b5e7cf9e664237400174e8539573274a5554f) · [Campagne native](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/50839089576) · [Jeux](AN204-games.csv) · [Niveaux](AN204-levels.csv) · [Divergences et tests de rôles](AN204-pairs.json) · [Relectures](AN204-replay.json)

## Ce qu’une perception évoque

Sur RSRV L1, avant la première commande, le jeu présente au moteur plusieurs composantes de deux populations disposées selon un même décalage. GSA associe e20 à e17 et retient e18 comme témoin. Le clic public en (40, 8) concerne e20. Le masque e17 change et e18 reste stable. Au premier geste du niveau suivant, le même type de lien dispose déjà d’un appui. Les identifiants e sont locaux à chaque image. Le transfert utilise le type de relation, sans supposer que l’identité des objets a survécu.

Sur les six niveaux de ce jeu, 18 tests de correspondance montrent une réaction du partenaire seul. Les 11 autres sont indéterminés. Le premier geste provenait de la procédure conditionnelle déjà disponible. Les six crédits existaient avant ce lot. Cette observation soutient une prédiction localisée. Elle ne montre pas que la procédure a besoin du graphe pour gagner.

## Comparaison enregistrée

Chaque variante repart de L1 sur 137 jeux avec les mêmes graines et budgets. 411 parties en 72 lots, 402 secondes sur GitHub. Le pilote prend les décisions sans le solveur SIC. Le témoin reproduit AN192, puis la variante en observation seule conserve ses commandes, stratégies et états. Le classement actif peut modifier le choix parmi des sondes admissibles en début de niveau. Les procédures protégées et la recherche de trajets gardent leur priorité.

| Variante | Commandes | Tentés | Gagnés | Jeux terminés |
|---|---:|---:|---:|---:|
| AN192 rejoué | 8 732 | 268 | 146 | 15 |
| Graphe sans arbitrage | 8 732 | 268 | 146 | 15 |
| Graphe actif | 8 732 | 268 | 146 | 15 |

46 jeux avec au moins un crédit. Sur 923 niveaux, 122 arrêts et 655 non atteints. 55 capacités appelées sur 443, dont 41 sur le chemin de décision, 3 en prévision et 11 au retour. Les 28 cohérences sont déclenchées, 26 disposent d’un geste exécuté et 25 d’un verdict actif. C12 et C25 restent passives. C18 reste indécise.

**Effet sur les gestes.** 53 arbitrages de sondes, 8 reclassements sur les trajectoires actives, 7 premières divergences à préfixe commun. GARE L1, SELE L1, EVAS L3, CAVA L2 et PRSM L1 restent sans effet au premier geste différent. Sur GLOB L1, une réaction locale est perdue. Sur RECR L1, une réaction locale est obtenue. Aucun de ces sept niveaux n’est gagné.

**Couverture.** 767 329 apparitions de composantes sont représentées, avec répétitions. 247 868 n’ont pas de rapprochement dans les cinq schémas visuels. 4 122 populations ont été différées pour l’appariement. Au moins une hypothèse sur 8 620 décisions et dans 134 jeux. Un test exécuté dans 94 jeux. Les chiffres suivants distinguent un indice visuel, une action compatible et un effet mesuré.

| Relation | Jeux avec indice | Appuis | Objections | Indéterminés |
|---|---:|---:|---:|---:|
| Égalité de cardinalité | 120 | — | — | — |
| Décalage commun | 80 | 43 | 675 | 52 |
| Deux signatures identiques | 121 | 53 | 591 | 9 |
| Marque dans un contour | 124 | 264 | 2 779 | 89 |
| Exception de couleur | 104 | 10 | 105 | 0 |
| Station sur le trajet | 2 | — | — | — |
| Station et affichage distant | 2 | 27 | 9 | 0 |
| **Total des tests** | **94** | **397** | **4 159** | **150** |

**Interprétation.** Sur les 4 556 tests tranchés, 8,7 % appuient l’effet positif suggéré. Cela réfute surtout la généralisation « relation visible ⇒ réaction immédiate ». Une objection ne démontre pas qu’un élément est inutile. Elle peut signaler un mauvais geste, une condition manquante ou un autre rôle. Plusieurs tests peuvent partager la même commande.

Les compteurs antérieurs couvrent 4 297 tests, dont 188 où le dernier verdict connu vient d’un niveau précédent (21 jeux). Sur les 4 093 tests avec majorité antérieure non nulle et verdict exploitable, la majorité historique aurait anticipé 3 893 verdicts contre 3 785 en prédisant toujours une objection. Calcul rétrospectif à partir des compteurs disponibles avant le geste. Le pilote utilise un score de priorité. Il ne décide pas avec cette règle majoritaire.

Sur LS19 et LS20, 27 contacts sur 36 modifient l’affichage distant. Neuf réduisent le nombre d’attributs en désaccord avec la cible, cinq dans LS19 et quatre dans LS20. Cet écart ne tient compte que de la forme et de la couleur lisibles. Le mécanisme de routage existant aurait suivi les mêmes trajets.


## Contrôle indépendant du décalage commun

La [relecture native](AN204-replay.json) couvre 66 trajectoires de 52 jeux depuis L1. Elle inclut les trois variantes de chaque jeu où l’arbitrage a changé une commande et la variante active des 48 jeux où une prédiction avec témoin a été testée, ainsi que les deux jeux avec réduction de l’écart au motif. Les identifiants des masques sont lus dans le ticket antérieur au geste. Le contrôle recalcule l’effet à partir des images natives sans appeler le juge du graphe. Il vérifie que le geste est dans le masque source et que le partenaire et le témoin partagent la forme et la couleur.

| Masques modifiés après le geste | Tests |
|---|---:|
| Partenaire seul | 43 |
| Témoin seul | 0 |
| Les deux | 27 |
| Aucun | 675 |
| Hors comparaison, dont les transitions de niveau | 25 |

Les 43 appuis concernent RSRV (18), THER (5), LOGI, COMB, RLAI et ISOS (4 chacun), TEQU et VALV (2 chacun). Les cinq jeux comptant le plus de tests n’en donnent aucun. **La relation paraît utile pour localiser certaines réactions, mais elle prédit mal leur survenue.** Le témoin est un autre membre de la population selon l’ordre d’observation. Il n’est pas randomisé. Les tests ne sont pas indépendants et plusieurs peuvent provenir du même geste. Ces données ne prouvent ni une loi universelle ni un effet causal du geste.

## AN193–195 · Audit et périmètre

Les décisions natives STCK L1 au geste 2, GARE L1 au geste 3 et GLOB L1 au geste 2 ont servi de points de départ. AN192 y classait respectivement 2, 3 et 4 sondes possibles à l’aide d’analogies de méthodes. Les tickets ne représentaient pas de partenaire précis dont le masque aurait dû réagir. LS19 L4 proposait déjà un détour au premier geste. La reconnaissance d'un chemin n’établissait pas en quoi une station devait aider à satisfaire le but.

| Élément existant | Réemploi et frontière |
|---|---|
| `logos-engine/v6-native-observer.ts` | Composantes, masques, signatures, boîtes et ambiguïté d’identité. Une composante monochrome peut n’être qu’une partie d’objet. |
| `gsa/expectation-space.mjs` et `expectations.mjs` | Les règles spatiales détaillées existantes examinent un sous-ensemble de dix composantes. Le nouveau graphe parcourt en parallèle toutes les entités de Logos avant de classer les commandes. |
| `sic/relation-hypotheses.ts`, `public-role-candidates.ts`, `visible-relations.ts` | Les questions de cohérence, les rôles de sortie et les retours de mouvement existent déjà. Le nouveau traitement garde leurs distinctions observation, rôle candidat et effet. Le pilote ne délègue aucune décision à SIC. |
| `gsa/meaning.mjs`, `knowledge-tree.mjs` | Les sondes autorisées et le transfert AN192 restent disponibles. Leurs votes et ceux du modèle sémantique sont enregistrés séparément. |
| `gsa/reachable.mjs` | Réemploi des chemins, des événements de contact et du lecteur de motif distant. Le nouveau graphe mesure l’écart à ce motif, sans proposer de nouveaux trajets à cette étape. |

## AN196–201 · Ce qui existe avant l'image

Les types, leurs parents et les sept schémas sont déclarés dans [world-schema.mjs](../../../../../src/gsa/world-schema.mjs). Les opérateurs d’observation et de rapprochement vivent dans [semantic-world.mjs](../../../../../src/gsa/semantic-world.mjs). Le vocabulaire décrit des entités, rôles, relations, événements et résultats. Un événement attendu relie plusieurs rôles aux mêmes composantes observées. Le rôle demeure attaché à l’hypothèse, avec une explication concurrente. Il n’écrase pas le type perçu.

| Fait ou indice | Lecture proposée | Retour discriminant ou lacune |
|---|---|---|
| Deux populations de même taille | Participants et destinations possibles | L’affectation reste ouverte. L’occupation n’est pas encore vérifiée. |
| Même décalage pour tous les membres | Correspondance élément par élément | Le masque du partenaire change et celui d’un autre membre reste stable. |
| Deux signatures identiques | Exemplaires couplés | Réaction du second masque après action sur le premier. |
| Marque dans un contour rectangulaire fermé | Marque et contenant | Réaction du contour. |
| Forme répétée avec une seule couleur exceptionnelle | Exception et groupe | Réaction d’au moins un membre du groupe. |
| Site sur un trajet vers une destination | Instrument possible du but | La nécessité du passage reste ouverte. |
| Motif distant comparable à la cible | Instrument et indicateur | Forme ou couleur modifiée après contact réel, cible inchangée. |

**Exemple de correspondance.** Pour deux ensembles A et B de même taille, l’hypothèse d’affectation reste indéterminée tant qu’il manque un critère. Si un vecteur d existe tel que les positions des boîtes de B soient exactement celles de A translatées de d, chaque membre de A obtient un partenaire candidat distinct. Un autre membre de B sert de témoin. Un changement du témoin rend la mesure ambiguë. Le rapprochement peut provenir d’une répétition décorative. Il ne constitue pas une preuve que B est un ensemble de destinations.

## AN202–204 · Révision et limites

L’état du graphe est reconstruit par observation. Les verdicts locaux sont indexés par les signatures et les positions des masques concernés. Les compteurs partagés, attachés au jeu en cours, survivent au passage de niveau sans mémoriser la position dans la clé. Ils distinguent le schéma, la taille relative, la couleur partagée ou différente et le nombre de partenaires (un ou plusieurs). La trace conserve le geste, le contexte et les votes avant le retour. Aucune transmission de ces nouveaux compteurs d’un jeu à l’autre à ce stade.

Le score de priorité ajoute à l’arbitrage AN192 une préférence pour les tests ciblés, un bonus pour la présence d’un témoin et le solde (appuis − objections) / (appuis + objections + 2). Une réfutation locale pénalise le lien. Une transition de niveau ou une mesure ambiguë ne renforce aucun rôle. La confiance lissée (appuis + 1) / (appuis + objections + 2) est descriptive. La dépendance entre observations répétées limite son interprétation probabiliste.

**Bornes.** Les grandes surfaces au-delà du tiers de l’image restent des nœuds, mais sont exclues des principaux regroupements. Si plus de douze populations ont le même effectif, l’appariement entre ces populations est différé. Le calcul compare les signatures et les positions, sans énumération des permutations. L’identité physique sous occultation reste incertaine. Un changement dans une ancienne empreinte peut traduire un déplacement, un effacement ou une superposition. Le modèle ne reconnaît pas encore la loi qui distingue ces cas.


## Reproduction et reprise

Sous Node 24 depuis la racine, la vérification hors ligne lit les archives Git, reconstruit les banques de référence et recompte les décisions et votes. La relecture physique requiert aussi les moteurs natifs du dépôt.

```powershell
$lab='docs/diagnostics/gsr-algebra/cooperation/integration'
node --test "$lab/an204.test.mjs" "$lab/an192.test.mjs"
node "$lab/an96-verify.mjs" AN204
node "$lab/an96-view.mjs" AN204.html AN204
node "$lab/i1-evidence.mjs" unpack "$env:TEMP/an204-check" "$lab/AN204-native.br"
node "$lab/an204-replay.mjs" "$env:TEMP/an204-check" "$env:TEMP"
```

Les 128 tests ont réussi, ainsi que TypeScript et le contrôle de continuité sur 35 journaux historiques distincts. Les essais synthétiques vérifient le changement de position, de forme et de couleur, l’ambiguïté d’un appariement, la contradiction, la perte d’un encadrement et le changement de niveau.

La branche de travail reste `feat/gsa-world-models`. Aucun déploiement et aucune fusion sur main. Ce banc expérimental s’active par le mode de campagne AN204. Le joueur du site est inchangé.


## Réévaluation avant AN205

**Priorité à la discrimination des rôles.** Pour une même composante, comparer au moins « élément manipulable », « indicateur », « destination » et « décor ». Expliciter pour chaque rôle l’action possible, la condition qui manque, la région qui devrait changer et ce qui invaliderait la lecture. Choisir ensuite une expérience qui départage deux rôles plutôt que de simplement rechercher une réaction. La présence d’une relation visuelle peut justifier une question même quand le contact n’est pas le bon essai.

- AN205–207. Générer et hiérarchiser ces questions à partir des 247 868 apparitions sans rapprochement ou des appariements sans test. Distinguer les composantes regroupables d’un objet physique des marques décoratives.
- AN208–210. Utiliser la temporalité pour séparer ce qui commande de ce qui indique, en tenant compte des changements collectifs et des effets retardés.
- AN211–213. Rechercher les conditions de réalisation des rôles et éprouver l’hypothèse d’occupation pour les affectations candidates.
- AN214–216. Comparer les modèles concurrents avec des témoins négatifs, mesurer la diminution des faux appuis, le changement des gestes, des gains et des pertes sur 137 jeux.

Ne pas attribuer une victoire à la présence d’un modèle sur son chemin. Conserver la comparaison à budget identique, le jeu entier hors des sources de ses analogies externes et une variante où les nouvelles prévisions restent sans influence.
