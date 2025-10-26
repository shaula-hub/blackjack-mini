import React, { useState, useEffect } from 'react';
import GameControls from './GameControls';
import GameStatus from './GameStatus';
import type { Card, GameState, GameResult, Hand as HandType } from '../types/game';
import { 
  createDeck, 
  calculateHandValue, 
  isBlackjack, 
  isBust 
} from '../utils/deck';
import { usePixiApp } from '../hooks/usePixiApp';
import { PixiGameRenderer } from './PixiGameRenderer';
import { CardAssetManager } from '../utils/CardAssetManager';


const BlackjackGame: React.FC = () => {
  const [deck, setDeck] = useState<Card[]>([]);
  const [playerHand, setPlayerHand] = useState<HandType>({ cards: [], value: 0, isDealer: false });
  const [dealerHand, setDealerHand] = useState<HandType>({ cards: [], value: 0, isDealer: true });
  const [gameState, setGameState] = useState<GameState>('waiting');
  const [result, setResult] = useState<GameResult | undefined>();
  const [money, setMoney] = useState(1000);
  const { app, canvasRef } = usePixiApp(375, 350);
  const [assetsLoaded, setAssetsLoaded] = useState(false);
  const [showWinAnimation, setShowWinAnimation] = useState(false);
  const [showLossAnimation, setShowLossAnimation] = useState(false);
  const [showBankruptModal, setShowBankruptModal] = useState(false);
  
  
  const restartGame = () => {
    setMoney(1000);
    setShowBankruptModal(false);
    setGameState('waiting');
    setResult(undefined);
    setPlayerHand({ cards: [], value: 0, isDealer: false });
    setDealerHand({ cards: [], value: 0, isDealer: true });
    setDeck(createDeck());
  };
  
  // Initialize deck on component mount
  useEffect(() => {
    setDeck(createDeck());
  }, []);

  useEffect(() => {
    if (money <= 0) {
      setShowBankruptModal(true);
    }
  }, [money]);

  // Assets loading:
  useEffect(() => {
    const loadAssets = async () => {
      try {
        await CardAssetManager.getInstance().loadAssets();
        setAssetsLoaded(true);
      } catch (error) {
        console.error('Failed to load card assets:', error);
        setAssetsLoaded(false);
      }
    };
    
    loadAssets();
  }, []);

  const dealCard = (currentDeck: Card[]): { card: Card; remainingDeck: Card[] } => {
    if (currentDeck.length === 0) {
      const newDeck = createDeck();
      return { card: newDeck[0], remainingDeck: newDeck.slice(1) };
    }
    return { card: currentDeck[0], remainingDeck: currentDeck.slice(1) };
  };

  const updateHandValue = (hand: HandType): HandType => ({
    ...hand,
    value: calculateHandValue(hand.cards)
  });

  const startNewGame = () => {
    let currentDeck = deck.length < 10 ? createDeck() : deck;
    
    // Deal initial cards
    const { card: playerCard1, remainingDeck: deck1 } = dealCard(currentDeck);
    const { card: dealerCard1, remainingDeck: deck2 } = dealCard(deck1);
    const { card: playerCard2, remainingDeck: deck3 } = dealCard(deck2);
    const { card: dealerCard2, remainingDeck: finalDeck } = dealCard(deck3);

    const newPlayerHand = updateHandValue({ 
      cards: [playerCard1, playerCard2], 
      value: 0, 
      isDealer: false 
    });
    const newDealerHand = updateHandValue({ 
      cards: [dealerCard1, dealerCard2], 
      value: 0, 
      isDealer: true 
    });

    setPlayerHand(newPlayerHand);
    setDealerHand(newDealerHand);
    setDeck(finalDeck);
    setResult(undefined);

    // Check for immediate blackjacks
    const playerBlackjack = isBlackjack(newPlayerHand.cards);
    const dealerBlackjack = isBlackjack(newDealerHand.cards);

    if (playerBlackjack || dealerBlackjack) {
      setGameState('finished');
      if (playerBlackjack && dealerBlackjack) {
        setResult({ playerWon: false, reason: 'Очко у обоих - Дилер выиграл!' });
      } else if (playerBlackjack) {
        setResult({ playerWon: true, reason: 'Очко!' });
      } else {
        setResult({ playerWon: false, reason: 'У дилера Очко!' });
      }
    } else {
      setGameState('playing');
    }
  };

  const handleCardBackChange = () => {
    const assetManager = CardAssetManager.getInstance();
    const currentStyle = assetManager.getCurrentBackStyle();
    const nextStyle = currentStyle === 'blue' ? 'red' : 'blue';
    assetManager.setCardBackStyle(nextStyle);
    
    // Force re-render
    setGameState(prev => prev);
  };

  // Update hit function to also handle animations:
  const hit = () => {
    if (gameState !== 'playing') return;

    const { card, remainingDeck } = dealCard(deck);
    const newPlayerHand = updateHandValue({
      ...playerHand,
      cards: [...playerHand.cards, card]
    });

    setPlayerHand(newPlayerHand);
    setDeck(remainingDeck);

    if (isBust(newPlayerHand.cards)) {
      setGameState('finished');
      setResult({ playerWon: false, reason: 'Перебор!' });
      // setMoney(prev => Math.max(0, prev - 100));
      
      // Trigger loss animation
      setShowLossAnimation(true);
      setTimeout(() => setShowLossAnimation(false), 2500);
    }
  };
 
  const stand = () => {
    if (gameState !== 'playing') return;
    setGameState('dealer-turn');
    setTimeout(() => dealerPlay(), 50);
  };

  // In BlackjackGame, add money update in the dealerPlay function:
  const dealerPlay = () => {
    setGameState('dealer-turn');
    
    let currentDealerHand = dealerHand;
    let currentDeck = deck;

    // Dealer hits on 16, stands on 17
    while (calculateHandValue(currentDealerHand.cards) < 17) {
      const { card, remainingDeck } = dealCard(currentDeck);
      currentDealerHand = updateHandValue({
        ...currentDealerHand,
        cards: [...currentDealerHand.cards, card]
      });
      currentDeck = remainingDeck;
    }

    setDealerHand(currentDealerHand);
    setDeck(currentDeck);

    // Determine winner
    const dealerValue = calculateHandValue(currentDealerHand.cards);
    const playerValue = calculateHandValue(playerHand.cards);

    let gameResult: GameResult;
    let moneyChange = 0; // Add money change tracking

    // In dealerPlay function, update money changes:
    if (isBust(currentDealerHand.cards)) {
      gameResult = { playerWon: true, reason: 'Дилер перебрал!' };
      moneyChange = 100; // Win money
    } else if (dealerValue > playerValue) {
      gameResult = { playerWon: false, reason: `Дилер выиграл ${dealerValue} vs ${playerValue}` };
      moneyChange = -100; 
    } else if (playerValue > dealerValue) {
      gameResult = { playerWon: true, reason: `Вы выиграли ${playerValue} vs ${dealerValue}` };
      moneyChange = 100; // Win money
    } else {
      gameResult = { playerWon: false, reason: `Очко у обоих ${playerValue}` };
      moneyChange = -100; // Tie counts as loss
    }

    // Smooth state updates
    setDealerHand(currentDealerHand);
    setDeck(currentDeck);
    setMoney(prev => Math.max(0, prev + moneyChange));
    setResult(gameResult);
    
    // Trigger animation after state update
    setTimeout(() => {
      if (gameResult.playerWon) {
        setShowWinAnimation(true);
        setTimeout(() => setShowWinAnimation(false), 2500);
      } else {
        setShowLossAnimation(true);
        setTimeout(() => setShowLossAnimation(false), 2500);
      }
    }, 50); // Small delay to prevent jerking
    
    setGameState('finished'); 
        
    // Update money
    // setMoney(prev => Math.max(0, prev + moneyChange));
    
    setResult(gameResult);
    setGameState('finished');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-800 to-green-900 
                    flex flex-col items-center justify-center p-0">
      <div className="w-full max-w-[375px] h-screen flex flex-col">
        {/* Title - 75px space */}
        <div className="flex items-center justify-center" style={{ height: '75px' }}>
          <h1 className="text-3xl font-bold text-white text-center">
            ♠ Blackjack ♠
          </h1>
        </div>

        {/* Game Status with animation */}
        <div className="mx-3">
          <div className={`transition-colors duration-2500 ${
            showWinAnimation ? 'bg-orange-500' : showLossAnimation ? 'bg-red-500' : ''
          }`}>
            <GameStatus gameState={gameState} result={result} />
          </div>
        </div>

        {/* Dealer Info Bar - 20px gap from status */}
        <div className="mx-3 mt-2">
          <div className="bg-green-700 bg-opacity-90 border-2 rounded-lg p-1"
              style={{ borderColor: 'var(--container-border-color, #ffffff)' }}>
            <div className="flex items-center justify-between">
              {/* Empty space - Left */}
              <div className="w-8"></div>
              
              {/* Avatar - Center */}
              <div className="w-8 h-8 rounded-full bg-blue-600 border-2 
                            flex items-center justify-center text-white font-bold text-lg"
                  style={{ borderColor: 'var(--container-border-color, #ffffff)' }}>
                D
              </div>
              
              {/* Score - Right */}
              <div className="text-white text-xl font-bold bg-black bg-opacity-50 px-2 py-1 rounded">
                {gameState === 'playing' && dealerHand.cards.length > 0 
                  ? calculateHandValue(dealerHand.cards.slice(1)) 
                  : dealerHand.value}
              </div>
            </div>
          </div>
        </div>

        {/* Game Board - 20px gap from dealer bar */}
        <div className="relative mx-3 mt-2 border-4 border-white rounded-lg overflow-hidden"
            style={{ height: '350px' }}>
          {/* Dealer Section Background */}
          <div className="absolute top-0 left-0 right-0 h-1/2" 
              style={{ backgroundColor: '#BD52E8' }}>
          </div>
          
          {/* Player Section Background */}
          <div className="absolute bottom-0 left-0 right-0 h-1/2" 
              style={{ backgroundColor: '#04CACA' }}>
          </div>
          
          {/* Canvas with proper z-index */}
          <canvas 
            ref={canvasRef}
            className="absolute inset-0 w-full h-full"
            style={{ 
              display: 'block',
              zIndex: 10,
              backgroundColor: 'transparent'
            }}
          />
        </div>

        {/* Player Info Bar - 20px gap from game board */}
        <div className="mx-3 mt-2">
          <div className={`bg-green-700 bg-opacity-90 border-2 rounded-lg transition-colors duration-2500 ${
            showWinAnimation ? 'bg-orange-500' : showLossAnimation ? 'bg-red-500' : ''
          }`}
              style={{ borderColor: 'var(--container-border-color, #ffffff)' }}>
            <div className="flex items-center justify-between">
              {/* Money - Left, styled like score */}
              <div className="text-yellow-400 text-xl font-bold bg-black bg-opacity-50 px-2 rounded">
                ${money}
              </div>
              
              {/* Avatar - Center */}
              <div className="w-8 h-8 rounded-full bg-green-600 border-2 
                            flex items-center justify-center text-white font-bold text-lg"
                  style={{ borderColor: 'var(--container-border-color, #ffffff)' }}>
                P
              </div>
              
              {/* Score - Right */}
              <div className="text-white text-xl font-bold bg-black bg-opacity-50 px-2 rounded">
                {playerHand.value}
              </div>
            </div>
          </div>
        </div>

        {assetsLoaded && (
          <PixiGameRenderer 
            app={app} 
            dealerCards={dealerHand.cards} 
            playerCards={playerHand.cards} 
            gameState={gameState}
            assetsLoaded={assetsLoaded}
          />
        )}

        {/* Control Buttons - 20px gap from player bar */}
        <div className="mt-0 px-3 pb-4">
          <GameControls
            gameState={gameState}
            onHit={hit}
            onStand={stand}
            onNewGame={startNewGame}
            onChangeCardBack={handleCardBackChange}
            playerValue={playerHand.value}
          />
        </div>
      </div>

      {/* Bankruptcy Modal */}
        {showBankruptModal && (
          <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
            <div className="bg-red-600 border-4 border-yellow-400 rounded-lg p-6 mx-4 max-w-xs text-center">
              <h2 className="text-2xl font-bold text-white mb-2">Game Over!</h2>
              <p className="text-xl text-white mb-4">Вы банкрот!</p>
              <button
                onClick={restartGame}
                className="px-6 py-3 bg-green-600 hover:bg-green-700 
                        text-white font-bold rounded-lg shadow-lg
                        transition-colors duration-200"
              >
                Занять ещё $1000
              </button>
            </div>
          </div>
        )}
    </div>
  );
};

export default BlackjackGame;