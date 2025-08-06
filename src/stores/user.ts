/**
 * 用户状态管理
 * 管理用户登录状态、用户信息等
 */
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { User, LoginForm, RegisterForm } from '@/types'

export const useUserStore = defineStore('user', () => {
  // 状态
  const user = ref<User | null>(null)
  const token = ref<string | null>(localStorage.getItem('token'))
  const isLoading = ref(false)

  // 计算属性
  const isAuthenticated = computed(() => !!token.value && !!user.value)
  const isAdmin = computed(() => user.value?.userType === 'ADMIN')
  const isVip = computed(() => user.value?.userType === 'VIP')

  /**
   * 用户登录
   * @param loginForm 登录表单数据
   */
  const login = async (loginForm: LoginForm) => {
    isLoading.value = true
    try {
      // TODO: 调用登录API
      // const response = await authApi.login(loginForm)
      // token.value = response.data.token
      // user.value = response.data.userInfo
      
      // 模拟登录成功
      token.value = 'mock-token-' + Date.now()
      user.value = {
        id: 1,
        username: loginForm.username,
        email: loginForm.username,
        userType: 'NORMAL',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
      
      // 保存token到localStorage
      localStorage.setItem('token', token.value)
      
      return { success: true }
    } catch (error) {
      console.error('登录失败:', error)
      return { success: false, message: '登录失败，请检查用户名和密码' }
    } finally {
      isLoading.value = false
    }
  }

  /**
   * 用户注册
   * @param registerForm 注册表单数据
   */
  const register = async (registerForm: RegisterForm) => {
    isLoading.value = true
    try {
      // TODO: 调用注册API
      // const response = await authApi.register(registerForm)
      
      // 模拟注册成功
      return { success: true, message: '注册成功，请登录' }
    } catch (error) {
      console.error('注册失败:', error)
      return { success: false, message: '注册失败，请稍后重试' }
    } finally {
      isLoading.value = false
    }
  }

  /**
   * 用户登出
   */
  const logout = () => {
    user.value = null
    token.value = null
    localStorage.removeItem('token')
  }

  /**
   * 获取用户信息
   */
  const fetchUserInfo = async () => {
    if (!token.value) return
    
    try {
      // TODO: 调用获取用户信息API
      // const response = await userApi.getUserInfo()
      // user.value = response.data
    } catch (error) {
      console.error('获取用户信息失败:', error)
      // 如果token无效，清除登录状态
      logout()
    }
  }

  /**
   * 更新用户信息
   * @param updateData 更新的用户数据
   */
  const updateUserInfo = async (updateData: Partial<User>) => {
    try {
      // TODO: 调用更新用户信息API
      // const response = await userApi.updateUserInfo(updateData)
      // user.value = response.data
      
      // 模拟更新成功
      if (user.value) {
        user.value = { ...user.value, ...updateData }
      }
      
      return { success: true, message: '用户信息更新成功' }
    } catch (error) {
      console.error('更新用户信息失败:', error)
      return { success: false, message: '更新失败，请稍后重试' }
    }
  }

  // 初始化时检查token
  if (token.value) {
    fetchUserInfo()
  }

  return {
    // 状态
    user,
    token,
    isLoading,
    // 计算属性
    isAuthenticated,
    isAdmin,
    isVip,
    // 方法
    login,
    register,
    logout,
    fetchUserInfo,
    updateUserInfo
  }
})