import { createRouter, createWebHistory } from '@ionic/vue-router';
import { RouteRecordRaw } from 'vue-router';
import Home from '../views/Home.vue';

/**
 * Konfigurasi Routing Aplikasi
 * Mengarahkan path root '/' secara otomatis ke '/home'
 * Dan memetakan '/home' ke komponen tampilan Home.vue.
 */
const routes: Array<RouteRecordRaw> = [
  {
    path: '/',
    redirect: '/home'
  },
  {
    path: '/home',
    name: 'Home',
    component: Home
  }
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
});

export default router;
