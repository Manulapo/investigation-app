import { createRouter, createWebHashHistory } from 'vue-router'
import ChatList from '../views/ChatList.vue'
import ChatRoom from '../views/ChatRoom.vue'
import Profile from '../views/Profile.vue'
import Help from '../views/Help.vue'
import Documents from '../views/Documents.vue'
import LockScreen from '../views/LockScreen.vue'
import PhoneDialer from '../views/PhoneDialer.vue'
import Settings from '../views/Settings.vue'

const routes = [
  { path: '/lock', name: 'lock', component: LockScreen },
  { path: '/', name: 'list', component: ChatList },
  { path: '/chat/:id', name: 'chat', component: ChatRoom, props: true },
  { path: '/profile/:id', name: 'profile', component: Profile, props: true },
  { path: '/help', name: 'help', component: Help },
  { path: '/documents', name: 'documents', component: Documents },
  { path: '/phone', name: 'phone', component: PhoneDialer },
  { path: '/settings', name: 'settings', component: Settings }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes,
})

export default router
