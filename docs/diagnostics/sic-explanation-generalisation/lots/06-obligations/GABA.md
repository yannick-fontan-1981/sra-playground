# GABA L6 · Pourquoi une seule commande disparaît

[Extraction reproductible](extraire-gaba.py) et [valeurs vérifiées](gaba.json). Les trois archives du groupe 3 et de la consolidation sont identifiées par leur numéro et leur empreinte GitHub. L'extraction contrôle le manifeste, les deux trajectoires et les 446 tickets alignés, en ignorant les identifiants et révisions propres à la session. La consolidation est identique octet pour octet à celle du lot 05. Aucun rejeu.

## L'écart observé

Les cinq premiers niveaux coûtent 47, 37, 67, 88 et 106 gestes. A345 clôt L5. A346, premier geste de L6, est identique. Les deux variantes essaient ACTION1 depuis [108,26] vers [108,16] dans le repère de la prévision. Le sujet reste à son origine et le reçu donne zéro pixel final modifié.

La référence répète ACTION1 à A347, avec la même image finale et une deuxième réfutation. L'indicateur change de clef, de 525e9ff1… à 94e49564… . Le sujet, la commande et la position indiquée sont les mêmes. Les deux lectures héritent de la translation A242 au L5 (révisions 242 → 243). Le second indicateur a déjà une réfutation de plus, datée de la révision 347, donc du retour A346.

Le candidat commence à A347 par ACTION3. Le ticket confirme la translation de charge et 50 pixels changent. Ses A347–446 sont les A348–447 de référence, y compris les empreintes avant et après, les familles, les mesures et les clôtures. L'attachement est vérifié à A355, la première livraison à A365 et ACTION1 est réemployée à A366. Le L6 passe de 102 à 101 gestes sans reset.

## Ce que le code explique

Dans la source 162f8ff8, `witnessed-preview-transfer.ts` distingue les deux clefs dans `seen`. L'interface locale vide empêche `commandContext` de rejeter toute la commande. Pourtant `calibrateVisibleReadings` mesure toutes les lectures visibles compatibles avec la commande, y compris la seconde. Un seul essai peut donc fournir deux contre-exemples distincts. La trace du second échec de calibration avant A347 le confirme.

Seul le candidat consomme le contraste entre une arrivée après changement et un retour immobile à froid. `previewProductionNeeds` puis `test-prepared-effects.ts` déplacent la revalidation héritée hors du groupe précoce. Le transport déjà disponible peut passer avant. L'autre différence du lot 05, la garde d'enregistrement, est équivalente sur les entrées booléennes et aucune commande de ce producteur n'apparaît ici.

Les reçus de continuité ne contiennent ni toutes les images intermédiaires ni le refus interne du candidat. Le motif de priorité est une attribution par rapprochement du code et des reçus. La seule égalité des images finales ne prouverait pas l'immobilité de l'animation.

## Verdict de l'unique comparaison

Le transport de GABA se poursuit sans faire usage de l'arrivée réfutée. Sur G50T la route enregistrée reproduit une modification à A79, puis permet une traversée à A82 et une autre à A89. Aucune dépendance commune de contribution n'est établie. La priorité de revalidation est commune, le transfert de la contribution reste non démontré. Aucune autre paire ouverte.
