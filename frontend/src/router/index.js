import { createRouter, createWebHistory} from "vue-router";
import {useAuthStore} from "../stores/auth.js";
// import Login from '../views/Login.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      redirect: '/todos'
    },
    {
      path: '/login',
      component: () => import('../views/Login.vue')
    },
    {
      path: '/todos',
      component: () => import('../views/Todos.vue')
    }
  ]
})

// 全局前置守卫 beforeEach （新版 vue-router，直接return路径，不用next）
router.beforeEach((to) => {
  const authStore = useAuthStore()
  const hasToken = authStore.isLoggedIn

  // 情况1：没有token，并且目标页面不是登录页===》跳登录
  if (!hasToken && to.path !== '/login') {
    return '/login'
  }
  // 情况2：已经有token，还想去登录页===》直接跳主页/todos
  if (hasToken && to.path === '/login') {
    return '/todos'
  }
  // 其他情况：放行，不return就正常通过
})

export default router

