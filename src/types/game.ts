export type Suit = 'hearts' | 'diamonds' | 'clubs' | 'spades';
export type Rank = 'A' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K';

export interface Card {
  id: string;
  rank: string;
  suit: string;
  value: number;
}

export interface Hand {
  cards: Card[];
  value: number;
  isDealer: boolean;
}

export type GameState = 'waiting' | 'playing' | 'dealer-turn' | 'finished';

export interface GameResult {
  playerWon: boolean;
  reason: string;
}