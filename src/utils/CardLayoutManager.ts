export interface CardPosition {
    x: number;
    y: number;
    zIndex: number;
  }
  
  export function calculateCardPositions(
    cardCount: number,
    screenWidth: number = 375,
    cardWidth: number = 75,
    reservedWidth: number = 300
  ): CardPosition[] {
    const positions: CardPosition[] = [];
    
    if (cardCount <= 4) {
      // Normal layout: Cards with spacing
      const spacing = 10;
      const totalWidth = (cardCount * cardWidth) + ((cardCount - 1) * spacing);
      const startX = (screenWidth - totalWidth) / 2;
      
      for (let i = 0; i < cardCount; i++) {
        positions.push({
          x: startX + (i * (cardWidth + spacing)),
          y: 0,
          zIndex: i
        });
      }
    } else {
      // 5+ cards: Equal visible space distribution
      const visiblePerCard = reservedWidth / cardCount;
      
      // Center the entire card sequence
      const totalOccupiedWidth = (cardCount - 1) * visiblePerCard + cardWidth;
      const startX = (screenWidth - totalOccupiedWidth) / 2;
      
      for (let i = 0; i < cardCount; i++) {
        positions.push({
          x: startX + (i * visiblePerCard),
          y: 0,
          zIndex: i
        });
      }
    }
    
    return positions;
  }