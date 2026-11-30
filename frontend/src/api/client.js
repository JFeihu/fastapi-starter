import axios from "axios";

// 创建 axios 实例
const client = axios.create({
    baseURL: '/api/v1',
    timeout: 10000
})

// 请求拦截器：发请求之前自动执行
client.interceptors.request.use((config) => {
    // 从本地存储拿token
    const token = localStorage.getItem('token')
    if (token){
        // 请求头带上 Authorization: Bearer xxx
        config.headers.Authorization = `Bearer ${token}`
    }
    // 必须 return config, 请求才能继续发出去，漏掉请求会卡住不动
    return config
})

// 响应拦截器：后端返回结果之后，交给页面之前自动执行
client.interceptors.response.use(
    // 成功回调：状态码 2xx 进来
    (response) => {
        // 必须 return response，页面才能拿到后端返回的数据
        return response
    },
    // 失败回调：4xx、5xx 进来
    (error) => {
        // 判断是不是401（未登录 / token过期 / token错误）
        const url = error.config?.url || ''
        const isLoginRequest = url.includes('/auth/login')
        if (error.response?.status === 401 && !isLoginRequest) {
            // 清空本地旧 token
            localStorage.removeItem('token')
            // 跳转到登录页
            window.location.href = '/login'
        }
        // 把错误继续抛出去，页面里可以用 try/catch 捕获这个报错
        return Promise.reject(error)
    }
)

// 导出实例，其他页面导入这个 client 发请求
export default client