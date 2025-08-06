<template>
  <!-- 导航栏 -->
  <nav class="navbar bg-white shadow-sm sticky top-0 z-50">
    <div class="container mx-auto px-4 py-3">
      <div class="flex items-center justify-between">
        <!-- Logo -->
        <div class="flex items-center space-x-2">
          <div class="w-10 h-10 bg-gradient-to-r from-pink-500 to-purple-600 rounded-full flex items-center justify-center">
            <span class="text-white font-bold text-lg">EF</span>
          </div>
          <span class="text-xl font-bold text-gray-800">永生花坊</span>
        </div>
        
        <!-- 导航菜单 -->
        <div class="hidden md:flex items-center space-x-8">
          <router-link to="/" class="nav-link">首页</router-link>
          <router-link to="/products" class="nav-link">产品展示</router-link>
          <router-link to="/customize" class="nav-link">定制服务</router-link>
          <router-link to="/about" class="nav-link">关于我们</router-link>
        </div>
        
        <!-- 用户操作 -->
        <div class="flex items-center space-x-4">
          <el-badge :value="cartItemCount" :hidden="cartItemCount === 0">
            <el-button 
              type="text" 
              @click="$router.push('/cart')"
              class="text-gray-600 hover:text-pink-500"
            >
              <el-icon size="20"><ShoppingCart /></el-icon>
            </el-button>
          </el-badge>
          
          <div v-if="isAuthenticated" class="flex items-center space-x-2">
            <el-dropdown>
              <el-button type="text" class="text-gray-600">
                <el-icon><User /></el-icon>
                <span class="ml-1">{{ user?.username }}</span>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item @click="$router.push('/user')">个人中心</el-dropdown-item>
                  <el-dropdown-item @click="$router.push('/orders')">我的订单</el-dropdown-item>
                  <el-dropdown-item divided @click="handleLogout">退出登录</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
          
          <div v-else class="flex items-center space-x-2">
            <el-button type="text" @click="$router.push('/login')">登录</el-button>
            <el-button type="primary" size="small" @click="$router.push('/register')">注册</el-button>
          </div>
        </div>
      </div>
    </div>
  </nav>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/stores/user'
import { useCartStore } from '@/stores/cart'
import { ShoppingCart, User } from '@element-plus/icons-vue'

// 使用stores
const userStore = useUserStore()
const cartStore = useCartStore()

// 计算属性
const user = computed(() => userStore.user)
const isAuthenticated = computed(() => userStore.isAuthenticated)
const cartItemCount = computed(() => cartStore.itemCount)

/**
 * 用户登出
 */
const handleLogout = async () => {
  try {
    await userStore.logout()
    ElMessage.success('已退出登录')
  } catch (error) {
    ElMessage.error('退出登录失败')
  }
}
</script>

<style scoped>
.nav-link {
  @apply text-gray-600 hover:text-pink-500 font-medium transition-colors duration-200;
}

.nav-link.router-link-active {
  @apply text-pink-500;
}
</style>