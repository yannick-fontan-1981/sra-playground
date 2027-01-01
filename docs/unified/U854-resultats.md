# U854b · La condition reste ouverte après la première visite

[Protocole](U854-protocole.md) · [Fiche LS20 L2](distillation/LS20-L2.md) · [Registre HK](U850-distillation.md) · [40 départs](evidence/U854b-general.json.gz) · [Retraits](evidence/U854b-cases.json.gz) · [270 niveaux](evidence/U854b-levels.json.gz)

**16 jeux sur 40, 126 niveaux sur 270 en 4 120 commandes**, contre 15, 119 et 4 087 pour le même K sans enseignement. Sept niveaux de plus, aucun perdu. CATR apporte un nouveau premier niveau et cinq niveaux libérés par cette première réussite, LS20 un niveau supplémentaire. Aucun jeu partiel devenu complet, aucune fin perdue. 38 trajectoires identiques, dont 37 avec preuves identiques. Par rapport à U853b, 39 trajectoires inchangées, 34 avec preuves identiques, un niveau ajouté sur LS20. Cet écart est obtenu sur une famille utilisée pour développer les leçons. Aucun gain externe établi.

| Périmètre | K sans leçon | K instruit | H conservé |
|---|---|---|---|
| 5 officiels locaux | 3 jeux, 21/33, 415 gestes | 3 jeux, 22/33, 417 gestes | 5 jeux, 33/33 |
| 35 créations | 12 jeux, 98/237, 3 672 gestes | 13 jeux, 104/237, 3 703 gestes | 35 jeux, 237/237 |
| Total | 15 jeux, 119/270 | 16 jeux, 126/270 | 40 jeux, 270/270 en 7 078 gestes |

Les 144 niveaux encore manquants comprennent 23 essais arrêtés, une observation sans geste et 120 niveaux jamais atteints. Le volet de lecture des deux références a participé aux gestes de sept niveaux. Le nombre de déclarations ou de diagnostics ne mesure pas le nombre de capacités acquises.

## Ce qui explique la différence

- **R**. Au geste 36 de LS20, la modification à distance contredit la simple conservation de l’inscription. Deux transformations restent compatibles. Un autre écart est attendu si le lieu reste actif. La dépense observée fait différer le retour jusqu’à une première recharge au geste 39.
- **M**. L’écart de deux représentations, le changement après contact et la possibilité de solliciter le même endroit sont reliés à un seul besoin. La composition et les valeurs liées sont reconstruites en jeu. Les trois relations, le langage et les opérateurs de recherche sont fournis.
- **G**. Au geste 40, 438 développements et 1 239 transitions de déplacement examinées produisent une suite de 25 commandes. Le projet de 18 gestes et ce projet partagent les deux premiers choix. Au geste 42, la commande passe du haut à la droite. Le retour écarte une des deux lois. Les 24 contrôles avant arrivée confirment les positions, figures et réserves attendues. L’arrivée apporte le crédit au geste 64, sans mesure intermédiaire des pixels de fin.
- **Attribution**. Au premier écart, la consultation sans autorité reçoit les mêmes candidats, au même rang préféré. Elle exécute l’ancien choix et reste à un niveau. Sans leçon, il reste à K 59 793 développements, 4 recherches et 258 796 unités de transition avant le choix 42. Avec enseignement il lui reste 59 355, 3 et 233 093. Ce choix prend 6 branches et 646 unités pour le premier, 7 et 804 pour le second. Les deux ont encore 2 enquêtes et 6 sondes. La vérification d’une loi déjà formulée est débitée d’une sonde. Ajouter une enquête à chaque test sur cette suite ne change pas le score.
- **Limite**. La révision après la première nouvelle visite élimine un concurrent. La suite prévue réussit aussi lorsque l’on ne resserre plus les lois. Le gain ne peut donc pas être attribué à cet apprentissage supplémentaire. L’autre parenté LS19 exige une transformation qui ne conserve pas l’effectif. Le lecteur s’abstient et conserve les 37 gestes. Le niveau 3 de LS20 perd l’ancrage mobile, malgré une variation visible hors des trois zones surveillées.

## 200 départs, 20 494 commandes rejouées

Écarts à K U851b, gestes identiques comptés par jeu. Les plafonds par épisode sont inchangés, au plus 32 branches par consultation. Temps en millisecondes, mémoire en Kio. Les mesures incluent des exécutions concurrentes. Les trois coupures comptent les refus de dépenses dans les consultations. Elles figurent aussi dans le témoin.

| Variante | Jeux | Niveaux | Gestes | + | − | Identiques | Nœuds | Transitions | Coupures | CPU | Chargement médian | Choix médian | p95 | max | Pic |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| empty | 15 | 119 | 4087 | 0 | 0 | 40 | 456684 | 11220042 | 3 | 105824 | 421.6 | 3.65 | 8.68 | 1993.6 | 349536 |
| active | 16 | 126 | 4120 | 7 | 0 | 38 | 457137 | 11800646 | 3 | 109809 | 433.1 | 3.71 | 8.89 | 1568.1 | 319280 |
| passive | 15 | 119 | 4080 | 0 | 0 | 39 | 458194 | 11303854 | 3 | 108482 | 422.7 | 3.75 | 10.01 | 1759.4 | 333540 |
| unlinked | 15 | 119 | 4087 | 0 | 0 | 40 | 456684 | 11222177 | 3 | 111901 | 421.7 | 3.84 | 9.83 | 1834.8 | 352396 |
| restart | 16 | 126 | 4120 | 7 | 0 | 38 | 457137 | 11800646 | 3 | 109215 | 429.5 | 3.75 | 8.93 | 1771.4 | 320548 |

Les huit déclarations inchangées occupent 5 138 octets, [formation hors ligne en U852](U852-preuves.md). Dans le lecteur actif, 119 écarts appellent 79 consultations, 58 propositions sont utilisées, dont 51 reprises de projet. Temps de la partie instrumentée avant le choix lorsque la consultation a lieu, médiane 0,33 ms et p95 3,09 ms. Les autres moments du cycle figurent dans les temps détaillés. Sept gestes manquent à la lecture passive de LS20. Elle paie ses projections et épuise les recherches disponibles. Ce retrait change le coût et la durée, sans perte de niveau. Aucun avantage général de vitesse ne ressort de cette série.

## 108 départs ciblés, 2 654 commandes rejouées

Deltas face au précédent élève instruit U853b. Formation désigne les opérations du capteur et du raisonnement de l’extension enregistrées avant décision. Les nœuds et transitions décomptent tout le moteur. [Conditions exactes](../../scripts/unified/transmission/attributes.mjs).

| Variante | Niveaux | Gestes | + | − | Choix avec l’extension | Formation | Nœuds | Transitions | CPU ms |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| previous | 10 | 153 | 0 | 0 | 33 | 55753 | 799 | 881920 | 8386 |
| neither | 10 | 153 | 0 | 0 | 33 | 82149 | 799 | 937744 | 8432 |
| action | 10 | 153 | 0 | 0 | 33 | 82201 | 799 | 937796 | 8432 |
| recurrence | 10 | 153 | 0 | 0 | 33 | 82201 | 799 | 937796 | 8713 |
| joined | 11 | 155 | 1 | 0 | 58 | 84197 | 1144 | 978444 | 7777 |
| compatible | 5 | 124 | 1 | 6 | 25 | 34862 | 1036 | 438975 | 7513 |
| literal | 10 | 153 | 0 | 0 | 33 | 83193 | 799 | 938788 | 8619 |
| expendable | 10 | 153 | 0 | 0 | 33 | 83193 | 799 | 938788 | 8087 |
| repetition | 10 | 153 | 0 | 0 | 33 | 83193 | 799 | 938788 | 7852 |
| blind | 10 | 128 | 0 | 0 | 36 | 80407 | 1010 | 935077 | 7494 |
| investigate | 11 | 155 | 1 | 0 | 58 | 84197 | 1144 | 978444 | 8558 |
| direct | 11 | 155 | 1 | 0 | 58 | 75800 | 1144 | 970047 | 8025 |
| reverse | 11 | 155 | 1 | 0 | 58 | 84197 | 1144 | 978444 | 7995 |
| flat | 11 | 155 | 1 | 0 | 58 | 85409 | 1144 | 979656 | 8558 |
| first | 4 | 122 | 0 | 6 | 0 | 29759 | 691 | 395273 | 6762 |
| frozen | 11 | 155 | 1 | 0 | 58 | 84206 | 1144 | 978462 | 8697 |
| late | 5 | 124 | 1 | 6 | 25 | 35387 | 1036 | 439553 | 7480 |
| unrestricted | 11 | 155 | 1 | 0 | 58 | 84197 | 1144 | 978444 | 7775 |

Interaction sur LS20 entre transformation et réemploi, **2 − 1 − 1 + 1 = 1 niveau**. L’égalité stricte à l’échelle physique, l’usage unique ou l’attente de répétition sans symétrie font perdre l’apport. Ignorer la réserve interrompt le trajet au geste 39. Les enseignements de propriété seuls conservent les deux niveaux mais suppriment les six autres crédits fournis par les contributions signées. Le calcul direct à mêmes prémisses, l’ordre inversé et la recherche à plat retrouvent les résultats. L’apport concerne le contenu du raisonnement. La nécessité du mécanisme particulier de sélection n’est pas démontrée.

## Reproduction

Gel `ea96ea23ada45a2639ebba0f33ae0511f278917a`. Procédure de jeu dans le protocole. Recalcul depuis les archives avec Node 24 dans la révision de résultat.

```powershell
node --max-old-space-size=6212 scripts/unified/transmission/attributes-results.mjs
```

Chaque bras est exécuté dans un processus restreint sans H. Le redémarrage reproduit les trajectoires et les preuves, avec la même leçon déclarée. Aucun apprentissage persistant entre ces épisodes. H, U447z, les examens fermés et le site sont inchangés.
