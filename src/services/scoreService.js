import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.VUE_APP_SUPABASE_URL
const supabaseKey = process.env.VUE_APP_SUPABASE_ANON_KEY

let supabase = null

if (supabaseUrl && supabaseKey) {
  try {
    supabase = createClient(supabaseUrl, supabaseKey)
  } catch (error) {
    supabase = null
  }
}

class ScoreService {
  async saveScore(scoreData) {
    try {
      if (supabase) {
        const { data, error } = await supabase
          .from('scores')
          .insert([
            {
              player_name: scoreData.playerName,
              score: scoreData.score,
              game_mode: scoreData.gameMode,
              device_info: scoreData.deviceInfo || {},
              session_id: scoreData.sessionId || this.generateSessionId()
            }
          ])
          .select()
        
        if (error) throw error
        
        return {
          success: true,
          data: data[0],
          message: 'Puntuación guardada correctamente'
        }
      } else {
        const localScores = JSON.parse(localStorage.getItem('footballHigherLowerScores') || '[]')
        
        const newScore = {
          id: Date.now(),
          name: scoreData.playerName,
          score: scoreData.score,
          gameMode: scoreData.gameMode,
          date: new Date().toISOString(),
          deviceInfo: scoreData.deviceInfo || {},
          sessionId: scoreData.sessionId || this.generateSessionId()
        }
        
        localScores.push(newScore)
        localStorage.setItem('footballHigherLowerScores', JSON.stringify(localScores))
        
        return {
          success: true,
          data: newScore,
          message: 'Puntuación guardada localmente'
        }
      }
    } catch (error) {
      return {
        success: false,
        error: error.message,
        message: 'Error al guardar la puntuación'
      }
    }
  }

  async getTopScoresByMode(gameMode, limit = 10) {
    try {
      if (supabase) {
        const { data, error } = await supabase
          .rpc('get_top_scores_by_mode', {
            p_game_mode: gameMode,
            p_limit: limit
          })
        
        if (error) throw error
        return data || []
      } else {
        const localScores = JSON.parse(localStorage.getItem('footballHigherLowerScores') || '[]')
        
        return localScores
          .filter(score => score.gameMode === gameMode)
          .sort((a, b) => b.score - a.score)
          .slice(0, limit)
          .map((score, index) => ({
            rank: index + 1,
            player_name: score.name,
            score: score.score,
            created_at: score.date
          }))
      }
    } catch (error) {
      return []
    }
  }

  async checkPersonalRecord(playerName, gameMode, score) {
    try {
      if (supabase) {
        const { data, error } = await supabase
          .from('scores')
          .select('score')
          .eq('player_name', playerName)
          .eq('game_mode', gameMode)
          .order('score', { ascending: false })
          .limit(1)
        
        if (error) throw error
        
        const previousBest = data && data.length > 0 ? data[0].score : 0
        const isNewRecord = score > previousBest
        
        return {
          isNewRecord,
          previousBest,
          newScore: score,
          improvement: score - previousBest
        }
      } else {
        const localScores = JSON.parse(localStorage.getItem('footballHigherLowerScores') || '[]')
        
        const playerScores = localScores
          .filter(s => s.name === playerName && s.gameMode === gameMode)
          .map(s => s.score)
          .sort((a, b) => b - a)
        
        const previousBest = playerScores.length > 0 ? playerScores[0] : 0
        const isNewRecord = score > previousBest
        
        return {
          isNewRecord,
          previousBest,
          newScore: score,
          improvement: score - previousBest
        }
      }
    } catch (error) {
      return {
        isNewRecord: false,
        previousBest: 0,
        newScore: score,
        improvement: 0
      }
    }
  }

  async getGameStats() {
    try {
      if (supabase) {
        const { data, error } = await supabase
          .from('scores')
          .select('score, game_mode, created_at')
        
        if (error) throw error
        
        const scores = data || []
        
        const stats = {
          totalGames: scores.length,
          averageScore: scores.length > 0 ? Math.round(scores.reduce((sum, s) => sum + s.score, 0) / scores.length) : 0,
          highestScore: scores.length > 0 ? Math.max(...scores.map(s => s.score)) : 0,
          gamesPerMode: {},
          gamesLast7Days: 0
        }
        
        const modes = ['goals', 'trophies', 'assists', 'matches']
        modes.forEach(mode => {
          stats.gamesPerMode[mode] = scores.filter(s => s.game_mode === mode).length
        })
        
        const sevenDaysAgo = new Date()
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
        stats.gamesLast7Days = scores.filter(s => new Date(s.created_at) > sevenDaysAgo).length
        
        return stats
      } else {
        const localScores = JSON.parse(localStorage.getItem('footballHigherLowerScores') || '[]')
        
        const stats = {
          totalGames: localScores.length,
          averageScore: localScores.length > 0 ? Math.round(localScores.reduce((sum, s) => sum + s.score, 0) / localScores.length) : 0,
          highestScore: localScores.length > 0 ? Math.max(...localScores.map(s => s.score)) : 0,
          gamesPerMode: {},
          gamesLast7Days: 0
        }
        
        const modes = ['goals', 'trophies', 'assists', 'matches']
        modes.forEach(mode => {
          stats.gamesPerMode[mode] = localScores.filter(s => s.gameMode === mode).length
        })
        
        const sevenDaysAgo = new Date()
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
        stats.gamesLast7Days = localScores.filter(s => new Date(s.date) > sevenDaysAgo).length
        
        return stats
      }
    } catch (error) {
      return {
        totalGames: 0,
        averageScore: 0,
        highestScore: 0,
        gamesPerMode: {},
        gamesLast7Days: 0
      }
    }
  }

  generateSessionId() {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }

  getDeviceInfo() {
    return {
      userAgent: navigator.userAgent,
      screen: { width: screen.width, height: screen.height },
      viewport: { width: window.innerWidth, height: window.innerHeight },
      timestamp: new Date().toISOString()
    }
  }

  formatDate(dateString) {
    try {
      const date = new Date(dateString)
      return date.toLocaleDateString('es-ES', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    } catch (error) {
      return 'Fecha inválida'
    }
  }
}

export default new ScoreService()