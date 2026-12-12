# IV-07 · Conserver ou inverser après effacement

[Gel e74803e5](PROTOCOL.md) · [Évaluateur](transfer.mjs) · [Générateur](reserve.py) · [Réserve consommée](reserve.json) · [Décisions](transfer.json) · [Autre famille native](native.md)

Deux mondes préparés indépendamment du contrôleur avec un contrat commun. Slate laisse les deux formes immobiles lors du maintien. Zephyr déplace la petite forme en laissant la grande à sa place. Les commandes, palettes, positions et silhouettes changent. Quatre retours sont disponibles par cas. Le correcteur évalue le choix avant de lire le retour final, sans fournir l'identité du monde, les clés ou les réponses au sous-processus. L'[export](role.json) ne contient aucune couleur, commande, coordonnée ou preuve de partie. L'effacement a lieu entre les processus. La détection des formes et l'association entre les commandes locales et leurs deux effets sont à refaire.

| Bras | Décisions exécutées conformes / 72 | Changements de commande | Suspensions | Appuis constatés |
| --- | ---: | ---: | ---: | ---: |
| Référence, trois retraits de preuve, retrait de l'épisode, retour arrière | 32 | 0 | 8 | 32 |
| Observation | 32 | 0 | 8 | 32 |
| Relation, restauration et affichage masqué | 72 | 24 | 24 | 48 |

Résultats identiques par moitié. L'observation propose déjà les 72 réponses attendues mais ne modifie aucun choix. Par monde, 12 maintiens, 12 inversions et 12 suspensions conformes. Quatre ambiguïtés de taille, quatre disparitions et quatre contradictions. Les huit suspensions de base portent sur deux formes de même taille. Le nombre d'appuis inclut les appuis fortuits d'essais qui auraient dû être suspendus. Seuls 48 cas admettent une commande. Le calcul de chaque condition prend moins de 100 ms à l'ouverture, hors processus. L'absence de texte dans cet évaluateur rend le masquage trivial.

**Slate-02 et Slate-25.** Même vue finale, besoin en (5,13) et quatre essais dans le même ordre, rub, score, score, rub. Le premier passé justifie rub, le second score. Les 24 paires ont chacune des sorties attendues opposées. Dans Zephyr-01, aucune commande n'est émise. Une suspension n'a pas de retour ni de champ Observed.

**Limite de cette réussite.** L'expérimentateur a fixé la sémantique des tailles, l'ancre de la forme, le besoin externe et l'alternative transposition ou maintien. L'induction de SS11 accepte le schéma lorsque ses prémisses existent, puis l'évaluateur l'utilise pour autoriser une comparaison locale. Il ne découvre pas ce vocabulaire. Le retrait de la relation ramène l'hôte au premier choix. Ce retrait est moins exigeant qu'une comparaison à un apprenant local complet. Dans [SS04](native.md), ce dernier retrouve toutes les bonnes prévisions sans apport de SS11. Les deux mondes prouvent la portabilité sous conventions et la sensibilité au passé. Leur réussite ne prouve aucune amélioration dans une autre famille native.

Reproduction depuis la racine, uniquement en non-régression.

```bash
set -e
P=docs/diagnostics/inner-voice/iv07
python3 -B "$P/reserve.py" | diff - "$P/reserve.json"
node "$P/transfer.mjs"
python3 -B "$P/native.py"
```
