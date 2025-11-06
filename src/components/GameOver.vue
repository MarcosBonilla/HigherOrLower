<template>
  <div class="game-over">
    <div class="game-over-card">
      <div class="game-over-header">
        <h1 class="game-over-title">🎮 GAME OVER</h1>
        <div class="final-score">
          <span class="score-label">Puntuación Final</span>
          <span class="score-value">{{ score }}</span>
        </div>
        <div class="game-mode-info">
          <span>Categoría: {{ gameModeTitle }}</span>
        </div>
      </div>

      <div class="score-input" v-if="!scoreSaved">
        <h3>¡Guarda tu puntuación!</h3>
        <div class="input-group">
          <input 
            v-model="playerName" 
            type="text" 
            placeholder="Ingresa tu nombre"
            maxlength="20"
            @keyup.enter="saveScore"
            ref="nameInput"
            :disabled="saving"
          >
          <button @click="saveScore" :disabled="!playerName.trim() || saving" class="save-btn">
            {{ saving ? 'Guardando...' : 'Guardar' }}
          </button>
        </div>
      </div>

      <div class="score-saved" v-else>
        <div class="success-message">
          ✅ ¡Puntuación guardada!
        </div>
        <div v-if="isNewRecord" class="new-record-message">
          🎉 ¡Nuevo récord personal!
        </div>
        <p>Tu puntuación ha sido añadida al ranking.</p>
      </div>

      <div class="action-buttons">
        <button @click="$emit('play-again')" class="play-again-btn">
          🔄 Jugar de Nuevo
        </button>
        <button @click="$emit('back-to-menu')" class="menu-btn">
          🏠 Menú Principal
        </button>
      </div>

      <div class="stats-summary" v-if="score > 0">
        <h4>Resumen de tu partida:</h4>
        <div class="stats-grid">
          <div class="stat-item">
            <span class="stat-number">{{ score }}</span>
            <span class="stat-label">Respuestas correctas</span>
          </div>
          <div class="stat-item">
            <span class="stat-number">{{ currentRank }}</span>
            <span class="stat-label">Tu posición</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import scoreService from '../services/scoreService.js'

export default {
  name: 'GameOver',
  props: {
    score: {
      type: Number,
      required: true
    },
    gameMode: {
      type: String,
      required: true
    }
  },
  data() {
    return {
      playerName: '',
      scoreSaved: false,
      isNewRecord: false,
      saving: false,
      currentRank: '...'
    }
  },
  computed: {
    gameModeTitle() {
      const modes = {
        goals: 'GOLES',
        trophies: 'TROFEOS',
        assists: 'ASISTENCIAS',
        matches: 'PARTIDOS'
      }
      return modes[this.gameMode] || 'JUEGO'
    }
  },
  mounted() {
    // Cargar nombre del jugador si existe
    const savedName = localStorage.getItem('playerName')
    if (savedName) {
      this.playerName = savedName
    }
    
    // Enfocar el input del nombre
    setTimeout(() => {
      if (this.$refs.nameInput) {
        this.$refs.nameInput.focus()
      }
    }, 100)
    
    // Cargar ranking actual
    this.loadCurrentRank()
  },
  methods: {
    async saveScore() {
      if (!this.playerName.trim() || this.saving) return
      
      this.saving = true
      
      try {
        const scoreData = {
          playerName: this.playerName.trim(),
          score: this.score,
          gameMode: this.gameMode,
          deviceInfo: scoreService.getDeviceInfo(),
          sessionId: scoreService.generateSessionId()
        }
        
        const result = await scoreService.saveScore(scoreData)
        
        if (result.success) {
          // Verificar si es un nuevo récord personal
          const recordInfo = await scoreService.checkPersonalRecord(
            this.playerName.trim(), 
            this.gameMode, 
            this.score
          )
          
          if (recordInfo.isNewRecord) {
            this.isNewRecord = true
          }
          
          // Guardar nombre para futuras partidas
          localStorage.setItem('playerName', this.playerName.trim())
          
          this.scoreSaved = true
        } else {
          alert('Error al guardar la puntuación. ¡Pero puedes seguir jugando!')
        }
        
      } catch (error) {
        alert('Error al guardar la puntuación. ¡Pero puedes seguir jugando!')
      } finally {
        this.saving = false
      }
    },
    
    async loadCurrentRank() {
      try {
        const topScores = await scoreService.getTopScoresByMode(this.gameMode, 1000)
        
        if (topScores && topScores.length > 0) {
          // Encontrar la posición del score actual
          const rank = topScores.findIndex(s => s.score <= this.score) + 1
          this.currentRank = rank || topScores.length + 1
        } else {
          this.currentRank = 1 // Si no hay scores, es el primero
        }
      } catch (error) {
        this.currentRank = '?'
      }
    }
  }
}
</script>

<style scoped>
.game-over {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;
}

.game-over-card {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 25px;
  padding: 3rem;
  max-width: 500px;
  width: 100%;
  text-align: center;
  backdrop-filter: blur(15px);
  border: 2px solid rgba(255, 255, 255, 0.2);
  box-shadow: 0 25px 50px rgba(0, 0, 0, 0.2);
}

.game-over-header {
  margin-bottom: 2rem;
}

.game-over-title {
  font-size: 2.5rem;
  margin-bottom: 1rem;
  background: linear-gradient(45deg, #ff6b6b, #4ecdc4);
  background-clip: text;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  text-shadow: none;
}

.final-score {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 1rem;
}

.score-label {
  font-size: 1.1rem;
  opacity: 0.8;
  margin-bottom: 0.5rem;
}

.score-value {
  font-size: 4rem;
  font-weight: bold;
  color: #4ecdc4;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
}

.game-mode-info {
  font-size: 1rem;
  opacity: 0.7;
  margin-top: 0.5rem;
}

.score-input {
  margin-bottom: 2rem;
  padding: 1.5rem;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 15px;
}

.score-input h3 {
  margin-bottom: 1rem;
  color: #4ecdc4;
}

.input-group {
  display: flex;
  gap: 1rem;
  flex-direction: column;
}

.input-group input {
  padding: 1rem;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.1);
  color: white;
  font-size: 1rem;
  text-align: center;
}

.input-group input::placeholder {
  color: rgba(255, 255, 255, 0.5);
}

.input-group input:focus {
  outline: none;
  border-color: #4ecdc4;
  background: rgba(255, 255, 255, 0.15);
}

.save-btn {
  background: linear-gradient(45deg, #4ecdc4, #45b7d1);
  border: none;
  color: white;
  padding: 1rem 2rem;
  border-radius: 10px;
  cursor: pointer;
  font-size: 1rem;
  font-weight: bold;
  transition: all 0.3s ease;
}

.save-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.save-btn:not(:disabled):hover {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
}

.score-saved {
  margin-bottom: 2rem;
  padding: 1.5rem;
  background: rgba(76, 175, 80, 0.2);
  border-radius: 15px;
  border: 2px solid rgba(76, 175, 80, 0.3);
}

.success-message {
  font-size: 1.2rem;
  font-weight: bold;
  color: #4caf50;
  margin-bottom: 0.5rem;
}

.new-record-message {
  font-size: 1.1rem;
  font-weight: bold;
  color: #ffc107;
  margin-bottom: 0.5rem;
  animation: pulse 2s infinite;
}

.action-buttons {
  display: flex;
  gap: 1rem;
  margin-bottom: 2rem;
  flex-direction: column;
}

.play-again-btn, .menu-btn {
  padding: 1rem 2rem;
  border: none;
  border-radius: 50px;
  cursor: pointer;
  font-size: 1rem;
  font-weight: bold;
  transition: all 0.3s ease;
}

.play-again-btn {
  background: linear-gradient(45deg, #ff6b6b, #ee5a24);
  color: white;
}

.menu-btn {
  background: rgba(255, 255, 255, 0.2);
  color: white;
  border: 2px solid rgba(255, 255, 255, 0.3);
}

.play-again-btn:hover, .menu-btn:hover {
  transform: translateY(-3px);
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
}

.stats-summary {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 15px;
  padding: 1.5rem;
  border-top: 3px solid #4ecdc4;
}

.stats-summary h4 {
  margin-bottom: 1rem;
  color: #4ecdc4;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.stat-number {
  font-size: 2rem;
  font-weight: bold;
  color: white;
}

.stat-label {
  font-size: 0.9rem;
  opacity: 0.7;
  margin-top: 0.25rem;
}

@media (max-width: 768px) {
  .game-over {
    padding: 1rem;
    min-height: 100vh;
    min-height: 100dvh;
    overflow-y: auto;
  }
  
  .game-over-card {
    padding: 1.5rem;
    margin: 0;
    max-width: 100%;
    max-height: none;
    border-radius: 15px;
  }
  
  .game-over-title {
    font-size: 2rem;
    margin-bottom: 1rem;
  }
  
  .score-value {
    font-size: 2.5rem;
  }
  
  .score-label {
    font-size: 1rem;
  }
  
  .game-mode-info {
    font-size: 0.9rem;
    margin-top: 0.8rem;
  }
  
  .score-input h3 {
    font-size: 1.3rem;
    margin-bottom: 1rem;
  }
  
  .input-group {
    flex-direction: column;
    gap: 0.8rem;
  }
  
  .input-group input {
    padding: 0.8rem;
    font-size: 1rem;
    border-radius: 8px;
  }
  
  .save-btn {
    padding: 0.8rem 1.5rem;
    font-size: 1rem;
    width: 100%;
  }
  
  .action-buttons {
    flex-direction: column;
    gap: 0.8rem;
    margin-top: 1.5rem;
  }
  
  .play-again-btn, .menu-btn {
    width: 100%;
    padding: 1rem;
    font-size: 1rem;
  }
  
  .stats-grid {
    grid-template-columns: 1fr;
    gap: 0.8rem;
  }
  
  .stat-number {
    font-size: 1.8rem;
  }
  
  .success-message {
    font-size: 1.1rem;
    padding: 0.8rem;
  }
  
  .new-record-message {
    font-size: 1rem;
    padding: 0.6rem;
  }
}

@media (max-width: 480px) {
  .game-over {
    padding: 0.8rem;
  }
  
  .game-over-card {
    padding: 1.2rem;
    border-radius: 12px;
  }
  
  .game-over-title {
    font-size: 1.7rem;
    margin-bottom: 0.8rem;
  }
  
  .score-value {
    font-size: 2.2rem;
  }
  
  .score-label {
    font-size: 0.9rem;
  }
  
  .game-mode-info {
    font-size: 0.8rem;
  }
  
  .score-input h3 {
    font-size: 1.1rem;
  }
  
  .input-group input {
    padding: 0.7rem;
    font-size: 0.9rem;
  }
  
  .save-btn {
    padding: 0.7rem 1.2rem;
    font-size: 0.9rem;
  }
  
  .play-again-btn, .menu-btn {
    padding: 0.8rem;
    font-size: 0.9rem;
  }
  
  .stat-number {
    font-size: 1.6rem;
  }
  
  .stat-label {
    font-size: 0.8rem;
  }
}

@media (max-width: 360px) {
  .game-over-card {
    padding: 1rem;
  }
  
  .game-over-title {
    font-size: 1.5rem;
  }
  
  .score-value {
    font-size: 2rem;
  }
  
  .play-again-btn, .menu-btn {
    padding: 0.7rem;
    font-size: 0.85rem;
  }
}
</style>