<template>
  <div class="register-page min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 flex items-center justify-center py-12 px-4">
    <div class="max-w-md w-full">
      <!-- 品牌Logo -->
      <div class="text-center mb-8">
        <div class="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-pink-500 to-purple-600 rounded-full mb-4">
          <el-icon size="32" class="text-white">
            <Star />
          </el-icon>
        </div>
        <h1 class="text-3xl font-bold text-gray-800 mb-2">永恒花语</h1>
        <p class="text-gray-600">创建您的账户</p>
      </div>

      <!-- 注册表单 -->
      <div class="bg-white rounded-2xl shadow-xl p-8">
        <div class="mb-6">
          <h2 class="text-2xl font-bold text-gray-800 text-center mb-2">欢迎加入</h2>
          <p class="text-gray-600 text-center">创建账户，开启您的永生花之旅</p>
        </div>

        <el-form 
          ref="registerFormRef" 
          :model="registerForm" 
          :rules="registerRules" 
          @submit.prevent="handleRegister"
        >
          <!-- 用户名 -->
          <el-form-item prop="username">
            <el-input 
              v-model="registerForm.username" 
              size="large"
              placeholder="请输入用户名"
              :prefix-icon="User"
              clearable
            />
          </el-form-item>

          <!-- 手机号 -->
          <el-form-item prop="phone">
            <el-input 
              v-model="registerForm.phone" 
              size="large"
              placeholder="请输入手机号"
              :prefix-icon="Iphone"
              clearable
            />
          </el-form-item>

          <!-- 邮箱 -->
          <el-form-item prop="email">
            <el-input 
              v-model="registerForm.email" 
              size="large"
              placeholder="请输入邮箱地址"
              :prefix-icon="Message"
              clearable
            />
          </el-form-item>

          <!-- 验证码 -->
          <el-form-item prop="verificationCode">
            <div class="flex space-x-2 w-full">
              <el-input 
                v-model="registerForm.verificationCode" 
                size="large"
                placeholder="请输入验证码"
                :prefix-icon="Key"
                clearable
                class="flex-1"
              />
              <el-button 
                size="large" 
                :disabled="!canSendCode || countdown > 0"
                @click="sendVerificationCode"
                :loading="isSendingCode"
                class="px-6"
              >
                {{ countdown > 0 ? `${countdown}s` : '发送验证码' }}
              </el-button>
            </div>
          </el-form-item>

          <!-- 密码 -->
          <el-form-item prop="password">
            <el-input 
              v-model="registerForm.password" 
              type="password"
              size="large"
              placeholder="请输入密码"
              :prefix-icon="Lock"
              show-password
              clearable
            />
          </el-form-item>

          <!-- 确认密码 -->
          <el-form-item prop="confirmPassword">
            <el-input 
              v-model="registerForm.confirmPassword" 
              type="password"
              size="large"
              placeholder="请确认密码"
              :prefix-icon="Lock"
              show-password
              clearable
              @keyup.enter="handleRegister"
            />
          </el-form-item>

          <!-- 服务条款 -->
          <el-form-item prop="agreeTerms">
            <el-checkbox v-model="registerForm.agreeTerms">
              我已阅读并同意
              <el-button type="text" class="text-pink-500 hover:text-pink-600 p-0">
                《用户服务协议》
              </el-button>
              和
              <el-button type="text" class="text-pink-500 hover:text-pink-600 p-0">
                《隐私政策》
              </el-button>
            </el-checkbox>
          </el-form-item>

          <!-- 注册按钮 -->
          <el-form-item>
            <el-button 
              type="primary" 
              size="large" 
              class="w-full bg-gradient-to-r from-pink-500 to-purple-600 border-0 h-12"
              :loading="isLoading"
              @click="handleRegister"
            >
              注册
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

        <!-- 第三方注册 -->
        <div class="space-y-3">
          <el-button 
            size="large" 
            class="w-full border-gray-200 hover:border-green-400 hover:text-green-600"
            @click="registerWithWechat"
          >
            <el-icon class="mr-2">
              <ChatDotRound />
            </el-icon>
            微信注册
          </el-button>
          
          <el-button 
            size="large" 
            class="w-full border-gray-200 hover:border-blue-400 hover:text-blue-600"
            @click="registerWithQQ"
          >
            <el-icon class="mr-2">
              <ChatRound />
            </el-icon>
            QQ注册
          </el-button>
        </div>

        <!-- 登录链接 -->
        <div class="text-center mt-6">
          <span class="text-gray-600">已有账户？</span>
          <el-button 
            type="text" 
            class="text-pink-500 hover:text-pink-600 font-medium"
            @click="$router.push('/login')"
          >
            立即登录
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
          跳过注册，快速体验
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
import { ref, reactive, computed, onUnmounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { User, Lock, Star, ChatDotRound, ChatRound, Iphone, Message, Key } from '@element-plus/icons-vue'
import { useUserStore } from '@/stores/user'
import type { RegisterForm } from '@/types'

// 使用stores和路由
const userStore = useUserStore()
const router = useRouter()
const route = useRoute()

// 响应式数据
const registerFormRef = ref()
const isLoading = ref(false)
const isSendingCode = ref(false)
const countdown = ref(0)
let countdownTimer: NodeJS.Timeout | null = null

// 注册表单
const registerForm = reactive<RegisterForm>({
  username: '',
  phone: '',
  email: '',
  verificationCode: '',
  password: '',
  confirmPassword: '',
  agreeTerms: false
})

// 是否可以发送验证码
const canSendCode = computed(() => {
  const phoneRegex = /^1[3-9]\d{9}$/
  return phoneRegex.test(registerForm.phone)
})

// 表单验证规则
const registerRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 2, max: 20, message: '用户名长度在2到20个字符', trigger: 'blur' },
    {
      pattern: /^[a-zA-Z0-9\u4e00-\u9fa5_-]+$/,
      message: '用户名只能包含字母、数字、中文、下划线和横线',
      trigger: 'blur'
    }
  ],
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    {
      pattern: /^1[3-9]\d{9}$/,
      message: '请输入正确的手机号格式',
      trigger: 'blur'
    }
  ],
  email: [
    { required: true, message: '请输入邮箱地址', trigger: 'blur' },
    {
      type: 'email',
      message: '请输入正确的邮箱格式',
      trigger: 'blur'
    }
  ],
  verificationCode: [
    { required: true, message: '请输入验证码', trigger: 'blur' },
    {
      pattern: /^\d{6}$/,
      message: '验证码为6位数字',
      trigger: 'blur'
    }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度在6到20个字符', trigger: 'blur' },
    {
      pattern: /^(?=.*[a-zA-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{6,}$/,
      message: '密码必须包含字母和数字',
      trigger: 'blur'
    }
  ],
  confirmPassword: [
    { required: true, message: '请确认密码', trigger: 'blur' },
    {
      validator: (rule: any, value: string, callback: Function) => {
        if (value !== registerForm.password) {
          callback(new Error('两次输入的密码不一致'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ],
  agreeTerms: [
    {
      validator: (rule: any, value: boolean, callback: Function) => {
        if (!value) {
          callback(new Error('请阅读并同意服务条款'))
        } else {
          callback()
        }
      },
      trigger: 'change'
    }
  ]
}

/**
 * 发送验证码
 */
const sendVerificationCode = async () => {
  if (!canSendCode.value) {
    ElMessage.warning('请输入正确的手机号')
    return
  }
  
  isSendingCode.value = true
  
  try {
    // TODO: 调用发送验证码API
    // 模拟发送验证码
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    ElMessage.success('验证码已发送')
    
    // 开始倒计时
    countdown.value = 60
    countdownTimer = setInterval(() => {
      countdown.value--
      if (countdown.value <= 0) {
        clearInterval(countdownTimer!)
        countdownTimer = null
      }
    }, 1000)
  } catch (error) {
    ElMessage.error('验证码发送失败')
  } finally {
    isSendingCode.value = false
  }
}

/**
 * 处理注册
 */
const handleRegister = async () => {
  try {
    await registerFormRef.value.validate()
    
    isLoading.value = true
    
    const result = await userStore.register({
      username: registerForm.username,
      phone: registerForm.phone,
      email: registerForm.email,
      verificationCode: registerForm.verificationCode,
      password: registerForm.password,
      confirmPassword: registerForm.confirmPassword
    })
    
    if (result.success) {
      ElMessage.success('注册成功，欢迎加入永恒花语！')
      
      // 获取重定向地址
      const redirect = route.query.redirect as string || '/'
      
      // 跳转到目标页面
      router.push(redirect)
    } else {
      ElMessage.error(result.message || '注册失败')
    }
  } catch (error) {
    // 表单验证失败或其他错误
    console.error('注册错误:', error)
  } finally {
    isLoading.value = false
  }
}

/**
 * 微信注册
 */
const registerWithWechat = () => {
  ElMessage.info('微信注册功能开发中...')
  // TODO: 实现微信注册
}

/**
 * QQ注册
 */
const registerWithQQ = () => {
  ElMessage.info('QQ注册功能开发中...')
  // TODO: 实现QQ注册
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

// 组件卸载时清理定时器
onUnmounted(() => {
  if (countdownTimer) {
    clearInterval(countdownTimer)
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
  .register-page {
    @apply px-2;
  }
  
  .bg-white {
    @apply p-6;
  }
}
</style>