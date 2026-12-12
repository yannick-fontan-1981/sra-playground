# Quand la sortie devient une hypothèse testable

[Propositions](archives.json) · [Interventions](copies.json) · [Observateur](acces.mjs)

L’observateur retrouve les sources et les lecteurs par les liaisons visuelles de 02b. Il met à part les cadres qui recouvrent ces régions, des emblèmes ou des échantillons. Les panneaux restants sont des candidats. Sur un reçu, essayer le centre unique est une expérience risquée. Après restauration d’une configuration de lecteurs, retenir le motif du panneau avec le couple de vues et le point envoyé. Sur le pupitre, chercher un changement local par rapport au même cadre lors du retour d’une visite attestée. Ce changement peut être une simple indication de progression. La banque est reconnue indépendamment du rôle de la commande.

| Juste avant | Proposition sur copie | Envoi historique à ce rang | Même grille obtenue après | Écart local |
| --- | --- | --- | --- | --- |
| A2 | Retour (31,55) | (31,28), inerte | A5 | 3 gestes |
| A7 | Retour (31,55) | (19,7), inerte | A8 | 1 geste |
| A9 | Ouverture (31,52) | (31,36), inerte | A52 | 43 gestes |

Résultats identiques sur les quatre archives. Dans le dernier intervalle, 27 gestes sont inertes et 16 relisent ou ramènent aux lecteurs. Les écarts sont mesurés depuis des préfixes différents. Un même écran ne prouve pas une même mémoire de raisonnement ou une même durée. Aucun cumul, aucune partie raccourcie revendiquée.

Après A5, (31,52) est déjà candidat. Le tester à cet instant sur copie laisse l’image inchangée. L’histoire effective contient ensuite la visite du soleil. Au retour A8, le panneau change. Retirer uniquement l’usage de cette différence à A9 transforme la proposition en abstention. La mémoire du retour à A7 change l’argument mais ne change pas le point, déjà unique. À A51 puis A52, la prévision pour le même (31,61) est successivement retour et ouverture. Sur 55 envois par archive, dix lectures, dix retours, une ouverture et un dépôt ont le bon type prédit. Les 33 autres points ne reçoivent aucune de ces prédictions et sont inertes. Cette couverture est mesurée sur les seuls points historiques.

À A53 le panneau des choix est visible. La proposition conditionnelle utilise le témoin d’A1. Le conseil d’engagement reste suspendu. Sur des copies séparées du préfixe A52, essayer (16,29) comme le fera l’exploration à A55 termine immédiatement le jeu, WIN en A, GAME_OVER en B. Cliquer le motif de la goutte sous l’hypothèse de reproduction donne WIN en A à gauche et en B à droite. Ne rien soumettre conserve la banque et ne gagne rien. Réessayer le point d’ouverture sur la banque ne change rien. Le [contrôle exhaustif indépendant](../BCA-02/reserve/controle.mjs) établit l’absence de retour dans ce jeu.

## Audit

Depuis ce dossier, comparer `node archives.mjs | cmp - archives.json` puis `node copies.mjs | cmp - copies.json`. La première passe lit uniquement les paquets et envois. `node archives.mjs --full` restitue les journaux complets avec régions écartées, preuves et attentes. Le reçu compact regroupe les plans et conserve l’empreinte de chaque paire avant envoi et de chaque journal complet. La seconde passe juge des copies sans importer le décideur. Chaque essai reçoit son propre préfixe imposé. La classification de la commande envoyée reste distincte de la recommandation.
