# Cycle 8 · Un million de compositions causales

## Corpus et contrat

Chaque cas assemble cinq producteurs de faits et cinq consommateurs aux rôles fixes. Les arêtes disent quel contrôle, quel acteur, quel appui ou quel dispositif doit être acquis avant l'opération suivante. Des effets deviennent à leur tour des prérequis d'autres opérations et de l'acquisition de certains rôles. Quatre contrats s'y combinent : maintien pendant l'action, sélection avant preuve, mesure du retour différé et libération après transfert. Les contre-exemples retirent une opération indispensable, rétablissent un appui trop tard ou affichent un effet apparent sans preuve. Les commandes, couleurs et positions de jeu ne déterminent aucun identifiant de cas.

Le générateur parcourt sans remise les matrices, vérifie leur unicité et publie une empreinte ordonnée. Les deux bras reçoivent le même budget de 128 états et le même plafond de commandes par cas. Le nouveau bras ordonne les états selon une borne inférieure sur le nombre de commandes restantes. Une arrivée plus courte rouvre un état, et les mêmes conditions d'entrée, de maintien et de sortie restent obligatoires. Le banc compare chaque geste projeté à un exécuteur indépendant. Le nombre d'obligations restantes constitue une borne exacte pour ce corpus. L'application native sur une traversée déjà mesurée emploie la longueur du préfixe, aussi bornée par ses gardes.

| Corpus | Graphes distincts | Réalisables | Largeur | Guidé | Gain | Plans invalides |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Principal | 1 000 000 | 909 080 | 908 618 | 909 080 | 462 | 0 |
| Tranche disjointe | 100 000 | 90 920 | 90 878 | 90 920 | 42 | 0 |
| Total | 1 100 000 | 1 000 000 | 999 496 | 1 000 000 | 504 | 0 |

Dans le corpus principal, 967 741 graphes exigent qu'un effet soit obtenu avant de pouvoir acquérir au moins un rôle. Le banc compte 186 ordres de résolution normalisés parmi les plans exécutés. Sur les 908 618 cas résolus par les deux bras, la largeur examine 28 437 122 états au total, contre 10 448 928 pour le composeur guidé. Le plafond d'exploration explique les 462 cas supplémentaires. Le million de graphes épuise une partie d'une grammaire typée fixe. Il reste à éprouver des grammaires où le nombre et les rôles des effets changent conjointement.

Reproduction avec Node 24 pour le corpus principal et la tranche disjointe.

    node scripts/sic-composition-diversity.mjs --count 1000000 --mode breadth
    node scripts/sic-composition-diversity.mjs --count 1000000 --mode guided
    node scripts/sic-composition-diversity.mjs --start 1000000 --count 100000 --mode breadth
    node scripts/sic-composition-diversity.mjs --start 1000000 --count 100000 --mode guided

## Suivi indépendant de SS09

Le changement de recherche seul reproduit les trois niveaux gagnés depuis N1 en 130, 35 et 49 gestes, puis le plafond de 160 au N4. La montée en volume ne transmet pas de parcours au moteur natif. Le diagnostic N4 a isolé des changements plus précis.

Une forme superposée porte deux fonctions. Le réflecteur conserve son orientation optique et la surface conserve son rôle de commande. Une première reconnaissance reconnecte les parties opaques d'un réflecteur déjà aperçu. Si le vrai retour prouve ensuite l'ouverture de la porte liée et l'isolation des autres commandes, le moteur enregistre la nouvelle forme et la preuve de ses deux composants. Cette composition est revalidée par son aspect et le contrôle sous-jacent lors d'une prochaine lecture. Une forme compatible avec plusieurs réflecteurs laisse le choix ouvert.

Le diagnostic physique du N4 montre aussi qu'une commande directement praticable pour l'acteur contrôlé peut être refusée quand le partenaire, entraîné par la même commande, arriverait sans support. La projection conserve ce partenaire parmi les effets à vérifier. L'option native explore les gestes unitaires à l'intérieur des compositions sensibles aux effets conjoints et garde les gardes avant tout ticket.
