# AN289–291 · Quand deux éléments se déplacent ensemble

**Le graphe construit une attente à partir des images, sans rôle fourni.** Sur les 137 jeux, les déplacements communs ouvrent une question dans 70 jeux. La mémoire des gestes autorise une prévision relationnelle dans 55. L’arbre trouve huit positions exactes que manquent les trois témoins, mais son score global reste très proche de la mémoire individuelle, légèrement inférieur. Le pilote [AN228c](AN228c-RAPPORT.md) conserve la décision.

[Résultats par jeu](AN291-games.csv) · [Exemples et compteurs](AN291.json) · [Arbre de mouvement](../../../../../src/gsa/motion-tree.mjs) · [Tests](an291.test.mjs) · [Suite du chantier](AN289-312-PLAN.md)

## Une prévision qu’on peut contrôler

**GABA, niveau 1, geste 14.** Au geste 2, la commande 2 a déplacé A de cinq cases vers le bas. Au geste 13, A et B ont bougé ensemble. B n’a encore aucune réponse enregistrée à cette commande pendant son suivi actuel.

```text
La commande 2 va être rejouée
├─ A devrait passer de (52,6) à (52,11)
│  ├─ Si B suit A, il devrait passer de (52,11) à (52,16)
│  ├─ Si B reste indépendant et immobile, il restera en (52,11)
│  └─ Si B continue son mouvement précédent, il ira en (52,6)
└─ Si toute l’image défile, le repère (48,7) devrait passer en (48,12)
```

Le retour donne A en (52,11), B en (52,16) et le repère en (48,7). Le déplacement commun permet ici de prévoir la position d’un élément dont la réponse individuelle est inconnue. Une commande agissant indépendamment sur les deux éléments pourrait aussi l’expliquer. Un repère fixe pourrait appartenir à l’interface.

**DIM2, niveau 2, geste 29.** A passe comme prévu de (24,6) à (29,6). B reste en (20,7) alors que le lien suggérait (25,7). Le repère extérieur reste en (4,7). Le déplacement précédent ne suffit donc pas à généraliser la liaison. Le graphe cesse de la propager. Ce cas est prioritaire pour AN292.

**CASC, niveau 1, geste 2.** Une enveloppe fermée fait aussi envisager le transport d’un contenu. La pièce solidaire et le contenu transporté prédisent ici la même position. Seule une autre circonstance pourrait les départager.

## AN289 · Retrouver les perceptions

Les reçus AN228c fournissent les commandes et les empreintes. Le [rejeu passif](an289-capture.mjs) réutilise le [répartiteur et les graines de la campagne](an-replay.mjs). Chaque jeu repart du niveau 1. Le [contrôle des reçus](an289-receipts.mjs) vérifie les paquets publics avant et après chaque geste, les départs, les tickets et les crédits. Les 8 722 gestes et les 147 crédits d’origine concordent. L’[archive comprimée](AN289-percepts.br) contient les 8 859 paquets, dont les 137 départs.

Le banc présente au modèle seulement la grille courante et la commande déjà choisie par GSA. Il calcule l’empreinte de la prévision avant de présenter la grille suivante. Il réinitialise le suivi lors des transitions de niveau, crédits et fins de partie. Ces 148 transitions restent hors des scores géométriques. Les images intermédiaires d’animation sont conservées pour le contrôle des empreintes. Les tests portent sur les positions finales. Le modèle est évalué en relecture chronologique, sans accès aux noms de jeux, aux solutions ou aux décisions de SIC.

## AN290 · Distinguer identité, voisinage et repère

- Les composantes de Logos sont indexées par couleur observée et masque local exact. Une signature doit être unique aux deux instants. Une rupture coupe sa mémoire. Un échange de copies identiques reste indécidable. Déformation, changement de couleur, rotation et occultation peuvent suspendre une piste. Une substitution visuellement identique peut lui échapper.
- Comme dans SemanticWorld, les grandes régions dépassant un tiers de la surface sont écartées. Un test a montré qu’un vide entièrement encadré pouvait être pris pour un contenu. Le suivi suspend les régions de même couleur que le grand fond extérieur lorsqu’elles occupent toute l’étendue intérieure d’un cadre fermé. Cela concerne 4 939 occurrences dans 14 jeux et peut aussi masquer un objet réel.
- Sur les 8 574 transitions restantes, 118 486 correspondances uniques dont 5 479 déplacements dans 110 jeux. Les 606 030 occurrences à signature répétée sont laissées ambiguës. Ces nombres comptent des composantes à différents instants, pas des objets physiques distincts.
- Un vecteur non nul commun suggère un lien. Pour borner le nombre de branches, chaque composante peut recevoir un parent candidat, en privilégiant une enveloppe fermée puis la proximité, avec l’ordre de parcours en cas d’égalité. La relation reste hypothétique. Un témoin fixe extérieur au rectangle commun aide à distinguer déplacement local et translation de l’image entière. Sans témoin lisible, le modèle suspend le verdict local.

## AN291 · Former et éprouver les branches

Le graphe [WorldGraph](../../../../../src/gsa/world-schema.mjs) porte les pistes, les indices de mouvement, les hypothèses partie-tout, les enveloppes et les événements attendus. La [projection de l’arbre](../../../../../src/gsa/world-contrast.mjs) réutilise les lois des familles partie et contenant. Elle n’affirme aucune intervention isolée. La dernière réponse connue de A à la même commande, coordonnées incluses, doit être un déplacement. La position mesurée est le coin supérieur gauche de la composante en cases. Chaque question est orientée de A vers B. Deux directions ou plusieurs objets d’un même geste sont corrélés.

- 1 245 gestes ont produit au moins un nouveau lien de mouvement commun. 861 gestes permettent de formuler 1 686 prévisions relationnelles dont 112 avec hypothèse de contenu dans 16 jeux.
- 1 545 positions de B sont lisibles. Sur les 141 autres, aucune erreur ni réussite n’est imputée. Les prévisions qui sortent de l’image restent dans le score brut si B reste lisible. Sur les 1 460 comparaisons lisibles où les deux projections restent dans l’image, le lien donne 1 157 positions exactes et la mémoire propre 1 158.
- Pour juger une relation, il faut aussi observer A à la position prévue et un repère stable. 1 046 résultats compatibles, 18 contradictions, 200 pertes de piste, 68 sorties de champ signalées après vérification des pistes, 276 mouvements de A non réalisés comme prévu et 78 repères indécis. Ces catégories sont exclusives. Une compatibilité ne prouve pas le mécanisme.

| Prévision pour B sur les mêmes 1 545 cas | Positions exactes | Erreur absolue cumulée en cases, x et y |
|---|---:|---:|
| Rester en place | 252 | 7 342 |
| Continuer son dernier mouvement | 1 007 | 5 879 |
| Répéter sa réponse à la commande, sinon rester en place | 1 168 | 4 278 |
| Suivre le déplacement prévu de A | 1 167 | 4 533 |

**L’information distinctive est rare.** Le lien et la mémoire propre divergent 32 fois dans 11 jeux. Le lien a seul raison face à cette mémoire 10 fois, la mémoire 11 fois, les deux échouent 11 fois. Huit des dix succès du lien échappent aussi aux deux autres témoins, dont cinq dans LS19, un dans GABA, un dans HDL2 et un dans SS14. Sur 21 cas sans réponse propre enregistrée, le lien réussit 10 fois et l’inertie 7. Ces observations sont exploratoires et ne permettent pas une généralisation hors famille.

La prévision individuelle plus large porte sur 3 304 pistes, dont 3 128 relues. Répéter le déplacement connu donne 2 047 positions exactes contre 528 pour l’immobilité. L’erreur cumulée atteint toutefois 17 019 cases contre 16 933. Des erreurs de grande amplitude et les bords de champ restent à traiter.

## Reproduction et décision

Les commandes suivantes s’exécutent depuis la racine du dépôt avec Node 24 dans PowerShell.

```powershell
$lab = 'docs/diagnostics/gsr-algebra/cooperation/integration'
node --test "$lab/an291.test.mjs"
node "$lab/an291.mjs"
```

La deuxième commande repart des deux archives, vérifie les empreintes et reconstruit le JSON et le CSV à l’identique. Pour refaire la capture avec les moteurs et Python préparés, utiliser deux répertoires de travail neufs. Le conditionnement initial a utilisé quatre processus, chacun rejouant un jeu à la fois.

```powershell
node "$lab/i1-evidence.mjs" unpack raw289 "$lab/AN228c-native.br"
node "$lab/an289-capture.mjs" raw289 frames289 4 --resume
```

Le conditionnement `node "$lab/an289-receipts.mjs" --pack-percepts frames289` exige une destination AN289-percepts.br absente et vérifie les paquets. Le banc `node "$lab/an291.mjs" --write` régénère les tableaux.

Les 13 nouveaux tests comprennent deux transferts de forme, position, palette et commande, ainsi qu’une ambiguïté et une contradiction. Les 280 tests d’intégration et le contrôle TypeScript passent. Le contrôle de continuité SIC a été vérifié sur 35 journaux archivés et les contrôles associés. La relance complète par défaut a été arrêtée pendant WA30. Aucune nouvelle qualification active de SIC.

**Décision.** Maintenir la couche en observation. Les 147 victoires sur 923, les 56 capacités appelées sur 443 et les 25 cohérences avec verdict sur 28 restent les références AN228c. Aucun nouveau niveau attribué à ces lots. Pour AN292–294, rechercher la première situation où les modèles divergent, comparer à une commande commune et à un mouvement du repère, puis vérifier la révision après séparation. Réserver des familles de jeux inédites avant de régler une règle de choix.
