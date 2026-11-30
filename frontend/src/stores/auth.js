import {defineStore} from "pinia";
import {ref, computed} from "vue";

import client from "../api/client.js";

export const useAuthStore = defineStore('auth', ()=> {
    // 状态：从localStorage 初始化 token
    const token = ref(localStorage.getItem('token') || '')

    // 计算属性：是否登录
    const isLoggedIn = computed(() => !!token.value)

    // 登录方法：后端 OAuth2 Password 模式，接收 x-www-form-urlencoded 表单
    const login = async (username, password) => {
        // URLSearchParams 用来构造form 表单格式，不是json
        const form = new URLSearchParams()
        form.append('username', username)
        form.append('password', password)

        // 发 post 请求
        const res = await client.post('/auth/login', form)
        const data = res.data

        // 保存到 pinia 状态 + 持久化到 localStorage
        token.value = data.access_token
        localStorage.setItem('token', data.access_token)
    }

    // 登出方法
    const logout = () => {
        token.value = ''
        localStorage.removeItem('token')
    }

    return{
        token,
        isLoggedIn,
        login,
        logout
    }

})
