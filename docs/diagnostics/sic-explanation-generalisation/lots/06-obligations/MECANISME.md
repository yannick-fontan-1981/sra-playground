# Lot 06 · De l'ensemble décrit à l'ensemble à explorer

## Quelle connaissance a été extraite ?

À A60, la décision décrit une seule cible considérée parmi trois sites reconnus. À A68, elle en décrit deux, dont une sans route trouvée. La seule destination choisie aurait perdu cette information. L'objet de l'apprentissage est donc l'ensemble que le moteur doit transmettre à sa recherche de chemin.

| Origine | Donnée ou opération |
| --- | --- |
| Analyste | Domaine de première route, rôles « mesurer un déplacement » et « maintenir un contact », retrait d'un site déjà mesuré, choix parmi trois relations de priorité. |
| Spécialiste | Détection des nœuds, des blocs associés et du corps, regroupement des préparations, places disponibles, priorité éventuelle d'une impulsion, maintien et vérification des effets. |
| Préfixe natif | Trajet déjà exécuté, déplacement observé et daté, persistance encore à vérifier au départ de chaque site. Les commandes de déplacement et d'enregistrement sont déjà disponibles. |
| Induction hors ligne | L'ensemble enseigné à A60 élimine l'égalité et la priorité inverse. La règle retenue place la mesure devant le maintien. |
| Déduction au moment du choix | Lier les rôles aux objets actuels, conserver toutes les cibles non dominées, faire chercher les routes vers elles. Après chaque déplacement observé, recalculer ce qui reste à mesurer. |

Le critère « mesuré » n'autorise pas à enregistrer. Quand le sujet vient d'activer un site, la persistance est encore à vérifier. Un déplacement contradictoire interrompt la prévision. L'enregistrement exige encore un effet admissible, les préparations retenues, une position cohérente et les autres gardes. Le retour doit notamment restituer les régions et modifier un indicateur. Les reproductions et leur usage viennent plus tard.

## Ce que prédit le programme

[Journal de compilation](induction.json). Les coordonnées sont internes aux reçus et servent au contrôle. Le code émis ne contient que deux noms de rôle dans l'ordre appris.

| Geste | Données disponibles | Ensemble prédit avant lecture de l'étiquette | Enseigné |
| --- | --- | --- | --- |
| A60 | Une préparation vierge, deux contacts | Les trois sites | La préparation seule |
| A68 | Déplacement observé A67 | Deux contacts | Les deux, dont un sans route trouvée |
| A155 | Deux préparations vierges, un contact | Les deux préparations | Identique |
| A156 | Déplacement observé A155 | Seconde préparation | Identique |
| A162 | Déplacements observés A155 et A161 | Contact restant | Identique |

Une erreur de départ sur les deux décisions d'induction. L'ordre final reconstruit les deux. Il prédit les trois ensembles du L5 sans révision. Le L5 était connu lors de la définition du protocole. C'est une vérification de composition interne et non un échantillon indépendant.

## Séparation des données

Le script `scripts/ebg-compile-targets.mjs` travaille sur l'audit de l'artefact 16487189501. Il isole les décisions de planification et ne transmet à l'interpréteur que la scène, les ressources, les préparations, leurs événements passés et l'historique déjà vécu. Il retire en particulier `history.node`, `history.route` et `history.contactChoice`. Ces champs du Summary ont déjà été produits par le spécialiste, même quand la commande n'a pas encore été envoyée. La cible et ses alternatives servent ensuite à noter la prédiction. Les données de retour de la commande ne sont pas consultées. Les numéros de niveaux délimitent seulement les partitions hors ligne.

L'interpréteur `src/sic/recording-targets.ts` valide les liaisons et les événements. Une préparation explicitement vierge est à éprouver. Un événement absent du contrat, incomplet, ambigu ou daté hors du chemin observé rend le cas inconnu et rend la main au spécialiste. La privation retire seulement la relation de dominance. Les cibles restent soumises aux mêmes coûts et aux mêmes contrôles.

Dans `src/sic/recorded-replay-access.ts`, branche compilée et branche spécialisée sont exclusives. La décision est inscrite avant le premier `pathTo` et recopiée dans la proposition et les faits du Summary. Le producteur conserve l'initiative du moment de replanifier. Il reste responsable de la détection de l'obstacle, de la recherche de la route, de l'exécution, du contrôle de la persistance et de l'enregistrement. Le programme ne découvre pas que l'obstacle doit être déplacé pour gagner.

## Reproduction sans jeu

Sur la branche expérimentale au SHA du bilan, extraire `result.jsonl.audit.jsonl` du zip SIC candidat 05, puis lancer depuis la racine

```sh
node scripts/ebg-compile-targets.mjs /tmp/result.jsonl.audit.jsonl > /tmp/generated.ts 2> /tmp/induction.json
cmp /tmp/generated.ts src/sic/recording-priority.ts
```

Les scripts de vérification de ce dossier sont uniquement des lecteurs d'archives. Leurs index et points de contrôle ne sont jamais chargés par le moteur.

Contrôle de masquage supplémentaire. [masquer.py](masquer.py) enlève matériellement les images avant et après, les reçus, les états acquis, les sorties en texte et les champs de choix inutiles. Il conserve les partitions et les étiquettes requises pour noter les prédictions. Les copies des faits dans ce fichier réduit ne constituent pas un contrôle indépendant de provenance. L'accord des trois sources est vérifié dans l'original. Le fichier réduit de 431 Kio redonne à l'octet près le programme (SHA-256 `d5e09a67d51b249bf3a0b043adb7dfb4c1e6cf6c4733b2badb06de2696f2a90b`) et le journal (`29b01adbe59b5a7daeb492322e3fca8ea617350e2903a1a01ae3f91903c9f063`).
