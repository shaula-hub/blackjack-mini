import React from 'react';
import type { GameState, GameResult } from '../types/game';

interface GameStatusProps {
  gameState: GameState;
  result?: GameResult;
}

const GameStatus: React.FC<GameStatusProps> = ({ gameState, result }) => {
  const getStatusMessage = (): string => {
    switch (gameState) {
      case 'waiting':
        return 'Поиграем в Очко?';
      case 'playing':
        return 'Ваш ход - Ещё или хватит?';
      case 'dealer-turn':
        return 'Играет дилер...';
      case 'finished':
        if (result) {
          return result.playerWon 
            ? `🎉 Вы выиграли! ${result.reason}` 
            : `😔 Вы проиграли! ${result.reason}`;
        }
        return 'Game Over';
      default:
        return '';
    }
  };

  const getStatusColor = (): string => {
    switch (gameState) {
      case 'waiting':
        return 'bg-blue-600';
      case 'playing':
        return 'bg-yellow-600';
      case 'dealer-turn':
        return 'bg-orange-600';
      case 'finished':
        return result?.playerWon ? 'bg-green-600' : 'bg-red-600';
      default:
        return 'bg-gray-600';
    }
  };

  return (
    <div className={`mb-2 ${getStatusColor()} rounded-lg py-2 px-3`}>
      <h2 className="text-base text-white font-semibold text-center">
        {getStatusMessage()}
      </h2>
    </div>
  );
};

export default GameStatus;