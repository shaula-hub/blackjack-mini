import { useEffect, useRef } from 'react';
import { Container, Application } from 'pixi.js';
import { Card } from '../types/game';
import { CardAssetManager } from '../utils/CardAssetManager';
import { CardPool } from '../utils/CardPool';
import { calculateCardPositions } from '../utils/CardLayoutManager';

interface Props {
  app: Application | null;
  dealerCards: Card[];
  playerCards: Card[];
  gameState: string;
  assetsLoaded: boolean;
}

export const PixiGameRenderer = ({ 
  app, 
  dealerCards, 
  playerCards, 
  gameState, 
  assetsLoaded 
}: Props): null => {
  const assetManager = CardAssetManager.getInstance();
  const dealerContainer = useRef<Container>();
  const playerContainer = useRef<Container>();
  const dealerPool = useRef<CardPool>();
  const playerPool = useRef<CardPool>();
  const initialized = useRef(false);
  
  // Track previous card counts for animation logic
  const prevDealerCount = useRef(0);
  const prevPlayerCount = useRef(0);

  // In PixiGameRenderer, fix container positioning for 350px height:
  useEffect(() => {
    if (!app || !assetsLoaded || initialized.current) return;

    // Initialize dealer container - positioned for 350px canvas
    dealerContainer.current = new Container();
    dealerContainer.current.position.set(0, 30); // Fixed position for dealer cards
    app.stage.addChild(dealerContainer.current);
    
    dealerPool.current = new CardPool();
    const defaultTexture = assetManager.getCardBackTexture()!;
    dealerPool.current.initialize(dealerContainer.current, defaultTexture);

    // Initialize player container - positioned for 350px canvas
    playerContainer.current = new Container();
    playerContainer.current.position.set(0, 205); // Fixed position for player cards
    app.stage.addChild(playerContainer.current);
    
    playerPool.current = new CardPool();
    playerPool.current.initialize(playerContainer.current, defaultTexture);

    initialized.current = true;

    return () => {
      dealerPool.current?.destroy();
      playerPool.current?.destroy();
      initialized.current = false;
    };
  }, [app, assetsLoaded]);

  useEffect(() => {
    if (!initialized.current) return;
    renderCards();
  }, [dealerCards, playerCards, gameState]);

  const renderCards = () => {
    if (!dealerPool.current || !playerPool.current || !app) return;

    const canvasWidth = app.screen.width;
    const cardWidth = 80; // Match sprite width
    const reservedWidth = 300;

    // Render dealer cards
    renderHand(
      dealerCards,
      dealerPool.current,
      canvasWidth,
      cardWidth,
      reservedWidth,
      prevDealerCount.current,
      true // isDealer
    );
    prevDealerCount.current = dealerCards.length;

    // Render player cards
    renderHand(
      playerCards,
      playerPool.current,
      canvasWidth,
      cardWidth,
      reservedWidth,
      prevPlayerCount.current,
      false // isDealer
    );
    prevPlayerCount.current = playerCards.length;
  };

  const renderHand = (
    cards: Card[],
    pool: CardPool,
    canvasWidth: number,
    cardWidth: number,
    reservedWidth: number,
    prevCount: number,
    isDealer: boolean
  ) => {
    const positions = calculateCardPositions(cards.length, canvasWidth, cardWidth, reservedWidth);
    
    // Determine if we need to animate repositioning
    const needsReposition = prevCount > 0 && cards.length > prevCount && cards.length >= 5;
    
    if (needsReposition) {
      // Animate existing cards sliding left, then add new card
      pool.hideAll();
      
      cards.forEach((card, index) => {
        const isHidden = isDealer && index === 0 && gameState !== 'finished';
        const texture = isHidden 
          ? assetManager.getCardBackTexture()!
          : assetManager.getCardTexture(card)!;
        
        const pos = positions[index];
        const sprite = pool.getCard(card, texture, pos.x, pos.y, false, 0);
        
        // Use child order for layering instead of zIndex
        const container = isDealer ? dealerContainer.current : playerContainer.current;
        if (container) {
          container.removeChild(sprite);
          container.addChild(sprite);
        }
        
        // Animate existing cards (not the newly added one)
        if (index < prevCount) {
          // Existing cards: slide left with stagger
          const staggerDelay = index * 100; // 0ms, 100ms, 200ms, 300ms
          pool.updateCardPosition(sprite, pos.x, pos.y, 300, staggerDelay);
        } else {
          // New card: appear AFTER repositioning finishes
          setTimeout(() => {
            // Fade + scale animation
          }, prevCount * 100 + 300); // Wait: (4 * 100ms) + 300ms = 700ms
        }
      });
    } else {
      // Normal render: no animation needed
      pool.hideAll();
      
      cards.forEach((card, index) => {
        const isHidden = isDealer && index === 0 && gameState !== 'finished';
        const texture = isHidden 
          ? assetManager.getCardBackTexture()!
          : assetManager.getCardTexture(card)!;
        
        const pos = positions[index];
        const sprite = pool.getCard(card, texture, pos.x, pos.y, false, 0);
        
        // Use child order for layering instead of zIndex
        const container = isDealer ? dealerContainer.current : playerContainer.current;
        if (container) {
          container.removeChild(sprite);
          container.addChild(sprite);
        }
      });
    }
  };

  return null;
};