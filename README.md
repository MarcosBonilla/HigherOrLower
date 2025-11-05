# ⚽ Higher or Lower - Football Edition

A modern Vue.js game where players guess if the next football player has higher or lower stats than the current one.

## 🎮 Game Features

- **Multiple Game Modes**: Goals, Trophies, Assists, and Matches
- **Real Player Data**: 300+ professional football players
- **High-Quality Photos**: Professional player images
- **Persistent Scoreboard**: Supabase integration for score tracking
- **Responsive Design**: Works on desktop and mobile

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Installation
```bash
npm install
```

### Development
```bash
npm run serve
```

### Production Build
```bash
npm run build
```

## 🔧 Configuration

Create a `.env` file with your Supabase credentials:
```env
VUE_APP_SUPABASE_URL=your_supabase_url
VUE_APP_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## 📁 Project Structure

```
src/
├── components/           # Vue components
│   ├── GameScreen.vue   # Main game interface
│   ├── GameOver.vue     # Score input screen
│   ├── Leaderboard.vue  # Rankings display
│   └── MainMenu.vue     # Home screen
├── services/            # Business logic
│   ├── playerDataService.js  # Player data management
│   └── scoreService.js       # Score persistence
└── assets/              # Static assets
```

## 🎯 How to Play

1. Choose a game mode (Goals, Trophies, Assists, or Matches)
2. Look at the current player's stat
3. Guess if the next player has **higher** or **lower** stats
4. Continue until you guess wrong
5. Save your score to compete on the leaderboard!

## 🛠️ Built With

- **Vue.js 3** - Frontend framework
- **Supabase** - Backend and database
- **CSS3** - Styling and animations

## 📊 Database

The game uses Supabase for:
- Player data storage
- Score persistence
- Real-time leaderboards
- Game statistics

---

Made with ⚽ for football fans worldwide
