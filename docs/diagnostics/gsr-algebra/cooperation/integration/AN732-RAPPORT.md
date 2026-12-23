# AN728–732 · Inventer une distinction et savoir la retirer

**Bilan.** Six passages contre cinq sur les 138 premiers niveaux au banc à froid. Sur TICT, la distinction apprise en cours de partie contribue au passage. Avec les nouvelles préférences étrangères, RLAI passe et GRAV régresse. Avec la seule révision locale ajoutée à AN704, TICT passe sans perte. Aucun niveau inédit par rapport aux 22 succès historiques du protocole AN718. HDDM reste ouvert.

[Plan préalable](AN728-PLAN.md) · [Apprentissage](AN729.json) · [Expériences symboliques](AN730.json) · [Mesures natives par jeu](AN732.json) · [Retraits](AN732-controls.json) · [Réplication](AN732-controls-alt.json).

## AN728–729 · Où manque-t-il un concept ?

Les [mesures](../../../../../src/gsa/concept-measures.mjs) représentent la géométrie relative à la dernière action, les objets connexes, les variations et les tentatives antérieures. Les 5 779 gestes de développement retrouvent les 1 070 exemples AN725 à l'identique après retrait des mesures. Aucun nom, couleur absolue, coordonnée absolue ou résultat futur n'entre dans les seuils.

Le [générateur](../../../../../src/gsa/concept-invention.mjs) isole des paires de succès et échecs de même description AN726. Il fabrique des comparaisons entre quantités ou avec un seuil observé. Une valeur manquante suspend le vote. Il choisit la distinction séparant le plus de contradictions restantes. Sur le corpus, il sélectionne quatre seuils, deux sur l’écart horizontal entre pointages et deux sur le nombre de cases modifiées bordées par une autre couleur dans la direction envisagée. Sur 57 paires contradictoires, 35 restent confondues. Le minimum empirique d'erreurs d'un verdict déterministe par description passe de 22 à 17. Cette réduction descriptive utilise les étiquettes du corpus entier. Aucun de ces quatre seuils globaux n'est transmis directement au jeu testé.

Une seconde induction compare les gestes finaux gagnants et perdants de même modalité depuis le même préfixe public. Les familles pèsent autant et au moins deux doivent soutenir une préférence. La règle suivante tente de départager les paires encore à égalité. On reconstruit la bibliothèque en retirant la famille cible.

| Classement hors famille | Correct | Inversé | Égalité | Moyenne par famille, égalité à ½ |
|---|---:|---:|---:|---:|
| Directions | 30 | 13 | 39 | 65,6 % |
| Pointages | 78 | 28 | 26 | 62,4 % |

La [première passe sans unités](AN729-untyped.json) obtenait 52,9 % et 75,1 %. Elle pouvait comparer une distance et un nombre de copies. La version typée, retenue avant les parties, perd donc sur le pointage. Les paires d'une procédure ne sont pas des expériences indépendantes. Appliquer à des gestes préparatoires les préférences d'un dernier geste reste une hypothèse fragile.

## AN730 · Réviser une relation supposée

AN727 épuisait les renommages injectifs avant d'admettre qu'un effet puisse devoir se répéter. La [nouvelle recherche](../../../../../src/gsa/partition-repairs.mjs) inventorie les motifs d'égalité sur les délais de la mémoire AN722. Par exemple deux effets distincts suivis d'un retour au premier ont la même forme quels que soient leurs noms. Elle alterne les formes encore possibles après les réfutations et peut pondérer l'ordre par les formes gagnantes passées. Le générateur des motifs et la règle d'alternance restent écrits à la main.

Sur les 93 anciens tirages, répéter réussit désormais 93 fois en douze essais contre zéro dans AN727. Sur 96 nouveaux tirages, six réaffectations identiques sont exclues. Même générateur et même vocabulaire d'effets, sans garantie de mécanisme inédit. Les cinq sondages locaux et le geste terminal connu sont communs à tous les témoins.

| Nouvelles configurations, douze essais | Ordre libre | AN727 | Alternance | Avec mémoire |
|---|---:|---:|---:|---:|
| But inchangé | 64 | 90 | 90 | 90 |
| But modifié, effets distincts | 58 | 62 | 38 | 58 |
| Répétition exigée | 45 | 0 | 90 | 90 |
| Mélange à l'aveugle, une situation par graine | 53 | 46 | 77 | 77 |

Le mélange comporte 90 situations. Inverser l'ordre des univers conserve 77 passages. Les essais continuent jusqu'au succès pour l'apprentissage cumulatif, y compris après le douzième essai. En ordre direct, l'alternance consomme 482 essais complets, la mémoire 483. Aucun bénéfice global de la mémoire démontré. La réussite finale à 25 essais s'explique par l'énumération.

## AN731–732 · Ce qui pilote effectivement les gestes

Le [contrôleur](../../../../../src/gsa/revise-search.mjs) commence avec une seule prévision de changement visuel par modalité. Quand deux interventions donnent des réponses contradictoires, il cherche l'inégalité qui réduit le mieux l'erreur sur les réponses déjà reçues. Il ne lui accorde du poids qu'après amélioration sur une réponse ultérieure, mesurée avant apprentissage. Une erreur quadratique cumulée supérieure au parent retire la règle pour le reste du niveau. Cette révision locale prédit une réponse visible. Elle n'établit ni le contrôle de la réponse ni la condition suffisante d'une victoire.

[Banc autonome](an731.mjs) sans SIC et sans ouverture payée antérieure. Chaque variante utilise les mêmes propositions AN704, avec 24 gestes maximum, huit par branche, préfixes de reprise payés et relecture native des parcours gagnants avec compteur de niveau. Le témoin AN704 possède déjà des analogies. Les quatre variantes partent de zéro sur les 138 jeux. La série secondaire change sept départs publics, dont HDDM. Les scores et les victoires concordent. Les deux séries ne valent pas 276 jeux indépendants.

| Variante | Passages | Dont 35 hors développement historiques | Gestes par série | Différence contre AN704 |
|---|---:|---:|---:|---|
| AN704 | 5 | 2 | 3 239 | AS66, DICO, GRAV, ONDE, REGN |
| Préférences figées | 5 | 2 | 3 244 | +RLAI, −GRAV |
| Préférences et révision locale | 6 | 3 | 3 227 | +RLAI, +TICT, −GRAV |
| Révision locale seule ajoutée à AN704 | 6 | 3 | 3 238 | +TICT |

Sur la première série complète, 402 distinctions proposées dans 102 jeux, 256 retirées. Sur 1 358 prévisions locales différentes de la prévision parente, erreur quadratique 0,165 contre 0,186. Les bonus locaux concernent des gestes choisis dans 99 jeux. Seuls 39 parcours diffèrent du témoin figé. Les révisions enregistrées chez ce dernier restent en observation sans influencer son classement.

**Contre-épreuves sur les trois jeux où le verdict varie.** Le [script](an732-controls.mjs) reproduit les traces, inverse les égalités de classement au sein des nœuds, neutralise chaque vote séparément et inverse les bonus locaux. Les seuils ci-dessous viennent des observations.

- **TICT.** Deux réponses divergentes suggèrent une partition par aire de zone, au seuil de 30 cases. Une troisième observation la conforte. Le quatrième geste bénéficie d'un bonus de 0,45 et le cinquième termine. Neutraliser cette règle ou inverser son bonus fait échouer la recherche complète. L'ordre inverse des égalités conserve le passage. Sans nouvelles préférences étrangères, le seuil change à 80 et le niveau passe en onze gestes dans l'ordre habituel. La valeur 30 ne constitue donc pas une loi du jeu.
- **RLAI.** Le passage en 18 gestes dépend de la préférence étrangère pour un écart vertical d'au plus deux cases. La variante figée gagne également. Aucune nécessité de la révision locale démontrée ici.
- **GRAV.** La préférence pour reprendre une direction déjà essayée fait perdre le passage dans cet ordre. Neutraliser le premier vote directionnel le rétablit. Le témoin lui-même échoue si on inverse les égalités.

Ces gains décrivent les décisions de recherche avec un budget et un ordre donnés. Aucun gain sur les 923 niveaux du protocole HID n'est revendiqué. Les expériences restent hors du pilote déployé.

## Contre-épreuve exploratoire et reprise

Après les retraits individuels, [protocole complémentaire](AN732-EXPLORATION.md) sur les 138 jeux, deux séries identiques en score. Avec la même révision en ligne, conserver uniquement les votes spatiaux et de déplacement donne 5 passages en 3 230 gestes (GRAV, RLAI, ONDE, REGN, TICT). Conserver uniquement les votes d'usage donne 5 en 3 241 gestes (AS66, DICO, ONDE, REGN, TICT). Retirer une classe entière n'est donc pas une solution générale. Ne pas additionner ces passages. La révision locale seule constitue le meilleur candidat conservateur de ce banc. La tester sur de nouveaux environnements avant toute promotion.

**AN733–740.** Apprendre quand un écart visuel correspond à un effet contrôlable et quand il satisfait une obligation du but. Garder des explications concurrentes pour les réponses silencieuses, spontanées et dépendantes d'un contexte. Faire varier une relation à la fois, choisir la prochaine expérience là où les prédictions divergent. Comparer le veto local sur une préférence étrangère à la révision locale seule. Valider sur des départs différents de ceux étudiés ici. Reprendre le [programme scientifique](APRES-AN720.md).

## Reproduction

Node 24.22.3, PowerShell à la racine de cette révision Git. Les lectures sans écriture comparent les sorties aux reçus. Les deux graines sont exécutées dans des processus distincts. Les 508 tests combinés sont passés. La continuité longue de SIC lancée auparavant est indépendante de ces mesures.

```powershell
$lab = 'docs/diagnostics/gsr-algebra/cooperation/integration'
foreach ($i in 0..2) { node "$lab/an698.mjs" --part=$i --concepts }
node "$lab/an729.mjs" --untyped
node "$lab/an729.mjs"
node "$lab/an730.mjs"
foreach ($mode in @('base','replicate')) {
  $extra = @()
  if ($mode -eq 'replicate') { $extra = @('--replicate') }
  foreach ($i in 0..2) {
    node "$lab/an731.mjs" --part=$i @extra
    node "$lab/an732-types.mjs" --part=$i @extra
  }
  node "$lab/an732-controls.mjs" @extra
}
node "$lab/an732.mjs"
node --test --test-concurrency=2 "$lab/*.test.mjs" tests/gsa-causal-inquiry.test.mjs
```
