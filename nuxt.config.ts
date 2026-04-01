export default defineNuxtConfig({
  devtools: { enabled: true },
  
  // Sabihan ang Nuxt na nasa 'app' folder ang source natin
  future: {
    compatibilityVersion: 4,
  },

  build: {
    transpile: ['vuetify'],
  },

  css: [
    'vuetify/lib/styles/main.sass',
    '@mdi/font/css/materialdesignicons.css',
  ],

  vite: {
    define: {
      'process.env.DEBUG': false,
    },
  },
})