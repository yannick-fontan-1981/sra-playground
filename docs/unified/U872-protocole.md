# U872a · Transférer la condition d’une preuve sans transférer sa décision

[LS19](distillation/LS19.md) · [LS20](distillation/LS20.md) · [Rétrospective](U871-continuite.md) · [Apprentissage](GSA-distillation-apprentissage-autonome.md) · [Trois niveaux](GSA-trois-niveaux-enrichissement-intellectuel.md)

## Ce qui est et reste fourni

Laboratoire C seulement. L’idée d’expliquer une continuité par la disponibilité des appuis et de transposer le maintien à un refus vient de l’examen des deux jeux. Le développeur a construit trois [systèmes](../../scripts/unified/relational/continuity-domains.mjs), les conventions de présentation, l’opérateur de changement de repère, les offres de mesure, les comparaisons, les limites et le critère de choix. Le travail s’appuie sur des observations structurées. Il n’évalue pas l’extraction des marques dans des pixels.

- A. Des charges séparées utilisent des crochets disponibles. Un crochet ne peut servir deux charges. Une liaison valide permet le déplacement.
- B. Plusieurs groupes de contacts entretiennent un verrou. Lorsque l’alimentation requise est toujours présente, la commande reste refusée. Imiter la décision de A peut donc être faux.
- Troisième domaine, absent de la formation. Des tâches concurrentes sont affectées à des intervenants disponibles selon le lieu et la période. Un appariement exhaustif décide de la faisabilité.

La préparation partage une hypothèse de structure entre trois systèmes distincts. Les indices des propriétés nécessaires varient. Leurs sens, le nom du système et le verdict final ne sont jamais communiqués au lecteur. C ne lit aucune partie de H ou de K. Aucune mémoire de C n’entre en natif.

## Origine du savoir et ordre des opérations

1. Le programme reçoit deux présentations de fragments, deux points de repère par propriété lorsqu’ils existent, et le résultat public antérieur d’une opération. Les coordonnées peuvent se déplacer, changer d’échelle et s’inverser. Les fragments peuvent fusionner ou se scinder. L’hypothèse que les groupes sont décomposables est fournie.
2. [La grammaire](../../src/gsa/knowledge/common/evidence-footprint.mjs) produit 24 hypothèses finies. Elle compare les huit sous-ensembles de trois propriétés selon conservation exacte, couverture des quantités requises ou simple présence. La projection vide autorise le comptage seul. Le système doit retrouver le sous-ensemble, le seuil et leur portée. Il ne crée pas un nouvel opérateur.
3. [L’élève](../../src/gsa/knowledge/common/acquire-footprint.mjs) choisit un contact sur six en recherchant un désaccord entre hypothèses. Le moteur du monde fournit le seul retour de cette opération. Après douze épisodes il est contrôlé sur dix situations distinctes sans adaptation. Seule une hypothèse isolée, correcte partout avec exemples de maintien et de rupture, est conservée. Témoin qui prend toujours le premier contact. Une validation manquée reste un échec dans les totaux.
4. [Après redémarrage](../../src/gsa/knowledge/common/carry-footprint.mjs), la version transférée conserve l’opération et le nombre de propriétés, et réexamine les liaisons possibles. Ce passage au parent est programmé. Les rôles de destination ne sont pas fournis. Jusqu’à quatre mesures payantes sur des instances distinctes sont disponibles avant l’action. Les différences entre hypothèses servent à choisir une mesure, puis une concurrence extérieure à la projection peut la contredire. La sélection réemploie le calcul de couverture de [U865](U865-resultats.md). L’élève conserve aussi les hypothèses à froid pour reprendre si toute l’analogie est démentie.
5. [Le contrôleur](../../scripts/unified/relational/footprint-field.mjs) confronte après coup chaque prévision à la simulation indépendante. Un second calcul retire un exemplaire à la fois pour vérifier les décisions du lecteur par histogrammes. Ni l’issue de la requête ni l’issue d’une action non retenue ne servent à étudier la tâche suivante.

## Épreuves et critères fixés avant le tirage

Quatre cohortes issues de l’empreinte du programme gelé, formation et épreuve avec graines séparées. Chaque régime contient 20 décisions par cohorte, deux constructions de dix configurations, soit 80. Les prévisions après zéro à quatre essais sont des points successifs sur la même tâche. On ne les additionne pas. Les épreuves d’ingénierie sur d’autres graines ont guidé le choix des propriétés, des témoins et des contrastes.

**Critère principal N2**. À deux lectures sur les régimes ordinaires, comparer A vers B et B vers A au départ à froid. Comparer ensuite les deux sources sur la troisième famille. Mesurer les gestes ou décisions changés, gains, pertes, erreurs, abstentions, opérations et dépenses. Seuil de stabilité par cohorte de 90 % maintenu aux horizons suivants. Un échec à tous les horizons compte pour cinq dans le délai plafonné. Le score porte sur la bonne prévision du résultat binaire et le choix correspondant dans cette épreuve. Il ne mesure aucun niveau natif.

**Limites et renoncement**. Ajouter une obligation d’identité sur A ou un veto sur l’excès dans la troisième famille. Mesurer les abandons de la projection induite et la qualité de la reprise. En particulier, la réorganisation de triplets peut conserver chaque projection par paire tout en détruisant les associations complètes. Cacher un repère nécessaire ou un repère accessoire. Enfin inverser la convention d’identité ou de surplus uniquement sur la question finale, à historique et apparences identiques. La différence restante est imputable à une absence d’information. L’évaluateur vérifie l’identité des réponses entre chaque paire indiscernable.

**Retraits**. Froid, restitution, retrait de l’avis après les mêmes contacts et exactement les mêmes débits, relecture littérale des indices, abandon de la loi de quantité ou de l’arité, données absolues, consultation sans recherche d’un démenti, réponse figée, unanimité, premier contact. Le répertoire complet de chaque processus est borné par [le contrat de séparation](../../scripts/unified/relational/sealed-room.mjs). Les deux programmes d’acquisition et d’application sont distincts. Fichiers d’origine et générateur absents du répertoire. Coût facturé avant les projections, 32 branches par consultation et plafonds antérieurs. Les épisodes de formation indépendants sont comptés séparément.

```
node --test --test-concurrency=1 tests/unified/evidence-footprint.test.mjs
node scripts/unified/relational/footprint-study.mjs --train <SHA>
node scripts/unified/relational/footprint-study.mjs --collect <SHA>
node scripts/unified/relational/footprint-study.mjs --replay
```

Les deux commandes d’enregistrement nécessitent le gel et des chemins de sortie libres. Le mode sans argument contrôle les archives. Le mode de rejeu reconstruit les acquisitions et toutes les décisions en processus neufs. L’évaluation N3 sur les opérations intellectuelles de GSA se fera séparément. Droits, pilote, U447z, H, site et AC en pause sont préservés.
