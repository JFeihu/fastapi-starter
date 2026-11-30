<template>
  <div class="login-page">
    <!-- 左侧品牌区 -->
    <div class="brand-side">
      <div class="brand-content">
        <div class="logo">
          <div class="logo-card main"></div>
          <div class="logo-card checklist">
            <span class="check-line">
              <span class="tick">✓</span>
              <i class="bar long"></i>
            </span>
            <span class="check-line">
              <span class="tick">✓</span>
              <i class="bar"></i>
            </span>
            <span class="check-line">
              <span class="tick dim"></span>
              <i class="bar short"></i>
            </span>
          </div>
          <div class="logo-card plain">
            <i class="bar long"></i>
            <i class="bar"></i>
            <span class="pill-row">
              <i class="pill"></i>
              <i class="pill"></i>
            </span>
          </div>
        </div>

        <h2 class="brand-title">TaskFlow 任务管理系统</h2>
        <p class="brand-subtitle">统一管理项目、团队与待办事项</p>

        <div class="feature-tags">
          <span class="tag"><i class="dot">🗂️</i>项目看板</span>
          <span class="tag"><i class="dot">📋</i>任务追踪</span>
          <span class="tag"><i class="dot">👥</i>团队协作</span>
        </div>
      </div>
    </div>

    <!-- 右侧登录卡片 -->
    <div class="form-side">
      <div class="login-card">
        <h2 class="welcome">欢迎登录</h2>
        <p class="welcome-sub">请输入您的账号信息继续</p>

        <el-form
          ref="formRef"
          :model="form"
          :rules="rules"
          label-position="top"
          size="large"
          @submit.prevent="handleLogin"
        >
          <el-form-item label="账号" prop="username">
            <el-input v-model="form.username" placeholder="请输入账号" />
          </el-form-item>

          <el-form-item label="密码" prop="password">
            <el-input
              v-model="form.password"
              type="password"
              placeholder="请输入密码"
              show-password
            />
          </el-form-item>

          <div class="form-row">
            <el-checkbox v-model="form.remember">记住我</el-checkbox>
            <el-link type="info" :underline="false" class="forgot" @click="goForgot">
              忘记密码？
            </el-link>
          </div>

          <el-form-item class="btn-item">
            <el-button
              type="primary"
              class="login-btn"
              :loading="submitting"
              native-type="submit"
            >
              登录
            </el-button>
          </el-form-item>
        </el-form>

        <p class="terms">登录即表示同意服务条款与隐私政策</p>
      </div>
    </div>

    <footer class="copyright">© 2026 TaskFlow</footer>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import { useAuthStore } from '../stores/auth'
import { useRouter } from 'vue-router'

const authStore = useAuthStore()
const router = useRouter()

const formRef = ref(null)
const submitting = ref(false)

const form = reactive({
  username: '',
  password: '',
  remember: false
})

const rules = reactive({
  username: [
    { required: true, message: '请输入账号', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码至少6位', trigger: 'blur' }
  ]
})

const handleLogin = async () => {
  const ok = await formRef.value.validate().catch(() => false)
  if (!ok) return
  submitting.value = true
  try {
    await authStore.login(form.username, form.password)
    await router.push('/todos')
  } catch (err) {
    const msg = err.response?.data?.message || '登录失败，请检查账号密码'
    ElMessage.error(msg)
  } finally {
    submitting.value = false
  }
}

const goForgot = () => {
  // TODO: 跳转忘记密码页
  router.push('/forgot-password')
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  background: #eef0f4;
  font-family: -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif;
  color: #1f2430;
}

/* ===== 左侧品牌区 ===== */
.brand-side {
  flex: 1.1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 48px;
}

.brand-content { max-width: 560px; }

/* Logo 组合（纯 CSS） */
.logo {
  position: relative;
  width: 190px;
  height: 130px;
  margin-bottom: 40px;
}
.logo-card {
  position: absolute;
  border-radius: 10px;
  background: #fff;
  box-shadow: 0 6px 16px rgba(60, 80, 120, 0.08);
}
.logo-card.main {
  width: 90px;
  height: 58px;
  left: 0;
  bottom: 8px;
  background: linear-gradient(135deg, #2f6df6, #22c1a3);
}
.logo-card.main::before,
.logo-card.main::after {
  content: "";
  position: absolute;
  left: 14px;
  height: 7px;
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.75);
}
.logo-card.main::before { top: 16px; width: 60px; }
.logo-card.main::after  { top: 32px; width: 42px; }

.logo-card.checklist {
  width: 86px;
  height: 62px;
  left: 86px;
  top: 0;
  padding: 12px 12px 0;
  display: flex;
  flex-direction: column;
  gap: 9px;
}
.check-line { display: flex; align-items: center; gap: 7px; }
.tick {
  width: 13px;
  height: 13px;
  border-radius: 50%;
  background: #22c1a3;
  color: #fff;
  font-size: 9px;
  line-height: 13px;
  text-align: center;
}
.tick.dim { background: #d8dee9; }
.bar { display: inline-block; height: 6px; border-radius: 3px; background: #22c1a3; width: 34px; }
.bar.long { width: 44px; }
.bar.short { width: 26px; background: #a9b4c6; }

.logo-card.plain {
  width: 96px;
  height: 62px;
  left: 150px;
  top: 44px;
  padding: 13px 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.pill-row { display: flex; gap: 8px; }
.pill { width: 30px; height: 8px; border-radius: 4px; background: #d8f5ee; }
.pill:last-child { background: #22c1a3; }

.brand-title {
  font-size: 44px;
  font-weight: 800;
  margin: 0 0 18px;
  letter-spacing: 1px;
}
.brand-subtitle {
  font-size: 22px;
  color: #3a4254;
  margin: 0 0 30px;
}

.feature-tags { display: flex; gap: 14px; }
.tag {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 9px 16px;
  border-radius: 999px;
  font-size: 14px;
  color: #3a4254;
}
.tag:nth-child(1) { background: #e7f0fe; }
.tag:nth-child(2) { background: #e2f7f2; }
.tag:nth-child(3) { background: #eef1f6; }
.dot { font-style: normal; font-size: 14px; }

/* ===== 右侧登录卡片 ===== */
.form-side {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 48px 80px 48px 20px;
}

.login-card {
  width: 100%;
  max-width: 380px;
  background: #fff;
  border-radius: 18px;
  box-shadow: 0 20px 50px rgba(40, 60, 100, 0.10);
  padding: 44px 44px 36px;
}

.welcome { font-size: 26px; font-weight: 700; margin: 0 0 8px; }
.welcome-sub { font-size: 14px; color: #6b7484; margin: 0 0 32px; }

/* 覆盖 Element Plus 表单样式，贴近截图 */
.login-card :deep(.el-form-item__label) {
  font-weight: 600;
  color: #1f2430;
  padding-bottom: 6px;
}
.login-card :deep(.el-input__wrapper) {
  background: #f4f6f9;
  box-shadow: 0 0 0 1px #e3e7ee inset;
  border-radius: 10px;
  padding: 0 14px;
  min-height: 46px;
}
.login-card :deep(.el-input__wrapper.is-focus) {
  background: #fff;
  box-shadow: 0 0 0 1px #2f6df6 inset, 0 0 0 3px rgba(47, 109, 246, 0.12);
}

.form-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: -6px 0 24px;
}
.forgot { font-size: 14px; }

/* 深色圆角登录按钮 */
.login-btn {
  width: 100%;
  height: 50px;
  border: none;
  border-radius: 999px;
  background: #1f2a44;
  font-size: 16px;
  font-weight: 600;
}
.login-btn:hover,
.login-btn:focus {
  background: #2a3a5e;
}
.login-btn:active { background: #17203a; }

.btn-item { margin-bottom: 0; }

.terms {
  text-align: center;
  font-size: 13px;
  color: #6b7484;
  margin: 22px 0 0;
}

.copyright {
  position: fixed;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  font-size: 13px;
  color: #6b7484;
}

/* 窄屏适配 */
@media (max-width: 900px) {
  .login-page { flex-direction: column; }
  .brand-side { padding: 48px 24px 24px; }
  .brand-title { font-size: 32px; }
  .brand-subtitle { font-size: 17px; }
  .form-side { padding: 24px; }
  .copyright { position: static; transform: none; text-align: center; padding-bottom: 24px; }
}
</style>