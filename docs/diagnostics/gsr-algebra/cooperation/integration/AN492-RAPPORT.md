# AN481–492 · Qui agit et quel état invisible prévoir ?

**Résultats.** Dans le banc natif sans SIC, l’exploration guidée par les réponses passe quatre premiers niveaux en huit gestes au maximum, contre trois pour la répétition du plan AN480. Le passage supplémentaire est COMB. La première direction inexplorée suffit aussi à l’expliquer. Les horloges améliorent la prévision de changements ambigus dans dix jeux, sans gain de niveau démontré. Le joueur livré reste inchangé.

[Protocole](AN481-PLAN.md) ouvert sur `8a520d5`. Les données d’AN469–480 sont réutilisées. Les 137 jeux comprennent 102 jeux de développement et 35 réservés, déjà connus des bancs antérieurs. Au niveau 5, HANO est limité à quatre niveaux, PRSM, RLAI et RSRV refusent le départ direct. Les 133 autres comprennent 32 réservés. Les compteurs de déplacements, changements d’observation et passages sont distincts.

## AN481–483 · Identifier l’acteur

[Modèles](AN481.json) et [détail des résultats](AN486-scores.json). Le [module de rôles](../../../../../src/gsa/actor-response.mjs) réutilise les composantes et programmes AN472. Il ajoute les dégagements dans plusieurs directions, les alignements et répétitions de tailles. Deux arbres induits avec `applicability.mjs` apprennent séparément quelle composante répond à une commande et quelle expression produit l’amplitude. Ajustement sur 204 scènes sources AN469, exclusion de la famille cible et vérification d’absence de recouvrement d’image. Une nomination par commande. Les branches N1 sont reprises à l’identique et les branches N5 sont de nouveaux départs natifs. Les scores portent sur les commandes échantillonnées, clics inclus.

Un rôle est sensible si son déplacement est non nul et diffère de celui du même rôle sous une autre commande. Deux composantes toujours déplacées ensemble restent ambiguës. Ce critère ne distingue pas toujours l’acteur d’un passager. Une perte de forme ou de couleur peut rompre le suivi.

| Départ | Commandes | Rôle sensible AN480 → nouveau | Déplacement exact AN480 → nouveau | Faux mouvements AN480 → nouveau |
|---|---:|---:|---:|---:|
| N1, 137 jeux | 878 | 34 → 42 | 8 → 2 | 311 → 747 |
| Dont 35 réservés | 198 | 10 → 10 | 3 → 0 | 76 → 179 |
| N5, 133 jeux | 863 | 31 → 40 | 4 → 4 | 361 → 736 |
| Dont 32 réservés | 187 | 10 → 10 | 2 → 1 | 93 → 169 |

Le nouveau classement propose beaucoup plus souvent un rôle. Le gain brut hors calibration disparaît sur les réserves. Sur les clics, il trouve 10 puis 2 rôles sensibles contre zéro pour AN480. Sur les deux départs réunis, un seul de ces succès concerne la réserve. Avec le même deuxième geste qu’AN480, remplacer son premier choix par ce classement perd les trois passages du N1. Aucun passage en deux gestes au N5.

## AN484–486 · Apprendre la transformation sur deux interventions

Les commandes 1 et 3 sont essayées séparément au même départ. Les 2 et 4 restent à prédire. Pour chaque rôle, le moteur cherche une rotation et un changement d’échelle compatibles avec les vecteurs observés. La loi est de la forme (x, y) ↦ (ax − by, bx + ay). Une dérive commune, une perte de suivi, des coefficients contradictoires ou une sortie de cadre font rejeter la proposition. Une seule réponse mobile laisse une hypothèse plus fragile. Les groupes solidaires sont signalés. Le banc en partie continue refuse les réponses solidaires.

[Contrôles supplémentaires](AN492.json). Chaque case compte les déplacements spécifiques exacts. Les abstentions restent dans le dénominateur. L’inversion simple prend la première composante qui a bougé dans la direction opposée et inverse son vecteur.

| Commandes tenues à l’écart | Nouveau à froid | Inversion simple | Après deux essais |
|---|---:|---:|---:|
| N1, 180 | 0 | 27 | **34** |
| Dont réserve, 40 | 0 | 5 | **8** |
| N5, 180 | 2 | 26 | **37** |
| Dont réserve, 40 | 0 | 5 | **9** |

Sur la réserve N5, 18 propositions, 9 réussites et 7 faux mouvements contre 5 faux mouvements pour l’inversion simple. Le résultat combine un apprentissage transféré et deux mesures locales. La capacité à choisir le bon acteur avant toute expérience reste ouverte.

## AN487–489 · Inventer des modèles temporels concurrents

[Captures](AN487.json) sur 822 séquences et 13 104 actions. Pour chaque jeu, deux commandes initialement silencieuses sont préférées quand elles existent. Les observations comprennent image finale, commandes, niveau, compteur et statut. La variable prédite vaut 1 si cette observation change au prochain geste. Les animations intermédiaires et l’état privé restent hors de la mesure.

Le [générateur](../../../../../src/gsa/phase-invention.mjs) ajuste un automate par commande sur les répétitions, en énumérant la longueur d’un début transitoire et celle d’une boucle. Il faut au moins deux répétitions complètes. Parmi les solutions exactes, il retient la plus courte. Deux ordres mixtes départagent les horloges qui comptent le temps total, les occurrences de la commande, les répétitions consécutives ou leur parité, avec retour possible à la simple table observation–commande.

Exemples de [lois reconstruites](AN489.json) : G50T donne la boucle `01`, KATA `01111` et CN04 comme M0R0 `0101010`. Le moteur a trouvé ces mots et leurs périodes dans une grammaire fournie. Il ne connaît pas la variable interne qui les produit.

Deux autres ordres mixtes non utilisés pour choisir le modèle donnent 134/142 prédictions justes sur les cas ambigus contre 76 pour la table ajustée sur les répétitions seules. Les neuf jeux concernés sont tous dans le développement. Ces premiers résultats ont motivé un contrôle plus exigeant.

## AN490 · Prévision prospective à données égales

[Essai long](AN490.json) sur une séquence équilibrée de 32 gestes et son ordre inverse. Les deux modèles disposent des deux suites constantes et des deux suites de calibration. Avant chaque appel natif, le moteur prédit le changement, sans mettre à jour les règles. Sur 8 670 actions, 7 849 préfixes restent après élimination des répétitions. Le classement rétrospectif « ambigu » indique que l’on a observé les deux réponses binaires pour la même observation publique et la même commande. Il sert uniquement au décompte.

| Cas | Table publique | Horloge choisie localement | Choix d’horloge transféré hors famille |
|---|---:|---:|---:|
| Ensemble, 7 849 | 7 664 | **7 715** | 7 625 |
| Au-delà du geste 16, 4 312 | 4 201 | **4 226** | 4 172 |
| Ambigus, 308 | 176 | **274** | 277 |
| Réserve, 1 973 | 1 973 | 1 973 | 1 973 |

Le transfert concerne le type de compteur. Les périodes restent ajustées localement. Les 308 cas ambigus viennent de dix jeux de trois familles, aucun sur la réserve. Le gain local de 51 se décompose en +98 sur les cas ambigus et −47 ailleurs. L’intervalle descriptif par famille sur 2 000 tirages est [−50, +216]. Les régressions nettes du modèle choisi concernent DC22 (−7), LS19 (−3), SC25 (−1), SS03 (−13), SS04 (−12) et WA30 (−16). Le choix transféré perd 39 prédictions au total. La généralisation reste ouverte.

## AN491–492 · Le modèle change-t-il les décisions ?

[Parties natives](AN491.json) et [effets par jeu](AN492.json). Quatre branches au premier niveau, avec un plafond de huit gestes par branche et arrêt au changement de niveau. Comparer les politiques à l’intérieur de chaque paire.

* **Acteurs.** Le témoin répète le plan de deux commandes AN480. La variante commence à l’identique puis essaie une direction encore inexplorée si deux réactions observées en partie permettent de prévoir le déplacement d’un rôle non solidaire. Les observations proviennent ici de positions successives. Cette approximation est moins contrôlée que les interventions au même départ d’AN486. Dix jeux changent de trajectoire. GRAV, ONDE et REGN passent dans les deux branches. COMB s’ajoute dans la variante. Aucun passage perdu.
* **Horloges.** Avec les mêmes quatre séquences préalables d’AN487 et les deux mêmes commandes, la table et le modèle choisi privilégient une réaction prévue et alternent à égalité. Sept trajectoires changent, 297 changements observables contre 298. Les deux passent uniquement REGN. Ces essais utilisent une calibration préalable et ne sont pas comparables à l’ouverture sans historique.

[Contre-épreuve](AN492-counterfactual.json) sur les dix premières divergences des acteurs. Le banc remplace la première commande divergente par chaque entrée échantillonnée puis rejoue la suite à l’identique. Quatre déplacements prévus sur dix sont exacts. Sur COMB (confirmation), la suite 4, 1, 2, 1 conduit du niveau 1 au niveau 2. Seule l’entrée 2 sur huit au troisième geste permet ce passage. Le déplacement prévu est (−10, 0), la mesure (20, 0). La première direction inexplorée aurait aussi donné 2. On établit l’effet de la commande sur ce parcours, sans établir la nécessité du calcul de rôle. Ce gain est relatif au témoin de ce banc, sans revendication de première historique.

## Reprise

Depuis ce répertoire, Node 24 sans option d’écriture vérifie les reçus. Les captures et les décisions ont été rejouées. Les 365 tests du répertoire passent. La collision de nom avec le module historique d’investigation a été corrigée dans `d896684`. Le fichier historique est identique à celui d’AN480. Le nouveau choix est isolé dans [phase-choice.mjs](../../../../../src/gsa/phase-choice.mjs).

```text
node an481.mjs
node an486.mjs
node an486.mjs --fifth
node an486-scores.mjs
node an487.mjs
node an489.mjs
node an490.mjs
node an491.mjs
node an492.mjs
node an492-counterfactual.mjs
node --test --test-concurrency=2 "*.test.mjs"
```

> Reprendre feat/gsa-world-models après vérification des AGENTS.md et de la tête distante. Lire AN492-RAPPORT.md. AN493–495, séparer acteur, passager et changement d’apparence avec des interventions au même départ et comparer systématiquement à la première commande inexplorée. AN496–498, apprendre quand renoncer à une prédiction de mouvement et améliorer les clics. AN499–501, inventer les conditions de validité des horloges, rechercher des ambiguïtés hors des trois familles et prédire la nature du prochain effet. AN502–504, mesurer si le modèle sait différer une action pour atteindre un objectif natif, face à une exploration de même coût sur les 137 jeux. Préserver les échecs, les témoins et les branches sans SIC. Aucune règle par jeu, fusion sur main ou publication du site.
