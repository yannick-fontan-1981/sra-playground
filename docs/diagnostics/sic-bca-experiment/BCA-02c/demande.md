# Quel sujet doit-on se préparer à servir ?

[128 paires](demande.mjs) · [Reçu](demande.json) · [Plan de départ](ouverture.md)

Un emblème est visible dès le départ. La commande de droite permet de le lire dans le premier exemple du reçu. Le banc pourrait ensuite exposer les réponses. Mais si le bandeau change de sujet à l’ouverture, cette lecture suffira-t-elle ?

Les jumeaux ont exactement les mêmes grilles, les mêmes envois et les mêmes prédictions jusqu’à la commande d’ouverture incluse. Seul le retour de cette commande désigne soit la source anticipée soit l’autre. Les options et les échantillons sont inchangés. Les 128 paires croisent quatre dispositions, deux sujets du bandeau, deux sens des liaisons, les deux ordres des choix et quatre couples de valeurs.

| Branche | Sujet du bandeau maintenu | Sujet remplacé à l’ouverture |
| --- | ---: | ---: |
| Une visite guidée par le bandeau | 128 réponses justifiées | 128 refus pour provenance manquante |
| Deux visites avant d’ouvrir | 128 réponses justifiées | 128 réponses justifiées |

Sur la branche où le bandeau change, conserver le premier lecteur brut au lieu de le départager donnerait 64 réponses justifiées et 64 refus. La priorité au bandeau peut donc faire perdre le bénéfice d’un choix par défaut. Si l’ouverture est irréversible et que les deux demandes restent plausibles, **les deux gestes pour lire aussi le second sujet protègent contre le changement de question**. À question connue et maintenue, ces gestes sont superflus pour le choix lui-même. Leur nécessité éventuelle pour l’accès se mesure à part.

Après deux visites, changer la demande change le sujet et la preuve dans les 128 paires. Le point cliqué change seulement 64 fois. Dans les 64 égalités, deux décisions extérieurement identiques utilisent des témoins différents. Vérifier seulement les points ne détecterait pas cette différence.

## Peut-on emprunter la valeur du voisin ?

Dans les 96 refus utiles où le bandeau était absent au départ et l’ouverture précoce dans la [série 5](ouverture.json), essayer de reconnaître la seule valeur disponible dans les choix donnerait 32 succès fortuits, 32 erreurs et 32 abstentions faute de correspondance. Ce réexamen ne crée pas 96 cas supplémentaires. Il teste l’hypothèse que le voisin fournirait la preuve manquante.

Ces rapports viennent d’un plan équilibré construit pour opposer les hypothèses. Ils ne mesurent ni la probabilité d’un changement de question, ni la disponibilité d’une commande de retour dans un jeu inconnu. Le banc impose la navigation. La justification suffisante est conditionnelle à la reproduction directe du motif.

Reproduction dans BCA-02c avec `node demande.mjs | cmp - demande.json`.
