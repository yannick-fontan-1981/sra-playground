# RS-08K · Départager plusieurs conditions d’appui

[Protocole](PROTOCOLE.md) · [Moteur des hypothèses](../../../../src/sic/pressure-hypotheses.ts) · [Résultats](resultat.json) · [Contrôle des décisions](verify.mjs)

| Jeu | L1 | L2 | L3 | L4 | Cumul crédité |
| --- | ---: | ---: | ---: | ---: | ---: |
| SS13 | 49 | 115 | 84 | 32 | 280 |
| SS15 | 45 | 31 | 68 | plafond de 240 | 144 |

SIC actif depuis L1, un travailleur par jeu, arrêt à quatre crédits ou au plafond, moteur `fc1c43e15`. Les six traces des L1 à L3 sont identiques à 08J. Les preuves de mouvement qui figurent sur la première décision du L4 ont été acquises au L1. SS13 gagne un crédit sur 08I. L’ancien pilote savait déjà passer ce niveau en 31 commandes au lieu de 32.

Sur SS15, deux plaques occupées partagent la marque d’un passage ouvert. C08 permet de les associer. Le moteur envisage des conjonctions et des seuils sur des groupes de deux à cinq sites. Il privilégie un essai isolé abordable, puis compare les résultats possibles et le nombre d’alternatives restantes. Il compte les sélections dans la préparation. C13 confronte les prédictions et C25 traite un relâchement. Après le premier retrait, deux des quatre explications restent compatibles. Le rétablissement au geste 4 ne les départage pas. Au geste 6, un autre retrait montre que les deux plaques sont nécessaires parmi les explications envisagées. Cette preuve est citée aux passages distincts des gestes 16 et 34. Le premier contact utile du second groupe au geste 43 laisse quatre modèles parmi sept. Le lecteur ne sait pas préparer le prochain essai. Il rend la main au lecteur existant. Le L4 reste ouvert.

Sur SS13, la marque périphérique d’un corps déjà connu correspond à celle d’une surface encadrée, distincte du motif des charges. Le lecteur vérifie que l’appui reste occupé. Il constate au geste 6 qu’un acteur entre sur la surface. Le passage constitue une preuve de praticabilité sous cette condition. Il reste à vérifier la nécessité de l’appui.

Les tests changent les formes, échelles, marques et commandes. Ils couvrent aussi une double intervention, une image absente, un retour périmé et une contradiction. Typage et 99 tests ciblés réussis. Continuité contrôlée sur les archives de 182 niveaux de 28 jeux. Aucune nouvelle campagne complète.

## HDLE · Mesure indépendante avant la notion de poignée

[Reçu](hdle.json) · [Montage de la session](hdle.mjs) · [Vérification](verify-hdle.mjs)

Le jeu de `aec9317a7` est associé au moteur 08J de `8bb948de5` par le répartiteur natif. Le vérificateur contrôle les empreintes Git des fichiers du jeu et de SIC. Le L1 plafonne à 240 commandes en 198 secondes. Zéro crédit, 79 images distinctes et 34 couples image et commande répétés. Aucune ouverture enregistrée par la sonde du générateur des 28 cohérences. Le moteur emploie néanmoins quatre familles d’exploration. Les sept niveaux suivants restent non testés. Cette mesure motive le travail sur une relation de prise.

```powershell
$d = "docs/diagnostics/sic-raisonnement-symbolique"
node "$d/rs08k/verify.mjs" .sic-iv08
node "$d/rs08k/verify-hdle.mjs" .sic-iv08/HDLE
node --test tests/sic-pressure-hypotheses.test.ts tests/sic-motion-transfer.test.ts
```

Les deux vérifications de session nécessitent les reçus locaux.
