// Contre-épreuve de présentation sur le jeu source. Les trois cadres publics
// du panneau sont réfléchis ensemble à partir de L2. Aucun changement de règle.
export function mirrorPanel(engine) {
  let flip = false;
  const reflectX = (x) => 51 - x;
  const inside = (x, y) => x >= 12 && x <= 39 && y >= 50 && y <= 59;
  const draw = (rows, active) =>
    active ? rows.map((row, y) => row.map((v, x) => (inside(x, y) ? row[reflectX(x)] : v))) : rows;
  return {
    dispatch(command) {
      if (flip && command.type === 'action' && command.actionId === 6 && inside(command.data.x, command.data.y)) {
        command = { ...command, data: { ...command.data, x: reflectX(command.data.x) } };
      }
      const board = engine.dispatch(command);
      flip = board.level > 1;
      return { ...board, frame: draw(board.frame, flip), frames: board.frames?.map((frame) => draw(frame, flip)) };
    },
  };
}
