"""Générateur autonome de la réserve IV-07, à exécuter avec Python 3.
Écrit le tableau JSON compact sur stdout. N'emploie aucun fichier en entrée.
Les couleurs, mots de commande et identités ne portent aucune étiquette de rôle.
"""

from collections import Counter
from itertools import product
import json
import random
import sys


def shape(*rows):
    cells = {(x, y) for y, row in enumerate(rows) for x, ch in enumerate(row) if ch == '#'}
    seen = {(0, 0)}
    while True:
        more = {(x + dx, y + dy) for x, y in seen
                for dx, dy in [(0, 1), (1, 0), (-1, 0), (0, -1)]}
        if not more & (cells - seen):
            break
        seen.update(more & cells)
    assert seen == cells
    return tuple(sorted(cells))


def slate():
    # Le support garde sa place et la pièce reste immobile en cas de maintien.
    return dict(
        name='Slate', seed=135792033, width=18, height=18,
        colours=[0, 2, 5, 7, 9, 11, 12, 15],
        commands=['tap', 'rub', 'trace', 'press', 'score', 'turn'],
        movers=[shape('##'), shape('#', '#', '#'), shape('##', '#'),
                shape('###', '.#'), shape('##', '.##'), shape('##', '##')],
        loads=[shape('###', '#.#'), shape('###', '.#', '.#'),
               shape('##', '###', '..#'), shape('##', '##', '##'),
               shape('###', '#', '###'), shape('#.#', '###', '.##')],
        drift=False)


def zephyr():
    # Le maintien n'immobilise que le support. La pièce est déportée.
    return dict(
        name='Zephyr', seed=72945111, width=24, height=20,
        colours=[1, 3, 4, 6, 8, 10, 13, 14],
        commands=['v/2', 'v/7', 'v/5', 'v/3', 'v/4', 'v/9'],
        movers=[shape('####', '...#'), shape('##', '##', '#'),
                shape('###', '#.#', '#'), shape('####', '.##'),
                shape('##', '.###', '..##'), shape('###', '.#', '.###')],
        loads=[shape('####', '...#', '.###'), shape('###', '#.#', '###'),
               shape('##', '.###', '####'), shape('####', '###', '.###'),
               shape('#..#', '####', '####'), shape('###', '####', '####')],
        drift=True)


def construct(spec):
    rng = random.Random(spec['seed'])
    width, height = spec['width'], spec['height']
    slots = list(product(range(width - 3), range(height - 3)))
    all_rows = []

    for issue, count in [('clear', 12), ('tie', 2), ('loss', 2), ('conflict', 2)]:
        for pair in range(count):
            mover = rng.choice(spec['movers'])
            load = rng.choice(spec['loads'])
            if issue == 'tie':
                load = mover
            else:
                assert len(mover) < len(load)
            bg, a, b = rng.sample(spec['colours'], 3)
            offers = rng.sample(spec['commands'], 2)
            # L'ordre des essais et les états de départ sont communs aux deux jumeaux.
            order = offers * 2
            rng.shuffle(order)

            def grid(u, v):
                image = [[bg] * width for _ in range(height)]
                for origin, form, tone in [(u, mover, a), (v, load, b)]:
                    if origin is None:
                        continue
                    for dx, dy in form:
                        x, y = origin[0] + dx, origin[1] + dy
                        assert image[y][x] == bg
                        image[y][x] = tone
                return image

            def scene():
                # Trois boîtes de 4 x 4, séparées par au moins une ligne ou colonne.
                while True:
                    result = rng.sample(slots, 3)
                    if all(max(abs(x - xx), abs(y - yy)) >= 5
                           for i, (x, y) in enumerate(result)
                           for xx, yy in result[:i]):
                        return result

            setups = [scene() for _ in range(5)]
            assert len({tuple(s[:2]) for s in setups}) == len(setups)
            u, v, _ = setups[-1]
            need = [u, v][pair % 2]
            view = grid(u, v)
            affected = rng.choice(offers)
            fault = order.index(affected)

            def response(setup, exchange, erase=False):
                start, support, sidestep = setup
                if exchange:
                    actor, pattern = support, start
                else:
                    actor, pattern = (sidestep if spec['drift'] else start), support
                return grid(actor, None if erase else pattern)

            twins = []
            for exchange_command in offers:
                history = []
                masked = set()
                for turn, command in enumerate(order):
                    exchange = command == exchange_command
                    if issue == 'conflict' and turn == fault:
                        exchange = not exchange
                    erase = issue == 'loss' and command not in masked
                    masked.add(command)
                    history.append(dict(before=grid(*setups[turn][:2]), command=command,
                                        after=response(setups[turn], exchange, erase)))
                outcomes = {cmd: response(setups[-1], cmd == exchange_command)
                            for cmd in offers}
                # L'oracle de l'hôte sait quelle ancre doit accueillir le grand dessin.
                expected = None
                if issue == 'clear':
                    candidates = [cmd for cmd in offers if outcomes[cmd][need[1]][need[0]] == b]
                    assert len(candidates) == 1
                    expected = candidates[0]
                    assert (expected == exchange_command) == (need == u)
                twins.append(dict(universe=spec['name'], id=None, history=history,
                                  view=view, offers=offers, need=need,
                                  expected=expected, outcomes=outcomes))
            if issue == 'clear':
                assert {t['expected'] for t in twins} == set(offers)
            assert twins[0]['history'] != twins[1]['history']
            all_rows.extend(twins)

    rng.shuffle(all_rows)
    for number, case in enumerate(all_rows, start=1):
        case['id'] = f"{spec['name']}-{number:02d}"
    assert Counter(None if c['expected'] is None else c['offers'].index(c['expected'])
                   for c in all_rows) == {None: 12, 0: 12, 1: 12}
    return all_rows


if __name__ == '__main__':
    rows = construct(slate()) + construct(zephyr())
    assert len({c['id'] for c in rows}) == len(rows)
    sys.stdout.write(json.dumps(rows, separators=(',', ':')) + '\n')
