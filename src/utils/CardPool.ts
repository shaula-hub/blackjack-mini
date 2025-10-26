import { Sprite, Texture, Container } from 'pixi.js';
import type { Card } from '../types/game';

interface PooledCard {
  sprite: Sprite;
  card: Card | null;
  isActive: boolean;
  animationFrameId: number | null;
}

export class CardPool {
  private pool: PooledCard[] = [];
  private readonly poolSize = 26;

  initialize(container: Container, defaultTexture: Texture): void {
    for (let i = 0; i < this.poolSize; i++) {
      const sprite = new Sprite(defaultTexture);
      sprite.width = 80;
      sprite.height = 200;
      sprite.visible = false;
      sprite.alpha = 1;
      sprite.scale.set(1);
      
      container.addChild(sprite);
      
      this.pool.push({
        sprite,
        card: null,
        isActive: false,
        animationFrameId: null
      });
    }
  }

  getCard(
    card: Card, 
    texture: Texture, 
    x: number, 
    y: number, 
    animate: boolean = false,
    delay: number = 0
  ): Sprite {
    const pooled = this.pool.find(p => !p.isActive);
    if (!pooled) {
      console.warn('Card pool exhausted');
      return this.pool[0].sprite;
    }

    pooled.isActive = true;
    pooled.card = card;
    pooled.sprite.texture = texture;
    pooled.sprite.visible = true;

    if (animate) {
      this.animateCardDeal(pooled, x, y, delay);
    } else {
      pooled.sprite.position.set(x, y);
      pooled.sprite.alpha = 1;
      pooled.sprite.scale.set(1);
    }

    return pooled.sprite;
  }

  // Animate card dealing (scale + fade in)
  private animateCardDeal(pooled: PooledCard, targetX: number, targetY: number, delay: number): void {
    if (pooled.animationFrameId) {
      cancelAnimationFrame(pooled.animationFrameId);
    }

    pooled.sprite.position.set(targetX, targetY);
    pooled.sprite.alpha = 0;
    pooled.sprite.scale.set(0.1);

    setTimeout(() => {
      const animate = () => {
        pooled.sprite.alpha = Math.min(1, pooled.sprite.alpha + 0.1);
        pooled.sprite.scale.x = Math.min(1, pooled.sprite.scale.x + 0.09);
        pooled.sprite.scale.y = Math.min(1, pooled.sprite.scale.y + 0.09);

        if (pooled.sprite.alpha < 1) {
          pooled.animationFrameId = requestAnimationFrame(animate);
        } else {
          pooled.animationFrameId = null;
        }
      };

      pooled.animationFrameId = requestAnimationFrame(animate);
    }, delay);
  }

  // Smooth position transition for existing cards
  updateCardPosition(
    sprite: Sprite, 
    targetX: number, 
    targetY: number, 
    duration: number = 300,
    delay: number = 0
  ): void {
    const startX = sprite.x;
    const startY = sprite.y;
    const startTime = performance.now() + delay;

    const animate = (currentTime: number) => {
      if (currentTime < startTime) {
        requestAnimationFrame(animate);
        return;
      }

      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Ease-out cubic for smooth deceleration
      const eased = 1 - Math.pow(1 - progress, 3);
      
      sprite.x = startX + (targetX - startX) * eased;
      sprite.y = startY + (targetY - startY) * eased;
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
  }

  hideAll(): void {
    this.pool.forEach(pooled => {
      if (pooled.animationFrameId) {
        cancelAnimationFrame(pooled.animationFrameId);
        pooled.animationFrameId = null;
      }
      pooled.sprite.visible = false;
      pooled.isActive = false;
      pooled.card = null;
    });
  }

  destroy(): void {
    this.pool.forEach(pooled => {
      if (pooled.animationFrameId) {
        cancelAnimationFrame(pooled.animationFrameId);
      }
      pooled.sprite.destroy({ texture: false, baseTexture: false });
    });
    this.pool = [];
  }
}