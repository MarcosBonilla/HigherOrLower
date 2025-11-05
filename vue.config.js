const { defineConfig } = require('@vue/cli-service')

// Cargar variables de entorno
require('dotenv').config()

module.exports = defineConfig({
  transpileDependencies: true,
  devServer: {
    proxy: {
      '/api': {
        target: 'https://v3.football.api-sports.io',
        changeOrigin: true,
        secure: true,
        pathRewrite: {
          '^/api': ''
        },
        onProxyReq: (proxyReq, req, res) => {
          const apiKey = process.env.VUE_APP_FOOTBALL_API_KEY || '5a8075c0ed1bc6b7e848423b75d79e99'
          proxyReq.setHeader('X-API-Key', apiKey)
          console.log(`🔑 Proxy: Adding API Key to request: ${apiKey.substring(0, 8)}...`)
          console.log(`🌐 Proxy: Forwarding ${req.method} ${req.url} to ${proxyReq.protocol}//${proxyReq.host}${proxyReq.path}`)
        },
        onProxyRes: (proxyRes, req, res) => {
          console.log(`📡 Proxy Response: ${proxyRes.statusCode} ${proxyRes.statusMessage}`)
        },
        onError: (err, req, res) => {
          console.error(`❌ Proxy Error:`, err.message)
        }
      }
    }
  }
})
