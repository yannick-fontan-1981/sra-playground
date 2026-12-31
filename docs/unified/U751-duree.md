# U751 · Quand un passage cesse d'être disponible

Question déclenchée par [U749](U749-rappel.md) et les premières pertes de U750, dans le cadre de [P5–P6](GSA-unification-modelisation-raisonnement-decision.md) et [F6](GSA-filiation-specialisation-apprentissage-continu.md). Diagnostic sur les seuls départs de développement. Contrôle U750 toujours indépendant.

## Première rupture

L'examinateur rejoue les parcours de K isolé qui ont produit des trajets. À chaque geste, il compare l'empreinte de la décision et du retour à U749, puis extrait l'assertion publique du modèle. Il teste le prochain passage que le modèle s'était engagé à reconsidérer. La géométrie admise, le signal actuel et le projet futur sont observés séparément. La mesure n'injecte ni demande ni candidat.

| Parcours | Gestes | Suites à contrôler | Prochains passages sans signal | Même transition réintroduite |
|---|---:|---:|---:|---:|
| AMZE | 34 | 28 | 0 | 0 |
| CAVA | 38 | 35 | 7 | 6 |
| ZIPP | 101 | 95 | 0 | 0 |

150 suites sont conservées intégralement, une est reconstruite avec le même premier geste. Sur les sept interruptions, la destination prévue figure dans les voisins géométriques mais pas dans les commandes d'arrivée que le modèle reconnaît comme offertes. Elles proviennent d'une même situation répétée. À la commande 22 sur CAVA, le modèle est au site local 0, voisins 11 et 6, offre 11 seule. Le nouveau projet commence par 11, 0, 6. L'accès à 6 est impossible à justifier avec la seule hypothèse de permanence de l'affichage. Cela se reproduit aux commandes 24, 26, 28, 30 et 32. À la commande 34, la recherche devient trop limitée pour reconstruire le détour. Le champ `unchangedContext` de l'archive désigne uniquement la même transition dirigée réintroduite dans la projection. Aucun fait interne n'établit que le monde doit rester identique.

## Principe à tester

Une indisponibilité locale soulève une question de durée. Toute projection ultérieure qui réutilise la relation doit préciser la condition de son rétablissement. Il peut s'agir d'un nouveau point de départ, d'un changement de rôle, d'une ressource, d'un effet à distance ou d'une évolution spontanée. Le silence d'un indicateur seul ne donne ni une interdiction définitive ni la cause d'un changement.

Première comparaison expérimentale. Garder le signal à un pas, propager une absence limitée à la transition, puis proposer une contrainte sur une classe d'objets et une expérience de modification. Conserver une hypothèse concurrente locale. Comparer la persistance seule, la perte de l'effet de réouverture, l'oubli après une étape et la revalidation après le retour. Mesurer la décision et le budget du même modèle, sans modifier H. Faire varier l'utilité réelle d'un détour en C. Préserver le résultat négatif si la prudence empêche une autre solution.

## Reproduction

[Archive](evidence/U751a-window.json.gz) et [examinateur](../../scripts/unified/route-gap.mjs). Node 24 sur U751a, même liaison détachée que U749a. Le premier appel exige un chemin neuf et les dépendances natives. Le second vérifie l'archive livrée.

```
node scripts/unified/route-gap.mjs ../u-lab/U751-contact.json.gz
node scripts/unified/route-gap.mjs
```

Ce diagnostic est un rejeu causalement neutre sur trois parcours ouverts. Il ne qualifie aucune politique nouvelle.
