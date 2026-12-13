# RS-04E · Une obligation de maintien peut-elle expirer ?

13 décembre 2026 · [Protocole](PROTOCOLE.md) · [Parcours continus](parcours.json) · [Propositions et témoins](raisonnement.json) · [Transferts](transferts.json) · [Chantier commun](../../RS-04.md)

**SS11 accorde sept crédits en 258 gestes depuis L1, sans reprise.** Les six premiers niveaux gardent les 214 gestes et les observations de RS-04D. Le septième en demande 44, dont 29 en continuation. Le jeu passe à L8 sur l’image `7b746ffc6129d61b`. La portée de ce résultat est celle du banc expérimental `a602e1880`.

## Ce qui change dans la décision

L’adaptateur lie les deux portes à la commande qui porte la même marque. Une autre commande est visible, sans correspondant évident. Le pilote recherche les appuis manquants à la frontière de la zone du second but. Il avance une hypothèse vérifiable sur un déplacement de charge puis s’arrête au geste qui doit départager cette hypothèse de l’inertie. Le plan pour la suite n’existe pas encore.

| Geste du L7 | Observation | Conséquence |
|---|---|---|
| 17 puis 19 | Le premier acteur ouvre les portes. Le second prend la relève. | Le premier peut traverser. |
| 28 puis 30 | Le premier acteur est sur son but. Une charge remplace le second sur la commande. | Les portes restent ouvertes pendant l’exploration. |
| 33 | La commande isolée déplace une charge, révèle un piston de même marque et crée un appui. | Le pilote vérifie le retour, puis reprend ses propositions. |
| 37 | La charge qui maintenait les portes devient un appui. Les deux portes se ferment. | Le premier but reste occupé et le chemin restant devient praticable. |
| 44 | Le second acteur atteint son but. | Crédit officiel et affichage de L8. |

La BCA fournit C08, C19, C13, C27, C25 et C28. Le pilote conserve les conditions, les relations proposées et les deux références d’observation. La fonction commune `review` d’Inner Voice évalue les propositions en ordre de dépendance. La nécessité de garder la commande est réexaminée à partir de deux projections de la même situation. Le lien entre commande et portes reste vrai. L’obligation de maintenir l’ouverture est contredite, son conseil est suspendu, la réaffectation devient admissible. Un échec de prédiction coupe le plan. Le test de retrait vérifie séparément chacune des cinq conditions du réemploi.

Cette capacité est bornée. La décomposition, le type de question et les alternatives sont programmés. Le pilote instancie et révise les propositions avec les faits du parcours. Le test de nécessité compare l’accès géométrique et la conservation du premier but. Une recherche physique doit encore trouver une suite. Les textes du lecteur sont des commentaires éditoriaux, sans contribution au compteur de phrases composées du Resolution Summary.

## Attribution

| Politique | Geste 34 de L7 | Gestes L7 | Crédit | Reprises | Écarts L7 |
|---|---|---:|---|---:|---:|
| RS-04D | autre parcours | 240 | non | 1 | 18 |
| RS-04E complet | haut | 44 | oui | 0 | 0 |
| Sans révision | sélection | 240 | non | 0 | 6 |
| Sans réaffectation | sélection | 240 | non | 0 | 6 |
| Recherche libre après la sonde | haut | 44 | oui | 0 | 0 |

Les quatre bras du pilote partagent les mêmes gestes et reçus jusqu’au 33e geste de L7. Sans révision, l’obligation initiale persiste. Sans réaffectation, la charge immobilisée ne peut pas être consommée comme appui. Dans les deux cas, le moteur conserve ses recherches de secours. Ces retraits testent deux contraintes précises. **La recherche libre après la même préparation obtient aussi 44 gestes.** Le résultat établit que la révision peut lever une contrainte devenue inutile. Il ne prouve pas qu’elle apporte un crédit supplémentaire face à toute recherche.

Un contrôle hors ligne donne dès l’entrée la même hypothèse de piston à une recherche guidée uniquement par la distance aux buts. À largeur 160, elle ne produit aucun plan après 36 075 états extraits sur L7. La préparation symbolique et la suite en extraient 5 214. Cette comparaison porte sur le guidage global. Elle ne permet pas d’isoler le gain d’Inner Voice. Les projections de ce contrôle ne comptent jamais comme crédits.

## Transfert et limites

Le diagnostic de développement a utilisé la définition statique des circuits pour comprendre le piston masqué. L7 est donc un cas de mise au point. Le pilote ne reçoit que l’observation et la mémoire, sans identifiant de niveau, chemin d’auteur ni coordonnées de solution. Les scripts d’essai séparés construisent les cartes. Tous les transferts utilisent les rôles déjà acquis à l’entrée de L7.

* Après le premier gel `1691fbacb`, 9 variantes de L7 sur 9 et 2 cartes construites sur 6 ont reçu le crédit. Les quatre autres ont provoqué une abstention. La première exécution continue a également révélé une valeur absente dans la mémoire des rôles. Le second gel encode ce rôle explicitement et teste la sérialisation.
* Après correction, les 9 variantes et les 6 cartes de développement sont créditées. Le pilote envisage aussi de conserver une charge ou d’utiliser un chemin terrestre existant. Ces 15 résultats sont des contrôles sur des cartes connues.
* Sur six cartes supplémentaires après le second gel, la longueur des rayons et les liaisons entre rives changent. Le pilote obtient 6 crédits sur 6, avec dépôt dans trois cas et maintien dans les trois autres. Les deux retraits obtiennent chacun 3 crédits sur 6. La recherche libre après préparation en obtient 6. Sur ces variantes, une abstention signifie que la famille étudiée n’a plus de plan. Le moteur de secours n’est pas évalué.
* Trois contrôles négatifs portent sur une marque ambiguë, une commande inerte et un premier mouvement empêché. La marque ambiguë suspend la liaison. Les deux échecs coupent le plan aux gestes 33 et 1.

Les nouvelles cartes partagent les règles de SS11. Le transfert à un autre jeu et l’avantage sur un planificateur libre qui dispose des mêmes hypothèses restent ouverts. Le prochain test utile est de faire générer plusieurs interventions concurrentes avant de choisir la première, de mesurer leur coût face à la recherche libre et de vérifier qu’une prémisse démentie provoque une nouvelle proposition.

## Reproduction avec Node 24 depuis la racine

```powershell
$d = "docs/diagnostics/sic-raisonnement-symbolique/rs04/revision"
$r = New-Item -ItemType Directory -Path (Join-Path $env:TEMP ([guid]::NewGuid().ToString()))
node "$d/banc.mjs" témoin "$r/e-base.jsonl"
foreach ($mode in "complet","libre","sans-révision","sans-réaffectation") {
  node "$d/banc.mjs" $mode "$r/e-v2-$mode.jsonl"
}
node "$d/mesurer.mjs" $r.FullName "$r/prefixeE.jsonl"
node "$d/vérifier-voix.mjs" "$r/e-v2-complet.jsonl.revision.json"
node "$d/variantes.mjs" "$r/e-base.jsonl.7.json"
$env:RS04E_DISTANCE = "1"
try { node "$d/variantes.mjs" "$r/e-base.jsonl.7.json" } finally { Remove-Item Env:RS04E_DISTANCE }
node "$d/lecteur.mjs" $r.FullName "$r/SS11-RS04E.html"
```

Le contrôle historique de continuité couvre L1–L5 avec 25 reçus inchangés et le préfixe SS10 archivé. Le script de mesure contrôle aussi L6 et les retours de L7, puis rejoue chaque succès depuis L1 avec comparaison des images. L’écart d’apprentissage de L1 à la révision 14 reste identique dans tous les bras. Aucun geste de L7 ne présente d’écart dans le parcours complet. Le site, la branche principale et les 109 jeux publiés restent en dehors de cet essai.
