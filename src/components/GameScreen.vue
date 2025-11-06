<template>
  <div class="game-screen">
    <!-- Botones flotantes -->
    <button class="floating-back-btn" @click="$emit('back-to-menu')">
      ← Volver
    </button>
    
    <div class="floating-score">
      <div class="score-content">
        <div class="game-mode">Puntuación</div>
        <div class="score-value">{{ score }}</div>
      </div>
    </div>

    <div v-if="loading" class="loading">
      <div class="spinner"></div>
      <p>Cargando jugadores...</p>
    </div>

    <div v-else-if="error" class="error">
      <p>{{ error }}</p>
      <button @click="initGame" class="retry-btn">Reintentar</button>
    </div>

    <div v-else class="game-content">
      <div class="players-container">
        <!-- Jugador de la izquierda (conocido) -->
        <div class="player-half left-player">
          <div class="player-container">
            <div class="player-photo-wrapper">
              <img :src="currentPlayer.photo" :alt="currentPlayer.name" class="player-image" @error="handleImageError" />
            </div>
            <div class="player-overlay">
              <div class="player-info">
                <h2 class="player-name">{{ currentPlayer.name }}</h2>
                <div class="player-stat">
                  <span class="stat-label">{{ statLabel }}</span>
                  <span class="stat-value">{{ formatStat(currentPlayer.stat) }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Jugador de la derecha (desconocido) -->
        <div class="player-half right-player" v-if="!showResult">
          <div class="player-container">
            <div class="player-photo-wrapper">
              <img :src="nextPlayer.photo" :alt="nextPlayer.name" class="player-image" @error="handleImageError" />
            </div>
            <div class="player-overlay">
              <div class="player-info">
                <h2 class="player-name">{{ nextPlayer.name }}</h2>
                <div class="question-section">
                  <span class="stat-label">{{ statLabel }}</span>
                  <div class="question-mark">?</div>
                </div>
              </div>
            </div>
            
            <!-- Hover areas para hacer la elección -->
            <div class="choice-area choice-higher" @click="makeGuess('higher')">
              <div class="choice-content">
                <div class="choice-icon">📈</div>
                <div class="choice-text">MÁS</div>
              </div>
            </div>
            
            <div class="choice-area choice-lower" @click="makeGuess('lower')">
              <div class="choice-content">
                <div class="choice-icon">📉</div>
                <div class="choice-text">MENOS</div>
              </div>
            </div>

            <!-- Indicadores móviles permanentes -->
            <div class="mobile-indicator mobile-higher">
              <span class="mobile-text">MÁS ↑</span>
            </div>
            
            <div class="mobile-indicator mobile-lower">
              <span class="mobile-text">MENOS ↓</span>
            </div>
          </div>
        </div>

        <!-- Jugador de la derecha (resultado mostrado) -->
        <div class="player-half right-player" v-else>
          <div class="player-container">
            <div class="player-photo-wrapper">
              <img :src="nextPlayer.photo" :alt="nextPlayer.name" class="player-image" @error="handleImageError" />
            </div>
            <div class="player-overlay">
              <div class="player-info">
                <h2 class="player-name">{{ nextPlayer.name }}</h2>
                <div class="player-stat">
                  <span class="stat-label">{{ statLabel }}</span>
                  <span class="stat-value">{{ formatStat(nextPlayer.stat) }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- VS Central Flotante -->
      <div class="vs-center">
        <div class="vs-content">
          <div class="vs-text">VS</div>
          <div v-if="showResult" class="result-indicator" :class="{ correct: lastGuessCorrect, incorrect: !lastGuessCorrect }">
            {{ lastGuessCorrect ? '✅ ¡CORRECTO!' : '❌ ¡INCORRECTO!' }}
          </div>
        </div>
      </div>

      <div v-if="showResult && lastGuessCorrect" class="continue-section">
        <button class="continue-btn" @click="nextRound">
          Continuar →
        </button>
      </div>
    </div>
  </div>
</template>

<script>
import playerDataService from '../services/playerDataService.js'

export default {
  name: 'GameScreen',
  props: {
    gameMode: {
      type: String,
      required: true
    }
  },
  data() {
    return {
      currentPlayer: null,
      nextPlayer: null,
      score: 0,
      loading: true,
      error: null,
      showResult: false,
      lastGuessCorrect: false,
      playersData: []
    }
  },
  computed: {
    gameModeTitle() {
      const modes = {
        goals: 'GOLES EN CARRERA',
        trophies: 'TROFEOS GANADOS',
        assists: 'ASISTENCIAS',
        matches: 'PARTIDOS JUGADOS'
      }
      return modes[this.gameMode] || 'JUEGO'
    },
    statLabel() {
      const labels = {
        goals: 'Goles',
        trophies: 'Trofeos',
        assists: 'Asistencias',
        matches: 'Partidos'
      }
      return labels[this.gameMode] || 'Estadística'
    }
  },
  mounted() {
    this.initGame()
  },
  methods: {
    async initGame() {
      this.loading = true
      this.error = null
      try {
        await this.loadPlayersData()
        this.startNewRound()
      } catch (err) {
        this.error = `Error al cargar los datos: ${err.message}`
      } finally {
        this.loading = false
      }
    },

    async loadPlayersData() {
      this.playersData = await playerDataService.getPlayers()
    },

    startNewRound() {
      if (this.playersData.length < 2) return
      
      // Si es la primera ronda
      if (!this.currentPlayer) {
        this.currentPlayer = playerDataService.getRandomPlayer([], this.playersData)
        this.nextPlayer = playerDataService.getRandomPlayer([this.currentPlayer.id], this.playersData)
      } else {
        // El jugador de la derecha se convierte en el de la izquierda
        this.currentPlayer = { ...this.nextPlayer }
        this.nextPlayer = playerDataService.getRandomPlayer([this.currentPlayer.id], this.playersData)
      }
      
      // Asignar estadística según el modo de juego
      this.currentPlayer.stat = playerDataService.getPlayerStat(this.currentPlayer, this.gameMode)
      this.nextPlayer.stat = playerDataService.getPlayerStat(this.nextPlayer, this.gameMode)
      
      this.showResult = false
    },

    makeGuess(guess) {
      if (this.showResult) return
      
      const currentStat = this.currentPlayer.stat
      const nextStat = this.nextPlayer.stat
      
      let correct = false
      
      // Si los valores son iguales, siempre gana el jugador sin importar su elección
      if (currentStat === nextStat) {
        correct = true
      } else if (guess === 'higher') {
        correct = nextStat > currentStat
      } else {
        correct = nextStat < currentStat
      }
      
      this.lastGuessCorrect = correct
      this.showResult = true
      
      if (correct) {
        this.score++
        // Continuar en 2 segundos si es correcto
        setTimeout(() => {
          if (this.lastGuessCorrect) {
            this.nextRound()
          }
        }, 2000)
      } else {
        // Game Over - Ir a pantalla de Game Over
        setTimeout(() => {
          this.$emit('game-over', this.score)
        }, 3000)
      }
    },

    nextRound() {
      this.startNewRound()
    },

    formatStat(value) {
      return playerDataService.formatNumber(value)
    },

    handleImageError(event) {
      // Si la imagen falla, usar un placeholder
      event.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(event.target.alt)}&size=400&background=0D8ABC&color=fff&bold=true&format=png`
    }
  }
}
</script>

<style scoped>
.game-screen {
  height: 100vh;
  width: 100vw;
  position: relative;
  overflow: hidden;
}

/* Botones flotantes */
.floating-back-btn {
  position: fixed;
  top: 2rem;
  left: 2rem;
  z-index: 100;
  background: rgba(0, 0, 0, 0.7);
  border: 2px solid rgba(255, 255, 255, 0.3);
  color: white;
  padding: 1rem 1.5rem;
  border-radius: 25px;
  cursor: pointer;
  font-size: 1rem;
  font-weight: bold;
  transition: all 0.3s ease;
  backdrop-filter: blur(10px);
}

.floating-back-btn:hover {
  background: rgba(0, 0, 0, 0.9);
  border-color: rgba(255, 255, 255, 0.5);
  transform: translateX(-5px);
}

.floating-score {
  position: fixed;
  top: 2rem;
  right: 2rem;
  z-index: 100;
  background: rgba(0, 0, 0, 0.7);
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 20px;
  padding: 1rem 1.5rem;
  backdrop-filter: blur(10px);
  transition: all 0.3s ease;
}

.floating-score:hover {
  background: rgba(0, 0, 0, 0.9);
  border-color: rgba(255, 255, 255, 0.5);
  transform: translateY(-2px);
}

.score-content {
  text-align: center;
  color: white;
}

.game-mode {
  font-size: 0.9rem;
  opacity: 0.8;
  margin-bottom: 0.5rem;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.score-value {
  font-size: 2rem;
  font-weight: bold;
  color: #4ecdc4;
  text-shadow: 2px 2px 4px rgba(0,0,0,0.5);
}

.loading, .error {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 50vh;
}

.spinner {
  width: 50px;
  height: 50px;
  border: 5px solid rgba(255, 255, 255, 0.3);
  border-top: 5px solid white;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 1rem;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.retry-btn {
  margin-top: 1rem;
  background: #ff6b6b;
  border: none;
  color: white;
  padding: 0.8rem 1.5rem;
  border-radius: 25px;
  cursor: pointer;
  font-size: 1rem;
}

.game-content {
  height: 100vh;
  width: 100vw;
  position: relative;
}

.players-container {
  display: grid;
  grid-template-columns: 1fr 1fr;
  height: 100%;
  width: 100%;
}

.player-half {
  position: relative;
  height: 100%;
  overflow: hidden;
}

.player-container {
  width: 100%;
  height: 100%;
  position: relative;
  background: #1a1a1a;
  overflow: hidden;
}

.player-photo-wrapper {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 1;
}

.player-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
  filter: brightness(0.8) contrast(1.1);
  transition: all 0.3s ease;
}

.player-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(
    135deg, 
    rgba(0,0,0,0.8) 0%, 
    rgba(0,0,0,0.4) 50%, 
    rgba(0,0,0,0.8) 100%
  );
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2;
  backdrop-filter: blur(3px);
}

.player-info {
  text-align: center;
  color: white;
  z-index: 5;
}

.player-name {
  font-size: 2.5rem;
  font-weight: bold;
  margin-bottom: 2rem;
  text-shadow: 3px 3px 6px rgba(0,0,0,0.8);
  color: white;
}

.player-stat {
  background: rgba(255, 255, 255, 0.15);
  border-radius: 20px;
  padding: 2rem;
  backdrop-filter: blur(10px);
  border: 2px solid rgba(255, 255, 255, 0.2);
}

.stat-label {
  display: block;
  font-size: 1.2rem;
  opacity: 0.9;
  margin-bottom: 1rem;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.stat-value {
  display: block;
  font-size: 4rem;
  font-weight: bold;
  color: #4ecdc4;
  text-shadow: 2px 2px 4px rgba(0,0,0,0.5);
}

.question-section {
  background: rgba(255, 255, 255, 0.15);
  border-radius: 20px;
  padding: 2rem;
  backdrop-filter: blur(10px);
  border: 2px solid rgba(255, 255, 255, 0.2);
}

.question-mark {
  font-size: 4rem;
  color: rgba(255, 255, 255, 0.8);
  margin-top: 1rem;
  text-shadow: 2px 2px 4px rgba(0,0,0,0.5);
}

/* Áreas de elección para hover */
.choice-area {
  position: absolute;
  width: 100%;
  height: 50%;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  z-index: 15;
}

.choice-higher {
  top: 0;
  background: linear-gradient(180deg, rgba(76, 175, 80, 0.8) 0%, rgba(76, 175, 80, 0.2) 100%);
}

.choice-lower {
  bottom: 0;
  background: linear-gradient(0deg, rgba(244, 67, 54, 0.8) 0%, rgba(244, 67, 54, 0.2) 100%);
}

.right-player .player-container:hover .choice-area {
  opacity: 1;
}

.choice-area:hover {
  opacity: 1 !important;
}

.choice-higher:hover {
  background: linear-gradient(180deg, rgba(76, 175, 80, 0.9) 0%, rgba(76, 175, 80, 0.4) 100%);
}

.choice-lower:hover {
  background: linear-gradient(0deg, rgba(244, 67, 54, 0.9) 0%, rgba(244, 67, 54, 0.4) 100%);
}

.choice-content {
  text-align: center;
  color: white;
  transform: translateY(20px);
  transition: all 0.3s ease;
}

.choice-area:hover .choice-content {
  transform: translateY(0);
}

.choice-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
  text-shadow: 2px 2px 4px rgba(0,0,0,0.8);
}

.choice-text {
  font-size: 2rem;
  font-weight: bold;
  text-shadow: 2px 2px 4px rgba(0,0,0,0.8);
  letter-spacing: 2px;
}

/* VS Central Flotante */
.vs-center {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 50;
  background: rgba(0, 0, 0, 0.8);
  border: 3px solid rgba(255, 255, 255, 0.4);
  border-radius: 20px;
  padding: 1.5rem;
  backdrop-filter: blur(15px);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
}

.vs-content {
  text-align: center;
}

.vs-text {
  font-size: 2.5rem;
  font-weight: bold;
  color: white;
  text-shadow: 3px 3px 6px rgba(0,0,0,0.8);
  margin-bottom: 0.5rem;
  letter-spacing: 2px;
}

.result-indicator {
  font-size: 1.2rem;
  font-weight: bold;
  padding: 1rem;
  border-radius: 15px;
  animation: pulse 0.5s ease-in-out;
  text-align: center;
  min-width: 100px;
}

.result-indicator.correct {
  background: rgba(76, 175, 80, 0.3);
  color: #4caf50;
  border: 2px solid #4caf50;
}

.result-indicator.incorrect {
  background: rgba(244, 67, 54, 0.3);
  color: #f44336;
  border: 2px solid #f44336;
}

@keyframes pulse {
  0% { transform: scale(1); }
  50% { transform: scale(1.05); }
  100% { transform: scale(1); }
}

.continue-section {
  text-align: center;
  margin-top: 2rem;
}

.continue-btn {
  background: linear-gradient(45deg, #4ecdc4, #45b7d1);
  border: none;
  color: white;
  padding: 1rem 2rem;
  border-radius: 50px;
  cursor: pointer;
  font-size: 1.2rem;
  font-weight: bold;
  transition: all 0.3s ease;
}

.continue-btn:hover {
  transform: translateY(-3px);
  box-shadow: 0 10px 25px rgba(0,0,0,0.2);
}

/* Indicadores móviles permanentes */
.mobile-indicator {
  display: none;
  position: absolute;
  left: 1rem;
  z-index: 20;
  background: rgba(0, 0, 0, 0.8);
  border: 2px solid rgba(255, 255, 255, 0.6);
  border-radius: 8px;
  padding: 0.5rem 1rem;
  backdrop-filter: blur(10px);
  pointer-events: none;
}

.mobile-higher {
  top: 25%;
  transform: translateY(-50%);
}

.mobile-lower {
  bottom: 25%;
  transform: translateY(50%);
}

.mobile-text {
  color: white;
  font-size: 0.9rem;
  font-weight: bold;
  text-shadow: 1px 1px 2px rgba(0,0,0,0.8);
  letter-spacing: 1px;
}

@media (max-width: 768px) {
  .game-content {
    height: 100vh;
    height: 100dvh; /* Dynamic viewport height */
    overflow: hidden;
  }
  
  .players-container {
    grid-template-columns: 1fr;
    grid-template-rows: 1fr 1fr;
    height: 100vh;
    height: 100dvh;
  }
  
  .player-half {
    height: 50vh;
    height: 50dvh;
    position: relative;
  }
  
  .player-container {
    height: 100%;
    width: 100%;
  }
  
  /* Mejorar áreas de elección en mobile */
  .choice-area {
    opacity: 0.85; /* Más visible en mobile */
    height: 35%; /* Área más grande para touch */
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }
  
  .choice-higher {
    top: 0;
    background: linear-gradient(180deg, rgba(76, 175, 80, 0.9) 0%, rgba(76, 175, 80, 0.4) 100%);
  }
  
  .choice-lower {
    bottom: 0;
    background: linear-gradient(0deg, rgba(244, 67, 54, 0.9) 0%, rgba(244, 67, 54, 0.4) 100%);
  }
  
  .choice-content {
    transform: none; /* Sin animaciones complejas en mobile */
  }
  
  /* Mostrar indicadores móviles siempre */
  .mobile-indicator {
    display: flex;
    opacity: 1;
    background: rgba(0, 0, 0, 0.8);
    border: 2px solid rgba(255, 255, 255, 0.6);
  }
  
  /* Botones flotantes mejor posicionados */
  .floating-back-btn {
    top: 1rem;
    left: 1rem;
    padding: 0.6rem 1rem;
    font-size: 0.85rem;
    z-index: 60;
  }
  
  .floating-score {
    top: 1rem;
    right: 1rem;
    padding: 0.6rem 1rem;
    z-index: 60;
  }
  
  .score-value {
    font-size: 1.6rem;
  }
  
  .game-mode {
    font-size: 0.75rem;
  }
  
  /* VS Center más compacto */
  .vs-center {
    padding: 0.8rem 1.2rem;
    border-radius: 15px;
  }
  
  .vs-text {
    font-size: 1.8rem;
    margin-bottom: 0.3rem;
  }
  
  /* Texto de jugadores más legible */
  .player-name {
    font-size: 1.8rem;
    line-height: 1.2;
    padding: 0 1rem;
  }
  
  .stat-value {
    font-size: 2.8rem;
    margin: 0.5rem 0;
  }
  
  .stat-label {
    font-size: 1.1rem;
  }
  
  /* Íconos y texto de elección más grandes */
  .choice-icon {
    font-size: 2.2rem;
    margin-bottom: 0.5rem;
  }
  
  .choice-text {
    font-size: 1.4rem;
    font-weight: bold;
  }
  
  .result-indicator {
    font-size: 1rem;
    padding: 0.7rem;
    border-radius: 12px;
  }
  
  /* Mejorar las secciones de estadísticas */
  .player-stat, .question-section {
    padding: 1.5rem 1rem;
    background: rgba(0, 0, 0, 0.8);
  }
  
  .question-mark {
    font-size: 2.8rem;
  }
}

@media (max-width: 480px) {
  /* Ajustes para pantallas pequeñas */
  .mobile-text {
    font-size: 0.75rem;
    font-weight: bold;
  }
  
  .mobile-indicator {
    padding: 0.4rem 0.7rem;
    left: 0.7rem;
    font-size: 0.75rem;
    border-radius: 8px;
  }
  
  .floating-back-btn {
    top: 0.8rem;
    left: 0.8rem;
    padding: 0.5rem 0.8rem;
    font-size: 0.75rem;
  }
  
  .floating-score {
    top: 0.8rem;
    right: 0.8rem;
    padding: 0.5rem 0.8rem;
  }
  
  .score-value {
    font-size: 1.4rem;
  }
  
  .game-mode {
    font-size: 0.65rem;
    margin-bottom: 0.3rem;
  }
  
  .vs-center {
    padding: 0.6rem 1rem;
    border-radius: 12px;
  }
  
  .vs-text {
    font-size: 1.4rem;
    margin-bottom: 0.2rem;
  }
  
  .player-name {
    font-size: 1.4rem;
    line-height: 1.1;
    margin-bottom: 0.8rem;
    padding: 0 0.8rem;
  }
  
  .stat-value {
    font-size: 2.2rem;
    margin: 0.3rem 0;
  }
  
  .stat-label {
    font-size: 0.9rem;
  }
  
  .choice-area {
    height: 40%; /* Área más grande en pantallas pequeñas */
  }
  
  .choice-icon {
    font-size: 1.8rem;
    margin-bottom: 0.3rem;
  }
  
  .choice-text {
    font-size: 1.1rem;
    font-weight: bold;
    letter-spacing: 1px;
  }
  
  .question-mark {
    font-size: 2.2rem;
  }
  
  .player-stat, .question-section {
    padding: 1.2rem 0.8rem;
  }
  
  .result-indicator {
    font-size: 0.9rem;
    padding: 0.6rem;
    border-radius: 10px;
    min-width: 80px;
  }
  
  .continue-section {
    bottom: 4rem;
    padding: 0.8rem;
  }
}

@media (max-width: 360px) {
  /* Ajustes para pantallas muy pequeñas */
  .player-name {
    font-size: 1.2rem;
    padding: 0 0.5rem;
  }
  
  .stat-value {
    font-size: 2rem;
  }
  
  .choice-icon {
    font-size: 1.6rem;
  }
  
  .choice-text {
    font-size: 1rem;
  }
  
  .vs-text {
    font-size: 1.2rem;
  }
  
  .mobile-indicator {
    padding: 0.3rem 0.6rem;
    left: 0.5rem;
    font-size: 0.7rem;
  }
  
  .floating-back-btn, .floating-score {
    top: 0.6rem;
    padding: 0.4rem 0.7rem;
    font-size: 0.7rem;
  }
  
  .floating-back-btn {
    left: 0.6rem;
  }
  
  .floating-score {
    right: 0.6rem;
  }
}
</style>