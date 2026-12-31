# AC9a · Première politique issue du modèle

[Hôte continu fourni par HID](../../../scripts/unified/continuous-play.mjs) sur [U617a](https://github.com/yannick-fontan-1981/sra-playground/tree/c2f2e6eadb548647da79754ceabc8930d12211c5). Le [modèle](../../../src/gsa/knowledge/atlas/learner.mjs) réutilise les capteurs de GSA, ses hypothèses de couplage et son chercheur de trajectoires. Le choix du but, la comparaison des accès, le projet, son financement et la réfutation des couplages sont calculés dans le modèle autonome. Sa politique ne reçoit que la scène courante, les commandes permises et le budget disponible.

| Départ | Témoin avec mémoire | Témoin sans mémoire | Modèle sans mémoire | Premier écart à oubli égal |
|---|---:|---:|---:|---|
| SS04 | 8 sur 8 en 397 | 5 en 221 | 5 en 221 | Aucun |
| SS05 | 8 sur 8 en 379 | 1 en 29 | 3 en 134 | Au geste 30, le témoin s’abstient. Le modèle propose la commande 4 et poursuit. |

Aucun gain par rapport au témoin d’usage. Ces deux parcours de mise au point sont connus. Le contrôle avec le modèle en observation reproduit les 776 gestes du témoin d’usage. En autonomie, 355 commandes sont réellement choisies et rejouées. Les deux arrêts tiennent à une scène non reconnue dès l’ouverture d’un niveau.

Le 95e percentile du traitement interne par occasion hors capteurs et recherche de trajectoire vaut 3,00 et 2,43 ms. La cible de 2 ms est dépassée. Les copies effectuées par l’hôte sont extérieures au compteur. Le calcul le plus chargé examine 11 branches de l’atlas. La mesure de départ reste disponible pour isoler les changements de perception et de coût.

[Résultats complets et condensats des relectures](AC9a.json). La commande à la révision de cette première remise est `node scripts/knowledge/atlas/openings.mjs`. Elle n’ouvre que ces deux départs de développement. Les mesures de temps varient avec la machine et le démarrage du processus.
