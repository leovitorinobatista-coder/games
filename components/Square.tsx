
import React from 'react';
import { SquareContent } from '../types';
import { Piece } from './Piece';

interface SquareProps {
  content: SquareContent;
  isDark: boolean;
  isSelected: boolean;
  isPossibleMove: boolean;
  onClick: () => void;
}

export const Square: React.FC<SquareProps> = ({ content, isDark, isSelected, isPossibleMove, onClick }) => {
  const bgColor = isDark ? 'bg-gray-700' : 'bg-gray-400';
  let overlayColor = '';

  if (isSelected) {
    overlayColor = 'bg-yellow-500/50';
  } else if (isPossibleMove) {
    overlayColor = 'bg-green-500/50';
  }

  return (
    <div
      className={`w-full aspect-square ${bgColor} flex items-center justify-center cursor-pointer transition-colors duration-200`}
      onClick={onClick}
    >
      <div className={`w-full h-full relative ${overlayColor}`}>
        {content && <Piece piece={content} />}
      </div>
    </div>
  );
};
