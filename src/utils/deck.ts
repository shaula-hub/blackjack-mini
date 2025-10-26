import type { Card, Suit, Rank } from '../types/game';

const SUITS: Suit[] = ['hearts', 'diamonds', 'clubs', 'spades'];
const RANKS: Rank[] = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

export function createDeck(): Card[] {
  const deck: Card[] = [];
  
  for (const suit of SUITS) {
    for (const rank of RANKS) {
      deck.push({
        suit,
        rank,
        id: `${rank}-${suit}`,
        value: 1
      });
    }
  }
  
  return shuffleDeck(deck);
}

export function shuffleDeck(deck: Card[]): Card[] {
  const shuffled = [...deck];
  
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  
  return shuffled;
}

export function getCardValue(card: Card): number {
  switch (card.rank) {
    case 'A':
      return 11; // Will be adjusted for soft aces
    case 'K':
      return 4;
    case 'Q':
      return 3;
    case 'J':
      return 2;
    default:
      return parseInt(card.rank);
  }
}

export function calculateHandValue(cards: Card[]): number {
  let total = 0;
  let aces = 0;
  
  // First pass: count non-aces and count aces
  for (const card of cards) {
    if (card.rank === 'A') {
      aces++;
      total += 11;
    } else {
      total += getCardValue(card);
    }
  }
  
  // Adjust for aces (convert from 11 to 1 if needed)
  // while (total > 21 && aces > 0) {
  //   total -= 10; // Convert ace from 11 to 1
  //   aces--;
  // }
  
  return total;
}

export function isBlackjack(cards: Card[]): boolean {
  return cards.length === 2 && calculateHandValue(cards) === 21;
}

export function isBust(cards: Card[]): boolean {
  return calculateHandValue(cards) > 21;
}