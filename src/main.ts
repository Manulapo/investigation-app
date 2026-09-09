import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import '@fortawesome/fontawesome-free/css/all.min.css'
import './assets/styles/main.scss'

const app = createApp(App)

app.use(router)

router.isReady().then(() => {
  app.mount('#app')
})
