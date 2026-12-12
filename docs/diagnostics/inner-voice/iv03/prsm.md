# Prismes · Du rappel à la commande

**Une commande gagnée également dans le moteur SIC complet, sur la branche de laboratoire.** Le parcours depuis L1 reçoit les six crédits. Les plafonds d’origine sont conservés. La seule famille retenue sur ces parcours est `sic_measure_and_match`. Le passage par l’arbitrage natif ne démontre donc aucune généralité face à un spécialiste concurrent.

## Deux bancs

Le [banc IV-02](../banc.mjs) et ses dix conditions sont inchangés. La révision ponctuelle seule coûte 29 gestes. Si la règle est trop large, A20 suffit à la retirer. La révision limitée à une égalité de départ sans lecture coûte 28 gestes. IV-03 ajoute sept sessions neuves du [moteur complet](prsm-native.mjs). Le moteur produit ses propres commandes à partir des observations publiques. Les données antérieures du parcours de Prismes ne servent qu’à reprendre les plafonds et à vérifier la référence. Aucun cas réservé à la BCA n’entre ici.

| Condition SIC | Gestes par niveau | Total | Première commande différente |
| --- | --- | ---: | --- |
| Référence | 4, 4, 4, 4, 7, 6 | 29 | Aucune |
| Observation | 4, 4, 4, 4, 7, 6 | 29 | Aucune |
| Révision bornée | 4, 4, 4, 4, 7, 5 | 28 | A24 |
| Sans témoin de séparation pour le contrôleur | 4, 4, 4, 4, 7, 6 | 29 | Aucune |
| Sans lien de l’explication au rôle rappelé | 4, 4, 4, 4, 7, 6 | 29 | Aucune |
| Sans identité commune vérifiable | 4, 4, 4, 4, 7, 6 | 29 | Aucune |
| Révision sans restitution des répliques | 4, 4, 4, 4, 7, 5 | 28 | A24 |

La comparaison porte sur les commandes, images avant et après, animations, crédits, contrôles et textes du résumé. L’observateur n’écrit rien. L’intervention n’a autorité que sur la préférence de séparation dans une famille jetable, après son acquisition ordinaire. Elle conserve la mémoire locale à l’identique. Le [reçu](prsm.json) distingue les deux chronologies et les sondes de proposition. À A24 le témoin sur copie ne retire que le rôle d’A17, avec la même image, les mêmes candidats et le même budget. Seule la commande native est envoyée. Les conditions de retrait sur toute la session masquent une catégorie de preuve au contrôleur, jamais au moteur de référence.

## Les objections et leurs limites

- **A2 et A6.** La règle de répétition évalue l’option de reprendre le lecteur précédent. À A2 il relirait une source connue. À A6 il vise maintenant la source manquante. Les choix existants changent puis gardent le lecteur. Le contrôle reconnaît un progrès attendu à partir du destinataire, indépendamment du futur résultat.
- **A13 → A17.** L’explication de la décision rappelle la forme du lecteur. La retirer à A17 laisse le même premier choix. Sa présence influence pourtant ce que la révision est autorisée à préserver. Après le clic le bord de la source reste fixe et les connexions se séparent. Le constat de séparation et la possibilité de réutiliser la forme sont deux affirmations de force différente.
- **A18.** Les lecteurs sont déjà séparés. Le test de séparation n’a pas eu lieu. Seule la session avec révision conserve le rappel. Cette préservation ne signifie pas que la commande vient de le lire.
- **A19–21.** La lecture de droite est acquise à A19. À A20, la règle large échoue alors qu’une lecture est déjà connue. La règle restreinte au départ reste ouverte. Le retour ne donne aucune lecture de gauche. A21 en fournit une, de même valeur. Le résumé de ce banc n’ajoute pas de lien causal depuis A19 ou A20 vers A21.
- **A24.** La droite passe devant la gauche. Le retrait sur copie inverse ce choix. Le clic sépare les connexions sans mesure valide. A24 donne aussi lieu à une révision qui n’a aucun consommateur attesté avant la fin.

> **Question** — Did the failed reading also rule out the switch?
>
> **Answer** — The readers now point to different sources. The left source gave no verified reading.
>
> **Proposed revision** — Keep this shape as a possible switch when both readers point to one source and no reading is known.

À A17, cette révision reste proposée en observation. Seule la session active affiche la révision appliquée et, en relecture, **Used at A24**. L’[adaptateur](prsm.mjs) lit les faits du choix, les preuves primaires de l’explication et les témoins indépendants du retour. Retirer la production des répliques à l’écran conserve le gain. Une influence causale du texte anglais lui-même reste à démontrer.

## Mesure et limites

En observation, huit questions avant le geste renseignent une répétition ou une préférence déjà décidée par SIC. Une seule objection après le geste, à A17, propose de changer la mémoire. Vingt et un gestes restent sans dialogue. Les huit explications de choix ne justifieraient aucune interruption. Aucun veto erroné sur les cas examinés. Dans la session active, neuf questions avant le geste et quatre après, dont deux moments avec les deux types de dialogue. Les 87 champs initiaux et les 84 champs du trajet actif restent préécrits, chaque champ est contrôlé séparément.

Temps muraux sur le premier relevé, 28,864 s en référence, 27,915 s en observation et 27,469 s en intervention. L’observation instrumentée consomme 11,166 ms et les sondes de retrait 10,511 ms supplémentaires. L’intervention consomme 13,327 ms et les sondes 8,780 ms. Mesures ponctuelles hors projection finale, sans conclusion de rapidité. Un premier essai avec conservation des instantanés cumulés a été interrompu pour mémoire. Le banc libère ces duplications après acquisition. Un essai d’inspection avec une sortie tronquée a aussi été écarté. Lors de la vérification complémentaire des admissions, la dernière session a été interrompue sous charge. Une nouvelle série complète avec un tas de 340 Mio a reproduit les sept résultats hors durées.

Depuis la racine, la première commande relit le reçu et les contre-exemples. La seconde exécute les sept campagnes indépendamment et compare leurs résultats hors durées.

```bash
node docs/diagnostics/inner-voice/iv03/prsm-test.mjs
node docs/diagnostics/inner-voice/iv03/prsm-test.mjs --replay
```
