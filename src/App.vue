<template>
  <div id="app">
    <div v-if="globalError" class="global-error">
      <div class="error-content">
        <h2>¡Oops! Algo salió mal</h2>
        <p>Ha ocurrido un error inesperado. Por favor, recarga la página.</p>
        <button @click="reloadPage" class="reload-btn">🔄 Recargar</button>
        <button @click="globalError = false" class="close-btn">✕ Cerrar</button>
      </div>
    </div>
    
    <MainMenu 
      v-if="currentView === 'menu'" 
      @start-game="startGame" 
      @show-leaderboard="showLeaderboard"
    />
    <GameScreen 
      v-if="currentView === 'game'" 
      :game-mode="gameMode"
      @game-over="handleGameOver"
      @back-to-menu="currentView = 'menu'"
    />
    <LeaderBoard 
      v-if="currentView === 'leaderboard'" 
      @back-to-menu="currentView = 'menu'"
    />
    <GameOver 
      v-if="currentView === 'gameOver'" 
      :score="finalScore"
      :game-mode="gameMode"
      @back-to-menu="currentView = 'menu'"
      @play-again="playAgain"
    />
  </div>
</template>

<script>
import MainMenu from './components/MainMenu.vue'
import GameScreen from './components/GameScreen.vue'
import LeaderBoard from './components/Leaderboard.vue'
import GameOver from './components/GameOver.vue'

export default {
  name: 'App',
  components: {
    MainMenu,
    GameScreen,
    LeaderBoard,
    GameOver
  },
  data() {
    return {
      currentView: 'menu',
      gameMode: null,
      finalScore: 0,
      globalError: false
    }
  },
  errorCaptured() {
    this.globalError = true
    return false
  },
  methods: {
    startGame(mode) {
      this.gameMode = mode
      this.currentView = 'game'
    },
    showLeaderboard() {
      this.currentView = 'leaderboard'
    },
    handleGameOver(score) {
      this.finalScore = score
      this.currentView = 'gameOver'
    },
    playAgain() {
      this.currentView = 'game'
    },
    reloadPage() {
      window.location.reload()
    }
  }
}
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  min-height: 100vh;
  font-family: 'Arial', sans-serif;
}

#app {
  min-height: 100vh;
  color: white;
}

.global-error {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.9);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}

.error-content {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 20px;
  padding: 2rem;
  text-align: center;
  max-width: 400px;
  backdrop-filter: blur(10px);
  border: 2px solid rgba(255, 255, 255, 0.2);
}

.error-content h2 {
  color: #ff6b6b;
  margin-bottom: 1rem;
}

.error-content p {
  margin-bottom: 2rem;
  opacity: 0.8;
}

.reload-btn, .close-btn {
  background: linear-gradient(45deg, #4ecdc4, #45b7d1);
  border: none;
  color: white;
  padding: 0.8rem 1.5rem;
  border-radius: 10px;
  cursor: pointer;
  margin: 0 0.5rem;
  font-size: 1rem;
  transition: all 0.3s ease;
}

.close-btn {
  background: rgba(255, 255, 255, 0.2);
}

.reload-btn:hover, .close-btn:hover {
  transform: translateY(-2px);
}
</style>
