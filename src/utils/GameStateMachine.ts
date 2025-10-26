export type GameStateType = 'IDLE' | 'BETTING' | 'DEALING' | 'PLAYER_TURN' | 'DEALER_TURN' | 'FINISHED';

export interface GameStateData {
  state: GameStateType;
  canHit: boolean;
  canStand: boolean;
  canBet: boolean;
  showDealerCard: boolean;
}

export class GameStateMachine {
  private currentState: GameStateType = 'IDLE';
  private listeners: ((state: GameStateData) => void)[] = [];

  getState(): GameStateData {
    return {
      state: this.currentState,
      canHit: this.currentState === 'PLAYER_TURN',
      canStand: this.currentState === 'PLAYER_TURN',
      canBet: this.currentState === 'BETTING',
      showDealerCard: this.currentState === 'FINISHED'
    };
  }

  transition(newState: GameStateType): void {
    const validTransitions: Record<GameStateType, GameStateType[]> = {
      'IDLE': ['BETTING'],
      'BETTING': ['DEALING'],
      'DEALING': ['PLAYER_TURN', 'FINISHED'],
      'PLAYER_TURN': ['DEALER_TURN', 'FINISHED'],
      'DEALER_TURN': ['FINISHED'],
      'FINISHED': ['BETTING']
    };

    if (validTransitions[this.currentState]?.includes(newState)) {
      this.currentState = newState;
      this.notify();
    } else {
      console.warn(`Invalid transition: ${this.currentState} -> ${newState}`);
    }
  }

  subscribe(listener: (state: GameStateData) => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notify(): void {
    const stateData = this.getState();
    this.listeners.forEach(listener => listener(stateData));
  }

  reset(): void {
    this.currentState = 'IDLE';
    this.notify();
  }
}