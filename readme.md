# Blackjack Game

A simple, memory-safe Blackjack game built with React + TypeScript + Tailwind CSS.

## ✅ What's Working

- Complete Blackjack game logic (hit, stand, dealer AI)
- Mobile-responsive design
- Visual card display using CSS
- No memory leaks (no PixiJS)
- Proper game state management

## 🚀 Quick Start

1. **Install dependencies:**

   ```bash
   npm install
   ```

2. **Start development server:**

   ```bash
   npm run dev
   ```

3. **Open in browser:**
   - Should auto-open at http://localhost:3000
   - Or manually visit the URL shown in terminal

## 🎮 How to Play

- Click "Start Game" to begin
- Use "Hit" to take another card
- Use "Stand" to end your turn
- Dealer plays automatically after you stand
- Goal: Get as close to 21 as possible without going over

## 📁 Project Structure

```
src/
├── App.tsx                 # Main app component
├── main.tsx               # React entry point
├── index.css              # Global styles
├── components/
│   ├── BlackjackGame.tsx  # Main game logic
│   ├── Card.tsx           # Individual card display
│   ├── Hand.tsx           # Player/dealer hands
│   ├── GameControls.tsx   # Hit/Stand buttons
│   └── GameStatus.tsx     # Game state messages
├── types/
│   └── game.ts           # TypeScript types
└── utils/
    └── deck.ts           # Card/deck utilities
```

## 🛡️ Memory Safety

This version avoids the previous memory leak issues by:

- Using CSS instead of PixiJS for card rendering
- No texture generation or Graphics objects
- Proper React state management
- No timers or intervals that need cleanup

## 🔧 Tech Stack

- **React 18** - UI framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Vite** - Build tool

## 📱 Mobile Support

- Responsive design works on all screen sizes
- Touch-friendly buttons
- Optimized card sizes for mobile

## 🎯 Next Steps (Optional)

1. Add betting system
2. Add card animations
3. Add sound effects
4. Add tournament mode
5. Add WebSocket multiplayer
