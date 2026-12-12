# BCA · Impact mécanique sur les 109 jeux

[Campagne 49038951275](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49038951275) · [Comparaison des 708 niveaux](controle-109.csv) · [110 exécutions avec empreintes des reçus](tentatives-109.csv)

Moteur 8a51c7d43a589855ac27ac25a652c7b032af72df. Le [contrôle indépendant](https://github.com/yannick-fontan-1981/sra-playground/tree/9c4e12f40a952837da42e0b15ceaf087db42878b) fige les 26 lots, les références et la procédure. Le commit 223aef52f ajoute des tests et de la documentation au même moteur. Chaque jeu part du L1 en SIC avec un seul worker. Les plafonds historiques sont vérifiés avant les essais.

| Mesure | Référence avant | Après |
| --- | ---: | ---: |
| Jeux achevés | 109 | 109 |
| Niveaux crédités | 708 | 708 |
| Gestes | 19 768 | 19 768 |

Les 708 empreintes cumulées sont identiques. Elles comprennent les commandes, l’image, les images intermédiaires, le niveau, les crédits et l’état. Les mesures ne comparent ni la qualité du texte ni les temps de réflexion à performance machine constante. SS10, SS11 et PRSM ont leurs [mesures propres](frontieres.md).

**Référence avant.** Les résultats archivés de la [campagne précédente](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49030700402) et des [reprises appariées](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49034909953) couvrent 107 puis deux autres jeux. Ce sont les références du moteur de la version 396, distinctes de la campagne F utilisée pour l’extraction.

**Reprise.** WA30 s’est arrêté une première fois au L9, à 62 gestes sur la limite de temps de 51 secondes. Seul le lot WA30 a été repris sur le même SHA. Il a alors crédité le L9 en 66 gestes et 49 955 ms facturées, soit 1 045 ms de marge. Le rejeu strict indépendant de la PR crédite également les neuf niveaux avec les mêmes empreintes. Le temps de calcul reste sensible à la machine.

**Durée.** Du lancement à la fin du dernier contrôle, 20 min 04 s. Pic de 20 lots simultanés. Cumul de 2 h 12 min 03 s pour les étapes de rejeu et 2 h 45 min 38 s pour les lots avec leur préparation. Ces chiffres comprennent la tentative interrompue. Le décompte écarte les 25 lignes de succès historiques que GitHub recopie au second essai avec les mêmes horaires. Les contrôles distincts de la PR ne sont pas inclus.
