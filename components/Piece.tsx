
import React from 'react';
import { Piece as PieceType } from '../types';

interface PieceProps {
  piece: PieceType;
}

const CrownIcon: React.FC = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="h-1/2 w-1/2 text-yellow-400"
    viewBox="0 0 20 20"
    fill="currentColor"
  >
    <path d="M10 2a1 1 0 011 1v1a1 1 0 01-2 0V3a1 1 0 011-1zM4 6a1 1 0 011-1h10a1 1 0 110 2H5a1 1 0 01-1-1zM2 9a1 1 0 011-1h14a1 1 0 110 2H3a1 1 0 01-1-1zm1 3a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm1 3a1 1 0 011-1h10a1 1 0 110 2H5a1 1 0 01-1-1z" />
  </svg>
);


export const Piece: React.FC<PieceProps> = ({ piece }) => {
  const pieceColor = piece.player === 'red' ? 'bg-red-600' : 'bg-gray-800';
  const borderColor = piece.player === 'red' ? 'border-red-800' : 'border-gray-900';

  return (
    <div className={`w-full h-full p-1.5 md:p-2`}>
      <div
        className={`w-full h-full rounded-full ${pieceColor} ${borderColor} border-4 flex items-center justify-center shadow-lg transform transition-transform duration-200 hover:scale-105`}
      >
        {piece.type === 'king' && <CrownIcon />}
      </div>
    </div>
  );
};
