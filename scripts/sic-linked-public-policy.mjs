export function playLinkedPublicPolicy(core, world, recovery, { selectController = false } = {}) {
  const pixel = (x, y) => {
    const at = core.cellToPixel({ x, y });
    return { x: at.x + 1, y: at.y + 1 };
  };
  let observation = world.observe();
  let operations = 0;
  const step = (id, data) => {
    operations++;
    observation = world.step(id, data);
  };
  const enter = () => {
    if (selectController) step(6, pixel(3, 1));
    step(2);
  };
  const source = pixel(7, 2);
  const sprite = () => observation.frame[source.y][source.x];
  const initialSprite = sprite();
  enter();
  step(3);
  const wrongFirst = sprite() === initialSprite;
  if (wrongFirst) {
    operations++;
    observation = world[recovery]();
    if (recovery === 'reset') enter();
    step(4);
  }
  if (sprite() === initialSprite) return { won: false, operations, wrongFirst };
  step(6, pixel(8, 2));
  step(4);
  step(6, pixel(wrongFirst ? 4 : 2, 2));
  step(wrongFirst ? 3 : 4);
  return { won: observation.levelsCompleted === 1, operations, wrongFirst };
}
