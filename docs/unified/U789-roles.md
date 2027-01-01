# U789e · Lieu de sortie et relation avec les autres rôles

[Intervention précédente](U789-composantes.md) · [Conservation historique](../../src/gsa/factors/companion.mjs) · [Coupures de mémoire](../../scripts/unified/matched-state.mjs)

Le départ SS02 concordant reste le seul essai de développement. À partir des 51 gestes qui concordent, la remise à zéro de tous les répertoires retrouve 3 niveaux en 190 commandes. Le relevé de mise au point atteste avant l'effacement une marque d'entrée, la description d'un objet lié à l'acteur et de sa destination, une surface dans chacun des deux souvenirs et une restriction sur les effets. Les gestes pour atteindre la destination n'appartiennent pas à cet extrait. L'expérience évalue une acquisition du spécialiste. K ne reçoit aucune lecture du spécialiste.

Hypothèse, la connaissance de ces rôles est suffisante à la reprise. Vérifier son retrait, puis l'indépendance ou l'interaction d'un signe d'arrivée et de la distribution des autres objets. Le premier bras connu issu de la mémoire complète gagne au geste 444. Le premier choix du suffixe n'est pas nécessairement conservé. Tout état transmis isolément est copié sans référence vers les autres répertoires.

- `all` et `none` reprennent les témoins de U789b.
- `carry` n'importe que la continuité des rôles dans une instance neuve. `rest` garde l'état courant en retirant cette continuité avant le début du nouveau niveau.
- `destination` ne garde que le signe d'entrée et son ancrage, avec la surface associée. `placement` conserve la description du contact et de la disposition, en retirant ce premier signe.
- `motion` ajoute au seul signe d'entrée le sujet, l'échelle et la relation de mouvement entre le sujet et l'objet, sans objectif de disposition antérieur.
- `floorless` retire les deux collections de surfaces. `unrestricted` enlève le bilan des anciennes conditions. Ces deux bras partent comme `carry` d'une instance neuve.

Les empreintes et les champs présents avant et après coupure sont enregistrés par l'examinateur. Comparer chaque bras à l'effacement à niveau, révision et temps restant identiques. La famille et le rôle ne sont jamais imposés à la décision. Les premiers essais à développer pour une transmission par K dépendront des retraits. Si aucune condition ne suffit, le résultat doit être publié.

```sh
node --test tests/unified/common-matched-state.test.mjs tests/unified/common-matched-relay.test.mjs
node scripts/unified/matched-placement.mjs ../u-lab/U789-roles all,none,carry,rest,destination,placement,motion,floorless,unrestricted 4
```

## U789f · Ce que le spécialiste doit conserver

Même préfixe et même révision remise à un pour les neuf cas. [Preuve](evidence/U789f-roles.json.gz) sur le gel `cc513712f7f296496bcd4263b93c54ca90857890`.

| Mémoire rendue à H | Premier écart de question avec l’effacement | Premier geste différent | Niveaux | Gestes |
|---|---:|---:|---:|---:|
| Tout | 52 | 96 | 8 | 444 |
| Rien | — | — | 3 | 190 |
| Continuité seule | 52 | 52 | 8 | 444 |
| Tout sauf la continuité | 52 | — | 3 | 190 |
| Sortie seule | — | — | 3 | 190 |
| Placement sans la sortie | 95 | 96 | 8 | 444 |
| Sortie et mouvement | — | — | 3 | 190 |
| Continuité sans les listes de sols usuels | 95 | 96 | 8 | 444 |
| Continuité sans les conditions du placement | — | — | 3 | 190 |

Le placement seul conserve le contact, la marque, les positions relatives, le pas de la grille, l’épisode, son sol et ses conditions. Au geste 95, le niveau 4 débute par la même commande 1 malgré une question différente. Au geste 96, H maintient 1 au lieu de jouer 2 et retrouve le parcours avec mémoire complète. Greffer toute la continuité dans une instance vierge change le choix dès le geste 52, comme dans [U789d](U789-composantes.md).

**Vers le parent.** Le gain de cinq niveaux suit la relation conditionnelle, avec les mêmes 51 premiers gestes choisis séparément par H et K. Les interactions sur les crédits sont nulles pour continuité × reste et sortie × placement. La continuité sans condition contient toujours la sortie. Départager matière transformée en sol et passage rendu praticable demande un contrôle de plus.

**Vers le descendant.** H réutilise ce qu’il a lui-même appris. Pour établir une reconstruction, il faut produire cette relation avec les seuls retours de K, puis la soumettre à une situation différente et à une exception.

Préparation en 3,4 à 5,7 s. Processus du spécialiste de 19,7 à 106,1 s CPU sur des parcours de longueurs différentes, pic de 1 618 732 Kio. Neuf rejeux, 2 726 commandes, environ 146 s à quatre travailleurs. Développement A+B, aucun crédit indépendant supplémentaire.

```sh
node scripts/unified/matched-placement-verdict.mjs
node --test tests/unified/common-matched-placement.test.mjs
```