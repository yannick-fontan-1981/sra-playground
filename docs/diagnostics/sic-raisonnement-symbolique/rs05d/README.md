# RS-05D · Partager les expériences entre stratégies de SIC

13 décembre 2026 · [Protocole préalable](PROTOCOLE.md) · [Mesures et empreintes](resultats.json) · [Justificatifs des décisions](tickets.json) · [Vérificateur](preuves.mjs)

**LP85, huit niveaux en continu, passe de 189 à 154 gestes. Les 35 gestes économisés sont tous au niveau 8.** Le gain est établi face à la règle directe avec appui de RS-05C. Cette règle atteint elle aussi 154 gestes si elle reçoit la nouvelle mémoire et compare directement les mêmes zones. Le progrès démontré sur ce jeu est la réutilisation des expériences. La supériorité propre de l'arbitrage symbolique à information égale reste ouverte.

LP85 est distinct de Sinking Star, CATR, UPST et CONN. Il a été choisi après avoir repéré une répétition dans les observations de référence. C'est un cas de développement. Le choix du jeu et les témoins principaux ont été [consignés avant modification du moteur](PROTOCOLE.md). Les deux comparaisons directes supplémentaires sur CONN transposé sont exploratoires.

## Parcours natifs depuis L1

| Version sur LP85 | L1 | L2 | L3 | L4 | L5 | L6 | L7 | L8 | Total |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| RS-05C | 5 | 20 | 18 | 13 | 18 | 20 | 13 | 82 | 189 |
| RS-05D | 5 | 20 | 18 | 13 | 18 | 20 | 13 | 47 | **154** |

Les deux exécutions strictes utilisent les mêmes plafonds d'origine, un seul processus de jeu par exécution, sans annulation ni remise à zéro. Toutes les commandes sont autorisées par SIC. Les empreintes cumulées jusqu'à L7 sont identiques. Le gain représente 42,7 % des gestes du L8 et 18,5 % de la partie. Aucun crédit supplémentaire. CONN original conserve les six crédits en 45 gestes (8, 5, 10, 4, 9, 9), comme [RS-05C](../rs05c/README.md).

## Comment disparaissent 35 essais

1. Aux gestes 108 à 142, `sic_subset_experiment` essaie 35 sites. Aucun changement visible pendant les essais ni à leur terme. Le témoin direct rejoue ensuite les 35 commandes à l'identique avec `sic_learn_scope_effects`.
2. Dans RS-05D, la deuxième stratégie retrouve pour chacun l'action, la question, l'auteur et les références d'observation avant et après. La BCA (C13) oppose une réaction visible à l'absence de réaction. Inner Voice vérifie l'origine, la lisibilité et la conservation du groupe pertinent. Le silence observé vaut uniquement pour ce test visible. Une action peut avoir un effet caché.
3. Le lecteur renonce à refaire les essais. La mémoire ne délivre aucune commande. L'arbitre choisit `sic_verify_slot_permutation` au geste 143, qui change 141 pixels. Les douze gestes restants, à partir du 143 inclus, coïncident avec la fin du parcours témoin.
4. Un simple cache du plateau complet reporte la répétition au geste 145. Le plateau a changé ailleurs, la question locale reste comparable. RS-05D consulte les mêmes 35 observations aux gestes 143, 145, 146 et 147. Le décompte porte sur les 35 doublons effectivement supprimés.

La [mémoire native](../../../../src/sic/functional-memory.ts) appartient à une session et suit les observations consécutives. Le site cliqué, le groupe, les formes, le contexte et leurs pixels proviennent de l'observation. Une rupture, un changement de niveau ou d'interface, une annulation ou une réinitialisation interrompent le transfert. Un nouvel essai du même site remplace son ancienne preuve. Un retour animé au plateau initial ne vaut jamais silence. Le contrôle C24 de provenance est aussi exercé dans le test du catalogue. Il ne constitue pas une attribution causale à C24.

## Retraits contrôlés sur LP85

| Décision testée | L8 | Total |
|---|---:|---:|
| Règle directe avec appui de RS-05C | 82 | 189 |
| RS-05D sans lecture interstratégies | 82 | 189 |
| RS-05D sans sélection C13 pour le transfert | 82 | 189 |
| RS-05D sans arbitrage Inner Voice, repli sur plateau identique | 82 | 189 |
| Appui direct et mémoire du plateau entier | 82 | 189 |
| Appui direct et comparaison locale de la même mémoire | **47** | **154** |
| RS-05D complet | **47** | **154** |

Les [retraits](ablation.mjs) concernent la décision étudiée. Ils ne désactivent pas tout le raisonnement de SIC. La règle avec appui de RS-05C s'applique aux prolongements de séries et n'intervient pas dans les répétitions de LP85. Le témoin direct local est donc essentiel. Il décide sur les faits conservés sans utiliser le verdict symbolique pour choisir. Il reproduit exactement la trajectoire complète. La dépendance de notre implémentation à C13 et à Inner Voice ne suffit pas à établir leur nécessité algorithmique.

## Transmettre aussi un effet positif et réviser une hypothèse

Deux [variantes d'interface](../rs05c/variantes.mjs) déjà utilisées sur CONN L1 changent les observations publiques. Le jeu source assure les transitions. Elles ne comptent pas comme des jeux supplémentaires.

| CONN L1 | Sans mémoire | Avec mémoire et révision |
|---|---:|---:|
| Formes modifiées | 42 | **19** |
| Interface transposée | 25 | **9** |

Dans le premier cas, la stratégie d'apprentissage par groupes observe un prolongement au geste 16. L'exploration des commandes réutilise cette observation au geste 17. Dans le second, le geste 5 laisse deux associations possibles. Le geste 6 teste (43,17). La case attendue reste vide après la réaction. L'autre commande (43,20) figurait déjà dans la proposition précédente. Au geste 7, le moteur retient cette possibilité en citant l'observation qui contredit la première. Onze pixels changent.

| CONN transposé, avec mémoire | Sans révision de la liaison | Avec révision |
|---|---:|---:|
| Choix direct avec appui | 26 | 9 |
| Choix par C13 | 26 | 9 |

Les six premiers gestes sont identiques. La révision de l'hypothèse explique le gain de 17 gestes dans cette expérience. Le choix direct enrichi réutilise le même mécanisme de révision, y compris le contrôle Inner Voice du résultat. L'expérience isole donc la révision et ne prouve aucun avantage supplémentaire du sélecteur C13.

## Reproduction et limites

Moteur témoin `ea1c2bed338dd92db18d4fb1e7a6ae59159c11d7`. Moteur candidat `22f227cccd21bcc49be6659d9def9320aa1f522f`. Depuis la racine du candidat avec Node 24 et les deux environnements de jeu préparés, donner à `mesurer.mjs` un dossier de sortie neuf et le chemin de la copie témoin au commit indiqué.

```powershell
$d = 'docs/diagnostics/sic-raisonnement-symbolique/rs05d'
node "$d/mesurer.mjs" <sortie-neuve> <copie-RS-05C>
node "$d/preuves.mjs" <sortie-neuve>
node --test "$d/memoire.test.mjs" "$d/../rs05c/role.test.mjs" "$d/../rs05b/role.test.mjs"
node node_modules/typescript/bin/tsc --noEmit
```

La première commande lance les parcours stricts sans instrumentation puis les 15 comparaisons instrumentées et leur vérification. La deuxième permet de revérifier les fichiers existants. Les références de session et les durées peuvent varier. Les témoins utilisent les mêmes entrées publiques et une limite d'étude de 100 gestes par niveau.

TypeScript et 17 tests ciblés validés. Le contrôle de continuité sur archives couvre 182 niveaux de 27 fichiers. Il ne remplace pas une nouvelle campagne des 109 jeux. Branche expérimentale `experiment/sic-rs05d-memoire`, hors de main et sans déploiement.

Pour l'étape suivante, figer le concurrent avec mémoire locale, appui et révision. Choisir à l'avance un autre jeu présentant plusieurs hypothèses aux prédictions distinctes. Vérifier que la sélection du test discriminant change la première décision et réduit effectivement le coût ou permet un crédit supplémentaire.
