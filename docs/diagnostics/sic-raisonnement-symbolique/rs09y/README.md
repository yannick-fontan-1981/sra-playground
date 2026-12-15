# RS-09Y · Quelle intervention le détour permet-il ?

[P12](../../../../src/sic/inner-voice-intermediate.ts) utilise les incompatibilités visibles de deux surfaces. Pour placer une nouvelle pièce sur une place, il faut que celle-ci soit libre. Pour déposer une largeur sur une pile ordonnée, les pièces plus étroites doivent d’abord avoir quitté le support. C21 et C28 lient ce manque au geste qui peut le combler. C09 ouvre la question de l’usage quand l’accès est constaté. Une arrivée distincte est attendue puis vérifiée. Voir les [hypothèses](PROTOCOLE.md) et les [mesures](parcours.json).

| Depuis L1 | Gestes | Libérations suivies | Décisions avec C09 | Arrivées distinctes |
|---|---:|---:|---:|---:|
| HANO, 4 niveaux | 60 | 4 | 3 | 3 |
| VOIS, 6 niveaux | 196 | 2 | 4 | 2 |

HANO garde ses empreintes et ses séries. Au L3, l’ouverture au geste 22 permet le dépôt au geste 24. Au L4, les largeurs 7 puis 11 quittent la référence aux gestes 40 et 42. Le geste 46 reçoit la largeur 19. Les deux preuves sont présentes dans la décision. Une autre ouverture au geste 52 est utilisée au geste 54.

VOIS conserve ses cinq premiers niveaux. Au L5, la place libérée au geste 116 est réoccupée au geste 125. Au L6, trois décisions anticipent la même arrivée au geste 180 à la suite du geste 168. Elles ne constituent qu’un usage. Les six emprunts des deux jeux sont tous réparés. Retirer C21 ou C28 suspend les six anticipations de libération. Retirer C09 suspend les sept propositions d’usage. Ce sont des retraits locaux sur les mêmes mesures.

### Arbitrage sur une solution de rechange

Le moteur essaie une seconde composition à commandes connues, en maintenant toutes les places déjà remplies au moment du choix. Il garde les obligations en cours. Une absence de témoin dans la recherche bornée laisse la nécessité ouverte.

| Geste cumulé VOIS | Suite initiale | Avec acquis intacts | Suite retenue |
|---:|---:|---:|---|
| 115 | 11 | 14 | Initiale |
| 151 | 46 | 46 | Avec acquis intacts |
| 167 | 30 | 34 | Initiale |
| 181 | 16 | 16 | Avec acquis intacts |

Les 150 premiers gestes et effets publics correspondent à la référence. Le geste 151 sélectionne une autre pièce. Les acquis au moment du choix restent en place. Une occupation obtenue ensuite est interrompue au geste 168 et rétablie au geste 180. Le résultat est mitigé.

| VOIS L6 | [09X](../rs09x/README.md) | 09Y |
|---|---:|---:|
| Gestes | 71 | 71 |
| Sélections | 14 | 10 |
| Interruptions d’un acquis suivies par P10 | 5 | 1 |
| Décisions natives | 16 | 24 |
| Gestes en continuation | 55 | 47 |

Douze séries du L6 s’arrêtent avant la dernière commande prévue. Le lecteur reprend la décision dès qu’un voisin change de couleur. Les cinq arrêts consécutifs après les gestes 191 à 195 justifient de mesurer l’information effectivement nouvelle avant de conserver cette politique. Il n’y a aucun gain de niveau et la continuité locale régresse.

### Vérification

Moteur `0998f557d`, un parcours SIC actif depuis L1 sur chaque jeu. [Collecte](observer.mjs) et [comparaison](archive.mjs) aux tickets de 09X et aux effets publics 06M. `node docs/diagnostics/sic-raisonnement-symbolique/rs09y/verify.mjs` recalcule les retraits sans réexécution. Le typage et 901 tests ciblés passent. Les 202 niveaux déjà protégés passent avec les tickets conservés. Ce contrôle ne qualifie pas la continuité du nouveau trajet de VOIS. Le nouveau L6 ne satisfait pas les minima historiques de 55 continuations, 13 sélections suivies et 54 déplacements après sélection. Il a respectivement 47 continuations et seulement dix sélections possibles. Cette révision expérimentale exige une correction avant intégration.

Les tests déplacent et inversent la disposition. Changer le but en laissant le même terrain retire la nécessité de déplacer le premier occupant. La préférence bascule quand le coût du contournement passe d’un geste supplémentaire à l’égalité. La vérification rejette une source étrangère, un obstacle résiduel, une mesure absente et une arrivée différente.
