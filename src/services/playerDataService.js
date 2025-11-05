import { createClient } from '@supabase/supabase-js'

export class PlayerDataService {
  constructor() {
    this.supabaseUrl = process.env.VUE_APP_SUPABASE_URL
    this.supabaseKey = process.env.VUE_APP_SUPABASE_ANON_KEY
    this.supabase = null
    
    if (this.supabaseUrl && this.supabaseKey) {
      this.supabase = createClient(this.supabaseUrl, this.supabaseKey)
    }
    
    this.playersCache = null
    this.cacheTimestamp = null
    this.cacheExpiry = 30 * 60 * 1000
  }

  async getPlayers() {
    try {
      if (this.playersCache && this.cacheTimestamp && (Date.now() - this.cacheTimestamp < this.cacheExpiry)) {
        return this.playersCache
      }
      
      if (this.supabase) {
        const supabasePlayers = await this.getPlayersFromSupabase()
        if (supabasePlayers && supabasePlayers.length > 0) {
          this.playersCache = supabasePlayers
          this.cacheTimestamp = Date.now()
          return supabasePlayers
        }
      }
      
      throw new Error('No se pudieron cargar los jugadores desde Supabase')
      
    } catch (error) {
      throw new Error(`Error conectando con la base de datos: ${error.message}`)
    }
  }

  async getPlayersFromSupabase() {
    try {
      const { data: players, error } = await this.supabase
        .from('players')
        .select(`
          id,
          name,
          nationality,
          position,
          goals,
          trophies,
          assists,
          matches,
          photo_url,
          backup_photo
        `)
        .order('goals', { ascending: false })
      
      if (error) {
        return null
      }
      
      return players.map(player => ({
        id: player.id,
        name: player.name,
        photo: this.getPlayerPhoto(player),
        nationality: player.nationality,
        position: player.position,
        stats: {
          goals: player.goals || 0,
          trophies: player.trophies || 0,
          assists: player.assists || 0,
          matches: player.matches || 0
        }
      }))
      
    } catch (error) {
      return null
    }
  }

  getPlayerPhoto(player) {
    // Si tiene foto real, usarla
    if (player.photo_url) {
      return player.photo_url
    }
    
    // Si tiene foto de respaldo, usarla
    if (player.backup_photo) {
      return player.backup_photo
    }
    
    // Fallback: generar avatar basado en el nombre
    const encodedName = encodeURIComponent(player.name)
    return `https://ui-avatars.com/api/?name=${encodedName}&size=300&background=0D8ABC&color=fff&bold=true&format=png`
  }

  getRandomPlayer(excludeIds = [], players = []) {
    const availablePlayers = players.filter(
      player => !excludeIds.includes(player.id)
    )
    
    if (availablePlayers.length === 0) {
      return null
    }
    
    const randomIndex = Math.floor(Math.random() * availablePlayers.length)
    return { ...availablePlayers[randomIndex] }
  }

  getPlayerStat(player, statType) {
    return player.stats[statType] || 0
  }

  formatNumber(num) {
    return num.toLocaleString()
  }
}

export default new PlayerDataService()