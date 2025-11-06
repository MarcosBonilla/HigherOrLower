<template>
  <div class="main-menu">
    <div class="header-overlay">
      <h1 class="title">HIGHER OR LOWER</h1>
      <p class="subtitle">Elige una categoría y demuestra cuánto sabes de fútbol</p>
    </div>
    
    <button class="floating-ranking-btn" @click="$emit('show-leaderboard')">
      🏆
    </button>
    
    <div class="game-modes">
      <div 
        v-for="mode in gameModes" 
        :key="mode.id"
        class="mode-section"
        @click="selectMode(mode.id)"
        @mouseenter="hoveredMode = mode.id"
        @mouseleave="hoveredMode = null"
        :style="{ backgroundImage: `url(${mode.playerImage})` }"
      >
        <div class="mode-overlay" :class="{ 'hovered': hoveredMode === mode.id }">
          <div class="mode-content">
            <div class="mode-icon">{{ mode.icon }}</div>
            <h2 class="mode-title">{{ mode.title }}</h2>
            <p class="mode-description">{{ mode.description }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'MainMenu',
  data() {
    return {
      hoveredMode: null,
      gameModes: [
        {
          id: 'goals',
          title: 'GOLES',
          description: '¿Quién metió más goles?',
          icon: '⚽',
          playerImage: 'https://wallpapers.com/images/high/bwin-white-jersey-cristiano-ronaldo-iphone-1mij6b7is0i5sydf.webp'
        },
        {
          id: 'trophies',
          title: 'TROFEOS',
          description: '¿Quién ganó más títulos?',
          icon: '🏆', 
          playerImage: 'https://wallpapers.com/images/high/messi-2021-pointing-upwards-wufa57wvm2bq96ay.webp'
        },
        {
          id: 'assists',
          title: 'ASISTENCIAS',
          description: '¿Quién dio más pases de gol?',
          icon: '🎯',
          playerImage: 'https://wallpapers.com/images/high/uruguay-national-football-team-luis-and-diego-eqplrqhx6488j231.webp'
        },
        {
          id: 'matches',
          title: 'PARTIDOS',
          description: '¿Quién jugó más partidos?',
          icon: '🏟️',
          playerImage: 'https://wallpapers.com/images/high/neymar-3852-x-2332-background-y0rm2bx3vgn6kjaj.webp'
        }
      ]
    }
  },
  methods: {
    selectMode(mode) {
      this.$emit('start-game', mode)
    }
  }
}
</script>

<style scoped>
.main-menu {
  height: 100vh;
  width: 100vw;
  position: relative;
  overflow: hidden;
}

.header-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  z-index: 10;
  background: linear-gradient(180deg, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.6) 50%, rgba(0,0,0,0) 100%);
  padding: 2rem;
  text-align: center;
}

.title {
  font-size: 3rem;
  font-weight: 900;
  margin-bottom: 0.5rem;
  text-shadow: 3px 3px 6px rgba(0,0,0,0.8);
  color: white;
  letter-spacing: 3px;
  font-family: 'Arial Black', Arial, sans-serif;
}

.subtitle {
  font-size: 1.1rem;
  opacity: 0.9;
  margin-bottom: 1rem;
  text-shadow: 2px 2px 4px rgba(0,0,0,0.8);
  color: white;
  font-weight: 300;
}

.floating-ranking-btn {
  position: fixed;
  top: 2rem;
  right: 2rem;
  z-index: 20;
  width: 60px;
  height: 60px;
  background: linear-gradient(45deg, #ff6b6b, #4ecdc4);
  border: none;
  border-radius: 50%;
  color: white;
  font-size: 1.5rem;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 20px rgba(0,0,0,0.3);
  display: flex;
  align-items: center;
  justify-content: center;
}

.floating-ranking-btn:hover {
  transform: translateY(-3px) scale(1.1);
  box-shadow: 0 8px 30px rgba(0,0,0,0.4);
  background: linear-gradient(45deg, #4ecdc4, #ff6b6b);
}

.game-modes {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  height: 100vh;
  width: 100vw;
}

.mode-section {
  position: relative;
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  cursor: pointer;
  overflow: hidden;
  transition: all 0.5s ease;
}

.mode-section:hover {
  transform: scale(1.02);
  z-index: 5;
}

.mode-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(
    135deg, 
    rgba(0,0,0,0.9) 0%, 
    rgba(0,0,0,0.7) 50%, 
    rgba(0,0,0,0.9) 100%
  );
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.5s ease;
  filter: grayscale(100%);
}

.mode-overlay.hovered {
  background: linear-gradient(
    135deg, 
    rgba(0,0,0,0.6) 0%, 
    rgba(0,0,0,0.4) 50%, 
    rgba(0,0,0,0.6) 100%
  );
  filter: grayscale(0%);
}

.mode-content {
  text-align: center;
  padding: 2rem;
  transform: translateY(20px);
  transition: all 0.5s ease;
}

.mode-section:hover .mode-content {
  transform: translateY(0);
}

.mode-icon {
  font-size: 4rem;
  margin-bottom: 1rem;
  display: block;
  text-shadow: 2px 2px 4px rgba(0,0,0,0.8);
  transition: all 0.3s ease;
}

.mode-section:hover .mode-icon {
  transform: scale(1.2);
  filter: drop-shadow(0 0 20px rgba(255,255,255,0.5));
}

.mode-title {
  font-size: 2.5rem;
  font-weight: bold;
  margin-bottom: 1rem;
  color: white;
  text-shadow: 3px 3px 6px rgba(0,0,0,0.8);
  letter-spacing: 2px;
  transition: all 0.3s ease;
}

.mode-section:hover .mode-title {
  color: #4ecdc4;
  text-shadow: 3px 3px 6px rgba(0,0,0,0.8), 0 0 20px rgba(78, 205, 196, 0.5);
}

.mode-description {
  font-size: 1.1rem;
  opacity: 0.8;
  line-height: 1.4;
  color: white;
  text-shadow: 2px 2px 4px rgba(0,0,0,0.8);
  max-width: 250px;
  margin: 0 auto;
  transition: all 0.3s ease;
}

.mode-section:hover .mode-description {
  opacity: 1;
  transform: translateY(-5px);
}

/* Efectos específicos por sección */
.mode-section:nth-child(1) {
  border-right: 2px solid rgba(255,255,255,0.1);
}

.mode-section:nth-child(2) {
  border-right: 2px solid rgba(255,255,255,0.1);
}

.mode-section:nth-child(3) {
  border-right: 2px solid rgba(255,255,255,0.1);
}

.mode-section:nth-child(1):hover .mode-title {
  color: #ff6b6b;
  text-shadow: 3px 3px 6px rgba(0,0,0,0.8), 0 0 20px rgba(255, 107, 107, 0.5);
}

.mode-section:nth-child(2):hover .mode-title {
  color: #ffd700;
  text-shadow: 3px 3px 6px rgba(0,0,0,0.8), 0 0 20px rgba(255, 215, 0, 0.5);
}

.mode-section:nth-child(3):hover .mode-title {
  color: #45b7d1;
  text-shadow: 3px 3px 6px rgba(0,0,0,0.8), 0 0 20px rgba(69, 183, 209, 0.5);
}

.mode-section:nth-child(4):hover .mode-title {
  color: #96ceb4;
  text-shadow: 3px 3px 6px rgba(0,0,0,0.8), 0 0 20px rgba(150, 206, 180, 0.5);
}

/* Responsive Design */
@media (max-width: 1024px) {
  .title {
    font-size: 2.5rem;
  }
  
  .mode-title {
    font-size: 2rem;
  }
  
  .mode-icon {
    font-size: 3rem;
  }
  
  .mode-description {
    font-size: 1rem;
  }
  
  .floating-ranking-btn {
    width: 55px;
    height: 55px;
    font-size: 1.3rem;
  }
}

@media (max-width: 768px) {
  .main-menu {
    height: 100vh;
    height: 100dvh; /* Dynamic viewport height para mobile */
    overflow-y: auto;
    overflow-x: hidden;
  }
  
  .header-overlay {
    position: sticky;
    top: 0;
    background: linear-gradient(180deg, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.85) 100%);
    padding: 1rem;
    z-index: 15;
    backdrop-filter: blur(10px);
  }
  
  .game-modes {
    display: flex;
    flex-direction: column;
    min-height: calc(100vh - 120px); /* Altura mínima menos el header */
    width: 100vw;
    grid-template-columns: none;
    grid-template-rows: none;
  }
  
  .mode-section {
    border-right: none !important;
    border-bottom: 2px solid rgba(255,255,255,0.1);
    min-height: 25vh; /* Altura mínima para cada sección */
    height: auto;
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  
  .mode-section:last-child {
    border-bottom: none;
  }
  
  .mode-section:hover {
    transform: none; /* Desactivar hover transform en mobile */
  }
  
  .mode-overlay {
    position: relative;
    width: 100%;
    height: 100%;
    min-height: 25vh;
    background: linear-gradient(
      135deg, 
      rgba(0,0,0,0.8) 0%, 
      rgba(0,0,0,0.6) 50%, 
      rgba(0,0,0,0.8) 100%
    );
    filter: grayscale(0%); /* Sin filtro en mobile */
  }
  
  .mode-content {
    transform: none; /* Sin transform inicial en mobile */
    padding: 2rem 1rem;
  }
  
  .title {
    font-size: 2rem;
    letter-spacing: 2px;
  }
  
  .subtitle {
    font-size: 1rem;
  }
  
  .mode-title {
    font-size: 1.8rem;
    margin-bottom: 0.5rem;
  }
  
  .mode-icon {
    font-size: 2.5rem;
    margin-bottom: 0.5rem;
  }
  
  .mode-description {
    font-size: 0.9rem;
    max-width: 300px;
    opacity: 1; /* Siempre visible en mobile */
  }
  
  .floating-ranking-btn {
    position: fixed;
    top: 1.5rem;
    right: 1.5rem;
    width: 50px;
    height: 50px;
    font-size: 1.2rem;
    z-index: 25;
  }
}

@media (max-width: 480px) {
  .header-overlay {
    padding: 0.75rem;
  }
  
  .title {
    font-size: 1.7rem;
    letter-spacing: 1px;
    margin-bottom: 0.25rem;
  }
  
  .subtitle {
    font-size: 0.85rem;
    margin-bottom: 0.5rem;
  }
  
  .mode-section {
    min-height: 22vh;
  }
  
  .mode-overlay {
    min-height: 22vh;
  }
  
  .mode-title {
    font-size: 1.5rem;
  }
  
  .mode-icon {
    font-size: 2rem;
  }
  
  .mode-description {
    font-size: 0.8rem;
    max-width: 250px;
  }
  
  .mode-content {
    padding: 1.5rem 1rem;
  }
  
  .floating-ranking-btn {
    top: 1rem;
    right: 1rem;
    width: 45px;
    height: 45px;
    font-size: 1.1rem;
  }
}

@media (max-width: 360px) {
  .mode-section {
    min-height: 20vh;
  }
  
  .mode-overlay {
    min-height: 20vh;
  }
  
  .mode-content {
    padding: 1rem 0.75rem;
  }
  
  .mode-title {
    font-size: 1.3rem;
  }
  
  .mode-icon {
    font-size: 1.8rem;
  }
  
  .mode-description {
    font-size: 0.75rem;
    max-width: 220px;
  }
}
</style>