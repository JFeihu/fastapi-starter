<script setup>
  defineProps({
    done: {type: Boolean, default: false}
  })
</script>

<template>
<el-tag :type="done ? 'success' : 'info'" size="small">
  {{ done ? '已完成' : '未完成' }}
</el-tag>
</template>

<style scoped>

</style>