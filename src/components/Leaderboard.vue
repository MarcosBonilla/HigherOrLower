<template>
  <div class="leaderboard">
    <div class="leaderboard-container">
      <div class="leaderboard-header">
        <button class="back-btn" @click="$emit('back-to-menu')">← Volver</button>
        <h1 class="leaderboard-title">🏆 RANKING</h1>
      </div>

      <div class="mode-tabs">
        <button 
          v-for="mode in gameModes" 
          :key="mode.id"
          class="mode-tab"
          :class="{ active: selectedMode === mode.id }"
          @click="selectedMode = mode.id"
        >
          {{ mode.icon }} {{ mode.title }}
        </button>
      </div>

      <div class="leaderboard-content">
        <!-- Loading State -->
        <div v-if="loading" class="loading-state">
          <div class="spinner"></div>
          <p>Cargando ranking...</p>
        </div>

        <!-- Error State -->
        <div v-else-if="error" class="error-state">
          <div class="error-icon">⚠️</div>
          <h3>Error al cargar</h3>
          <p>{{ error }}</p>
          <button @click="refreshLeaderboard" class="retry-btn">🔄 Reintentar</button>
        </div>

        <!-- Empty State -->
        <div v-else-if="filteredScores.length === 0" class="no-scores">
          <div class="no-scores-icon">📊</div>
          <h3>No hay puntuaciones aún</h3>
          <p>¡Sé el primero en jugar y aparecer en el ranking!</p>
          <button @click="refreshLeaderboard" class="refresh-btn">🔄 Actualizar</button>
        </div>

        <!-- Scores List -->
        <div v-else class="scores-list">
          <div class="scores-header">
            <span class="pos-header">#</span>
            <span class="name-header">Jugador</span>
            <span class="score-header">Puntuación</span>
            <span class="date-header">Fecha</span>
          </div>
          
          <div 
            v-for="(score, index) in filteredScores" 
            :key="score.id"
            class="score-item"
            :class="{ 
              'first-place': index === 0,
              'second-place': index === 1,
              'third-place': index === 2
            }"
          >
            <div class="position">
              <span v-if="index === 0" class="medal">🥇</span>
              <span v-else-if="index === 1" class="medal">🥈</span>
              <span v-else-if="index === 2" class="medal">🥉</span>
              <span v-else class="rank-number">{{ score.rank || (index + 1) }}</span>
            </div>
            
            <div class="player-name">{{ score.name }}</div>
            
            <div class="player-score">{{ score.score }}</div>
            
            <div class="play-date">{{ formatDate(score.date) }}</div>
          </div>
        </div>

        <!-- Stats Summary -->
        <div class="stats-summary" v-if="!loading && !error && Object.keys(gameStats).length > 0">
          <h3>📈 Estadísticas Generales</h3>
          <div class="stats-grid">
            <div class="stat-card">
              <div class="stat-value">{{ getTotalGames() }}</div>
              <div class="stat-label">Partidas Jugadas</div>
            </div>
            <div class="stat-card">
              <div class="stat-value">{{ getTopScore() }}</div>
              <div class="stat-label">Mejor Puntuación</div>
            </div>
            <div class="stat-card">
              <div class="stat-value">{{ getAverageScore() }}</div>
              <div class="stat-label">Promedio</div>
            </div>
            <div class="stat-card">
              <div class="stat-value">{{ getGamesThisWeek() }}</div>
              <div class="stat-label">Esta Semana</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import scoreService from '../services/scoreService.js'

export default {
  name: 'LeaderBoard',
  data() {
    return {
      selectedMode: 'goals',
      loading: true,
      error: null,
      scores: [],
      gameStats: {},
      gameModes: [
        { id: 'goals', title: 'GOLES', icon: '⚽' },
        { id: 'trophies', title: 'TROFEOS', icon: '🏆' },
        { id: 'assists', title: 'ASISTENCIAS', icon: '🎯' },
        { id: 'matches', title: 'PARTIDOS', icon: '🏟️' }
      ]
    }
  },
  computed: {
    filteredScores() {
      if (!this.scores || !Array.isArray(this.scores)) {
        return []
      }
      
      return this.scores.map((score, index) => ({
        ...score,
        id: score.id || score.rank || index + 1,
        name: score.player_name || score.name,
        date: score.created_at || score.date
      }))
    }
  },
  async mounted() {
    await this.loadLeaderboard()
  },
  watch: {
    selectedMode: {
      handler() {
        this.loadScoresForMode()
      }
    }
  },
  methods: {
    async loadLeaderboard() {
      this.loading = true
      this.error = null
      
      try {
        // Cargar estadísticas generales y puntuaciones en paralelo
        const [stats, scores] = await Promise.all([
          scoreService.getGameStats(),
          scoreService.getTopScoresByMode(this.selectedMode, 50)
        ])
        
        this.gameStats = stats || {}
        this.scores = Array.isArray(scores) ? scores : []
        
      } catch (error) {
        this.error = 'Error al cargar el ranking. Inténtalo de nuevo.'
        this.gameStats = {}
        this.scores = []
      } finally {
        this.loading = false
      }
    },

    async loadScoresForMode() {
      if (this.loading) return
      
      try {
        const scores = await scoreService.getTopScoresByMode(this.selectedMode, 50)
        this.scores = Array.isArray(scores) ? scores : []
        
      } catch (error) {
        this.scores = []
        this.error = 'Error al cargar puntuaciones para este modo'
      }
    },

    formatDate(dateString) {
      return scoreService.formatDate(dateString)
    },
    
    getTopScore() {
      return this.gameStats.highestScore || 0
    },
    
    getAverageScore() {
      return this.gameStats.averageScore || 0
    },
    
    getTotalGames() {
      return this.gameStats.totalGames || 0
    },
    
    getGamesThisWeek() {
      return this.gameStats.gamesLast7Days || 0
    },

    async refreshLeaderboard() {
      await this.loadLeaderboard()
    }
  }
}
</script>

<style scoped>
.leaderboard {
  min-height: 100vh;
  min-height: 100dvh;
  padding: 1rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  overflow-x: hidden;
}

.leaderboard-container {
  max-width: 900px;
  margin: 0 auto;
}

.leaderboard-header {
  display: flex;
  align-items: center;
  margin-bottom: 2rem;
  position: relative;
}

.back-btn {
  background: rgba(255, 255, 255, 0.2);
  border: none;
  color: white;
  padding: 0.8rem 1.5rem;
  border-radius: 25px;
  cursor: pointer;
  font-size: 1rem;
  transition: all 0.3s ease;
}

.back-btn:hover {
  background: rgba(255, 255, 255, 0.3);
  transform: translateX(-5px);
}

.leaderboard-title {
  font-size: 2.5rem;
  text-align: center;
  flex: 1;
  background: linear-gradient(45deg, #ff6b6b, #4ecdc4, #45b7d1, #96ceb4);
  background-size: 400% 400%;
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
  animation: gradient 3s ease infinite;
}

@keyframes gradient {
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}

.mode-tabs {
  display: flex;
  justify-content: center;
  gap: 0.5rem;
  margin-bottom: 2rem;
  flex-wrap: wrap;
}

.mode-tab {
  background: rgba(255, 255, 255, 0.1);
  border: 2px solid rgba(255, 255, 255, 0.2);
  color: white;
  padding: 0.8rem 1.5rem;
  border-radius: 25px;
  cursor: pointer;
  font-size: 0.9rem;
  transition: all 0.3s ease;
}

.mode-tab.active {
  background: rgba(255, 255, 255, 0.2);
  border-color: #4ecdc4;
  color: #4ecdc4;
  transform: translateY(-2px);
}

.mode-tab:hover {
  background: rgba(255, 255, 255, 0.15);
}

.leaderboard-content {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 20px;
  padding: 2rem;
  backdrop-filter: blur(10px);
  border: 2px solid rgba(255, 255, 255, 0.2);
  margin-bottom: 2rem;
}

.no-scores {
  text-align: center;
  padding: 3rem 1rem;
}

.no-scores-icon {
  font-size: 4rem;
  margin-bottom: 1rem;
}

.no-scores h3 {
  font-size: 1.5rem;
  margin-bottom: 0.5rem;
  color: white;
}

.no-scores p {
  opacity: 0.7;
}

.loading-state {
  text-align: center;
  padding: 3rem 1rem;
}

.spinner {
  width: 50px;
  height: 50px;
  border: 4px solid rgba(255, 255, 255, 0.3);
  border-top: 4px solid #4ecdc4;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 1rem;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.loading-state p {
  color: white;
  opacity: 0.8;
}

.error-state {
  text-align: center;
  padding: 3rem 1rem;
}

.error-icon {
  font-size: 4rem;
  margin-bottom: 1rem;
}

.error-state h3 {
  font-size: 1.5rem;
  margin-bottom: 0.5rem;
  color: #ff6b6b;
}

.error-state p {
  opacity: 0.7;
  margin-bottom: 1.5rem;
}

.retry-btn, .refresh-btn {
  background: linear-gradient(45deg, #4ecdc4, #45b7d1);
  border: none;
  color: white;
  padding: 0.8rem 1.5rem;
  border-radius: 25px;
  cursor: pointer;
  font-size: 1rem;
  transition: all 0.3s ease;
  margin-top: 1rem;
}

.retry-btn:hover, .refresh-btn:hover {
  transform: translateY(-3px);
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
}

.scores-list {
  max-height: 500px;
  overflow-y: auto;
}

.scores-header {
  display: grid;
  grid-template-columns: 60px 1fr 100px 120px;
  gap: 1rem;
  padding: 1rem;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 10px;
  margin-bottom: 1rem;
  font-weight: bold;
  opacity: 0.8;
  font-size: 0.9rem;
}

.score-item {
  display: grid;
  grid-template-columns: 60px 1fr 100px 120px;
  gap: 1rem;
  padding: 1rem;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 10px;
  margin-bottom: 0.5rem;
  transition: all 0.3s ease;
  align-items: center;
}

.score-item:hover {
  background: rgba(255, 255, 255, 0.1);
  transform: translateX(5px);
}

.score-item.first-place {
  background: linear-gradient(90deg, rgba(255, 215, 0, 0.2), rgba(255, 215, 0, 0.1));
  border: 2px solid rgba(255, 215, 0, 0.3);
}

.score-item.second-place {
  background: linear-gradient(90deg, rgba(192, 192, 192, 0.2), rgba(192, 192, 192, 0.1));
  border: 2px solid rgba(192, 192, 192, 0.3);
}

.score-item.third-place {
  background: linear-gradient(90deg, rgba(205, 127, 50, 0.2), rgba(205, 127, 50, 0.1));
  border: 2px solid rgba(205, 127, 50, 0.3);
}

.position {
  text-align: center;
  font-weight: bold;
}

.medal {
  font-size: 1.5rem;
}

.rank-number {
  font-size: 1.2rem;
  color: #4ecdc4;
}

.player-name {
  font-weight: bold;
  color: white;
}

.player-score {
  font-size: 1.2rem;
  font-weight: bold;
  color: #4ecdc4;
  text-align: center;
}

.play-date {
  font-size: 0.9rem;
  opacity: 0.7;
  text-align: center;
}

.stats-summary {
  margin-top: 2rem;
  padding-top: 2rem;
  border-top: 2px solid rgba(255, 255, 255, 0.2);
}

.stats-summary h3 {
  text-align: center;
  margin-bottom: 1.5rem;
  color: #4ecdc4;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 1rem;
}

.stat-card {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 15px;
  padding: 1.5rem;
  text-align: center;
  border: 2px solid rgba(255, 255, 255, 0.2);
}

.stat-value {
  font-size: 2rem;
  font-weight: bold;
  color: #4ecdc4;
  margin-bottom: 0.5rem;
}

.stat-label {
  font-size: 0.9rem;
  opacity: 0.8;
}

/* Scrollbar personalizado */
.scores-list::-webkit-scrollbar {
  width: 8px;
}

.scores-list::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 10px;
}

.scores-list::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.3);
  border-radius: 10px;
}

.scores-list::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.5);
}

@media (max-width: 768px) {
  .leaderboard {
    min-height: 100vh;
    min-height: 100dvh;
    padding: 0.8rem;
  }
  
  .leaderboard-header {
    flex-direction: column;
    gap: 1rem;
    margin-bottom: 1.5rem;
  }
  
  .back-btn {
    align-self: flex-start;
    padding: 0.6rem 1.2rem;
    font-size: 0.9rem;
  }
  
  .leaderboard-title {
    font-size: 1.8rem;
    margin: 0;
  }
  
  .mode-tabs {
    gap: 0.3rem;
    overflow-x: auto;
    padding: 0.2rem;
    scrollbar-width: none;
    -ms-overflow-style: none;
  }
  
  .mode-tabs::-webkit-scrollbar {
    display: none;
  }
  
  .mode-tab {
    padding: 0.7rem 1rem;
    font-size: 0.8rem;
    min-width: fit-content;
    white-space: nowrap;
  }
  
  .leaderboard-content {
    padding: 0.8rem;
    border-radius: 12px;
  }
  
  .scores-list {
    max-height: 50vh;
  }
  
  .scores-header, .score-item {
    grid-template-columns: 40px 1fr 70px;
    gap: 0.8rem;
    font-size: 0.85rem;
    padding: 0.8rem;
  }
  
  .scores-header {
    background: rgba(255, 255, 255, 0.15);
  }
  
  /* Ocultar fecha en mobile */
  .play-date {
    display: none;
  }
  
  .player-score {
    font-size: 1.1rem;
  }
  
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 0.8rem;
  }
  
  .stat-card {
    padding: 1rem;
  }
  
  .stat-value {
    font-size: 1.6rem;
  }
  
  .stat-label {
    font-size: 0.8rem;
  }
}

@media (max-width: 480px) {
  .leaderboard {
    padding: 0.5rem;
  }
  
  .leaderboard-header {
    margin-bottom: 1rem;
  }
  
  .back-btn {
    padding: 0.5rem 1rem;
    font-size: 0.8rem;
  }
  
  .leaderboard-title {
    font-size: 1.5rem;
  }
  
  .mode-tab {
    padding: 0.6rem 0.8rem;
    font-size: 0.75rem;
  }
  
  .leaderboard-content {
    padding: 0.6rem;
  }
  
  .scores-header, .score-item {
    grid-template-columns: 35px 1fr 60px;
    gap: 0.6rem;
    font-size: 0.8rem;
    padding: 0.6rem;
  }
  
  .player-score {
    font-size: 1rem;
  }
  
  .stats-grid {
    grid-template-columns: 1fr;
    gap: 0.6rem;
  }
  
  .stat-card {
    padding: 0.8rem;
  }
  
  .stat-value {
    font-size: 1.4rem;
  }
  
  .stat-label {
    font-size: 0.75rem;
  }
  
  .stats-summary h3 {
    font-size: 1.2rem;
    margin-bottom: 1rem;
  }
}

@media (max-width: 360px) {
  .leaderboard-title {
    font-size: 1.3rem;
  }
  
  .mode-tab {
    padding: 0.5rem 0.7rem;
    font-size: 0.7rem;
  }
  
  .scores-header, .score-item {
    grid-template-columns: 30px 1fr 55px;
    gap: 0.5rem;
    font-size: 0.75rem;
    padding: 0.5rem;
  }
  
  .player-score {
    font-size: 0.9rem;
  }
}
</style>