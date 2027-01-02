# U928b · Le changement de pilote fait perdre un acquis de l’épisode

**Historique U680y/z — 455/931 niveaux et 62/138 jeux, 16 410 commandes. Nouvelle mesure sur ce panel indisponible.**

[Protocole et sélection](U928-protocole.md) · [Gel](https://github.com/yannick-fontan-1981/sra-playground/commit/c4abf6222cab4cd5d97f993862aa1e80c1932b02) · [Reçus de la privation](evidence/U928b-restart.json.gz) · [Témoins U926c](U926-comparaison.md) · [Comparateur](../../scripts/unified/readiness/restart.mjs) · [Repli S7](U915-circonstances.md)

**Sur les cinq pertes sélectionnées, changer d’instance après le premier crédit suffit pour les reproduire.** H avait joué lui-même toute l’ouverture. Chacun des sept contrôles froids retrouve ensuite, geste par geste, la trajectoire qui avait suivi l’ouverture de K+. Les cas sont choisis sur un résultat antérieur de développement. Le chiffre de cinq sur cinq n’est donc pas une estimation de fréquence.

## Résultat du contrôle

La seule intervention au premier crédit remplace le processus complet de H par une instance neuve de la même édition, sur la partie en cours. Le préfixe de H intact et du H interrompu est toujours identique jusqu’au dernier film, y compris les reçus d’effort. L’image publique du deuxième niveau et le solde concordent avec ceux remis au H suivant K. Aucune tentative ne charge directement le niveau 2.

| Épreuve A+B sur sept départs | Niveaux /47 | Jeux /7 | Commandes rejouées | CPU lecteurs s | CPU avec hôte s | Pic lecteur Kio |
|---|---:|---:|---:|---:|---:|---:|
| H sans interruption | 47 | 7 | 1 646 | 220,306 | 244,368 | 847 216 |
| H redémarré après le premier crédit | 19 | 2 | 867 | 99,535 | 117,363 | 1 276 552 |
| K+ puis H au premier crédit | 19 | 2 | 857 | 103,568 | 113,444 | 1 281 656 |

Les H relancés démarrent à la révision publique effectivement atteinte, qui diffère dans quatre cas selon l’auteur de l’ouverture. Après alignement sur le crédit, les sept suffixes physiques coïncident, film, commande, réception et état compris. En omettant uniquement le numéro de geste global des factures, les sept suffixes de prix sont eux aussi identiques. Le nombre de commandes avant le relais explique les dix gestes d’écart. La série de sept contrôles a pris 66,95 s avec deux travailleurs. Le temps des témoins est celui de U926b. Le démarrage du premier H et celui du second sont inclus dans les CPU de la privation. Les arrêts précoces limitent la portée des comparaisons de temps.

| Départ | Premier niveau H / K | Niveaux H / froid | Premier désaccord au niveau 2, rang local | Gestes restants | Commande de H conservé puis de H relancé | Suite après relance |
|---|---:|---:|---:|---:|---|---:|
| CAVA | 7 / 7 | 6 / 1 | 1 | 17 | clic (51,31) puis (44,52) | 17 |
| FT09 | 4 / 4 | 6 / 1 | 1 | 12 | clic (22,16) puis (30,24) | 12 |
| LS19 | 7 / 5 | 8 / 1 | 3 | 36 | 4 puis 3 | 38 |
| LS20 | 18 / 17 | 7 / 1 | 3 | 52 | 4 puis 2 | 54 |
| MEMO | 10 / 10 | 6 / 1 | 3 | 13 | clic (33,48) puis (34,50) | 15 |
| DICO | 6 / 5 | 6 / 6 | Aucun | Sans objet | Même parcours | 56 |
| SS10 | 77 / 71 | 8 / 8 | 2 | 159 | 1 puis clic (18,24) | 546 |

## Portée scientifique

- **Maintien.** La perte de l’état interne suffit à enlever 28 niveaux sur ce diagnostic. Le paquet initial est identique et les historiques privés de K ne franchissent jamais la cession. H ne reçoit aucun geste de K comme exemple. Le changement du premier niveau joué par K n’est pas nécessaire à ces pertes.
- **Contre-épreuves.** Sur SS10 la décision change et le même résultat est obtenu en cinq gestes de plus. Sur DICO la trajectoire reste identique. Une révision ou une divergence ne démontre donc à elle seule ni gain ni perte.
- **Objet encore inconnu.** L’intervention retire l’état complet, incluant repère, domaines, relations acquises, choix antérieurs et compteurs éventuels. La [frontière historique](https://github.com/yannick-fontan-1981/sra-playground/blob/5ed49b8d5eed6533df53c833e6c0c0db76cdc551/src/gsa/factors/agent.mjs#L1082) garde plusieurs de ces informations. Le lecteur de modèle instrumenté n’a proposé aucun geste du premier niveau sur les cinq pertes. Attribuer les écarts à ce seul lecteur, à une couleur ou à une loi particulière serait prématuré.
- **N2 et N3.** Dans le monde et dans la conduite d’une enquête, disposer d’un moyen capable de poursuivre depuis le début ne garantit pas sa mobilisation efficace après un succès partiel. Une vérification de repli doit contrôler l’état que le successeur saura réellement retrouver. L’analogie est ici enseignée. Le résultat est une privation causale de développement. Aucun apprentissage durable, bénéfice externe ou droit de mémoire supplémentaire.

Un premier contrôle de protection peut éviter la rupture en engageant le décideur avant la première commande. Une cession future en cours de partie exige en plus une condition de continuité démontrée à ce moment. Préserver le solde et le signal de victoire ne suffit pas sur les cinq cas.

~~~sh
node scripts/unified/readiness/restart.mjs
node --test --test-concurrency=1 tests/unified/readiness-restart.test.mjs tests/unified/readiness-coverage.test.mjs
~~~

Six tests réussis. La vérification utilise uniquement les archives A+B. Les contrôles refusent un faux premier crédit, une horloge incohérente ou un changement du préfixe.
