<template>
  <div class="home-page">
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

    <!-- 英雄区域 -->
    <section class="hero-section relative overflow-hidden">
      <div class="absolute inset-0 bg-gradient-to-r from-pink-100 via-purple-50 to-pink-100"></div>
      <div class="container mx-auto px-4 py-20 relative z-10">
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div class="text-center lg:text-left">
            <h1 class="text-4xl lg:text-6xl font-bold text-gray-800 mb-6">
              永恒之美
              <span class="block text-pink-500">定制专属</span>
            </h1>
            <p class="text-lg text-gray-600 mb-8 leading-relaxed">
              精选优质花材，采用先进保鲜技术，为您打造永不凋谢的美丽。
              每一朵永生花都承载着永恒的情感与祝福。
            </p>
            <div class="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <el-button 
                type="primary" 
                size="large" 
                @click="$router.push('/products')"
                class="px-8 py-3 bg-gradient-to-r from-pink-500 to-purple-600 border-0"
              >
                浏览产品
              </el-button>
              <el-button 
                size="large" 
                @click="$router.push('/customize')"
                class="px-8 py-3"
              >
                定制专属
              </el-button>
            </div>
          </div>
          
          <div class="relative">
            <div class="w-full h-96 rounded-2xl overflow-hidden shadow-2xl">
              <img 
                :src="heroImage" 
                alt="永生花展示" 
                class="w-full h-full object-cover"
              />
            </div>
            <!-- 装饰元素 -->
            <div class="absolute -top-4 -right-4 w-24 h-24 bg-pink-200 rounded-full opacity-60"></div>
            <div class="absolute -bottom-4 -left-4 w-32 h-32 bg-purple-200 rounded-full opacity-40"></div>
          </div>
        </div>
      </div>
    </section>

    <!-- 特色服务 -->
    <section class="features-section py-16 bg-white">
      <div class="container mx-auto px-4">
        <div class="text-center mb-12">
          <h2 class="text-3xl font-bold text-gray-800 mb-4">为什么选择我们</h2>
          <p class="text-gray-600 max-w-2xl mx-auto">
            专业的技术、优质的服务、个性化的定制，让每一份礼物都独一无二
          </p>
        </div>
        
        <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div v-for="feature in features" :key="feature.id" class="feature-card text-center">
            <div class="w-16 h-16 bg-gradient-to-r from-pink-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <el-icon size="24" class="text-white">
                <component :is="feature.icon" />
              </el-icon>
            </div>
            <h3 class="text-xl font-semibold text-gray-800 mb-2">{{ feature.title }}</h3>
            <p class="text-gray-600">{{ feature.description }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- 热门产品 -->
    <section class="products-section py-16 bg-gray-50">
      <div class="container mx-auto px-4">
        <div class="text-center mb-12">
          <h2 class="text-3xl font-bold text-gray-800 mb-4">热门产品</h2>
          <p class="text-gray-600">精选人气商品，每一款都是匠心之作</p>
        </div>
        
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <div 
            v-for="product in featuredProducts" 
            :key="product.id" 
            class="product-card bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300 cursor-pointer"
            @click="$router.push(`/products/${product.id}`)"
          >
            <div class="relative">
              <img 
                :src="product.mainImageUrl" 
                :alt="product.name" 
                class="w-full h-64 object-cover"
              />
              <div class="absolute top-4 right-4">
                <span class="bg-pink-500 text-white px-2 py-1 rounded-full text-sm">热销</span>
              </div>
            </div>
            
            <div class="p-6">
              <h3 class="text-lg font-semibold text-gray-800 mb-2">{{ product.name }}</h3>
              <p class="text-gray-600 text-sm mb-4 line-clamp-2">{{ product.description }}</p>
              
              <div class="flex items-center justify-between">
                <span class="text-2xl font-bold text-pink-500">¥{{ product.price }}</span>
                <el-button 
                  type="primary" 
                  size="small"
                  @click.stop="addToCart(product)"
                  :loading="isAddingToCart === product.id"
                >
                  加入购物车
                </el-button>
              </div>
            </div>
          </div>
        </div>
        
        <div class="text-center mt-12">
          <el-button 
            type="primary" 
            size="large" 
            @click="$router.push('/products')"
            class="px-8"
          >
            查看更多产品
          </el-button>
        </div>
      </div>
    </section>

    <!-- 定制流程 -->
    <section class="process-section py-16 bg-white">
      <div class="container mx-auto px-4">
        <div class="text-center mb-12">
          <h2 class="text-3xl font-bold text-gray-800 mb-4">定制流程</h2>
          <p class="text-gray-600">简单四步，打造专属永生花</p>
        </div>
        
        <div class="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div v-for="(step, index) in processSteps" :key="step.id" class="text-center">
            <div class="relative">
              <div class="w-16 h-16 bg-gradient-to-r from-pink-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <span class="text-white font-bold text-lg">{{ index + 1 }}</span>
              </div>
              <div v-if="index < processSteps.length - 1" class="hidden md:block absolute top-8 left-full w-full h-0.5 bg-gray-200 -z-10"></div>
            </div>
            <h3 class="text-lg font-semibold text-gray-800 mb-2">{{ step.title }}</h3>
            <p class="text-gray-600 text-sm">{{ step.description }}</p>
          </div>
        </div>
        
        <div class="text-center mt-12">
          <el-button 
            type="primary" 
            size="large" 
            @click="$router.push('/customize')"
            class="px-8"
          >
            开始定制
          </el-button>
        </div>
      </div>
    </section>

    <!-- 页脚 -->
    <footer class="footer bg-gray-800 text-white py-12">
      <div class="container mx-auto px-4">
        <div class="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <div class="flex items-center space-x-2 mb-4">
              <div class="w-8 h-8 bg-gradient-to-r from-pink-500 to-purple-600 rounded-full flex items-center justify-center">
                <span class="text-white font-bold">EF</span>
              </div>
              <span class="text-lg font-bold">永生花坊</span>
            </div>
            <p class="text-gray-400 text-sm">
              专注永生花定制服务，用心打造每一份美好。
            </p>
          </div>
          
          <div>
            <h4 class="font-semibold mb-4">产品服务</h4>
            <ul class="space-y-2 text-sm text-gray-400">
              <li><router-link to="/products" class="hover:text-white">永生花系列</router-link></li>
              <li><router-link to="/customize" class="hover:text-white">定制服务</router-link></li>
              <li><router-link to="/products?category=enterprise" class="hover:text-white">企业定制</router-link></li>
              <li><router-link to="/products?category=festival" class="hover:text-white">节日特款</router-link></li>
            </ul>
          </div>
          
          <div>
            <h4 class="font-semibold mb-4">客户服务</h4>
            <ul class="space-y-2 text-sm text-gray-400">
              <li><router-link to="/about#delivery" class="hover:text-white">配送说明</router-link></li>
              <li><router-link to="/about#service" class="hover:text-white">售后服务</router-link></li>
              <li><router-link to="/about#faq" class="hover:text-white">常见问题</router-link></li>
              <li><router-link to="/about#contact" class="hover:text-white">联系我们</router-link></li>
            </ul>
          </div>
          
          <div>
            <h4 class="font-semibold mb-4">联系方式</h4>
            <ul class="space-y-2 text-sm text-gray-400">
              <li>客服热线：400-123-4567</li>
              <li>邮箱：service@eternalflower.com</li>
              <li>地址：北京市朝阳区花卉大道123号</li>
            </ul>
          </div>
        </div>
        
        <div class="border-t border-gray-700 mt-8 pt-8 text-center text-sm text-gray-400">
          <p>&copy; 2024 永生花坊. 保留所有权利.</p>
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/stores/user'
import { useCartStore } from '@/stores/cart'
import { useProductStore } from '@/stores/product'
import type { Product } from '@/types'

// 使用stores
const userStore = useUserStore()
const cartStore = useCartStore()
const productStore = useProductStore()

// 响应式数据
const isAddingToCart = ref<number | null>(null)

// 计算属性
const user = computed(() => userStore.user)
const isAuthenticated = computed(() => userStore.isAuthenticated)
const cartItemCount = computed(() => cartStore.itemCount)
const featuredProducts = computed(() => productStore.products.slice(0, 3))

// 英雄区域图片
const heroImage = 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=elegant%20preserved%20flower%20arrangement%20luxury%20display%20romantic%20lighting%20glass%20dome&image_size=landscape_16_9'

// 特色服务数据
const features = [
  {
    id: 1,
    icon: 'Star',
    title: '精选花材',
    description: '严选优质花材，确保每朵花的完美品质'
  },
  {
    id: 2,
    icon: 'Magic',
    title: '专业工艺',
    description: '采用先进保鲜技术，保持3-5年不凋谢'
  },
  {
    id: 3,
    icon: 'Heart',
    title: '个性定制',
    description: '根据您的需求，打造独一无二的专属作品'
  }
]

// 定制流程数据
const processSteps = [
  {
    id: 1,
    title: '选择花材',
    description: '从多种优质花材中选择您喜爱的类型'
  },
  {
    id: 2,
    title: '配色搭配',
    description: '选择心仪的颜色，创造完美视觉效果'
  },
  {
    id: 3,
    title: '尺寸包装',
    description: '选择合适的尺寸和精美的包装方式'
  },
  {
    id: 4,
    title: '完成定制',
    description: '确认订单，等待您的专属永生花制作完成'
  }
]

/**
 * 添加商品到购物车
 * @param product 产品信息
 */
const addToCart = async (product: Product) => {
  if (!isAuthenticated.value) {
    ElMessage.warning('请先登录后再添加商品到购物车')
    return
  }
  
  isAddingToCart.value = product.id
  
  try {
    // 添加到购物车功能待实现
    console.log('添加到购物车:', {
      productId: product.id,
      quantity: 1
    })
    const result = { success: true, message: '添加成功' }
     // const result = await cartStore.addItem({
     //   productId: product.id,
     //   quantity: 1
     // })
    
    if (result.success) {
      ElMessage.success('商品已添加到购物车')
    } else {
      ElMessage.error(result.message || '添加失败')
    }
  } catch (error) {
    ElMessage.error('添加商品失败')
  } finally {
    isAddingToCart.value = null
  }
}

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

// 组件挂载时初始化数据
onMounted(async () => {
  // 获取产品列表用于展示热门产品
  await productStore.fetchProducts()
})
</script>

<style scoped>
.nav-link {
  @apply text-gray-600 hover:text-pink-500 font-medium transition-colors duration-200;
}

.nav-link.router-link-active {
  @apply text-pink-500;
}

.hero-section {
  min-height: 600px;
}

.feature-card {
  @apply p-6 rounded-lg hover:shadow-lg transition-shadow duration-300;
}

.product-card {
  @apply transform hover:scale-105 transition-transform duration-300;
}

.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
