
import React from 'react';
import { Board as BoardType, Position, Move } from '../types';
import { Square } from './Square';

interface BoardProps {
  board: BoardType;
  selectedPiece: Position | null;
  possibleMoves: Move[];
  onSquareClick: (row: number, col: number) => void;
}

export const Board: React.FC<BoardProps> = ({ board, selectedPiece, possibleMoves, onSquareClick }) => {
  return (
    <div className="grid grid-cols-8 border-4 border-gray-800 shadow-2xl">
      {board.map((row, rowIndex) =>
        row.map((squareContent, colIndex) => {
          const isDark = (rowIndex + colIndex) % 2 === 1;
          const isSelected = selectedPiece?.row === rowIndex && selectedPiece?.col === colIndex;
          const isPossibleMove = possibleMoves.some(move => move.to.row === rowIndex && move.to.col === colIndex);
          return (
            <Square
              key={`${rowIndex}-${colIndex}`}
              content={squareContent}
              isDark={isDark}
              isSelected={isSelected}
              isPossibleMove={isPossibleMove}
              onClick={() => onSquareClick(rowIndex, colIndex)}
            />
          );
        })
      )}
    </div>
  );
};
