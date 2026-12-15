# RS-09R · Quand le trajet se trompe et qu’un autre modèle reste valable

[Protocole antérieur à la modification](PROTOCOLE.md) · [Mesures](mesures.json) · [Parcours](parcours.json) · [Tickets FUIT](tickets.jsonl) · [Transferts construits](transferts.json)

Sur le moteur `6fe964969dcd749cdfa3db0047b9b3c8f63611f6`, la nouvelle [opération P26](../../../../src/sic/inner-voice-refutations.ts) sépare ce que chaque prévision disait du même sujet, pour la même intervention. Le [graphe de justification](../../../../src/sic/inner-voice-support.ts) permet de retirer la source de chaque proposition et le retour indépendamment. Le retrait du contraste C13 enlève la préférence et laisse les observations accessibles. Un événement étranger n’est pas une objection.

## FUIT

| SIC depuis le niveau 1 | Gestes L1 | Décisions L1 | Gestes en continuation | Prévisions de route démenties |
|---|---|---|---|---|
| [09O](../rs09o/README.md) | 40 | 19 | 21 | 7 |
| P26 actif | 40 | 16 | 24 | 5 |
| [Retrait du seul appui C13 de P26](sans-appui.mjs) | 40 | 19 | 21 | 7 |

Le geste 22 conduit l’acteur à la position prévue. En coordonnées internes, la route et le mouvement indépendant prévoient la cible en (33, 22). Le modèle de réaction prédit (33, 12), qui est sa position observée. La série se clôt sur l’écart. La décision suivante [réutilise le modèle conditionnel](../../../../src/sic/pursuit-revision.ts) avec le même ordre de réaction, la même scène et les mêmes obstacles. La recherche existante prédit alors un contact en 18 commandes. La comparaison antérieure en annonçait 28, mais l’exécution demandait déjà seulement 18 commandes.

Les 23 premières commandes et leurs effets sont identiques. Les gestes 24 à 26 changent. La divergence des effets physiques dure jusqu’au geste 37. Les 16 commandes du nouveau préfixe, gestes 23 à 38, donnent chacune le résultat prévu. Une seule décision les autorise, avec contrôle intermédiaire et clôture du préfixe exécuté. L’intervention du geste 22 est la seule des sept divergences de 09O qui distingue une réponse précise et unique des autres. La lecture physique est équivoque pour deux retours, les deux modèles physiques sont d’accord dans quatre autres cas.

**Attribution.** Le retrait garde le choix informatif de 09O au geste 12, la mesure, les prédictions et l’objection du geste 22. Il retire uniquement le contraste du graphe qui motive la nouvelle recherche. Il reproduit intégralement l’empreinte et les effets publics de 09O au L1. Le parcours complet actif donne 40, 18, 25, 47, 26 et 26 gestes, soit 182. Les 142 dernières commandes et leurs effets sont identiques à 09O. Le contrôle sans appui s’arrête au L1. Le bénéfice démontré est une meilleure prévision de la suite, à coût réel inchangé.

**Expression du choix.** La [composition à partir des faits](../../../../src/sic/choice-motion-rationales.ts) assemble les deux prévisions, celle du trajet, le constat et le coût de la suite. Le [contrôle](verifier.mjs) vérifie la structure et le rendu, avec des coordonnées de présentation décalées d’une unité. La formulation varie sur les scènes transformées. Cela ne mesure pas la couverture globale des phrases du Resolution Summary.

## GARE et limites

Les 56 gestes et empreintes de [09N](../rs09n/README.md) sont conservés sur les six niveaux. Sur 21 questions C16, 18 restent sans essai et trois sont éprouvées au niveau 6. Le même calcul de compatibilité départage la prévision de retour sur la bonne paire et l’absence de transfert. Les trois résultats concordent avec le premier modèle. La préférence de commande reste inchangée. Seul FUIT démontre la reprise effective d’un autre trajet. Les lecteurs de mouvements et de transferts restent spécialisés.

Les [trois configurations construites](transferts.mjs) font varier orientation, espacement, taille, position, couleurs et commandes. Pour chaque disposition, le calcul retrouve deux départs à 18 gestes. Il conserve le départ transposé parmi les solutions de même coût. Le premier geste choisi peut différer selon l’ordre de parcours des directions. Ces cas utilisent les états publics mesurés et leur transformation géométrique. Ils ne constituent pas des jeux natifs supplémentaires.

## Contrôles

Les deux parcours complets sont chronologiques depuis L1, un travailleur par session, sans annulation ni remise à zéro. Typage et 710 tests réussis. Les tickets de ce FUIT remplacent les précédents dans la relecture des 202 niveaux sur 31 jeux. Le contrat historique de 21 continuations au L1 reste valable. Le contrôle précis de cette étape en exige 24 dont la série de 16 confirmée.

Depuis la racine, les deux contrôles suivants relisent les témoins sans rejouer les jeux.

```powershell
$d='docs/diagnostics/sic-raisonnement-symbolique/rs09r'
node "$d/verifier.mjs"
node "$d/transferts.mjs"
```
