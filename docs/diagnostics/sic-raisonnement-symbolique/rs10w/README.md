# RS-10W · De la place prévue à la décision exécutée

La nouvelle version de GSR, en mode actif avec un seul travailleur, atteint le L5 de HDLE depuis le L1 en **272 gestes**. La [mesure](../../gsr/receipts/HDLE.json.gz) comprend 512 gestes sans remise à zéro ni annulation. L’essai part de `08220ce52`. L’enregistrement se termine après synchronisation de HDL2 et de l’outil de mesure en `8d796c715`, empreinte d’exécution HDLE inchangée. Le L5 épuise ses 240 gestes.

| Niveau | Gestes | Plans | Verdict |
|---|---:|---:|---|
| 1 | 82 | 27 | Crédit, même empreinte de parcours |
| 2 | 56 | 27 | Crédit, même empreinte de parcours |
| 3 | 70 | 34 | Crédit, même empreinte de parcours |
| 4 | 64 | 11 | Nouveau crédit, 64 retours conformes, passage officiel au L5 |

## Ce qui change

[RS-10V](../rs10v/README.md) avait établi expérimentalement le conflit. La première différence dans le parcours complet se produit au geste 209. L’ancienne version essayait deux activations sans changement de l’image. La nouvelle engage deux gestes de préparation, puis rouvre la décision après la poussée. Le geste 211 produit les deux changements attendus. Une nouvelle activation est mesurée au geste 267. Le dernier ticket confirme la frontière officielle au geste 272. L’interface locale en mode Agent, commande « Solve All » depuis le L1, confirme les quatre crédits.

- [Lecture des couches](../../../../src/sic/handle-layers.ts) · une prise peut couvrir le contour d’une cible ou le dessin d’un support. Une seule décomposition en motifs déjà connus est admise. Les indices inférés sont distingués des témoins DRM directs.
- [Occupations concurrentes](../../../../src/sic/inner-voice-occupancy.ts) · C06 ouvre une hypothèse d’exclusion et C13 une alternative. C23 suggère un effet commun. P18 préserve les autres emplacements nécessaires. C21 et C28 donnent l’ordre entre production et utilisation de la condition, mesurée par P06. P26 distingue un effet partiel d’une absence de lecture. Aucune couleur absolue, identité de jeu, numéro de niveau ou séquence témoin n’intervient dans le calcul.
- [Contrôle des prises](../../../../src/sic/handle-joint.ts) · conservation des preuves du mouvement, de la rotation et de la coopération, recherche des affectations d’acteurs et des mouvements compatibles, puis contrôle des positions publiques à chaque geste. Le lecteur de prises reste spécialisé. Le calcul de compatibilité et les principes sont communs. La recherche actuelle est bornée et privilégie la coordination de toutes les prises reconnues. Elle peut manquer une équipe suffisante plus petite.

## Attribution et limites

Le [réexamen des mêmes décisions](verification.json) reconstruit les connaissances à partir des [observations et tickets](HDLE.observations.gz). Avec Node 24 depuis la racine, `node docs/diagnostics/sic-raisonnement-symbolique/rs10w/verify.mjs` relit le parcours sans lancer le jeu. Le contrôle vérifie les empreintes des images, les actions et les retours. Les trois prédictions révisées des niveaux antérieurs restent observables.

Le retrait de la rotation change la première proposition en sélection d’un autre acteur. Le retrait du couplage en poussée la supprime. Sans les cibles du modèle, le détour initial reste proposé. Ce sont des retraits sur une décision. Le gain final porte sur le raccordement complet avec le lecteur et le planificateur. Il ne démontre pas que chaque cohérence prise isolément est nécessaire à la victoire.

Le lecteur de PRSM fournit un témoin externe sur le premier clic du L1. Un champ sur deux change. La comparaison commune écarte l’hypothèse d’un tout ou rien sur cette paire de mesures. Ce témoin établit la capacité de réfutation du calcul hors HDLE. Il ne démontre pas encore un transfert actif du choix d’action à PRSM. La distinction corps et acteur a aussi été vérifiée en renommant les places de la contre-épreuve. Cette épreuve contrôlée ne compte pas comme une nouvelle partie. Le module ne découvre pas encore seul la table des cohabitations. Le Resolution Summary n’a pas été qualifié sur ces explications.

## Contrôle et livraison

[Mesures GitHub Actions](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49572093320) sur `8d796c715e879b4e3996c27e598748dedebf8381`. Les 34 jeux protégés et PRSM gardent 244 crédits et 11 162 gestes. Les empreintes des 35 trajectoires correspondent toutes à RS-10T. Ce périmètre ne couvre pas les 111 jeux. Les 20 lots disjoints ont pris 8 min 48 s entre les premier et dernier travailleurs, avec un pic de 20 et 86 min 47 s de durée cumulée des tâches, installation incluse. Le workflow complet a pris 11 min 47 s, inventaire et contrôle final compris. Le contrôle local `SIC_REUSE_ONLY=1 npm run test:sic-continuity` a réutilisé 31 jeux et démarré zéro partie. La préparation des dossiers de livraison ne demande plus aucune des parties protégées.

L’intégration conserve les changements indépendants de HDL2. Le suivi de la livraison est assuré par la PR de la branche `feat/gsr-rs10w`.
