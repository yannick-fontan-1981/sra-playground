# AN577–588 · Inventer un but et reconnaître la victoire

**À ouvertures fixes, deux variantes atteignent chacune 10 premiers niveaux contre 9 pour le témoin.** La recherche visuelle ajoute LS19 et l’investigation ajoute SPOR. Aucune des deux ne remporte les deux gains ensemble. Les conditions de victoire découvertes restent fragiles.

[Protocole](AN577-PLAN.md) · [Comparaisons](AN588.json) · [Rejeux natifs](AN588-replay.json) · [Réutilisation](AN588-reuse.json)

## Qualification sur les 137 jeux

Banc GSA autonome, sans appel au joueur SIC. Même calibration AN505 et même plafond de trois essais de huit gestes par premier niveau. Le compteur natif tranche. Les deux premiers essais sont identiques au témoin AN576, geste par geste et état par état. Le troisième est protégé après succès. Les 19 réussites du témoin sont toutes conservées par construction. Ce test couvre uniquement les premiers niveaux. Il ne mesure pas les 923 niveaux et ne modifie pas le site.

| AN586, ouvertures AN513 fixes | Niveaux sur 137 | Essais sur 411 | Réserve sur 35 | Jeux où le parcours change |
|---|---:|---:|---:|---:|
| Témoin AN576 | 9 | 19 | 4 | 0 |
| Classement seul | 9 | 19 | 4 | 86 |
| But visuel | 10 | 20 | 4 | 65 |
| Investigation | 10 | 20 | 4 | 95 |
| Commande décalée | 9 | 19 | 4 | 98 |

- **LS19** · indices locaux 2 2 0 0 0 0. Le but visuel final propose la disparition de la couleur 12. Le geste 0 remplace 2. Aucun remplacement du dernier geste ne gagne sur ce préfixe. La disparition reste non vérifiable sur l’écran du niveau suivant.
- **SPOR** · 2 1 3 0 1 3. Le classement ouvre une bifurcation. Deux contacts proposés échouent, puis la recherche de deux contacts conduit au geste 3 à la place de 0. Les quatre autres fins échouent. Une sous-suite 1 3 0 3 suffit en sondage ultérieur. Le contact reste une explication candidate.

AN587 modifie l’ouverture du troisième essai après deux échecs. GSA choisit une paire, ou répète un geste, ou combine le classement et une autre commande de forte amplitude. Les quatre politiques partagent cette ouverture et le même plafond. Le classement transféré ajoute POLA (10 jeux, 20 essais). Le choix de la plus forte amplitude ajoute POLA et SPOR, celui du premier indice disponible ajoute POLA et LS19 (11 jeux, 21 essais chacun). Le deuxième du classement ajoute SEQN (10 jeux, 20 essais). Ces variantes exploratoires ont été définies après examen des sondages. POLA appartient à la réserve. Les témoins simples font aussi bien ou mieux sur cette ouverture. Les 25 parcours gagnants distincts des neuf variantes ont été rejoués intégralement. Les 13 jeux de leur union ne constituent pas le score d’un joueur.

## De la perception à l’action

**AN577–579.** Reconstitution de 20 préfixes gagnants, essais des fins concurrentes et reconstruction des quatre historiques AN566 sur les 133 jeux évaluables. 3 329 gestes de diagnostic. [Relations](../../../../../src/gsa/objective-relations.mjs) applique les modifications prévues par le modèle d’effets existant. Le vocabulaire comprend contact, égalité d’effectifs, ligne, rectangle rempli, symétries selon deux axes et disparition. Les couleurs désignent des groupes locaux. Le fond est estimé par majorité. Deux prévisions disjointes peuvent produire un but commun absent des deux prévisions individuelles.

**AN580–582.** [Induction](../../../../../src/gsa/win-hypotheses.mjs) de conditions sur la commande, l’effet prévu et la préparation depuis le départ. Deux arbres induits avec le module existant et des conjonctions d’un ou deux prédicats soutenues par au moins deux familles. Cinq jeux sources sur les 102 de développement, famille cible exclue, 19 jeux de validation et 16 de confirmation hors apprentissage. Le score combine la moyenne des deux valeurs de feuille et la moitié du meilleur soutien lissé. Il sert à classer les actions. Aucune alerte forte. Sur 120 fins autour des 20 réussites, 3 premiers choix gagnants contre 8 par amplitude. Sur 3 420 commandes AN566, sept passages, zéro classé premier contre un par amplitude. [Mesures et modèles](AN582.json).

**AN583–584.** [Sondage séparé](AN584.json) de 274 séquences de deux commandes. Deux passages précoces, 272 menus, 1 752 fins, six passages, un classé premier. Sur 144 buts proposés, 103 sont observés après deux gestes. Un seul de ces 103 contextes permet un passage au geste suivant dans le menu testé. 76 menus concernent des états absents des préfixes AN577 et de la calibration. Aucun des deux passages dans ces états n’est classé premier. Les 5 804 gestes de sondage ne sont jamais injectés dans le joueur.

**AN585.** [Induction locale](../../../../../src/gsa/local-trigger.mjs) après une réussite. Pour une commande donnée, chercher une relation ou un effectif, éventuellement nié, puis deux littéraux distinguant le succès des échecs antérieurs de cette commande. Abstention si aucun négatif ou aucun séparateur. Pour 11 parcours issus du sondage ou des comparaisons, retraits, sous-suites et substitutions sur 2 128 gestes. Puis 4 333 gestes de contrôle sur sept jeux, préfixes de longueur 1 à 5 sélectionnés par empreinte, même état rejoué avec la commande candidate et sa voisine légale. Les groupes de parcours peuvent se recouper.

Sur SPOR la symétrie gauche-droite de la couleur 0 avant le geste 3 sépare deux succès et six échecs supplémentaires de la route d’investigation. Deux alertes sur 53 préfixes de contrôle, toutes deux justes, aucune réussite de la commande voisine sur ces deux cas. Les 12 états de contrôle étaient déjà connus des tests locaux. Sur GRAV, l’alignement de la couleur 6 produit 12 fausses alertes sur 30 préfixes vers neuf états nouveaux. Une relation qui distingue quelques exemples peut être accidentelle.

**AN586–588.** [Décision active](../../../../../src/gsa/objective-revision.mjs) avant une première réussite locale. Une réalisation visible sans passage retire le but simple de la liste et peut ouvrir une tentative de validation. La variante investigation modifie 378 choix par rapport à la décision de base sur l’état courant. 43 réalisations sur 310 prévisions visuelles évaluables, zéro passage lors des 26 validations. Aucune des trois compositions proposées n’atteint l’étape de confirmation du deuxième geste. Le choix visuel seul réalise 48 prévisions sur 317. Les programmes restent bornés au vocabulaire fourni.

Dans [le test de réutilisation](an588-reuse.mjs), les deux premiers essais fournissent sept règles sur cinq des neuf jeux réussis. Au troisième essai, les trois prédictions correctes retrouvent des états connus. Quatre fausses alertes sur COMB concernent des états nouveaux. Aucun choix changé. La règle locale n’a donc encore apporté aucun passage autonome supplémentaire.

## Reproduction

425 tests d’intégration réussis, sans omission. Depuis ce dossier, Node 24. Sans `--write` les scripts vérifient leurs reçus. Les diagnostics de substitution utilisent aussi les réussites AN586–587.

```powershell
foreach ($i in 0..2) { node an577.mjs --part=$i }
node an580.mjs
node an580.mjs --context
node an582.mjs
foreach ($i in 0..2) {
  node an583.mjs --part=$i
  node an538.mjs --part=$i --objectives
  node an587.mjs --part=$i
}
node an584.mjs
node an585.mjs
foreach ($i in 0..2) { node an585-contrast.mjs --part=$i }
node an540-replay.mjs --objectives
node an588-reuse.mjs
node an588.mjs
node --test --test-concurrency=2 "*.test.mjs"
```

## Reprise

AN589–600 proposés. Partir des contre-exemples de COMB et GRAV. Opposer une règle sur objets suivis, une règle temporelle et une règle de scène. Rechercher les actions qui les départagent, conserver l’abstention et mesurer les prédictions avant un premier succès sur des états distincts. Geler une seule politique avant de changer les ouvertures. Garder les témoins de premier indice, amplitude et commande décalée. Rapporter séparément la contribution de la préparation, de la commande et de leur combinaison.
