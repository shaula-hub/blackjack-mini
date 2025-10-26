import React from 'react';
import type { Card as CardType } from '../types/game';

interface CardProps {
  card: CardType;
  isHidden?: boolean;
  className?: string;
}

const Card: React.FC<CardProps> = ({ card, isHidden = false, className = '' }) => {
  const getSuitSymbol = (suit: string): string => {
    switch (suit) {
      case 'hearts': return '♥';
      case 'diamonds': return '♦';
      case 'clubs': return '♣';
      case 'spades': return '♠';
      default: return '';
    }
  };

  const getSuitColor = (suit: string): string => {
    return suit === 'hearts' || suit === 'diamonds' ? 'text-red-500' : 'text-black';
  };

  if (isHidden) {
    return (
      <div className={`
        w-16 h-24 md:w-20 md:h-28 
        bg-blue-600 border-2 border-blue-800 
        rounded-lg flex items-center justify-center
        shadow-lg
        ${className}
      `}>
        <div className="text-white text-2xl md:text-3xl">?</div>
      </div>
    );
  }

  return (
    <div className={`
      w-16 h-24 md:w-20 md:h-28 
      bg-white border-2 border-gray-300 
      rounded-lg flex flex-col justify-between p-1 md:p-2
      shadow-lg
      ${className}
    `}>
      <div className={`text-left ${getSuitColor(card.suit)}`}>
        <div className="text-xs md:text-sm font-bold">{card.rank}</div>
        <div className="text-lg md:text-xl">{getSuitSymbol(card.suit)}</div>
      </div>
      
      <div className={`text-center ${getSuitColor(card.suit)}`}>
        <div className="text-2xl md:text-3xl">{getSuitSymbol(card.suit)}</div>
      </div>
      
      <div className={`text-right transform rotate-180 ${getSuitColor(card.suit)}`}>
        <div className="text-xs md:text-sm font-bold">{card.rank}</div>
        <div className="text-lg md:text-xl">{getSuitSymbol(card.suit)}</div>
      </div>
    </div>
  );
};

export default Card;