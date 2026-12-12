# Prismes · Le rôle d’un lecteur survit-il à une mauvaise mesure ?

**Résultat local.** Le premier test conserve une information pendant un geste et ne change aucune décision. Le deuxième en limite l’emploi aux circonstances qui l’avaient justifiée. Sur le même écran à A24, le lecteur droit prend alors la place du gauche. La famille isolée termine les six niveaux en **28 gestes au lieu de 29**.

[Lecture interactive](Inner-Voice.html) · [Reçu des dix passages](preuves.json) · [Banc](banc.mjs) · [Contrôleur](revision.mjs) · [Assertions](test.mjs)

## Ce qui s’est passé

| Geste | Ce que montre l’observation | Ce qu’Inner Voice en fait dans la variante à 28 gestes |
| --- | --- | --- |
| A13 | Un lecteur sépare deux connexions et fournit une mesure. | Le mécanisme existant enregistre sa forme. |
| A17 | La forme est reconnue. Les lecteurs visent deux sources différentes après le geste. Aucune mesure n’est attribuable. | Le contrôleur lit le rappel cité par l’explication et conserve une préférence liée à la séparation seule. La liste des mesures demeure vide. |
| A18 | Au départ, les lecteurs visaient déjà des sources distinctes. | Cette nouvelle mesure manquée ne pouvait pas tester une séparation. Le rappel est conservé. |
| A19 | La source droite donne un losange. | Ce fait appartient à la source droite. |
| A20 | Les deux lecteurs partent ensemble et restent ensemble. Une mesure est déjà connue. | La règle « cette forme sépare toujours » rencontre un contre-exemple. La priorité limitée aux moments sans mesure acquise reste possible. |
| A21 à A23 | La source gauche donne elle aussi un losange. Deux réponses sont acceptées. | Les deux provenances restent distinctes. Les faits locaux disparaissent au changement de niveau. |
| A24 | Les lecteurs visent ensemble la source droite. Il n’y a encore aucune mesure au niveau 6. | La préférence fondée sur A17 départage les lecteurs. Le droit sépare les connexions. Le symbole reste sans attribution. |

Dans la référence, la gauche ne sépare rien à A24. La droite obtient la séparation à A25. Avec la révision, le lecteur droit la produit dès A24. L’économie porte sur l’accès. La première mesure du niveau reste à faire. Après la divergence, chaque numéro d’action appartient à sa propre session.

## Dix passages sur le même backend

| Variante | Première modification de mémoire | Premier geste différent | Gestes L5 / L6 | Total |
| --- | --- | --- | --- | --- |
| Référence | — | — | 7 / 6 | 29 |
| Questions sans application | — | — | 7 / 6 | 29 |
| IV-01 · Révision ponctuelle | A17 | — | 7 / 6 | 29 |
| IV-01 sans preuve de séparation | — | — | 7 / 6 | 29 |
| IV-01 sans phrases du dialogue | A17 | — | 7 / 6 | 29 |
| IV-02 · Règle large | A17 | — | 7 / 6 | 29 |
| IV-02 · Portée initiale | A17 | A24 | 7 / 5 | **28** |
| IV-02 sans preuve de séparation | — | — | 7 / 6 | 29 |
| IV-02 sans phrases du dialogue | A17 | A24 | 7 / 5 | **28** |
| IV-02 sans lien de preuve de l’explication | — | — | 7 / 6 | 29 |

Chaque passage part du premier niveau avec sa propre mémoire et termine sur un crédit du jeu pour chacun des six niveaux. Les quatre premiers niveaux coûtent chacun quatre gestes. Il s’agit de dix conditions déterministes sur la même tâche. Aucune estimation de fréquence de succès sur d’autres problèmes ne peut en être tirée.

## Pourquoi attribuer le choix à la révision ?

- **Avant les essais.** [IV-01](https://github.com/yannick-fontan-1981/sra-playground/commit/077c49c5b170dc1622a7a26cd197d62769b6090e) précède la première intervention. [IV-02](https://github.com/yannick-fontan-1981/sra-playground/blob/827044c2922e6c27b487e76316c484df84e76141/docs/diagnostics/inner-voice/PORTEE.md) suit l’échec initial et précède la comparaison de portée. Le retrait du lien explicatif a été ajouté après le premier résultat d’IV-02 comme contrôle exploratoire.
- **Même départ.** Les commandes, observations publiques avant et après, sources, valeurs et verdicts de la référence concordent avec les 29 gestes de [la session native d’origine](../sic-bca-experiment/preuves/all.json), hors identifiant de session. Les commandes sont proposées en direct par la famille. Le reçu sert à la vérification et donne les plafonds initiaux.
- **Même décision jusqu’à A23.** Les deux essais présentent la même grille pixel par pixel et le même budget restant avant chacun des 24 premiers gestes. Les textes ordinaires sont identiques jusqu’à A23 inclus.
- **Retrait au moment du choix.** À A24, une copie de l’état courant privée du seul rappel de séparation propose le lecteur gauche. La copie garde toutes ses autres données et le même budget. Seule la commande du passage évalué est envoyée au jeu. Le lien **Used at A24** dans la relecture d’A17 s’appuie sur ce contrôle.
- **Rôle des explications.** Le banc lit les faits de `resolutionExplanation.choice` et le lien de `primaryEvidence`. Le retrait de ce dernier pour le seul contrôleur l’empêche de préserver le rappel. Le mécanisme ordinaire garde ses données. Le lien est rendu nécessaire par le contrat du prototype. L’essai n’établit aucune nécessité cognitive de la langue anglaise. Le mode silencieux coupe uniquement la formulation supplémentaire. Les textes ordinaires restent produits.
- **Incertitude.** Les essais construits refusent notamment les lecteurs ambigus, le changement de contexte, les provenances inversées et la confusion de deux sources de même valeur. Une vraie contradiction dans la portée étroite retire la préférence même si la mesure réussit. Cette dernière condition est testée sur une entrée construite.

## Limites de l’expérience

La famille [measure-and-match](../../../src/sic/measure-and-match.ts) fonctionne ici avec le backend de Prismes et ses observations publiques. Le banc intervient dans sa copie de mémoire par `restore`. Il ne fait tourner ni les autres familles ni leur arbitrage. Les préférences, la condition de départ sans mesure et la reconnaissance de forme existaient déjà. Le nouvel apport porte sur la révision et le maintien de cette préférence. Ni le traitement des images, ni la solution, ni les paramètres du jeu n’ont été modifiés.

La formulation de la règle tient compte d’un jeu connu. Le surcoût dans le moteur complet, les effets sur la continuité, le transfert aveugle, l’utilité pour un nouveau lecteur et l’acquisition automatique de la règle restent inconnus. Aucun nouveau rejeu global du corpus. La version hébergée de référence reste celle documentée par [la livraison BCA](https://github.com/yannick-fontan-1981/sra-playground/blob/e25949f24133052bc1c7e2c659191b28da39748e/docs/diagnostics/sic-bca-experiment/LIVRAISON.md).

## Reproduire depuis la racine avec Node 24

```bash
node docs/diagnostics/inner-voice/test.mjs
node docs/diagnostics/inner-voice/lecture.mjs
```

Le premier contrôle compare les dix passages et le reçu enregistré. Le second reconstruit les vues et vérifie le fichier autonome. L’option explicite `--ecrire` actualise leurs sorties respectives pour une nouvelle expérience. Conserver les anciennes preuves lors d’un changement de version.

Pour le contrôle facultatif des vues avec Playwright Python et Chromium, lancer `python3 -B docs/diagnostics/inner-voice/test-lecture.py`. La variable `CHROMIUM_PATH` permet de désigner un exécutable installé. Chromium 141 a vérifié les 114 états avant et après des deux parcours à chacune des largeurs 390 et 1 240 pixels, la navigation A17 vers A24 et le changement de version. Ce contrôle vise le fichier autonome. L’intégration au panneau ordinaire reste prévue en IV-04.
