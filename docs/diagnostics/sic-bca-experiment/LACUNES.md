# Ce que SIC devrait encore savoir attendre

Les [119 lectures de code](inventaire/AUTOMATISMES.md) et leurs limites donnent les cas locaux. Cette page en tire des attentes réutilisables. Une capacité est dite ouverte ici lorsqu’on ne dispose pas d’une règle commune vérifiée dans les contextes cités. Un même principe peut exister sous plusieurs formes spécialisées. Les lettres C renvoient aux [14 pistes initiales](MECANISMES.md). Les relations ci-dessous peuvent en traverser plusieurs.

## Trois niveaux de preuve

1. **Lacune observée dans le choix.** Le critère effectivement documenté est plus faible que celui que nécessiterait la question. Le geste peut tout de même réussir.
2. **Portée partielle.** Un programme spécialisé vérifie une partie de la relation ou exige une interface précise. Changer la présentation ou le régime peut invalider cette réutilisation.
3. **Indéterminé.** Le dossier ne permet pas d’attribuer l’attente au moteur. Une explication géométrique plausible ne suffit pas.

## Les cinq choix où la relation cherchée manque au critère

| Situation de F | Décision documentée | Ce qui manque à cette décision |
| --- | --- | --- |
| GORI A30 | Deux commandes inédites sont ordonnées. | Prévoir quels effets concurrents chaque commande pourrait séparer. |
| UPST A1 | La différence entre 539 et 538 pixels départage deux zones. | Estimer si toucher la grande zone apprendrait quelque chose de différent. |
| DICO A71 | Une fois les tests de groupe disponibles épuisés, l’ordre départage les candidats. | Concevoir une autre partition réalisable ou reconnaître que le coût d’en chercher une dépasse le bénéfice. |
| LOGI A22 | L’activation attendue et le coût servent à classer 63 réglages. | Séparer le réglage qui fonctionne sous plusieurs explications du réglage qui identifierait la bonne explication. |
| FITE A58 | Le risque immédiat sert à choisir parmi quatre mouvements. | Prévoir si un risque identique à cet instant se déplacera de la même façon au tour suivant. |

Les [113 lectures](inventaire/lectures.csv) comprennent aussi 11 relations implicites et 8 indéterminées. Pour GARE, KLOT, MOTO, R11L et VALV, l’extrait examiné ne donne pas les faits du choix. Pour ESCT, FT09 et SPOR, les exemples détaillés disponibles relèvent d’une autre session. L’examen du code peut établir qu’un mécanisme existe. Il ne comble pas ces huit trous historiques.

## Attentes générales et critères de réfutation

| Attente formulée sans nom de jeu | Témoin, portée actuelle | Ce qui changerait la décision ou invaliderait l’attente |
| --- | --- | --- |
| Une source garde son identité quand son moyen d’accès change. C01, C04, C13 | **Partielle.** PRSM A5–6 réassocie le lecteur. L’identité locale reste le centre d’un cadre fixe. | Si deux cadres se déplacent ou permutent, la position cesse de suffire. Conserver plusieurs identités ou demander une observation discriminante. |
| Une réponse identique peut provenir de deux obligations distinctes. C02, C07 | **Partielle.** PRSM L3, L5, L6 conservent les deux témoins. TRCP A143 ne tranche pas entre contribution simple et mélange. | Si retirer un apport ne change jamais le résultat ni la validation, suspendre l’obligation de cet apport. |
| Toute mesure possède une durée de validité. C04, C12 | **Partielle.** Les faits de PRSM expirent au changement de niveau. GIGO A57 préserve un ensemble pendant le transport. | Une nouvelle mesure localisée de la même source contredit la première. Rechercher l’événement qui sépare les deux régimes et préserver les autres sources. |
| Une option devenue accessible peut rendre immédiatement utilisable un fait acquis. C08, C09, C14 | **Partielle.** PRSM A7 sert la demande. SIGN A4 teste une marque. | Une commande exécutée en fenêtre ouverte affecte un autre sujet. Réviser le destinataire. Un échec en fenêtre fermée ne tranche pas. |
| La nécessité d’une collecte dépend de la décision visée. C02, C13 | **Ouverte.** La nouvelle famille attend toutes les mesures. DICO A35 et MIND A70 savent classer des tests dans un espace déjà défini. | Si les réponses sont disponibles plus tôt et que toutes les hypothèses restantes prescrivent le même choix, une collecte exhaustive risque de perdre la fenêtre. |
| Des modèles différents peuvent justifier une même action. C03, C13 | **Partielle.** CATL, DNOI et MEMO montrent des accords locaux. Dans SYME A59, les exemples ne séparent pas réflexion et translation. | Si les modèles divergent sur le prochain point, arrêter de traiter leur précédent accord comme une identification de la loi. |
| Une absence peut être un séparateur ou une place à remplir. C02, C06 | **Ouverte hors du contexte local.** CONN A66 et TICT A58 proposent une place manquante. | La réparation brise une autre régularité, relie des groupes incompatibles ou ne provoque aucun effet interprétable. Conserver l’hypothèse du vide intentionnel. |
| L’invariance peut porter sur une relation et non sur les objets séparés. C03, C04, C05 | **Partielle.** AR25 prédit des images réfléchies. Dans R11L, le couple mobile–repère actif peut être mémorisé alors que le test complet porte sur trois positions. | Si seul le repère passif dévie, conserver le mouvement confirmé et retirer l’explication géométrique complète. |
| Une coïncidence de position ne garantit ni occupation exclusive ni arrivée durable. C05, C06, C12 | **Ouverte dans les contrastes cités.** CASC A74 prépare une arrivée. WA30 distingue approche et attache. | Une occupation simultanée visible ou un départ différé ferait passer d’une loi d’exclusion à une hypothèse de temporisation. |
| Un effet peut dépendre d’un maintien temporaire. C07, C08, C10 | **Partielle.** M0R0 A210 et SS05 A356 justifient un maintien. | Le partenaire reste en sécurité après la levée. Distinguer ce qui doit rester vrai pendant le franchissement de ce qui doit persister ensuite. |
| Une prédiction peut être réfutée sans perte de toute la connaissance. C10, C11 | **Partielle.** PRSM A20 conserve la mesure d’A19. ZIPP, WA30 et RECR séparent arrivée, écart et perte du suivi. | Un sujet masqué laisse l’issue inconnue. Un changement sans localisation fiable n’autorise pas de remplacer la valeur retenue. |
| Une progression visuelle et le crédit officiel sont deux événements. C09, C14 | **Partielle.** SB26 A124 soumet une séquence. STCK A52 minimise les couches. | Si le niveau reste ouvert après le dernier placement, une validation, un délai ou une obligation oubliée restent concurrents. |

Ces pistes donnent des conditions à vérifier. Les nombres de lignes ou de tags ne mesurent pas la généralité. Les trois questions les plus directement laissées ouvertes par PRSM concernent l’identité d’une source mobile, la validité temporelle de sa valeur et la nécessité de recueillir toutes les valeurs avant de répondre.

## Ce que la nouvelle famille impose encore

Le calcul relationnel accepte plus de deux sources, mais le détecteur visuel recherche deux champs, deux lecteurs, une fenêtre et deux réponses groupés sur des axes compatibles. Il suppose au départ des champs ressemblants, une fenêtre vide, des commandes fermées semblables et une association par bord coloré. Il compare ensuite des motifs de même taille, au pixel près. Il ne découvre ni une légende arbitraire, ni une permutation cachée entre motifs lus et produits, ni un coût variable des essais. Une variation de cadre qui accompagne l’ouverture peut aussi être prise pour une confirmation. Cette dernière confusion est particulièrement importante si l’ouverture est automatique.

La [lecture de la réponse](../../../src/sic/expected-coherence.ts) est prudente en cas d’ambiguïté. L’abstention d’une famille laisse les autres mécanismes explorer. Une abstention de ce type ne bloque donc pas toutes les actions de SIC.
