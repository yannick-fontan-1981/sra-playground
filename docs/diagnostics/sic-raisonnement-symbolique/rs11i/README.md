# Pause du chantier RS · 15 décembre 2026

**[Rapport transversal d’avancement](RAPPORT-AVANCEMENT.md)** · [Une ligne par cohérence et par principe](MATRICE-28-32.md) · [Point de départ pour l’algèbre symbolique](ALGEBRE-SYMBOLIQUE.md)

**Décision de Yannick.** Suspendre le chantier RS pour ouvrir une conversation distincte sur l’algèbre symbolique. L’objectif RS reste ouvert. Aucune fusion ou publication de RS-11I à la pause.

## Où reprendre

| État | Référence | Limite de la preuve |
| --- | --- | --- |
| Dernière livraison vérifiée | [RS-11H sur main](https://github.com/yannick-fontan-1981/sra-playground/commit/e080d81bbd120f3f7ddbb38571b4f1d5405e81e0), site v428, source `488a0e5c8a468536a5cc58d610614edf9cd1e6e9` | [HDL3 en ligne](https://sra-playground.yannick-fontan.chatgpt.site/?game=HDL3&level=1#playground), L1 à L3 en 130 gestes |
| Travail sauvegardé | [Moteur RS-11I](https://github.com/yannick-fontan-1981/sra-playground/commit/1ee4be68c9c75cf375a6d20d0e3207aee1f0628c), branche `feat/gsr-rs11i` | Compilation TypeScript réussie. [Lecteur local](http://127.0.0.1:4173/?game=HDL3&level=1#playground) chargé au départ de L1, session GSR à zéro. Victoires dans ce lecteur encore à vérifier. |
| Mesure de développement | [GitHub Actions 49640890972](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49640890972) sur `1ee4be68c` | Lancée avant la pause, terminée avec succès pendant la rédaction du rapport. [35 traces identiques](comparaison-35.json) à RS-11H, 244 crédits et 11 162 gestes. Continuité sur 31 parties réutilisées, zéro démarrage. |

## Ce qui a changé

Le [préfixe RS-11H](../rs11h/next.json) se trompait au geste 26 de L4. Il attribuait à une station une transformation de prise alors que les images permettaient de reconnaître une rotation. Sur [la paire d’images conservée](contradiction-rs11h.json.gz), `f` et `out` encadrent la commande `s`, `b` et `a` sont les observations, `m` est l’état de raisonnement avant la commande. Cette bifurcation appartient à l’ancien parcours.

Le problème commence plus tôt. Deux placements rapides laissaient la dernière charge face à un déplacement que la prise ne transmettait pas. [L’affectation des destinations](../../../../src/sic/contour-allocation.ts) compare désormais les suites possibles avant de s’engager, avec une recherche bornée. [Le transfert d’une transformation](../../../../src/sic/inner-voice-surface.ts) demande un motif, une commande et un profil initial compatibles, ainsi que l’accord des observations antérieures. La prédiction est contrôlée sur place. [Le lecteur de contours](../../../../src/sic/contour-motion.ts) distingue empreinte, rotation et absence d’effet, et préserve l’incertitude en cas de lecture insuffisante.

| Parcours natif depuis L1 | Gestes | Cumul |
| --- | ---: | ---: |
| L1 | 29 | 29 |
| L2 | 49 | 78 |
| L3 | 52 | 130 |
| L4 | 51 | 181 |

[Résultat natif](HDL3.json) · [Observations](HDL3.observations.gz) · [Contrôle sur archive](verify.mjs) · [Détail du contrôle](verify.json). La partie native précède les derniers ajustements de la représentation des hypothèses et de l’activation de l’affectation. Le code figé a retrouvé les commandes et les longueurs de plans sur les observations archivées. Aucun Undo ou Reset dans la partie. Au geste 43 de L4, après la rotation de deux objets, le calcul reconstitué donne huit gestes pour continuer, dix avec Undo.

**Attribution.** La transmission est apprise au geste 3 de L1, l’empreinte au geste 10. Sur L4, la preuve de cette empreinte est citée au départ vers la station au geste 9 et au moment d’utiliser Espace au geste 15. Sans P18, le premier plan commence par un déplacement différent et le geste 15 n’est plus Espace. Le retrait EBG touche plusieurs transferts à la fois. Il reste à isoler l’empreinte seule.

[Retraits locaux](impact.mjs) · [Résultats](impact.json). Onze cohérences changent un plan ou une validation sur L4, C01, C07, C09, C11, C13, C14, C21, C22, C24, C27 et C28. Sur les cinq principes examinés, P18, P24 et P26 ont un effet. P29 et P30 n’ont pas d’effet local établi ici. Ces retraits ne mesurent ni un score complet sans règle ni un taux de couverture du catalogue. La verbalisation du Resolution Summary reste inchangée.

## À la reprise explicite de RS

1. Vérifier la branche et réutiliser les reçus de la campagne 49640890972. Les 20 lots ont été téléchargés dans le répertoire local `.sic-iv08/11I/gh` du worktree. Le fichier de comparaison contient les empreintes et les scores. Les reçus complets restent nécessaires à une livraison.
2. Isoler le transfert de l’empreinte de celui du transport. Vérifier au moins deux variantes distinctes de forme, position, couleur et commande, un conflit et une observation manquante. Vérifier si une règle plus simple disposant des mêmes faits suffit.
3. Conserver le contrôle de continuité déjà acquis pour le moteur identique. Vérifier le lecteur local, en mode GSR depuis L1 avec « Run to next level » dans la même session. Ne créditer un transfert hors famille qu’avec des observations indépendantes.
4. Si les résultats le permettent, intégrer sur main, publier et vérifier le même parcours sur le site. Conserver les conditions, les preuves et les hypothèses réfutées pour une future composition dynamique du récit.

[Feuille de route RS](../CHANTIER-COMMUN.md) · [Passage au chantier d’algèbre symbolique](ALGEBRE-SYMBOLIQUE.md)
