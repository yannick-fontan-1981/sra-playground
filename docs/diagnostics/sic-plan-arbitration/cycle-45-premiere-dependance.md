# Cycle 45 — Franchir la première ouverture dont le trajet dépend

Au [cycle précédent](cycle-44-reprise-hors-axe.md), une porte distante déjà ouverte faisait choisir un trajet dont le premier pas engage le partenaire sur une plateforme temporaire. La porte sortait ensuite de la perception. La garde du trajet fermait le préfixe alors que la plateforme restait praticable.

Le moteur considère les ouvertures et les surfaces dont les appuis sont encore observés. Une offre de franchissement se rattache au premier de ces sites que son propre chemin atteint. Ce choix suit l'ordre physique du trajet, indépendamment de l'ordre d'acquisition des preuves et du type de passage. Le but immédiat du préfixe reste une sortie stable de ce franchissement. Une nouvelle offre peut alors reprendre vers le site suivant.

Sur la plateforme combinée à deux caisses, la seconde commande est déjà active au geste 15. L'offre choisie après le geste 34 est liée à la plateforme. Les gestes 36 et 37 entrent puis sortent de la surface. À l'observation suivante, le reçu de la porte distante prend le relais. Le rejeu instrumenté conserve la même trace de 66 gestes et confirme les deux gardes successives.

## Contrôles au même budget

Les rejeux utilisent 80 opérations et 70 secondes actives, avec undo et reset disponibles. Le moteur de référence est `84100354` et le candidat testé `e130b48d`. Les niveaux officiels SS10–SS25 restent sous scellés.

| Banc | Référence | Candidat | Traces identiques |
| --- | ---: | ---: | ---: |
| Banc connecté initial | 6/6 | 6/6 | 5/6 |
| Virages et détours isolés | 12/12 | 12/12 | 10/12 |
| Virage et détour combinés | 5/6 | 6/6 | 5/6 |
| Plateforme en seconde position | 3/3 | 3/3 | 3/3 |

Les trois nouveaux parcours testent porte puis plateforme, piston puis plateforme et deux plateformes successives. Le [scellement](cycle-45-scellement-plateforme-distante.json) retire la mise sous tension de la seconde surface dans le graphe physique. Les trois variantes deviennent insolubles avec ce retrait. À budget égal, les deux moteurs réussissent les trois variantes avec les mêmes traces. Le candidat totalise 27/27. TypeScript et sept tests ciblés passent. [Reçus et ordre des gardes](cycle-45-recu-premiere-dependance.json)

## Rapprochement avec les archives

Les 27 victoires sont projetées dans la même signature que les jalons archivés. Elle conserve les rôles déplacés, les changements de ressources, les rotations et l'identité des circuits entre jalons. La comparaison examine les intervalles de deux jalons consécutifs d'un niveau et cherche leur réalisation dans un même trajet synthétique. Elle complète le registre du cycle 38 sans lancer les niveaux archivés.

Le rapprochement passe de **14 à 25 paires sur 831**, avec **11 paires nouvelles dans 9 niveaux**. Les 27 parcours ajoutent des correspondances locales. Le rapprochement complet reste à **0/128**. Les signatures projetées donnent une correspondance de transitions et laissent ouvertes les différences de géométrie, de visibilité et de budget qui empêchent de conclure à une résolution officielle. [Résultat de l'audit](cycle-45-rapprochement-archives.json)

## Reproduction

```sh
set -e
diagnostics=docs/diagnostics/sic-plan-arbitration
revision=e130b48d4b2fe2ce9fb6b111af5d07058ea90fdc
mkdir -p profils recus
for seal in cycle-41-scellement-atelier-commun.json cycle-44-scellement-reprise-hors-axe.json \
  cycle-44-scellement-combinaison.json cycle-45-scellement-plateforme-distante.json; do
  node -e 'for(const row of require("./"+process.argv[1]).rows)console.log(row.id)' "$diagnostics/$seal" |
    while IFS= read -r id; do
      node scripts/measure-sic-staged-loads.mjs native "recus/$id.json" "$diagnostics/$seal" "$id" "$revision" "profils/$id.json"
    done
done
node scripts/measure-sic-staged-loads.mjs audit-sources rapprochement.json profils "$revision"
```
