// src/utils/CardAssetManager.ts
import * as PIXI from 'pixi.js';
import type { Card } from '../types/game';

export const CARD_ANIMATION_SPEED = 500;
export const CARD_BACK_STYLES = ['blue', 'red'] as const;

export class CardAssetManager {
  private static instance: CardAssetManager;
  private textures: Map<string, PIXI.Texture> = new Map();
  private currentBackStyle: string = 'blue';
  
  static getInstance(): CardAssetManager {
    if (!CardAssetManager.instance) {
      CardAssetManager.instance = new CardAssetManager();
    }
    return CardAssetManager.instance;
  }

  async loadAssets(): Promise<void> {
    const suits = ['club', 'diamond', 'heart', 'spade'];
    const loadPromises: Promise<void>[] = [];
    
    const loadTexture = (key: string, path: string): Promise<void> => {
      return new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          const texture = PIXI.Texture.from(img);
          this.textures.set(key, texture);
          resolve();
        };
        img.onerror = reject;
        img.src = path;
      });
    };
  
    // Load numbered cards (2-10) - fixed path
    suits.forEach(suit => {
      for (let i = 2; i <= 10; i++) {
        loadPromises.push(loadTexture(`${suit}${i}`, `./assets/${suit}${i}.png`));
      }
      ['Ace', 'Jack', 'Queen', 'King'].forEach(face => {
        loadPromises.push(loadTexture(`${suit}${face}`, `./assets/${suit}${face}.png`));
      });
    });
  
    // Fixed paths for card backs
    loadPromises.push(loadTexture('blueBack', './assets/blueBack.png'));
    loadPromises.push(loadTexture('redBack', './assets/redBack.png'));
  
    await Promise.all(loadPromises);
  }

  getCardTexture(card: Card): PIXI.Texture | undefined {
    const suitMap: Record<string, string> = {
      'hearts': 'heart',
      'diamonds': 'diamond', 
      'clubs': 'club',
      'spades': 'spade'
    };
    
    const rankMap: Record<string, string> = {
      'A': 'Ace',
      'J': 'Jack',
      'Q': 'Queen', 
      'K': 'King'
    };
    
    const suit = suitMap[card.suit];
    const rank = rankMap[card.rank] || card.rank;
    const key = `${suit}${rank}`;
    
    return this.textures.get(key);
  }

  getCardBackTexture(): PIXI.Texture | undefined {
    return this.textures.get(`${this.currentBackStyle}Back`);
  }

  setCardBackStyle(style: string): void {
    if (CARD_BACK_STYLES.includes(style as any)) {
      this.currentBackStyle = style;
    }
  }

  getCurrentBackStyle(): string {
    return this.currentBackStyle;
  }
}