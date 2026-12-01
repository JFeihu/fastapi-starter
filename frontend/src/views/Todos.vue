<template>

  <!-- 表格上方（工具栏 div 外面） -->
  <TodoForm v-model:visible="showForm" :todo="editing" @saved="onSaved" />
  <el-alert
    v-if="loadError"
    type="error"
    :closable="false"
    show-icon
    style="margin-bottom: 12px"
  >
    <template #title>
      {{ loadError }}
      <el-button link type="primary" @click="load">重试</el-button>
    </template>
  </el-alert>
  <div style="padding: 24px">
    <StatsCard ref="statsRef" />
    <div class="toolbar">
      <h2>任务列表</h2>
      <el-input
        v-model="keyword"
        placeholder="搜索标题"
        clearable
        style="width: 220px; height: 30px; margin-left: 30px"
        @input="handleKeywordInput"
        @clear="handleKeywordInput"
      />
      <el-select
          v-model="done"
          placeholder="状态"
          style="width: 140px; height: 29px; margin-left: 30px"
          @change="handleFilterChange">
        <el-option label="全部" value="" />
        <el-option label="未完成" :value="false" />
        <el-option label="已完成" :value="true" />
      </el-select>
      <!-- 工具栏里，退出按钮旁边 -->
      <el-button
          style="margin-left: 30px"
          type="primary"
          @click="openCreate"

      >
        新建任务
      </el-button>
      <el-button class="loginout" type="danger" plain @click="handleLogout">退出登录</el-button>
    </div>

    <el-table :data="list" v-loading="loading" border>
      <el-table-column prop="id" label="ID" width="70" />
      <el-table-column prop="title" label="标题" min-width="200" />
      <el-table-column label="状态" width="100">
        <template #default="{ row }">
          <StatusTag :done="row.done" />
        </template>
      </el-table-column>
      <el-table-column label="创建时间" width="180">
        <template #default="{ row }">
          {{ new Date(row.created_at).toLocaleString('zh-CN') }}
        </template>
      </el-table-column>
      <el-table-column label="操作" width="150" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" @click="openEdit(row)">编辑</el-button>
          <el-button link type="danger" @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <el-pagination
      v-model:current-page="page"
      :page-size="size"
      :total="total"
      layout="total, prev, pager, next, jumper"
      @current-change="load"
    />
  </div>

</template>

<script setup>
import { ref, onMounted } from "vue";
import { ElMessage, ElMessageBox} from "element-plus";

import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { listTodos, deleteTodo} from "../api/todos.js";
import TodoForm from "../components/TodoForm.vue";
import StatusTag from "../components/StatusTag.vue";
import StatsCard from '../components/StatsCard.vue'

const statsRef = ref(null)
const showForm = ref(false)
const list = ref([])
const loading = ref(false)
const loadError = ref('')
const page = ref(1)   // 当前页
const size = ref(10)   // 每页条数
const total = ref(0)   // 总条数

const done = ref('')   // '' = 全部；true = 已完成；false = 未完成
const keyword = ref('')

// 竞态：快速翻页时旧响应会覆盖新结果
let seq = 0                       // 模块级序号

async function load() {
  const mySeq = ++seq
  loading.value = true
  loadError.value = ''         // 重试前先清
  try{
    // 参数在函数里现算
    const params = { page: page.value, size: size.value }
    if (done.value !== '') params.done = done.value       // 不传就是全部
    const kw = keyword.value.trim()
    if (kw) params.keyword = kw

    const { data } = await listTodos(params)
    if (mySeq !== seq) return     // 已经有更新的请求了，丢弃这次结果
    list.value = data.items
    total.value = data.total
  }catch (err) {
     if (mySeq === seq) loadError.value = err.response?.data?.message || '加载失败，请检查网络或后端服务'
   }finally {
    if (mySeq === seq) loading.value = false
  }
}

async function handleDelete(row){
  try {
    await ElMessageBox.confirm(`确定删除[${row.title}]吗？`, '提示', {
      type: 'warning',
      confirmButtonText: '删除',
      cancelButtonText: '取消',
    })
  }catch {
    return   // 点取消
  }
    try {
    await deleteTodo(row.id)
    ElMessage.success('已删除')

    if (list.value.length === 1 && page.value > 1) {
      page.value -= 1          // 删完这页空了，退一页
    }
    await load()
      statsRef.value?.reload()
  } catch (err) {
    ElMessage.error(err.response?.data?.message || '删除失败')
  }
}

onMounted(load)


const router = useRouter()
const authStore = useAuthStore()

function handleLogout() {
  authStore.logout()        // ① 清 store 里的 token
                              // logout() 内部已经 localStorage.removeItem('token')
  router.push('/login')     // ② 再跳转（顺序不能反）
}

// 搜索框加防抖
let timer = null
function handleKeywordInput() {
  clearTimeout(timer)
  timer = setTimeout(() => {
    page.value = 1      // ← 关键：搜索必须回到第 1 页
    load()
  }, 300)
}

function handleFilterChange() {    //重置页码
  page.value = 1
  load()
}

const editing = ref(null)
function openCreate() {
  editing.value = null
  showForm.value = true
}

function openEdit (row) {
  editing.value = row
  showForm.value = true
}

async function onSaved() {
  page.value = 1        // 新建/编辑后回到第 1 页
  await load()
  statsRef.value?.reload()
}


</script>

<style scoped>
.toolbar {
  display: flex;
  flex-wrap: wrap;
  margin-bottom: 16px;
}

.loginout {
  display: flex;
  margin-left: auto;
  order: 0
}

</style>