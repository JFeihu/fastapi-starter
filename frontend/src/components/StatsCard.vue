<script setup>
import { ref, computed, onMounted} from "vue";
import { getStats} from "../api/todos.js";

// 三态：loading / error / data
const loading = ref(false)
const error = ref('')
const stats = ref({ total: 0, done: 0, pending: 0, completion_rate: 0 })

// 0~1 -> 0~100 (el-progress 要整数)
const percent = computed(() => Math.round((stats.value.completion_rate || 0) * 100))

// 空数据
const isEmpty = computed(() => !loading.value && !error.value && stats.value.total === 0)

async function loadStats() {
  loading.value = true
  error.value = ''
  try {
    const { data } = await getStats()
    stats.value = data
  } catch (err) {
    error.value = err.response?.data.message || '统计加载失败'
  }finally {
    loading.value = false
  }
}

onMounted(loadStats)

// 给父组件用
defineExpose({ reload: loadStats})

</script>

<template>
  <div class="stats-card">
    <!-- ① 加载中 -->
    <el-skeleton v-if="loading" :rows="2" animated />

    <!-- ② 出错：必须带重试 -->
    <el-alert v-else-if="error" type="error" :closable="false" show-icon>
      <template #title>
        {{ error }}
        <el-button link type="primary" @click="loadStats">重试</el-button>
      </template>
    </el-alert>

    <!-- ③ 成功但没数据 -->
    <el-empty v-else-if="isEmpty" description="还没有任务，先创建一条吧" :image-size="60" />

    <!-- ④ 正常 -->
    <div v-else class="content">
      <div class="item">
        <div class="num">{{ stats.total }}</div>
        <div class="label">总任务</div>
      </div>
      <div class="item">
        <div class="num done">{{ stats.done }}</div>
        <div class="label">已完成</div>
      </div>
      <div class="item">
        <div class="num pending">{{ stats.pending }}</div>
        <div class="label">未完成</div>
      </div>

      <el-progress
        type="circle"
        :percentage="percent"
        :width="88"
        :status="percent === 100 ? 'success' : undefined"
      />
    </div>
  </div>
</template>

<style scoped>
.stats-card {
  padding: 16px 20px;
  margin-bottom: 16px;
  background: #fff;
  border: 1px solid #ebeef5;
  border-radius: 8px;
}
.content {
  display: flex;
  align-items: center;
  gap: 48px;
}
.item {
  text-align: center;
}
.num {
  font-size: 26px;
  font-weight: 600;
  color: #303133;
}
.num.done { color: #67c23a; }
.num.pending { color: #e6a23c; }
.label {
  font-size: 13px;
  color: #909399;
  margin-top: 4px;
}
</style>