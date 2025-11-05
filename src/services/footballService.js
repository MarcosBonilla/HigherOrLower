export class FootballService {
  constructor() {
    this.playersCache = new Map()
    this.cacheExpiry = 1000 * 60 * 30
  }

  async getPlayers() {
    throw new Error('FootballService no se usa - utiliza PlayerDataService')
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

export default new FootballService()