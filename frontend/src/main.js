import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import {createPinia} from "pinia";
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import router from "./router/index.js"

createApp(App)
    .use(createPinia())
    .use(router)
    .use(ElementPlus, {locale: zhCn})
    .mount('#app')
