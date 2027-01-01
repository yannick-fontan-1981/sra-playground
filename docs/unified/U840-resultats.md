# U840b · M5 suspend une composition dont les conditions sont déjà réunies

[Protocole](U840-protocole.md) · [Source 60a3e804f](https://github.com/yannick-fontan-1981/sra-playground/commit/60a3e804f1fd2cee6c4921b68592f9120e41e1c5) · [Examen](../../scripts/unified/outlook-results.mjs) · [Archive](evidence/U840b-native.json.gz)

**Sur les 40 départs, M seul conserve les 3 877 commandes de U837, 15 jeux et 112 niveaux.** Les deux mesures portent sur la même version de G hors réemploi de U839, sans R. Le filtre diminue le coût de préparation sur les occasions vues. Il ne procure aucun niveau supplémentaire dans la configuration protégée. Ce résultat de développement ne permet pas de conclure à un progrès à l’aveugle.

## Où il est utile de différer le calcul

Le filtre examine les obligations touchées par le dernier résultat partiel. Il exige que toutes les conditions d’au moins une réalisation aient un appui local compatible dans le stock commun. S’il suspend, le décideur ordinaire reste responsable de la suite. Il n’y a aucune garantie de solution. Toute réception peut conduire à rouvrir la question.

Sur 23 appels dans sept jeux, **11 suspensions** ont le même début de consultation que le calcul complet passif. Les 77 requêtes non poursuivies y conduisaient dix fois à l’emploi des entrées directes et une fois à l’absence de composition. Il n’y a aucune perte sur ces 11 cas.

| Départ | Appels | Gestes de suspension depuis le départ | Issue du calcul complet dans ces cas |
|---|---:|---|---|
| SS04 | 2 | — | — |
| SS05 | 5 | 351, 371 | Entrées directes |
| SS06 | 8 | 34, 35, 41, 43, 44, 45 | Entrées directes, sauf au 41 où la composition échoue |
| SS07 | 1 | — | — |
| SS08 | 4 | 1, 76 | Entrées directes |
| SS09 | 1 | 15 | Entrées directes |
| SS10 | 2 | — | — |

**Contre-exemple décisif au geste 7 de SS10.** Une réalisation locale ne suffit pas à l’ensemble des obligations. La variante partial s’arrête, puis le moteur n’a aucun geste. En laissant quatre demandes de plus se former, pour 3 077 transitions supplémentaires de préparation face au passif, le moteur compose le moyen et exécute la commande 1. Les trois crédits qui suivent dépendent de cette première rupture. Compter un seul déblocage. À cet appel le filtre a lui-même demandé 19 vérifications d’indices, l’ensemble de la construction 9 branches, 7 375 transitions préparatoires et 6 requêtes. La recherche entière de ce tour compte 5 975 développements et 83 925 transitions.

## Coût et causalité

| Variante | Jeux | Niveaux | Gestes | Suspensions | Préparation | Requêtes | Gains | Pertes | Trajets égaux au modèle /40 | Branches max |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| model | 15 | 112 | 3877 | 11 | 87126 | 56 | 0 | 0 | 40 | 29 |
| prior | 15 | 112 | 3877 | 0 | 144471 | 133 | 0 | 0 | 40 | 30 |
| passive | 15 | 112 | 3877 | 0 | 144964 | 133 | 0 | 0 | 40 | 30 |
| partial | 15 | 109 | 3673 | 12 | 72524 | 38 | 0 | 3 | 39 | 29 |
| unprotected | 14 | 107 | 3622 | 0 | 123196 | 106 | 0 | 5 | 37 | 29 |
| rescue | 15 | 112 | 3877 | 11 | 87126 | 56 | 0 | 0 | 40 | 29 |
| flat | 15 | 112 | 3877 | 11 | 87126 | 56 | 0 | 0 | 40 | 29 |
| all | 14 | 111 | 3874 | 45 | 168582 | 98 | 0 | 1 | 39 | 29 |
| direct | 15 | 112 | 3877 | 11 | 87126 | 56 | 0 | 0 | 40 | 29 |
| permuted | 15 | 112 | 3877 | 11 | 87126 | 56 | 0 | 0 | 40 | 29 |

- Les gains et pertes sont calculés par départ par rapport à U837. Le témoin privé de la protection tardive perd un crédit sur SS05 dès le geste 351, trois sur SS08 dès le premier et un sur SS09 dès le 15. La protection précoce suffit ici à les conserver. En croisant les deux protections, 112 − 112 − 112 + 107 = −5. Il s’agit de redondance sur les mêmes cinq crédits. Cumuler ces effets gonflerait le bilan.
- La variante systématique perd un crédit sur SS07, premier écart au geste 565. Le graphe sans index par rôle, la permutation et le calcul direct équipé retrouvent le parcours du modèle. L’avantage de l’index sur le score reste nul.
- La préparation passe de 144 471 à 87 126 opérations débitées, soit −57 345 ou −39,7 %. Le contrôle passif paie 493 vérifications en plus du témoin, sans droit d’arrêt. Dans le modèle, 70 293 éléments inspectés, 15 825 comparaisons, 110 formations et un pic de 800 éléments temporaires. Aucune coupure enregistrée dans ces 23 constructions. Trois coupures dans la comptabilité globale.
- Sur l’ensemble du calcul les transitions passent de 10 636 232 à 10 610 399, soit −0,24 %. Les développements augmentent de 453 021 à 455 811. Les 241 recherches, 137 enquêtes et 166 sondes sont conservées. Les vérifications passent de 91 116 à 91 036. L’économie de préparation ne se transpose donc pas telle quelle à la totalité du calcul.
- Pour les 23 consultations de méthode, médiane, p95, maximum et cumul en ms valent 0,511, 1,155, 1,214 et 13,27 contre 0,677, 2,639, 3,196 et 23,31 auparavant. Avant choix pour les 3 902 consultations du modèle, 5,547, 11,273, 2 455,365 et 44 686,01 ms. Calculs concurrents, aucune conclusion de vitesse générale.

## Ce qu’on conserve

La vérification de compatibilité se réemploie dans les quatre situations avec suspension. La vérification de présence d’une seule prémisse est réfutée. Les associations viennent des capacités déclarées et de la composition en ligne. Ni l’estimation de valeur ni la règle d’arrêt ne sont encore apprises après redémarrage. La prochaine preuve doit opposer des moyens individuellement disponibles et conjointement incompatibles, puis examiner une situation où la suspension empêche une réalisation supérieure. Les quinze jeux terminés conservent les fiches de U837 au [registre](distillation/registre.md).

## Contrôle hors ligne

Node 24. 400 départs, 38 308 commandes. Pour recréer les parcours, lancer le [protocole figé](U840-protocole.md) sur sa source. Pour contrôler les trajectoires, le coût, les premiers écarts, le préfixe des requêtes et les sceaux de U837, utiliser l’archive de cette remise. Empreinte du rapport `09dd772726e6689a7351be7cf132e6a2b461c7a2ed879190c3b54f14e89363f3`.

```sh
node --test tests/unified/method-outlook.test.mjs tests/unified/reuse-outlook-results.test.mjs
node --max-old-space-size=8200 scripts/unified/outlook-results.mjs
```
