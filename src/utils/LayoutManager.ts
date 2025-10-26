export interface LayoutConfig {
    title: number;
    gameStatus: number;
    dealerHeader: number;    // Avatar + Score row
    dealerCards: number;     // Card display area
    playerCards: number;     // Card display area
    playerFooter: number;    // Avatar + Money row
    buttons: number;
    sectionGap: number;      // Between major sections
    containerGap: number;    // Inside containers
    padding: number;
  }
  
  export interface LayoutPositions {
    title: { y: number; height: number };
    gameStatus: { y: number; height: number };
    dealerContainer: { y: number; height: number };
    dealerHeader: { y: number; height: number };
    dealerCards: { y: number; height: number };
    playerContainer: { y: number; height: number };
    playerCards: { y: number; height: number };
    playerFooter: { y: number; height: number };
    buttons: { y: number; height: number };
  }
  
  export const MOBILE_LAYOUT: LayoutConfig = {
    title: 75,           // Top screen – Title: 75px
    gameStatus: 45,      
    dealerHeader: 0,     // Will be inside game board
    dealerCards: 0,      // Will be inside game board  
    playerCards: 0,      // Will be inside game board
    playerFooter: 0,     // Will be inside game board
    buttons: 80,
    sectionGap: 20,      // All gaps: 20px
    containerGap: 0,     
    padding: 0,          // Remove top padding since title handles it
  };

  export interface GameBoardLayout {
    gameBoard: { y: number; height: number };
    dealerSection: { height: number };
    playerSection: { height: number };
    dealerCards: { y: number };
    playerCards: { y: number };
  }
  
  export function calculateGameBoardLayout(
    gameBoardY: number,
    gameBoardHeight: number
  ): GameBoardLayout {
    const sectionHeight = gameBoardHeight / 2;

    return {
      gameBoard: { y: gameBoardY, height: gameBoardHeight },
      dealerSection: { height: sectionHeight },
      playerSection: { height: sectionHeight },
      dealerCards: { y: sectionHeight * 0.3 }, // 30% down in dealer section
      playerCards: { y: sectionHeight + (sectionHeight * 0.2) } // 20% down in player section
    };
  }

  export function calculateLayout(
    screenHeight: number = 667,
    config: LayoutConfig = MOBILE_LAYOUT
  ): LayoutPositions {
    let currentY = config.title; // Start after title space
    
    // Title (space reserved from top)
    const title = { y: 0, height: config.title };
    
    // Game Status  
    const gameStatus = { y: currentY, height: config.gameStatus };
    currentY += config.gameStatus + config.sectionGap; // 20px gap
    
    // Calculate remaining space for game board
    const buttonsSpace = config.buttons + config.sectionGap; // buttons + gap
    const remainingHeight = screenHeight - currentY - buttonsSpace;
    
    // Game board takes remaining space
    const dealerContainer = { y: currentY, height: remainingHeight };
    const dealerHeader = { y: currentY, height: 0 }; // Inside game board now
    const dealerCards = { y: currentY, height: remainingHeight / 2 };
    
    const playerContainer = { y: currentY + (remainingHeight / 2), height: remainingHeight / 2 };
    const playerCards = { y: currentY + (remainingHeight / 2), height: remainingHeight / 2 };
    const playerFooter = { y: currentY + remainingHeight, height: 0 }; // Inside game board now
    
    currentY += remainingHeight + config.sectionGap; // 20px gap
    
    // Buttons
    const buttons = { y: currentY, height: config.buttons };
    
    return {
      title,
      gameStatus,
      dealerContainer,
      dealerHeader,
      dealerCards,
      playerContainer,
      playerCards,
      playerFooter,
      buttons,
    };
  }
  
  export function getMobileLayout(): LayoutPositions {
    return calculateLayout(667, MOBILE_LAYOUT);
  }