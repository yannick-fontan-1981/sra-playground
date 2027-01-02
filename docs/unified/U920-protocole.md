# U920a · Réfuter une attribution et préserver la possibilité d'apprendre

[Repère K](U917-resultats.md) · [Hypothèse de circonstance](U918-resultats.md) · [Coût avant le choix](U919-resultats.md) · [Enseignement](instruction/recovery.json) · [Pièces du professeur](evidence/U920a-recovery.json.gz)

## Ce qui a motivé l'essai

H avait franchi les huit niveaux de SS10 en 618 gestes. La famille de calculs de position relative intervient dans les huit parcours historiques. Cette information et le diagnostic ouvert de K ont orienté la recherche. Le développeur a construit les deux hypothèses et leur mise en œuvre. Il n'existe pas ici d'extracteur ayant appris la règle à la place de l'auteur. Ni H, ni les observations historiques, ni le nom du jeu, l'indice du niveau, un point de l'écran ou une commande choisie ne sont transmis à l'élève.

K avec U917a franchit trois niveaux. Au suivant, le clic 199 sur un candidat maintient l'indicateur sur son porteur initial. La réponse est effectivement lue. Le lecteur garde une autre attribution, émet sept fois le même essai sans changement observable, reconstruit la même suite et épuise ses recherches. Une couleur ne suffit pas à décider si une forme est un participant, une commande du milieu ou la conséquence visible d'une autre entité.

## S1 à S6 · Deux propositions explicites

1. [Expliquer les apparences restantes](../../src/gsa/knowledge/common/competing-accounts.mjs) après affectation des porteurs. Réutiliser le recensement des rôles déjà disponible, à effectif cette fois conservé. Chaque marque restante doit être expliquée. Rechercher notamment une commande avec destinataire visible et une image dépendante d'une autre forme. Ne pas attribuer les deux justifications à la même marque. Construire les observations qui sépareraient les comptes concurrents avant le premier geste. Si le clic déjà choisi teste leur différence, consommer son retour. Aucun remplacement quand le retour manque, que l'observation reste ambiguë ou que le domaine construit a été tronqué.
2. [Ne pas traiter toute transition exclue comme un simple obstacle](../../src/gsa/knowledge/common/surface-search.mjs). Si une loi encore vivante annonce un contact dangereux et une autre autorise un chemin, le témoin optimiste perd l'avertissement quand il élimine le résultat sans successeur. Le traitement conserve la cause d'exclusion. Une opération menaçant la continuité ne peut justifier le projet tant que cette possibilité subsiste. Une loi réfutée libère l'opération. L'essai porte sur la recherche et le contrôle de ses suffixes. Il ne garantit aucune sûreté devant des lois encore inimaginées.

L'organe de perception expose une relation de dérivation (source, cible, instrument), les apparences concurrentes et une lecture passée. La [validation des données](../../src/gsa/knowledge/common/relations.mjs) ne laisse pas passer de nomination. L'[agenda](../../src/gsa/knowledge/common/agenda.mjs) décide si le contrôle supposé doit lui-même être mesuré. En cas de transfert effectivement constaté, le mécanisme existant peut tester les lois de contact de ce nouveau participant avant de chercher un trajet entier. Le calcul des positions, les prévisions de perte et les mesures n'accèdent qu'aux observations et aux hypothèses courantes. La base antérieure du graphe de l'élève demeure vérifiée en restaurant les quatre empreintes d'interface précédentes dans la comparaison de l'examinateur.

## Séquence de développement avant gel

Sur l'image ouverte au quatrième niveau de SS10, deux distributions expliquent un récepteur et les marques par une image de sens opposé. Elles prévoient deux porteurs opposés après la première sélection. La mesure du porteur encore actif en élimine une. La première réalisation qui s'en tient à cette inférence consomme 34 475 développements à chercher le trajet. Elle prend le contrôle du nouveau participant mais le trajet cesse d'être finançable après révision. La seconde, qui fait confirmer le transfert et comparer les effets, consomme 3 490 développements pour le premier trajet. Un échec terminal survient au geste 207. Quatre des cinq réalisations du geste prévoyaient un danger. Le contrôle complet prend une autre direction dès le geste 204. Le prototype franchit deux niveaux supplémentaires puis s'arrête au sixième. Le point suivant à étudier séparément est la disparition d'une marque sous une autre apparence.

**Qualification de développement.** Les onze départs ciblés ont été utilisés en mise au point. Dix conservent les gestes du repère. Aucun gain indépendant n'est identifiable sur cette base. Une reprise préparée S7 exigerait un premier calcul de repli et la vérification des moyens encore utilisables après le résultat. Ici, un premier risque est écarté en amont. Il reste à éprouver la reprise après un démenti.

## Contrôles scellés

- 40 départs A+B du registre, depuis l'image initiale. Comparaison entre K sans enseignement, l'instruction précédente, les 67 clauses, la seule observation, les liens coupés et un redémarrage sans mémoire. Pas de score reconstruit par union. Vérifier les parcours natifs, les commandes et les coûts.
- 11 départs ouverts SS02 à SS10, SS18 et DIM6. Treize conditions. Les quatre combinaisons des deux nouveaux apports, avec ou sans demande d'une vraie mesure, le calcul de danger sans autorité, l'explication calculée mais non appliquée, l'ordre des explications inversé, le calcul direct, les deux clauses seules, l'appariement plat et le retrait de la continuité de rôles. Les quatre bras principaux servent à l'interaction sur crédits. Comparer le premier geste changé, la première perte évitée et les crédits accessibles seulement en aval. Distinguer un gain d'accès d'une amélioration propre au niveau suivant.
- Respect des limites de K, dont 32 branches, huit recherches, quatre enquêtes et douze sondes. Coût débité des lectures, corrections et décisions de renoncer. Aucun prélèvement sur les confirmations ou le jury. Gels antérieurs, H, U447z, site et pilote partagé préservés. La mise en jeu active des deux hypothèses reste expérimentale.

La classe de transformation, les modalités et les lieux des essais sont fixes. L'examinateur sélectionne les séries, hors du processus de l'élève.

~~~sh
node scripts/unified/transmission/recovery-teaching.mjs
node --test tests/unified/competing-accounts.test.mjs
node scripts/unified/transmission/recovery.mjs ../u-lab/U920-paired empty,previous,active,passive,unlinked,restart 4
node scripts/unified/transmission/recovery.mjs ../u-lab/U920-contrast previous,combined,roles,guard,noconfirmation,immediate,observe,withheld,reverse,direct,simple,flat,fresh 4
~~~

Le premier geste du joueur est l'unité de départ dans chaque cas. Les répertoires de résultats doivent être neufs. Toute preuve N3 de repli préfinancé sera enregistrée séparément.

**U920r.** La première invocation ciblée est restée à zéro épisode. La liste des noms accepte uniquement des minuscules. Correction de la casse du libellé `noconfirmation` dans le lanceur extérieur et la commande ci-dessus. Les 40 départs restent au gel U920a. Comparer les deux inventaires de fichiers exécutés dans la salle et les deux ensembles de paramètres du bras instruit avant toute jonction des résultats.
