# Contribution causale dans un modèle observé

**Ce que l’on gagne sur les sept premiers niveaux testés** — SS15 économise quatre gestes. SS18 passe avec la version actuelle, mais une petite modification des priorités du GSR historique y parvient aussi. **Aucun niveau supplémentaire attribuable au score algébrique** dans cette série. Les quatre contrôles par simple minimisation du coût reproduisent même les commandes et les retours image par image.

[Les 28 déclencheurs, les opérations à tester et les essais du catalogue](COHERENCES.md) · [Mesures et empreintes](results.json) · [Exemple de mouvement](scores-SS15.json) · [Exemple de livraison](scores-HDLE.json)

## Ce qui planifie effectivement

- SIC disposait déjà de 28 schémas de questions. Chacun spécifie des prémisses, des distinctions, un essai, une attente et parfois des alternatives. Un fait doit être attesté dans l’observation courante. La [requête relationnelle](../../../../src/sic/algebra/coherence-operations.ts) unifie les variables par jointure, filtre les inégalités et instancie les essais et les prévisions. Un calcul incomplet ne délivre aucun objectif. Le lecteur du domaine doit encore fournir des critères observables.
- Les [tests](../../../../tests/gsr-algebra-causal-contribution.test.ts) reproduisent les questions du moteur historique pour les 28 schémas et contrôlent le retrait de chaque prémisse, les doublons, la distinction et l’arbitrage avec un lecteur binaire artificiel. Cela couvre l’interface entre question et objectif, sans établir que 28 expériences distinctes ont été conduites dans les jeux.
- Dans les deux nouveaux usages du [score](../../../../src/sic/algebra/causal-contribution.ts), C14 regroupe les conditions de réussite supposées. C27 écarte du classement une suite qui perd un acquis à son terme s’il reste un critère à remplir. Si tous les candidats sont écartés, l’ancien planificateur peut reprendre la main. C21 rattache la différence simulée à un producteur et à un besoin. C28 signale en plus que le critère était initialement absent. Ces liens décrivent la justification et ne donnent aucun bonus. Ils ne découvrent pas seuls toute la chaîne des prérequis.
- Le [mouvement](../../../../src/sic/motion-contribution.ts) conserve une hypothèse de rôle par acteur qui explique la trajectoire initiale. Pour une cible donnée, le retour prévu est l’occupation de cette case. Un écart de position ou une commande refusée remet en cause le raccourci. Sur SS13, le premier prototype insistait jusqu’à épuiser 240 actions. La reprise de la recherche ordinaire rétablit 49 gestes. Une hypothèse compatible avec un parcours reste réfutable.
- Pour les [livraisons simples](../../../../src/sic/handle-study.ts), l’observation attendue est la présence d’un objet compatible au bon emplacement. Le calcul compare la livraison et une éventuelle seconde livraison accessible à l’état sans cette séquence. Seul le premier trajet est proposé à l’exécution. Le moteur garde ses contrôles et la limite de 16 commandes par décision.
- Ces observations concernent le niveau 1. La réutilisation d’un rôle d’un niveau à l’autre, notamment en présence d’homonymes ou d’effets contradictoires, reste à qualifier.

## Lire les nombres

Pour une proposition p et un témoin q, G est l’ensemble des critères vrais avec p et faux avec q. L est le contraire. Avec B commandes disponibles, on utilise

**S(p | q) = (B + 1) × (|G| − |L|) + coût(q) − coût(p).**

Un critère supplémentaire l’emporte sur toute économie possible dans le budget. Un retour manquant dans l’un des deux futurs donne un score inconnu. Le choix se fait entre propositions admissibles pour le même objectif et le même témoin. Une projection interrompue peut afficher une différence à l’arrêt mais reste inéligible pour le mouvement. La comparaison dépend du modèle et de la suite fixée. Elle ne prouve aucune nécessité dans tous les mondes possibles.

**SS15, observation 15.** Les 14 premières commandes sont identiques. Le trajet initial a encore 31 commandes. Le témoin enlève le premier mouvement et en coûte 30. Le maintien du mouvement vaut −1. Enlever les quatre premiers mouvements vaut +3 face au même témoin et coûte 27 commandes. L’écart vaut donc 4. Le moteur exécute immédiatement le changement d’acteur prévu après ces quatre ACTION2. La fin des commandes est identique. La trajectoire réelle passe de 45 à 41. À critères finaux égaux, la formule se réduit ici à une comparaison de coûts.

**HDLE, observation 1.** La livraison composée retenue prévoit deux cibles acquises en 12 commandes, soit 2 × 241 − 12 = 470. Une autre prévoit les mêmes acquis en 16 commandes et vaut 466. La partie se termine avec exactement la même trace que l’ancien moteur. Le calcul explicite le choix, sans gain mesuré.

## Comparaison native

Chaque cellule indique des commandes exécutées en mode SIC depuis le niveau 1 jusqu’au premier crédit ou à la limite. Un tiret indique un essai non effectué. La dernière colonne compte les observations distinctes associées à une proposition chiffrée et à un ticket, y compris lorsque la décision reste inchangée.

| Jeu | GSR historique | GSR avec priorités modifiées | Avant ce lot | Retrait et coût seuls sur grille | Avec score | Observations |
|---|---:|---:|---:|---:|---:|---:|
| SS15 | 45 | 45 | 45 | 41 | 41 | 13 |
| SS13 | 49 | 49 | 49 | 49 | 49 | 21 |
| SS18 | échec à 240 | 40 | 41 | 41 | 41 | 19 |
| SS07 | 54 | 54 | 54 | 54 | 54 | 0 |
| HDLE | 82 | — | — | — | 82 | 2 |
| HDL3 | 29 | — | — | — | 29 | 0 |
| PRSM | 4 | — | — | — | 4 | 0 |

Le GSR historique réutilise les modules SIC de `62f98cb29`. Le contrôle de priorité ouvre la recherche de déplacement sur grille simple et privilégie la poussée parmi les hypothèses compatibles. La référence avant ce lot est `38e1cff86`. Le contrôle de coût conserve le simulateur actuel, toutes les mêmes variantes et la reprise après refus. Il remplace le calcul symbolique de contribution du mouvement par le minimum du coût parmi les suites complètes réalisant toutes les occupations. Il isole le score ajouté ici, sans retirer l’ensemble des acquis des lots antérieurs.

Le nombre de tickets autorisés correspond aux actions dans chaque parcours. Les empreintes SHA-256 portent sur la sérialisation JSON de la liste ordonnée des quintuplets commande, paramètres, image avant, image après et niveaux crédités. Les identifiants des jeux servent uniquement au banc de mesure.

Vérification dans l’interface locale, mode SIC, départ au niveau 1, arrêt après le premier niveau crédité et affichage du niveau 2 en pause. Captures de [SS15](SS15.png), [SS13](SS13.png), [SS18](SS18.png) et [HDLE](HDLE.png). Le contrôle de continuité en réutilisation seule manque de preuve compatible pour WA30. Ces essais locaux ne valent pas qualification du catalogue.

## Rejouer une comparaison

Depuis la racine du dépôt avec Node 24 et les deux commits historiques disponibles, utiliser un répertoire vide pour chaque série. Le préchargement est réservé au diagnostic. Le journal public enregistre uniquement les tickets après retour.

```powershell
$d = 'docs/diagnostics/gsr-algebra/causal-01'
$observer = 'docs/diagnostics/gsr-algebra/sic-01/public.mjs'
$env:SIC_REPLAY_REFERENCES = (Resolve-Path "$d/references.json").Path
$env:GSA_ARM = 'A'
$env:NODE_OPTIONS = '--import=' + ([uri](Resolve-Path "$d/preload.mjs").Path).AbsoluteUri + ' --import=' + ([uri](Resolve-Path $observer).Path).AbsoluteUri
$out = New-Item -ItemType Directory -Path (Join-Path $env:TEMP ([guid]::NewGuid().ToString()))
foreach ($arm in 'old','priority','ref','cheap','on') {
  $env:ABLATION = $arm
  node scripts/check-sic-chronological.mjs SS15 1 "$out/$arm-SS15" 1 sic
}
Remove-Item Env:NODE_OPTIONS,Env:ABLATION,Env:SIC_REPLAY_REFERENCES,Env:GSA_ARM
```

Le prochain test discriminant doit opposer une action courte qui détruit une condition utile à une préparation plus longue qui permet ensuite la réussite. Comparer sur les mêmes candidats le coût seul, le score avec préservation et le crédit réel.
