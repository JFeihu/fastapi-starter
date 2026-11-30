<script setup>

import { ref, reactive, computed, watch } from "vue";
import { ElMessage } from "element-plus";
import { createTodo, updateTodo} from "../api/todos.js";

const props = defineProps({
  visible: { type: Boolean, default: false},
  todo: {type: Object, default: null},
})
const emit = defineEmits(['update:visible', 'saved'])

const isEdit = computed(() => !!props.todo?.id)

function close() {
  emit('update:visible', false)
}

const formRef = ref(null)
const form = reactive({
  title: '',
  description: '',
  done: false,
})

const rules = {
  title: [
    { required: true, message: '标题不能为空', trigger: 'blur' },
    { min: 1, max: 200, message: '标题 1~200 字', trigger: 'blur' },
  ],
  description: [
    {max: 2000, message:  '描述最多 2000 字', trigger: 'blur' }
  ]
}

const submitting = ref(false)
async function submit() {
  const ok = await formRef.value.validate().catch(() => false)
  if (!ok) return
  submitting.value = true
  try{
    if (isEdit.value) {
      await updateTodo(props.todo.id, { ...form })
    }else {
      await createTodo({ ...form})
    }
    ElMessage.success(isEdit.value ? '已保存' : '已创建')
    emit('saved')
    close()
  }catch (err) {
    ElMessage.error(err.response?.data?.message || '保存失败')
  }finally {
    submitting.value = false
  }
}

watch(
  () => props.visible,
  (visible) => {
    if (!visible) return                  // 关闭时什么都不做

    if (props.todo) {
      // 编辑模式：回填
      Object.assign(form, {
        title: props.todo.title,
        description: props.todo.description ?? '',
        done: props.todo.done,
      })
    } else {
      // 新建模式：清空
      Object.assign(form, { title: '', description: '', done: false })
    }

    formRef.value?.clearValidate()        // 清掉上次的红字
  },
)

</script>

<template>
  <el-dialog
    :model-value="visible"
    @update:model-value="close"
    :title="isEdit ? '编辑任务' : '新建任务'"
    width="520px"
  >
    <el-form ref="formRef" :model="form" :rules="rules" label-width="80px">
      <el-form-item label="标题" prop="title">
        <el-input v-model="form.title" placeholder="请输入标题" maxlength="200" show-word-limit />
      </el-form-item>

      <el-form-item label="描述" prop="description">
        <el-input v-model="form.description" type="textarea" :rows="4" maxlength="2000" show-word-limit />
      </el-form-item>

      <el-form-item label="已完成">
        <el-switch v-model="form.done" />
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="close"> 取消 </el-button>
      <el-button type="primary" :loading="submitting" @click="submit"> 保存 </el-button>
    </template>
    </el-dialog>
</template>

<style scoped>

</style>