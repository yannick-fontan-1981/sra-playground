import type { Board } from './context-board.ts';

type Role = Board['grid']['roles'][number];
export const permitted = (role: Role, color: number | undefined) =>
  color !== undefined && (role.floor === color || role.pass === color || !!role.surfaces?.includes(color));

export const pushable = (role: Role, color: number | undefined) =>
  color !== undefined && (role.load === color || !!role.loads?.includes(color));
