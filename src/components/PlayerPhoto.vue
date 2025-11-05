<template>
  <div class="player-photo" :style="{ backgroundImage: `url(${currentPhoto})` }">
    <div v-if="loading" class="photo-loading">
      <div class="spinner"></div>
    </div>
    <div v-if="error" class="photo-error">
      📷
    </div>
  </div>
</template>

<script>
export default {
  name: 'PlayerPhoto',
  props: {
    player: {
      type: Object,
      required: true
    },
    size: {
      type: String,
      default: 'medium' // small, medium, large
    }
  },
  data() {
    return {
      currentPhoto: null,
      loading: true,
      error: false,
      attemptedPhotos: []
    }
  },
  computed: {
    photoSources() {
      const sources = []
      
      // 1. Foto real de TheSportsDB si existe
      if (this.player.photo_url) {
        sources.push(this.player.photo_url)
      }
      
      // 2. Avatar de respaldo si existe
      if (this.player.backup_photo) {
        sources.push(this.player.backup_photo)
      }
      
      // 3. Avatar generado basado en nombre
      const encodedName = encodeURIComponent(this.player.name)
      sources.push(`https://ui-avatars.com/api/?name=${encodedName}&size=300&background=0D8ABC&color=fff&bold=true&format=png`)
      
      // 4. Fallback final - avatar genérico
      sources.push(`https://ui-avatars.com/api/?name=Player&size=300&background=666666&color=fff&bold=true&format=png`)
      
      return sources
    }
  },
  mounted() {
    this.loadPhoto()
  },
  watch: {
    player: {
      handler() {
        this.loadPhoto()
      },
      deep: true
    }
  },
  methods: {
    async loadPhoto() {
      this.loading = true
      this.error = false
      this.attemptedPhotos = []
      
      for (const photoUrl of this.photoSources) {
        if (this.attemptedPhotos.includes(photoUrl)) {
          continue
        }
        
        try {
          const success = await this.testImage(photoUrl)
          if (success) {
            this.currentPhoto = photoUrl
            this.loading = false
            this.error = false
            return
          }
        } catch (err) {
          // Continuar con la siguiente imagen
        }
        
        this.attemptedPhotos.push(photoUrl)
      }
      
      // Si llegamos aquí, no se pudo cargar ninguna imagen
      this.error = true
      this.loading = false
      this.currentPhoto = this.photoSources[this.photoSources.length - 1] // Usar fallback final
    },
    
    testImage(url) {
      return new Promise((resolve) => {
        const img = new Image()
        
        const timeout = setTimeout(() => {
          img.onload = null
          img.onerror = null
          resolve(false)
        }, 5000) // 5 segundos timeout
        
        img.onload = () => {
          clearTimeout(timeout)
          // Verificar que la imagen tenga dimensiones válidas
          if (img.naturalWidth > 0 && img.naturalHeight > 0) {
            resolve(true)
          } else {
            resolve(false)
          }
        }
        
        img.onerror = () => {
          clearTimeout(timeout)
          resolve(false)
        }
        
        img.src = url
      })
    }
  }
}
</script>

<style scoped>
.player-photo {
  width: 100%;
  height: 100%;
  background-size: contain;
  background-position: center;
  background-repeat: no-repeat;
  position: relative;
  border-radius: 8px;
  overflow: hidden;
  background-color: rgba(0, 0, 0, 0.2);
}

.photo-loading {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
}

.spinner {
  width: 30px;
  height: 30px;
  border: 3px solid rgba(255, 255, 255, 0.3);
  border-top: 3px solid white;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.photo-error {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2rem;
  color: rgba(255, 255, 255, 0.7);
}

/* Tamaños específicos si es necesario */
.player-photo.small {
  min-width: 80px;
  min-height: 80px;
}

.player-photo.medium {
  min-width: 150px;
  min-height: 150px;
}

.player-photo.large {
  min-width: 300px;
  min-height: 300px;
}
</style>