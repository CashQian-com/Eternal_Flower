<template>
  <div class="login-page min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 flex items-center justify-center py-12 px-4">
    <div class="max-w-md w-full">
      <!-- 品牌Logo -->
      <div class="text-center mb-8">
        <div class="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-pink-500 to-purple-600 rounded-full mb-4">
          <el-icon size="32" class="text-white">
            <Flower />
          </el-icon>
        </div>
        <h1 class="text-3xl font-bold text-gray-800 mb-2">永恒花语</h1>
        <p class="text-gray-600">登录您的账户</p>
      </div>

      <!-- 登录表单 -->
      <div class="bg-white rounded-2xl shadow-xl p-8">
        <div class="mb-6">
          <h2 class="text-2xl font-bold text-gray-800 text-center mb-2">欢迎回来</h2>
          <p class="text-gray-600 text-center">请登录您的账户继续购物</p>
        </div>

        <el-form 
          ref="loginFormRef" 
          :model="loginForm" 
          :rules="loginRules" 
          @submit.prevent="handleLogin"
        >
          <!-- 手机号/邮箱 -->
          <el-form-item prop="account">
            <el-input 
              v-model="loginForm.account" 
              size="large"
              placeholder="请输入手机号或邮箱"
              :prefix-icon="User"
              clearable
            />
          </el-form-item>

          <!-- 密码 -->
          <el-form-item prop="password">
            <el-input 
              v-model="loginForm.password" 
              type="password"
              size="large"
              placeholder="请输入密码"
              :prefix-icon="Lock"
              show-password
              clearable
              @keyup.enter="handleLogin"
            />
          </el-form-item>

          <!-- 记住我和忘记密码 -->
          <div class="flex items-center justify-between mb-6">
            <el-checkbox>
              记住我
            </el-checkbox>
            <el-button type="text" class="text-pink-500 hover:text-pink-600">
              忘记密码？
            </el-button>
          </div>

          <!-- 登录按钮 -->
          <el-form-item>
            <el-button 
              type="primary" 
              size="large" 
              class="w-full bg-gradient-to-r from-pink-500 to-purple-600 border-0 h-12"
              :loading="isLoading"
              @click="handleLogin"
            >
              登录
            </el-button>
          </el-form-item>
        </el-form>

        <!-- 分割线 -->
        <div class="relative my-6">
          <div class="absolute inset-0 flex items-center">
            <div class="w-full border-t border-gray-200"></div>
          </div>
          <div class="relative flex justify-center text-sm">
            <span class="px-4 bg-white text-gray-500">或者</span>
          </div>
        </div>

        <!-- 第三方登录 -->
        <div class="space-y-3">
          <el-button 
            size="large" 
            class="w-full border-gray-200 hover:border-green-400 hover:text-green-600"
            @click="loginWithWechat"
          >
            <el-icon class="mr-2">
              <ChatDotRound />
            </el-icon>
            微信登录
          </el-button>
          
          <el-button 
            size="large" 
            class="w-full border-gray-200 hover:border-blue-400 hover:text-blue-600"
            @click="loginWithQQ"
          >
            <el-icon class="mr-2">
              <ChatRound />
            </el-icon>
            QQ登录
          </el-button>
        </div>

        <!-- 注册链接 -->
        <div class="text-center mt-6">
          <span class="text-gray-600">还没有账户？</span>
          <el-button 
            type="text" 
            class="text-pink-500 hover:text-pink-600 font-medium"
            @click="$router.push('/register')"
          >
            立即注册
          </el-button>
        </div>
      </div>

      <!-- 快速体验 -->
      <div class="text-center mt-6">
        <el-button 
          type="text" 
          class="text-gray-500 hover:text-gray-700"
          @click="quickExperience"
        >
          跳过登录，快速体验
        </el-button>
      </div>
    </div>

    <!-- 背景装饰 -->
    <div class="fixed inset-0 pointer-events-none overflow-hidden">
      <div class="absolute -top-40 -right-40 w-80 h-80 bg-pink-200 rounded-full opacity-20 animate-pulse"></div>
      <div class="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-200 rounded-full opacity-20 animate-pulse" style="animation-delay: 1s;"></div>
      <div class="absolute top-1/2 left-1/4 w-20 h-20 bg-pink-300 rounded-full opacity-30 animate-bounce" style="animation-delay: 2s;"></div>
      <div class="absolute top-1/4 right-1/4 w-16 h-16 bg-purple-300 rounded-full opacity-30 animate-bounce" style="animation-delay: 3s;"></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { User, Lock, ChatDotRound, ChatRound } from '@element-plus/icons-vue'
import { useUserStore } from '@/stores/user'
import type { LoginForm } from '@/types'

// 使用stores和路由
const userStore = useUserStore()
const router = useRouter()
const route = useRoute()

// 响应式数据
const loginFormRef = ref()
const isLoading = ref(false)

// 登录表单
const loginForm = reactive<LoginForm>({
  account: '',
  password: ''
})

// 表单验证规则
const loginRules = {
  account: [
    { required: true, message: '请输入手机号或邮箱', trigger: 'blur' },
    {
      validator: (rule: any, value: string, callback: Function) => {
        const phoneRegex = /^1[3-9]\d{9}$/
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        
        if (!phoneRegex.test(value) && !emailRegex.test(value)) {
          callback(new Error('请输入正确的手机号或邮箱格式'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能少于6位', trigger: 'blur' }
  ]
}

/**
 * 处理登录
 */
const handleLogin = async () => {
  try {
    await loginFormRef.value.validate()
    
    isLoading.value = true
    
    const result = await userStore.login({
      username: loginForm.account,
      password: loginForm.password
    })
    
    if (result.success) {
      ElMessage.success('登录成功')
      
      // 获取重定向地址
      const redirect = route.query.redirect as string || '/'
      
      // 跳转到目标页面
      router.push(redirect)
    } else {
      ElMessage.error(result.message || '登录失败')
    }
  } catch (error) {
    // 表单验证失败或其他错误
    console.error('登录错误:', error)
  } finally {
    isLoading.value = false
  }
}

/**
 * 微信登录
 */
const loginWithWechat = () => {
  ElMessage.info('微信登录功能开发中...')
  // TODO: 实现微信登录
}

/**
 * QQ登录
 */
const loginWithQQ = () => {
  ElMessage.info('QQ登录功能开发中...')
  // TODO: 实现QQ登录
}

/**
 * 快速体验（游客模式）
 */
const quickExperience = () => {
  ElMessage.success('进入游客模式')
  
  // 获取重定向地址
  const redirect = route.query.redirect as string || '/'
  
  // 跳转到目标页面
  router.push(redirect)
}

// 组件挂载时检查登录状态
onMounted(() => {
  // 如果已经登录，直接跳转
  if (userStore.isAuthenticated) {
    const redirect = route.query.redirect as string || '/'
    router.push(redirect)
  }
  
  // 预填充测试账号（开发环境）
  if (process.env.NODE_ENV === 'development') {
    loginForm.account = 'test@example.com'
    loginForm.password = '123456'
  }
})
</script>

<style scoped>
/* 自定义动画 */
@keyframes float {
  0%, 100% {
    transform: translateY(0px);
  }
  50% {
    transform: translateY(-10px);
  }
}

.animate-float {
  animation: float 3s ease-in-out infinite;
}

/* 表单样式优化 */
:deep(.el-input__wrapper) {
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
}

:deep(.el-input__wrapper:hover) {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

:deep(.el-input__wrapper.is-focus) {
  box-shadow: 0 4px 12px rgba(236, 72, 153, 0.3);
}

:deep(.el-button) {
  border-radius: 12px;
  font-weight: 500;
  transition: all 0.3s ease;
}

:deep(.el-button:hover) {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.15);
}

/* 背景装饰动画 */
.animate-pulse {
  animation: pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}

.animate-bounce {
  animation: bounce 2s infinite;
}

@keyframes pulse {
  0%, 100% {
    opacity: 0.2;
    transform: scale(1);
  }
  50% {
    opacity: 0.4;
    transform: scale(1.05);
  }
}

@keyframes bounce {
  0%, 100% {
    transform: translateY(0);
    animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
  }
  50% {
    transform: translateY(-25%);
    animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
  }
}

/* 响应式调整 */
@media (max-width: 640px) {
  .login-page {
    @apply px-2;
  }
  
  .bg-white {
    @apply p-6;
  }
}
</style>