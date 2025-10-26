import React from 'react';
import Card from './Card';
import type { Hand as HandType } from '../types/game';
import { calculateHandValue } from '../utils/deck';

interface HandProps {
  hand: HandType;
  isDealer?: boolean;
  hideFirstCard?: boolean;
  gameState: 'waiting' | 'playing' | 'dealer-turn' | 'finished';
}

const Hand: React.FC<HandProps> = ({ 
  hand, 
  isDealer = false, 
  hideFirstCard = false,
  gameState 
}) => {
  const shouldHideCard = isDealer && hideFirstCard && gameState === 'playing';
  const visibleCards = shouldHideCard ? hand.cards.slice(1) : hand.cards;
  const displayValue = shouldHideCard 
    ? calculateHandValue(visibleCards) 
    : calculateHandValue(hand.cards);

  return (
    <div className="mb-6">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-xl md:text-2xl font-bold text-white">
          {isDealer ? 'Дилер' : 'Вы'}
        </h3>
        <div className="text-lg md:text-xl font-semibold text-white">
          {shouldHideCard ? `${displayValue} + ?` : displayValue}
        </div>
      </div>
      
      <div className="flex gap-2 md:gap-4 justify-center flex-wrap">
        {hand.cards.map((card, index) => (
          <Card 
            key={card.id} 
            card={card} 
            isHidden={shouldHideCard && index === 0}
            className="transition-all duration-300 ease-in-out"
          />
        ))}
      </div>
    </div>
  );
};

export default Hand;