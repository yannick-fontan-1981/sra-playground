# Cycle 8 · Un million de compositions causales

## Corpus et contrat

Chaque cas assemble cinq producteurs de faits et cinq consommateurs aux rôles fixes. Les arêtes disent quel contrôle, quel acteur, quel appui ou quel dispositif doit être acquis avant l'opération suivante. Des effets deviennent à leur tour des prérequis d'autres opérations et de l'acquisition de certains rôles. Quatre contrats s'y combinent : maintien pendant l'action, sélection avant preuve, mesure du retour différé et libération après transfert. Les contre-exemples retirent une opération indispensable, rétablissent un appui trop tard ou affichent un effet apparent sans preuve. Les commandes, couleurs et positions de jeu ne déterminent aucun identifiant de cas.

Le générateur parcourt sans remise les matrices, vérifie leur unicité et publie une empreinte ordonnée. Les deux bras reçoivent le même budget de 128 états et le même plafond de commandes par cas. Le nouveau bras ordonne les états selon une borne inférieure sur le nombre de commandes restantes. Une arrivée plus courte rouvre un état, et les mêmes conditions d'entrée, de maintien et de sortie restent obligatoires. Le banc compare chaque geste projeté à un exécuteur indépendant. Le nombre d'obligations restantes constitue une borne exacte pour ce corpus. L'application native sur une traversée déjà mesurée emploie la longueur du préfixe, aussi bornée par ses gardes.

| Corpus | Graphes distincts | Réalisables | Largeur | Guidé | Gain | Plans invalides |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Principal | 1 000 000 | 909 080 | 908 618 | 909 080 | 462 | 0 |
| Tranche disjointe | 100 000 | 90 920 | 90 878 | 90 920 | 42 | 0 |
| Arbres de rôles 4×5, 5×4, 6×6 et 4×6 | 100 000 | 90 880 | 89 986 | 90 880 | 894 | 0 |
| Total | 1 200 000 | 1 090 880 | 1 089 482 | 1 090 880 | 1 398 | 0 |

Dans le corpus principal, 967 741 graphes exigent qu'un effet soit obtenu avant de pouvoir acquérir au moins un rôle. Le banc compte 186 ordres de résolution normalisés parmi les plans exécutés. Sur les 908 618 cas résolus par les deux bras, la largeur examine 28 437 122 états au total, contre 10 448 928 pour le composeur guidé. Le plafond d'exploration explique les 462 cas supplémentaires. Les quatre tailles supplémentaires varient le nombre de producteurs et de consommateurs. Sur le profil 6×6, le composeur guidé récupère 887 cas et les plans obtenus couvrent 357 ordres normalisés. Les profils partagent la même grammaire de base. Les compteurs n'établissent aucune couverture de toutes les lois causales possibles.

Reproduction avec Node 24 pour le corpus principal et la tranche disjointe.

    node scripts/sic-composition-diversity.mjs --count 1000000 --mode breadth
    node scripts/sic-composition-diversity.mjs --count 1000000 --mode guided
    node scripts/sic-composition-diversity.mjs --start 1000000 --count 100000 --mode breadth
    node scripts/sic-composition-diversity.mjs --start 1000000 --count 100000 --mode guided
    node scripts/sic-composition-diversity.mjs --roles 6 --effects 6 --count 25000 --mode guided

Les autres tailles se reproduisent en remplaçant les deux dimensions, puis en laissant le même budget dans les deux modes.

## Suivi indépendant de SS09

Le changement de recherche seul reproduit les trois niveaux gagnés depuis N1 en 130, 35 et 49 gestes, puis le plafond de 160 au N4. La montée en volume ne transmet pas de parcours au moteur natif. Le diagnostic N4 a isolé des changements plus précis.

Une forme superposée porte deux fonctions. Le réflecteur conserve son orientation optique et la surface conserve son rôle de commande. Une première reconnaissance reconnecte les parties opaques d'un réflecteur déjà aperçu. Si le vrai retour prouve ensuite l'ouverture de la porte liée et l'isolation des autres commandes, le moteur enregistre la nouvelle forme et la preuve de ses deux composants. Cette composition est revalidée par son aspect et le contrôle sous-jacent lors d'une prochaine lecture. Une forme compatible avec plusieurs réflecteurs laisse le choix ouvert.

Le diagnostic physique du N4 montre aussi qu'une commande directement praticable pour l'acteur contrôlé peut être refusée quand le partenaire, entraîné par la même commande, arriverait sans support. La projection conserve ce partenaire parmi les effets à vérifier. L'option native explore les gestes unitaires à l'intérieur des compositions sensibles aux effets conjoints et garde les gardes avant tout ticket.

Le témoin isolé du passage de la charge au réflecteur a enregistré la forme superposée au reçu 37. La relecture suivante a retrouvé le même contrôle et les deux bras optiques. Ce témoin privilégiait l'ordre de test qui dépose le réflecteur sur le contrôle. Le vrai moteur a décidé, joué et scellé le geste.

Un rejeu isolé avec l'appui acquis en cours de partie atteint officiellement la sortie du N4 au geste physique 117. Le lanceur d'isolement ne sait pas réindexer le niveau suivant et son reçu exclut le dernier geste de son compteur de continuité. Le résultat chronologique depuis N1 demeure le verdict de référence.

## Rejeu depuis N1 et continuité

Le premier candidat qui compose les atterrissages conjoints, efa92781, gagne N1, N2, N3 et N4 en 134, 35, 49 et 117 gestes, puis consomme 160 gestes au N5. Le SHA de workflow ne change que le YAML. GitHub et le contrôle local indépendant donnent 495 commandes autorisées et la même empreinte de trajectoire. N6 à N8 ne sont jamais atteints par ce départ. [Campagne SS09](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/46301867214)

Sur un ancien témoin de transfert horizontal, l'extension a relancé l'exploration d'un contrôle là où un sujet et son contrôle étaient déjà identifiés. Le raccord suivant réserve cette priorité au cas où le moteur voit une chaîne encore partiellement masquée, puis conserve ce contexte dans l'époque courante. Les deux témoignages existants, horizontal et vertical, passent localement. Le témoin isolé du N4 gagne encore en 117 gestes. [Rejeu de la version resserrée](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/46302390929) · [Contrôle qui a relevé le couplage du comparateur](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/46302385952)

La révision resserrée d33719e9 confirme 4/8 depuis N1 et s'arrête au budget d'actions du N5. Son reçu officiel compte 491 commandes, avec l'empreinte 0f1ef4a1dd76b585176406dfa51b46def8b5e6154bdbb9dbff13d048f81d37d5. Le parent direct du SHA de workflow est d33719e9 et le workflow est son seul changement.

Le contrôle de continuité a aussi exposé un défaut du banc historique P07/P09. Il vérifiait par empreinte un composeur censé rester figé, mais l'importait depuis les sources actives. Le banc pointe maintenant sur une copie vérifiée octet pour octet du blob historique f54a624a. Les 16 tests P07/P09 et du banc récursif passent. Cette correction ne touche aucune source d'exécution SIC.

Les 53 tests locaux du composeur et des compositions d'acteurs passent sur le moteur resserré. [Nouvelle campagne de continuité](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/46302894933)

## Transfert sur SS10 à SS25

Le moteur de résolution du cycle 8, fixé à `2f4176de`, a rejoué les 16 jeux depuis N1 en SIC avec un worker, 160 gestes et 180 secondes actives par niveau. Le catalogue, les actifs et le lanceur concordent avec la référence `c43756a9`. Le SHA de campagne `5ea64414` ajoute seulement le workflow d'évaluation. [Campagne du cycle 8](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/46306056260) · [Campagne de référence](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/46295490965)

| Jeux | Niveaux gagnés avant | Niveaux gagnés après | Gestes joués par jeu |
| --- | ---: | ---: | ---: |
| SS10, SS11, SS12, SS13 | 0/8 chacun | 0/8 chacun | 160 chacun |
| SS14 | 1/8 | 1/8 | 228 |
| SS15, SS16, SS17, SS18, SS19, SS20, SS21, SS22, SS23, SS24, SS25 | 0/8 chacun | 0/8 chacun | 160 chacun |
| **Total** | **1/128** | **1/128** | **2 628** |

Aucune victoire ajoutée ou perdue. Les 16 empreintes de trajectoire exportées et les 16 nombres de gestes concordent avec la référence. SS14 gagne N1 en 68 gestes, puis atteint le plafond au N2. Tous les autres atteignent le plafond au N1. Les campagnes ont donc effectivement atteint 17 niveaux sur les 128 comptés. Les résultats n'établissent aucun gain de transfert natif sur cette réserve.

La campagne termine ses 16 rejeux et son agrégat en 2 min 47 s, avec un pic de 16 lots et 14 min 32 s de rejeu cumulé. Le manifeste agrégé a pour SHA-256 `38136208fcd89e72910e66ef20ee81bc94a3d4adea4a2be5a84f5c098b26398a`. La continuité standard du même arbre de sources est verte à 28/28. [Continuité](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/46302894933)
