// src/components/PixiCardRenderer.tsx
import { useEffect } from 'react';
import { Graphics, Text, Application } from 'pixi.js';
import { Card } from '../types/game';

interface Props {
  app: Application | null;
  cards: Card[];
  x: number;
  y: number;
}

export const PixiCardRenderer = ({ app, cards, x, y }: Props) => {
// In PixiCardRenderer.tsx, replace the useEffect:
    useEffect(() => {
        if (!app) return;
    
        const containerRef = { current: null as Graphics | null };
        
        // Clear any existing cards first
        app.stage.children.forEach(child => {
        if (child instanceof Graphics) {
            app.stage.removeChild(child);
            child.destroy();
        }
        });
    
        const container = new Graphics();
        containerRef.current = container;
        
        cards.forEach((card, index) => {
        const cardBg = new Graphics();
        cardBg.beginFill(0xffffff);
        cardBg.lineStyle(2, 0x000000);
        cardBg.drawRect(0, 0, 60, 80);
        cardBg.endFill();
        
        const cardText = new Text(`${card.rank}${card.suit}`, {
            fontSize: 12,
            fill: 0x000000
        });
        
        cardBg.position.set(x + (index * 70), y);
        cardText.position.set(x + (index * 70) + 5, y + 5);
        
        container.addChild(cardBg);
        container.addChild(cardText);
        });
    
        app.stage.addChild(container);
    
        return () => {
        if (containerRef.current) {
            app.stage.removeChild(containerRef.current);
            containerRef.current.destroy();
        }
        };
    }, [app, cards, x, y]);
    return null;
    };