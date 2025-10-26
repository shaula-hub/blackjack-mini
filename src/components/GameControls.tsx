import React from 'react';
import type { GameState } from '../types/game';

interface GameControlsProps {
  gameState: GameState;
  onHit: () => void;
  onStand: () => void;
  onNewGame: () => void;
  onChangeCardBack?: () => void;
  playerValue: number;
}

const GameControls: React.FC<GameControlsProps> = ({
  gameState,
  onHit,
  onStand,
  onNewGame,
  onChangeCardBack,
  playerValue
}) => {
  const canHit = gameState === 'playing' && playerValue < 21;
  const canStand = gameState === 'playing';
  const showNewGame = gameState === 'finished' || gameState === 'waiting';

  return (
    <div className="flex gap-4 justify-center mt-6 flex-wrap">
      {canHit && (
        <button
          onClick={onHit}
          className="px-6 py-3 bg-green-600 hover:bg-green-700 
                   text-white font-bold rounded-lg shadow-lg
                   transition-colors duration-200
                   text-sm md:text-base"
        >
          Ещё
        </button>
      )}
      
      {canStand && (
        <button
          onClick={onStand}
          className="px-6 py-3 bg-red-600 hover:bg-red-700 
                   text-white font-bold rounded-lg shadow-lg
                   transition-colors duration-200
                   text-sm md:text-base"
        >
          Хватит
        </button>
      )}
      
      {showNewGame && (
        <>
          <button
            onClick={onNewGame}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 
                     text-white font-bold rounded-lg shadow-lg
                     transition-colors duration-200
                     text-sm md:text-base"
          >
            {gameState === 'waiting' ? 'Начинаем игру' : 'Новая игра'}
          </button>
          
          {onChangeCardBack && (
            <button
              onClick={onChangeCardBack}
              className="px-4 py-2 bg-purple-600 hover:bg-purple-700 
                       text-white font-bold rounded-lg shadow-lg
                       transition-colors duration-200
                       text-sm md:text-base"
            >
              🎴 Card Style
            </button>
          )}
        </>
      )}
    </div>
  );
};

export default GameControls;