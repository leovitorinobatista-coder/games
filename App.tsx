
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Board as BoardType, SquareContent, Player, PieceType, Position, Move } from './types';
import { Board } from './components/Board';

const createInitialBoard = (): BoardType => {
  const board: BoardType = Array(8).fill(null).map(() => Array(8).fill(null));

  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 8; col++) {
      if ((row + col) % 2 === 1) {
        board[row][col] = { player: Player.Black, type: PieceType.Man };
      }
    }
  }

  for (let row = 5; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      if ((row + col) % 2 === 1) {
        board[row][col] = { player: Player.Red, type: PieceType.Man };
      }
    }
  }

  return board;
};

const App: React.FC = () => {
  const [board, setBoard] = useState<BoardType>(createInitialBoard());
  const [currentPlayer, setCurrentPlayer] = useState<Player>(Player.Red);
  const [selectedPiece, setSelectedPiece] = useState<Position | null>(null);
  const [winner, setWinner] = useState<Player | null>(null);

  const getValidMoves = useCallback((piece: SquareContent, pos: Position, currentBoard: BoardType): Move[] => {
    if (!piece) return [];
    
    const moves: Move[] = [];
    const jumps: Move[] = [];

    const { player, type } = piece;
    const forward = player === Player.Red ? -1 : 1;
    const directions = type === PieceType.King ? [forward, -forward] : [forward];

    for (const dir of directions) {
      for (const side of [-1, 1]) {
        const simpleRow = pos.row + dir;
        const simpleCol = pos.col + side;
        if (simpleRow >= 0 && simpleRow < 8 && simpleCol >= 0 && simpleCol < 8) {
          if (!currentBoard[simpleRow][simpleCol]) {
            moves.push({ to: { row: simpleRow, col: simpleCol }, jumped: null });
          }
        }

        const jumpRow = pos.row + dir * 2;
        const jumpCol = pos.col + side * 2;
        if (jumpRow >= 0 && jumpRow < 8 && jumpCol >= 0 && jumpCol < 8) {
          const jumpedPiecePos = { row: pos.row + dir, col: pos.col + side };
          const jumpedPiece = currentBoard[jumpedPiecePos.row][jumpedPiecePos.col];
          if (jumpedPiece && jumpedPiece.player !== player && !currentBoard[jumpRow][jumpCol]) {
            jumps.push({ to: { row: jumpRow, col: jumpCol }, jumped: jumpedPiecePos });
          }
        }
      }
    }
    // If jumps are available, only jumps are valid moves.
    return jumps.length > 0 ? jumps : moves;
  }, []);

  const possibleMoves = useMemo(() => {
    if (!selectedPiece) return [];
    const piece = board[selectedPiece.row][selectedPiece.col];
    return getValidMoves(piece, selectedPiece, board);
  }, [selectedPiece, board, getValidMoves]);

  const hasAnyValidMoves = useCallback((player: Player, currentBoard: BoardType): boolean => {
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const piece = currentBoard[r][c];
        if (piece && piece.player === player) {
          if (getValidMoves(piece, { row: r, col: c }, currentBoard).length > 0) {
            return true;
          }
        }
      }
    }
    return false;
  }, [getValidMoves]);

  const checkWinner = useCallback((currentBoard: BoardType, nextPlayer: Player) => {
    const redPieces = currentBoard.flat().filter(p => p?.player === Player.Red).length;
    const blackPieces = currentBoard.flat().filter(p => p?.player === Player.Black).length;

    if (redPieces === 0) {
      setWinner(Player.Black);
    } else if (blackPieces === 0) {
      setWinner(Player.Red);
    } else if (!hasAnyValidMoves(nextPlayer, currentBoard)) {
      setWinner(nextPlayer === Player.Red ? Player.Black : Player.Red);
    }
  }, [hasAnyValidMoves]);
  
  const handleMove = (from: Position, move: Move) => {
    const newBoard = structuredClone(board);
    const piece = newBoard[from.row][from.col];

    if (!piece) return;

    // Move piece
    newBoard[move.to.row][move.to.col] = piece;
    newBoard[from.row][from.col] = null;
    
    // Handle kinging
    if (move.to.row === 0 && piece.player === Player.Red && piece.type === PieceType.Man) {
      piece.type = PieceType.King;
    }
    if (move.to.row === 7 && piece.player === Player.Black && piece.type === PieceType.Man) {
      piece.type = PieceType.King;
    }

    // Handle jump
    if (move.jumped) {
      newBoard[move.jumped.row][move.jumped.col] = null;
      setBoard(newBoard);

      // Check for multi-jump
      const nextJumps = getValidMoves(piece, move.to, newBoard).filter(m => m.jumped);
      if (nextJumps.length > 0) {
        setSelectedPiece(move.to); // Stay on the same player's turn
      } else {
        const nextPlayer = currentPlayer === Player.Red ? Player.Black : Player.Red;
        setCurrentPlayer(nextPlayer);
        setSelectedPiece(null);
        checkWinner(newBoard, nextPlayer);
      }
    } else {
      const nextPlayer = currentPlayer === Player.Red ? Player.Black : Player.Red;
      setCurrentPlayer(nextPlayer);
      setSelectedPiece(null);
      setBoard(newBoard);
      checkWinner(newBoard, nextPlayer);
    }
  };

  const handleSquareClick = (row: number, col: number) => {
    if (winner) return;

    if (selectedPiece) {
      const validMove = possibleMoves.find(m => m.to.row === row && m.to.col === col);
      if (validMove) {
        handleMove(selectedPiece, validMove);
      } else {
        setSelectedPiece(null); // Deselect if clicking an invalid square
        // Allow re-selecting a different piece
        const clickedPiece = board[row][col];
        if (clickedPiece && clickedPiece.player === currentPlayer) {
            setSelectedPiece({ row, col });
        }
      }
    } else {
      const piece = board[row][col];
      if (piece && piece.player === currentPlayer) {
        setSelectedPiece({ row, col });
      }
    }
  };

  const resetGame = () => {
    setBoard(createInitialBoard());
    setCurrentPlayer(Player.Red);
    setSelectedPiece(null);
    setWinner(null);
  };
  
  return (
    <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center p-4 font-sans">
      <div className="w-full max-w-4xl flex flex-col md:flex-row items-center md:items-start justify-center gap-8">
        <div className="w-full max-w-sm sm:max-w-md md:max-w-lg lg:max-w-xl">
            <Board 
                board={board}
                selectedPiece={selectedPiece}
                possibleMoves={possibleMoves}
                onSquareClick={handleSquareClick}
            />
        </div>
        <div className="w-full md:w-64 bg-gray-800 p-6 rounded-lg shadow-2xl text-center flex flex-col gap-4">
            <h1 className="text-3xl font-bold text-white mb-2">Checkers</h1>
            {winner ? (
                <div className="text-2xl font-semibold text-green-400">
                    <p>{`${winner.charAt(0).toUpperCase() + winner.slice(1)} wins!`}</p>
                </div>
            ) : (
                <div className="text-xl font-medium">
                    <p>Current Turn:</p>
                    <p className={`font-bold text-2xl ${currentPlayer === Player.Red ? 'text-red-500' : 'text-gray-300'}`}>
                        {currentPlayer.charAt(0).toUpperCase() + currentPlayer.slice(1)}
                    </p>
                </div>
            )}
            <button
                onClick={resetGame}
                className="mt-4 w-full bg-indigo-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-indigo-500 transition-colors duration-300"
            >
                {winner ? 'Play Again' : 'Reset Game'}
            </button>
        </div>
      </div>
    </div>
  );
};

export default App;
