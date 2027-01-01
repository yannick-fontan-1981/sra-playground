# U770b · Confirmation sur gestes tiers et limite de l’explication

[Question et méthode](U770-observation.md) · [Preuves passives des onze conditions](evidence/U770b-observation.json.gz) · [Vérificateur](../../scripts/unified/correspondence-observer.mjs) · [Proposition historique](U769-attribution.md#ft09) · [Registre](distillation/registre.md)

**Verdict.** Sur les 40 réussites de développement A+B en natif, la nouvelle lecture ouvre une attente sur six scènes, toutes dans FT09. Trois retours réduisent l’incertitude sur la dynamique. Les 69 prévisions intermédiaires principales concordent. Les six fins de niveau étaient prévues comme satisfaisant les contraintes, sans image finale permettant de les vérifier. Le calcul direct avec les mêmes opérations retrouve ces prévisions et ces révisions. Toutes les commandes proviennent de H. Zéro décision attribuable à l’observateur.

## Ce qui est fourni et ce qui est inféré

Le code fournit la mesure de la grille et des sous-figures, huit alignements, quatre attributs, deux façons de lire une classe et le critère de stabilité. Il propose aussi des hypothèses de propagation et de parcours d’un vocabulaire visible. Le programme ne reçoit ni les valeurs à chercher, ni le sens des marques, ni le classement des effets du pilote.

À la première ouverture, l’induction relève 28 accords sur 32 exemples contre 20 en l’absence de distinction. Deux explications prévoient les mêmes quatre écarts. La première associe les deux marques aux valeurs observées 8 et 9. La seconde associe les marques aux relations d’égalité et de différence avec le centre du dessin. Au niveau suivant les valeurs observables deviennent 9 et 12. La première explication ne peut plus s’appliquer. L’autre retrouve sept désaccords. Les quatre ouvertures suivantes en donnent 14, 11, 12 et 12. Aucun de ces nombres n’est une consigne d’action.

- Au geste 26, la première intervention permet d’écarter un des deux sens de parcours des valeurs. Le nombre de désaccords reste à 11.
- Au geste 42, la prévision locale échoue. Cinq sites changent ensemble, un écart est corrigé et le total passe de 12 à 14. Une méthode qui n’autorise qu’une baisse immédiate risque d’écarter la bonne intervention.
- Au geste 63, deux sites changent ensemble. Une propagation se retrouve sur une autre géométrie. La convention de lecture et la portée d’un geste sont deux inconnues distinctes.

## Contrôles, coûts et refus

Les colonnes de comptage distinguent induction locale et reprise en mémoire, projections avant retour, accords et démentis intermédiaires, retours corrigeant au moins un site, crédits pour lesquels la première prévision ne laissait aucun écart. Une correction partielle peut coexister avec une hausse du nombre d’écarts. Les branches sont le maximum observé par décision. Temps CPU cumulés des appels en ms, latence d’ouverture en µs pour la médiane, le 95ᵉ centile et le maximum. Arêtes et tests sont les débits des compteurs algorithmiques.

| Condition | Créée + reprise | Prévisions | Accords / démentis | Corrections | Fins prévues | Branches | CPU | Ouvertures | Arêtes / tests |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Modèle | 1 + 5 | 75 | 69 / 0 | 61 | 6 | 24 | 453 | 1282 / 3040 / 26434 | 946235 / 22935 |
| Calcul direct | 1 + 5 | 75 | 69 / 0 | 61 | 6 | 24 | 376 | 1232 / 2816 / 5638 | 946235 / 22935 |
| Oubli | 1 + 0 | 4 | 3 / 0 | 3 | 1 | 24 | 468 | 1228 / 2294 / 5714 | 923531 / 22858 |
| Valeur seule | 1 + 0 | 4 | 3 / 0 | 3 | 1 | 24 | 330 | 1224 / 2676 / 4800 | 673931 / 16708 |
| Rapport seul | 1 + 5 | 75 | 69 / 0 | 61 | 6 | 10 | 374 | 1241 / 2189 / 4558 | 696539 / 16767 |
| Sens inversé | 1 + 1 | 11 | 9 / 0 | 3 | 1 | 24 | 469 | 1210 / 2607 / 7040 | 924762 / 22867 |
| Contact seul | 1 + 4 | 42 | 37 / 1 | 33 | 4 | 24 | 468 | 1242 / 2309 / 6251 | 933575 / 22901 |
| Sans échantillons | 1 + 2 | 25 | 22 / 0 | 22 | 3 | 24 | 362 | 1208 / 2291 / 4466 | 927611 / 22883 |
| Sans la marque | 0 + 0 | 0 | 0 / 0 | 0 | 0 | 24 | 481 | 1265 / 2706 / 6524 | 901711 / 25768 |
| Sans retrait d’origine | 2 + 0 | 14 | 13 / 0 | 0 | 0 | 24 | 438 | 1228 / 2537 / 6005 | 926264 / 22899 |
| Sans mode | 0 + 0 | 0 | 0 / 0 | 0 | 0 | 1 | 391 | 1271 / 2597 / 4928 | 336871 / 2803 |

Chaque condition observe 7 075 gestes ordinaires et respecte trois annulations. 270 débuts de niveau plus trois reprises. Sur les 273 examens du modèle, 83 menus sans clic, 168 sans les deux échelles requises, un cas de grilles ambiguës, un sans correspondance spatiale, onze sans règle solide, deux hors plafond de lectures et un sans différence à résoudre. Au total 136 consultations, 984 colonnes statistiques, 22 700 couples exemple–réponse, 18 hypothèses cohérentes avant arbitrage. Le résultat ne mesure pas une couverture des 900 formes.

Le regroupement sans vérification de l’origine prévoit 13 effets intermédiaires correctement **sans jamais corriger un seul de ses écarts supposés**. Une activation sur SS07 au geste 128 est hors de sa portée mesurable. Inverser la convention du modèle laisse intactes les prévisions physiques du deuxième niveau mais réfute son anticipation de satisfaction au crédit. Le rapport seul fait aussi bien que le modèle ici et demande moins de branches. L’utilité de conserver les deux explications exige une épreuve où la valeur absolue est pertinente.

La campagne inclut un rejeu de H et onze lectures par trace, 42,73 s écoulées, 46,50 s CPU, pic du processus 671 Mio. L’observateur complet dépense 438 des 453 ms CPU sur les 39 départs sans proposition. Le premier appel inclut la construction éventuelle de l’index partagé. Le temps au 95ᵉ centile par ouverture dépasse 2 ms, capteurs compris. Cette comparaison unique ne permet aucune conclusion de vitesse. Pas d’apprentissage durable entre jeux.

## Reproduction

Calcul gelé `72e398918afd051551be399a0497b1f6701e93f1`, Node 24.22.1. La commande de génération figure [dans le protocole](U770-observation.md). Les temps de la nouvelle exécution peuvent différer. Contrôle des pièces distribuées et des huit essais de mécanisme plus trois de rapprochement ci-dessous.

```sh
node scripts/unified/correspondence-observer.mjs verify docs/unified/evidence/U770b-observation.json.gz
node --test tests/unified/common-relative-samples.test.mjs tests/unified/common-reference-observer.test.mjs
```

Les réussites H restent inchangées. La remontée proposée consiste à apprendre sur une relation au repère et à vérifier la stabilité en retirant chaque exemple indépendant. La descente passive vers la lecture des cinq autres niveaux est observée. Le prochain test doit retirer les commandes tierces et composer des changements couplés en concurrence avec les autres interprétations. Aucun gain autonome ou indépendant établi à ce stade.
