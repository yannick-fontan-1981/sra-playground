# RS-10H · Faut-il vraiment relâcher cet appui ?

[Situation avant modification](PROTOCOLE.md) · [Parcours](parcours.json) · [Calcul commun](../../../../src/sic/inner-voice-release.ts) · [Attribution des commandes](../../../../src/sic/pressure-phases.ts) · [Tests](../../../../tests/sic-inner-voice-release.test.ts) · [Vérification](verify.mjs)

**SS10 depuis L1.** Au premier choix après l’ouverture de la porte, le trajet disponible coûte 15 gestes. Il conserve les deux appuis à travers les deux passages. L’essai le plus court pour départager les hypothèses encore ouvertes coûte déjà 15 gestes avant de pouvoir utiliser le résultat. Même en accordant la réussite dès l’essai, il ne fait pas mieux. Le calcul précédent fixait deux succès à chaque branche et retranchait d’emblée le trajet. La nouvelle comparaison exige les deux trajets projetés, les appuis et le dernier usage.

| Version SIC active | L1 | L2 | Total | Réponse au choix |
|---|---:|---:|---:|---|
| Référence [10G](../rs10g/README.md) | 73 | 61 | 134 | Sortie |
| Calcul de maintien | 73 | 61 | 134 | Sortie, mêmes commandes et effets |
| Lien de C25 retiré de la comparaison | 73 | 85 | 158 | Expérience, fermeture, une annulation et reprise |
| Miroir horizontal, commandes et palette permutées | 73 | 61 | 134 | Sortie |
| Transposition des axes, commandes et palette permutées | 77 | 61 | 138 | Sortie |

Les 24 gestes de différence isolent le coût du détour dans ce contrôle. Aucun crédit supplémentaire par rapport à 10G. Les deux variantes changent la présentation, les positions et les commandes du même jeu. Elles ne testent pas une famille indépendante.

## De la présupposition au geste

1. **C08 · Dépendance.** Au L1, l’agent conserve le motif au retour 2, les rôles de traction et de poussée aux observations 16 et 43. Au L2 il les réidentifie sur la nouvelle image. Les marques partagées permettent d’envisager une dépendance sans supposer le sens de l’effet. La première décision réemploie le rôle de traction sur les trois présentations.
2. **P18 et P29.** Sur la vue initiale, les deux poses enregistrées aux gestes 85 et 119 laissent le passage fermé puis ouvert. Le rôle ajouté a une comparaison. La nécessité de l’autre reste à contrôler.
3. **C25 et C13.** Au geste 120 le lien, les deux états actifs et la libération accessible autorisent deux prévisions, fermeture ou maintien. Le même essai les distingue. Les quatre prémisses de chaque C08 et de C25 sont retirées une par une sur les quatre parcours. Les 48 retraits empêchent la justification du maintien. Ils ne sont pas 48 rejouements.
4. **P32.** Les ordres projetés des deux acteurs, changement de sélection compris, concordent avec les 15 gestes suivants. Les traversées occupent les transitions 3–4 et 12–13. Les images des deux appuis restent identiques sur les 15 états de départ, le passage est occupé aux états 4 et 13. Un changement ou une absence de témoin avant la fin du treizième geste empêche la conclusion. P14 exige une preuve distincte pour attester une relève. Une substitution n’est pas nécessaire ici.
5. **P09 et P07.** Le [contrôle d’intervention](observer.mjs) masque uniquement l’indice de lien de C25 dans la comparaison de P32. Les 119 gestes et effets précédents coïncident. Après sélection et approche, le relâchement physique au geste 134 confirme la fermeture. L’annulation au geste 135 restaure la même image avec une nouvelle référence. Le choix suivant cite le retour de fermeture et la scène restaurée et vise la sortie. Le registre compte deux commandes de placement et, dans ce contrôle seulement, une de retrait. Les étapes de préparation restent séparées. Le contrôle réutilise le [calcul du coût d’annulation](../rs10d/README.md).

La règle directe à connaissances égales examine chaque préfixe jusqu’à chaque usage. Les 5 460 combinaisons de besoins et d’interruptions sur un à six gestes donnent le même résultat que le calcul du dernier usage. Les tests couvrent aussi la marque décalée dans le temps, une source étrangère, un occupant ambigu et le rétablissement après interruption. Quand la borne optimiste de l’essai est plus courte, le calcul s’abstient de le déclarer inutile. Cette comparaison ne prédit pas la valeur de l’information dans d’autres niveaux.

## Vérifier les preuves

Révision du moteur `fd436a37591815daec0de3740527845285fdb818`, un travailleur, 160 gestes par niveau. Les [essais avec changement de vue](transferts.mjs) traduisent la perception et les commandes du moteur natif. [L’archiveur](archive.mjs) vérifie les commandes publiques et les empreintes d’images de chaque geste avec le contrôle de 10G. L’annulation est comptée à part dans le budget, puis rapprochée des deux images et des références. Le [témoin compact](temoins.json.gz) donne les tickets, leurs preuves et les extraits d’image du parcours. Lancer `node docs/diagnostics/sic-raisonnement-symbolique/rs10h/verify.mjs` et `node --test tests/sic-inner-voice-release.test.ts` pour les contrôler sans rejouer les parties.

Le typage passe, ainsi que les 1 035 tests ciblés et les 202 niveaux du contrôle de continuité protégé. Les 111 jeux restent datés de 10G. Les traces SS05 désignent un autre lecteur de maintien. Y vérifier l’emploi de la relation avant la décision. Aucune nouvelle phrase du Resolution Summary n’est comptée.
