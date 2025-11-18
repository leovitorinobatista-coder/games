
export enum Player {
  Red = 'red',
  Black = 'black',
}

export enum PieceType {
  Man = 'man',
  King = 'king',
}

export interface Piece {
  player: Player;
  type: PieceType;
}

export type SquareContent = Piece | null;

export type Board = SquareContent[][];

export interface Position {
  row: number;
  col: number;
}

export interface Move {
  to: Position;
  jumped: Position | null;
}
