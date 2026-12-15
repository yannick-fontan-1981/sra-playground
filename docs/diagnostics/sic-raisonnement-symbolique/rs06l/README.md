# RS-06L · Suivre une question à l’intérieur d’une série

[Protocole](PROTOCOLE.md) · [Mesures](results.json) · [Vérification](verify.mjs) · [Contrôles du rattachement](../../../../tests/sic-contrast-trial.test.ts)

Le [suivi commun](../../../../src/sic/relation-impact.ts) relie le contraste de C13 à la commande réellement émise. Pour chaque position dans un plan, il vérifie deux modèles distincts et leurs prédictions différentes sur la même composante. Il attend le retour du geste à cette position. Une prévision abandonnée en cours de série ne donne aucune commande exécutée.

| Jeu | Niveaux | Gestes | Contraste disponible | Choisi | Réponse lisible | Comparaison |
|---|---:|---:|---:|---:|---:|---|
| DICO | 6 | 52 | 27 | 24 | 23 | 23 autres choix après retrait sur 24 |
| LP85 | 8 | 109 | 0 | 0 | 0 | Aucun essai de cette famille exécuté |
| Les Relais | 6 | 16 | 5 | 5 | 5 | Même commande dans les cinq plans fixes |
| La Réserve | 6 | 18 | 6 | 5 | 5 | Même commande dans les cinq plans fixes |

## Ce que les deux contrôles mesurent

**DICO.** Le même graphe choisit parmi les commandes disponibles après retrait des deux stratégies qui nécessitent un contraste. Il réévalue l’accès et la confirmation individuelle. La proposition diffère dans 23 cas. Au premier geste de L1, le même clic subsiste et le retour ne départage pas les hypothèses. Les 23 réponses lisibles ne représentent pas 23 gestes économisés.

**Les Relais et La Réserve.** Le moteur projette le coût d’un plan commun aux deux hypothèses avec le même budget. Ce contrôle porte sur la possibilité d’adapter la suite après observation. La comparaison au plan fixe reste distincte du retrait d’une cohérence. Dans RSRV, le geste 12 en L5 est à l’index 1 de la série. Son retour serait absent si le suivi ne retenait que la première commande.

Le bilan ne généralise pas ces résultats aux 111 jeux. Les quatre parcours depuis L1 conservent les empreintes de F pour DICO, RLAI et RSRV, et de H pour LP85. Les 23 questions sans réponse exploitable du LP85 de F restent hors du nouveau parcours. Le contrôle retrouve les prédictions et les observations enregistrées indépendamment sur les trois autres jeux.

Pour reproduire avec Node 24, définir SIC_REPLAY_REFERENCES sur `docs/architecture/sic-replay-reference-levels-20261126.json`. Lancer depuis la racine `node scripts/check-sic-chronological.mjs RLAI,RSRV,DICO,LP85 auto <journal> 1 sic active`. Fournir ce journal au script `verify.mjs` de ce dossier.
