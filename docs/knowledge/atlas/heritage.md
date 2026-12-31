# AC6 · Ce que deviennent les 226 modèles et 226 principes hérités

**On peut maintenant suivre chaque paire depuis son contrat de départ jusqu’à un calcul éprouvé et à sa limite.** La [table des 226 correspondances](correspondances.md) donne, pour chaque modèle et son principe, des rapprochements avec les formes générales de l’atlas. Les tests d’origine et les tests du rapprochement sont distincts. Reproduire le raisonnement complet d’une ancienne compétence reste un travail supplémentaire.

## Une ligne, deux jugements et une épreuve

Pour W063, revenir à une même position peut laisser un savoir utile si ses repères sont restés stables. Le modèle rapproche la restauration d’un état et l’identification d’un repère. Le principe rapproche la portée d’une révision et la réutilisation d’une mesure. Le [test local](../../../tests/knowledge/atlas/inheritance-061.json#L4) force deux conclusions à dépendre de deux prémisses différentes. Changer la première rend seulement la première conclusion révisable. Le calcul retrouve cet effet. Il ne détermine pas comment réidentifier un repère dans une scène quelconque.

À partir de cette même forme de révision, [AC9c](AC9c.md) vérifie en jeu si une découverte exige d’abandonner tout un trajet. Ce cas montre un réemploi de la méthode de comparaison. Le contrat historique W063 n’est jamais introduit dans l’épisode. Sa présence dans cette table n’a déclenché aucune action.

| Portée du rapprochement | Modèles | Principes | Sens de la décision |
|---|---:|---:|---|
| Projection limitée | 28 | 5 | Une forme existante traite une partie nommée de la relation |
| Assemblage proposé | 155 | 219 | Plusieurs calculs paraissent pertinents. Les rôles, les méthodes pour passer de l’un à l’autre et l’usage complet restent à vérifier |
| Opération manquante | 41 | 2 | Une opération essentielle manque dans le rapprochement étudié, même si des calculs auxiliaires existent |
| Analyse ouverte | 2 | 0 | W132 et W217 demandent de réévaluer l’identification de ce qui est adressé ou rendu disponible |
| **Total** | **226** | **226** | Les deux rôles restent distincts |

Les 43 lacunes sont des **occurrences**. Plusieurs peuvent appeler la même opération plus générale. Ce tri n’établit ni 43 nouveaux archétypes ni l’impossibilité d’une autre composition avec les calculs existants. Aucun doublon logique complet n’est déclaré sur la seule base d’un nom ou d’une adresse partagés.

## Quatre vagues vérifiables

| Contrats | Formes citées | Calculs distincts éprouvés | Lacunes sur les deux côtés | Analyses ouvertes | Cas dont le résultat éprouvé a un destinataire dans le vocabulaire initial d’AC9c |
|---|---:|---:|---:|---:|---:|
| [W001–W060](../../../tests/knowledge/atlas/inheritance-001.json) | 102 | 53 | 10 | 0 | 2 |
| [W061–W120](../../../tests/knowledge/atlas/inheritance-061.json) | 102 | 51 | 10 | 0 | 4 |
| [W121–W180](../../../tests/knowledge/atlas/inheritance-121.json) | 112 | 53 | 13 | 1 | 1 |
| [W181–W226](../../../tests/knowledge/atlas/inheritance-181.json) | 97 | 44 | 10 | 1 | 2 |
| **Ensemble dédoublonné** | **210** | **144** | **43** | **2** | **9** |

Les 210 formes citées comptent 113 formes du monde, 82 de raisonnement et 15 de mobilisation. Sur les 144 calculs directement éprouvés, la répartition est de 78, 55 et 11. Le même calcul peut être réutilisé dans plusieurs vagues. Les 226 comparaisons emploient 452 situations, avec une réponse attendue explicitement fixée par situation. Un résultat vide ou faux peut être une conclusion. Une non-applicabilité garde son propre statut.

Dans neuf cas, la sortie du calcul éprouvé possède un autre consommateur déclaré par le même terme dans le vocabulaire AC9c. Ce sont cinq sorties distinctes. Les autres calculs peuvent être appelés directement par du code ou fournir une réponse finale. Cette mesure sert à rechercher les chaînons manquants. Elle ne prétend pas que les 217 autres cas devraient systématiquement avoir un successeur.

### Ce qu’il faut distinguer

- **W014 et W039**. Obtenir la même configuration terminale après permutation ne garantit pas la légalité du premier geste. L’état intermédiaire et les droits au moment du geste doivent rester représentés.
- **W061 et W082**. Une sonde peut être nécessaire pour choisir et inutile à la transition elle-même. Une préparation sans effet immédiat peut au contraire avoir un véritable effet différé. L’intervention doit conserver la même suite et préciser qui consomme le changement.
- **W106 et W123**. Une affectation exclusive peut encore réserver les accords exacts ou préserver le seul porteur d’une fonction ultérieure. Résoudre une affectation quelconque ne règle pas ces priorités.
- **W173 et W176**. L’occupation peut survivre à une substitution, alors qu’une capacité personnelle se déplace. Une propriété du lieu et un engagement envers le porteur ne suivent pas la même règle de révision.
- **W205 et W206**. Deux ordres de visite peuvent avoir la même distribution et le même dernier site. Une rétraction rétablit deux valeurs différentes. Une mémoire suffisante pour avancer peut être insuffisante pour revenir.
- **W225 et W226**. Un centre de rotation change avec son support. Une rupture de symétrie visible et une rupture cachée ne donnent pas le même droit à la réfutation. Le passage réel exige encore une épreuve de trajectoire.

## Filiation et contrôles

Le [relevé U576a](../../unified/evidence/U576a-lineage.json.gz) décrit 208 adresses de programmes côté modèles, 199 côté principes, **371 distinctes au total**. Trente paires emploient la même adresse des deux côtés. 64 rattachements de modèles et 73 de principes partagent leur adresse avec au moins une autre entrée. Les compteurs d’entrée de fonction sont positifs pour 185 modèles et 180 principes. Ils ne renseignent ni l’argument traité, ni l’effet obtenu, ni son rôle dans une décision.

Le [relevé U448e](../../unified/evidence/U448e-expansion.json) contient les vérifications exécutables de départ. Les 32 fichiers et leurs empreintes correspondent. Les 501 tests historiques ont été rejoués avec succès. Les 207 premiers textes sont contrôlés par le condensat de leur paire dans [le répertoire initial](../../unified/distillation/widening.json). Pour les 19 suivants, le rapprochement repose sur les deux contrats publiés sous la même empreinte, leurs tests, la relation et la limite décrites par U576a. Les admissions individuelles ne sont pas lues.

L’[examinateur de filiation](../../../scripts/knowledge/atlas/inheritance.mjs) fonctionne hors pilote. Il compare les énoncés et les tests aux contrats, reconstitue les groupes d’adresses, contrôle les références des deux côtés, réexécute les 452 calculs et rejette les comparaisons répétées à l’identique ou inversées. Chaque fiche détaillée renvoie les rôles, les conséquences, la vérification discriminante, la prémisse à revoir et les consommateurs directs reconnus. Les quatre axes et les quatre aspects sont présentés dans le [rapport de structure](README.md).

```powershell
node scripts/knowledge/atlas/inheritance.mjs --verify
node scripts/knowledge/atlas/inheritance.mjs W063
node scripts/knowledge/atlas/inheritance.mjs reasoning.revision.scope
node scripts/knowledge/atlas/inheritance.mjs '!'
node --test tests/knowledge/atlas/inheritance.test.mjs
node --test --test-concurrency=1 tests/unified/expansion-*.test.mjs
```

Les identités et la filiation restent hors des requêtes de décision. Aucun nouvel accès à un jeu et aucune qualification indépendante ne sont impliqués dans cette revue.
