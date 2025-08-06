<template>
  <div class="product-detail-page">
    <!-- 导航栏 -->
    <Header />
    
    <div v-loading="isLoading" class="min-h-screen">
      <div v-if="product" class="container mx-auto px-4 py-8">
        <!-- 面包屑导航 -->
        <el-breadcrumb separator="/" class="mb-6">
          <el-breadcrumb-item :to="{ path: '/' }">首页</el-breadcrumb-item>
          <el-breadcrumb-item :to="{ path: '/products' }">产品展示</el-breadcrumb-item>
          <el-breadcrumb-item>{{ product.name }}</el-breadcrumb-item>
        </el-breadcrumb>
        
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <!-- 产品图片区域 -->
          <div class="product-images">
            <!-- 主图 -->
            <div class="main-image mb-4">
              <div class="relative overflow-hidden rounded-xl shadow-lg">
                <img 
                  :src="currentImage" 
                  :alt="product.name" 
                  class="w-full h-96 lg:h-[500px] object-cover"
                />
                <div class="absolute top-4 left-4">
                  <span 
                    v-if="product.status === 'ACTIVE'" 
                    class="bg-green-500 text-white px-3 py-1 rounded-full text-sm font-medium"
                  >
                    现货
                  </span>
                  <span 
                    v-else-if="product.status === 'OUT_OF_STOCK'" 
                    class="bg-red-500 text-white px-3 py-1 rounded-full text-sm font-medium"
                  >
                    缺货
                  </span>
                </div>
                <div class="absolute top-4 right-4">
                  <el-button 
                    type="primary" 
                    circle
                    @click="toggleFavorite"
                    class="bg-white/80 hover:bg-white text-pink-500 border-0"
                  >
                    <el-icon><Heart /></el-icon>
                  </el-button>
                </div>
              </div>
            </div>
            
            <!-- 缩略图 -->
            <div class="thumbnail-images">
              <div class="grid grid-cols-4 gap-2">
                <div 
                  v-for="(image, index) in productImages" 
                  :key="index"
                  class="thumbnail cursor-pointer rounded-lg overflow-hidden border-2 transition-all duration-200"
                  :class="{
                    'border-pink-500': currentImage === image,
                    'border-gray-200 hover:border-gray-300': currentImage !== image
                  }"
                  @click="currentImage = image"
                >
                  <img 
                    :src="image" 
                    :alt="`${product.name} ${index + 1}`" 
                    class="w-full h-20 object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
          
          <!-- 产品信息区域 -->
          <div class="product-info">
            <div class="mb-6">
              <h1 class="text-3xl font-bold text-gray-800 mb-2">{{ product.name }}</h1>
              <p class="text-gray-600 leading-relaxed">{{ product.description }}</p>
            </div>
            
            <!-- 价格信息 -->
            <div class="price-section mb-6 p-4 bg-pink-50 rounded-lg">
              <div class="flex items-baseline space-x-2 mb-2">
                <span class="text-3xl font-bold text-pink-500">¥{{ product.price }}</span>
                <span class="text-sm text-gray-500">起</span>
              </div>
              <div class="text-sm text-gray-600">
                <span>库存：{{ product.stockQuantity }} 件</span>
                <span class="ml-4">已售：{{ soldCount }} 件</span>
              </div>
            </div>
            
            <!-- 规格选择 -->
            <div class="specifications mb-6">
              <h3 class="text-lg font-semibold text-gray-800 mb-4">选择规格</h3>
              
              <!-- 尺寸选择 -->
              <div class="spec-group mb-4">
                <h4 class="font-medium text-gray-700 mb-2">尺寸</h4>
                <div class="grid grid-cols-2 gap-2">
                  <div 
                    v-for="size in availableSizes" 
                    :key="size.id"
                    class="spec-option cursor-pointer p-3 border rounded-lg text-center transition-all duration-200"
                    :class="{
                      'border-pink-500 bg-pink-50 text-pink-600': selectedSize?.id === size.id,
                      'border-gray-200 hover:border-gray-300': selectedSize?.id !== size.id
                    }"
                    @click="selectedSize = size"
                  >
                    <div class="font-medium">{{ size.name }}</div>
                    <div class="text-sm text-gray-500">{{ size.dimensions }}</div>
                    <div class="text-sm font-medium text-pink-500">+¥{{ size.price }}</div>
                  </div>
                </div>
              </div>
              
              <!-- 包装选择 -->
              <div class="spec-group mb-4">
                <h4 class="font-medium text-gray-700 mb-2">包装</h4>
                <div class="grid grid-cols-1 gap-2">
                  <div 
                    v-for="packaging in availablePackagings" 
                    :key="packaging.id"
                    class="spec-option cursor-pointer p-3 border rounded-lg flex items-center justify-between transition-all duration-200"
                    :class="{
                      'border-pink-500 bg-pink-50': selectedPackaging?.id === packaging.id,
                      'border-gray-200 hover:border-gray-300': selectedPackaging?.id !== packaging.id
                    }"
                    @click="selectedPackaging = packaging"
                  >
                    <div class="flex items-center space-x-3">
                      <img 
                        :src="packaging.imageUrl" 
                        :alt="packaging.name" 
                        class="w-12 h-12 object-cover rounded"
                      />
                      <div>
                        <div class="font-medium">{{ packaging.name }}</div>
                        <div class="text-sm text-gray-500">{{ packaging.description }}</div>
                      </div>
                    </div>
                    <div class="text-sm font-medium text-pink-500">+¥{{ packaging.price }}</div>
                  </div>
                </div>
              </div>
            </div>
            
            <!-- 数量选择 -->
            <div class="quantity-section mb-6">
              <h4 class="font-medium text-gray-700 mb-2">数量</h4>
              <div class="flex items-center space-x-4">
                <el-input-number 
                  v-model="quantity" 
                  :min="1" 
                  :max="product.stockQuantity"
                  size="large"
                  class="w-32"
                />
                <span class="text-sm text-gray-500">最多可购买 {{ product.stockQuantity }} 件</span>
              </div>
            </div>
            
            <!-- 总价显示 -->
            <div class="total-price mb-6 p-4 bg-gray-50 rounded-lg">
              <div class="flex items-center justify-between">
                <span class="text-lg font-medium text-gray-700">总价：</span>
                <span class="text-2xl font-bold text-pink-500">¥{{ totalPrice }}</span>
              </div>
            </div>
            
            <!-- 操作按钮 -->
            <div class="action-buttons space-y-3">
              <el-button 
                type="primary" 
                size="large" 
                @click="addToCart"
                :loading="isAddingToCart"
                :disabled="!canAddToCart"
                class="w-full h-12 text-lg bg-gradient-to-r from-pink-500 to-purple-600 border-0"
              >
                {{ product.status === 'ACTIVE' ? '加入购物车' : '暂时缺货' }}
              </el-button>
              
              <el-button 
                size="large" 
                @click="goToCustomize"
                class="w-full h-12 text-lg"
              >
                定制此款
              </el-button>
              
              <div class="grid grid-cols-2 gap-3">
                <el-button 
                  @click="buyNow"
                  :disabled="!canAddToCart"
                  class="h-10"
                >
                  立即购买
                </el-button>
                <el-button 
                  @click="contactService"
                  class="h-10"
                >
                  联系客服
                </el-button>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 产品详情标签页 -->
        <div class="product-tabs mt-16">
          <el-tabs v-model="activeTab" class="custom-tabs">
            <el-tab-pane label="产品详情" name="details">
              <div class="prose max-w-none">
                <h3 class="text-xl font-semibold mb-4">产品介绍</h3>
                <p class="text-gray-600 leading-relaxed mb-6">
                  {{ product.description }}
                </p>
                
                <h4 class="text-lg font-semibold mb-3">产品特点</h4>
                <ul class="list-disc list-inside space-y-2 text-gray-600 mb-6">
                  <li>采用进口优质花材，经过特殊保鲜处理</li>
                  <li>保持3-5年不凋谢，色彩持久鲜艳</li>
                  <li>无需浇水养护，适合各种环境摆放</li>
                  <li>精美包装，适合作为礼品赠送</li>
                  <li>支持个性化定制，满足不同需求</li>
                </ul>
                
                <h4 class="text-lg font-semibold mb-3">保养说明</h4>
                <ul class="list-disc list-inside space-y-2 text-gray-600">
                  <li>避免阳光直射和潮湿环境</li>
                  <li>定期用软毛刷轻轻清洁表面灰尘</li>
                  <li>不要用水冲洗或喷洒液体</li>
                  <li>保持室内温度在15-25℃之间</li>
                </ul>
              </div>
            </el-tab-pane>
            
            <el-tab-pane label="规格参数" name="specifications">
              <div class="specifications-table">
                <table class="w-full border-collapse">
                  <tbody>
                    <tr class="border-b">
                      <td class="py-3 px-4 font-medium text-gray-700 bg-gray-50">产品名称</td>
                      <td class="py-3 px-4 text-gray-600">{{ product.name }}</td>
                    </tr>
                    <tr class="border-b">
                      <td class="py-3 px-4 font-medium text-gray-700 bg-gray-50">产品分类</td>
                      <td class="py-3 px-4 text-gray-600">{{ getCategoryName(product.categoryId) }}</td>
                    </tr>
                    <tr class="border-b">
                      <td class="py-3 px-4 font-medium text-gray-700 bg-gray-50">保质期</td>
                      <td class="py-3 px-4 text-gray-600">3-5年</td>
                    </tr>
                    <tr class="border-b">
                      <td class="py-3 px-4 font-medium text-gray-700 bg-gray-50">存储条件</td>
                      <td class="py-3 px-4 text-gray-600">常温干燥环境，避免阳光直射</td>
                    </tr>
                    <tr class="border-b">
                      <td class="py-3 px-4 font-medium text-gray-700 bg-gray-50">包装方式</td>
                      <td class="py-3 px-4 text-gray-600">精美礼盒包装</td>
                    </tr>
                    <tr>
                      <td class="py-3 px-4 font-medium text-gray-700 bg-gray-50">适用场合</td>
                      <td class="py-3 px-4 text-gray-600">生日、纪念日、节日庆典、商务礼品</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </el-tab-pane>
            
            <el-tab-pane label="用户评价" name="reviews">
              <div class="reviews-section">
                <div class="text-center py-8">
                  <el-icon size="48" class="text-gray-300 mb-4"><ChatDotRound /></el-icon>
                  <p class="text-gray-500">暂无用户评价</p>
                  <p class="text-gray-400 text-sm mt-2">购买后可以在此查看其他用户的评价</p>
                </div>
              </div>
            </el-tab-pane>
          </el-tabs>
        </div>
        
        <!-- 推荐产品 -->
        <div class="recommended-products mt-16">
          <h3 class="text-2xl font-bold text-gray-800 mb-8 text-center">相关推荐</h3>
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div 
              v-for="recommendedProduct in recommendedProducts" 
              :key="recommendedProduct.id"
              class="product-card bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300 cursor-pointer"
              @click="$router.push(`/products/${recommendedProduct.id}`)"
            >
              <img 
                :src="recommendedProduct.mainImageUrl" 
                :alt="recommendedProduct.name" 
                class="w-full h-48 object-cover"
              />
              <div class="p-4">
                <h4 class="font-semibold text-gray-800 mb-2 line-clamp-1">{{ recommendedProduct.name }}</h4>
                <p class="text-pink-500 font-bold">¥{{ recommendedProduct.price }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- 产品不存在 -->
      <div v-else-if="!isLoading" class="text-center py-16">
        <el-icon size="64" class="text-gray-300 mb-4"><Warning /></el-icon>
        <p class="text-gray-500 text-lg mb-4">产品不存在或已下架</p>
        <el-button type="primary" @click="$router.push('/products')">返回产品列表</el-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { ShoppingCart, Star } from '@element-plus/icons-vue'
import { useProductStore } from '@/stores/product'
import { useCartStore } from '@/stores/cart'
import { useUserStore } from '@/stores/user'
import { useCustomizationStore } from '@/stores/customization'
import Header from '@/components/Header.vue'
import type { Product } from '@/types'

// 使用stores和路由
const productStore = useProductStore()
const cartStore = useCartStore()
const userStore = useUserStore()
const customizationStore = useCustomizationStore()
const route = useRoute()
const router = useRouter()

// 响应式数据
const isAddingToCart = ref(false)
const currentImage = ref('')
const activeTab = ref('details')
const quantity = ref(1)
const selectedSize = ref<any>(null)
const selectedPackaging = ref<any>(null)

// 计算属性
const isLoading = computed(() => productStore.isLoading)
const product = computed(() => productStore.currentProduct)
const isAuthenticated = computed(() => userStore.isAuthenticated)
const categories = computed(() => productStore.categories)
const allProducts = computed(() => productStore.products)

// 产品图片列表
const productImages = computed(() => {
  if (!product.value) return []
  // 主图 + 其他图片（这里模拟多张图片）
  return [
    product.value.mainImageUrl,
    product.value.mainImageUrl, // 模拟其他角度图片
    product.value.mainImageUrl,
    product.value.mainImageUrl
  ]
})

// 可选尺寸
const availableSizes = computed(() => customizationStore.sizes)

// 可选包装
const availablePackagings = computed(() => customizationStore.packagings)

// 总价计算
const totalPrice = computed(() => {
  if (!product.value) return 0
  
  let price = product.value.price * quantity.value
  
  if (selectedSize.value) {
    price += selectedSize.value.price * quantity.value
  }
  
  if (selectedPackaging.value) {
    price += selectedPackaging.value.price * quantity.value
  }
  
  return price
})

// 是否可以加入购物车
const canAddToCart = computed(() => {
  return product.value?.status === 'ACTIVE' && 
         selectedSize.value && 
         selectedPackaging.value &&
         quantity.value > 0 && 
         quantity.value <= (product.value?.stockQuantity || 0)
})

// 模拟销售数量
const soldCount = computed(() => {
  return Math.floor(Math.random() * 100) + 10
})

// 推荐产品
const recommendedProducts = computed(() => {
  if (!product.value) return []
  
  return allProducts.value
    .filter(p => p.id !== product.value!.id && p.categoryId === product.value!.categoryId)
    .slice(0, 4)
})

/**
 * 获取分类名称
 * @param categoryId 分类ID
 */
const getCategoryName = (categoryId: number) => {
  const category = categories.value.find(c => c.id === categoryId)
  return category?.name || '未知分类'
}

/**
 * 添加到购物车
 */
const addToCart = async () => {
  if (!isAuthenticated.value) {
    ElMessage.warning('请先登录后再添加商品到购物车')
    router.push('/login')
    return
  }
  
  if (!canAddToCart.value) {
    ElMessage.warning('请选择完整的产品规格')
    return
  }
  
  isAddingToCart.value = true
  
  try {
    const result = await cartStore.addToCart(product.value!, quantity.value)
    
    if (result.success) {
      ElMessage.success('商品已添加到购物车')
    } else {
      ElMessage.error(result.message || '添加失败')
    }
  } catch (error) {
    ElMessage.error('添加商品失败')
  } finally {
    isAddingToCart.value = false
  }
}

/**
 * 立即购买
 */
const buyNow = async () => {
  if (!isAuthenticated.value) {
    ElMessage.warning('请先登录后再购买')
    router.push('/login')
    return
  }
  
  if (!canAddToCart.value) {
    ElMessage.warning('请选择完整的产品规格')
    return
  }
  
  // 添加到购物车后跳转到结算页面
  await addToCart()
  if (canAddToCart.value) {
    router.push('/checkout')
  }
}

/**
 * 前往定制页面
 */
const goToCustomize = () => {
  router.push({
    path: '/customize',
    query: { productId: product.value?.id }
  })
}

/**
 * 切换收藏状态
 */
const toggleFavorite = () => {
  if (!isAuthenticated.value) {
    ElMessage.warning('请先登录后再收藏商品')
    router.push('/login')
    return
  }
  
  // TODO: 实现收藏功能
  ElMessage.success('收藏功能开发中')
}

/**
 * 联系客服
 */
const contactService = () => {
  ElMessageBox.alert(
    '客服热线：400-123-4567\n在线时间：9:00-21:00\n微信客服：EternalFlower2024',
    '联系客服',
    {
      confirmButtonText: '确定',
      type: 'info'
    }
  )
}

/**
 * 初始化默认选项
 */
const initializeDefaults = () => {
  // 设置默认尺寸（选择第二个，通常是经典款）
  if (availableSizes.value.length > 1) {
    selectedSize.value = availableSizes.value[1]
  } else if (availableSizes.value.length > 0) {
    selectedSize.value = availableSizes.value[0]
  }
  
  // 设置默认包装（选择第一个）
  if (availablePackagings.value.length > 0) {
    selectedPackaging.value = availablePackagings.value[0]
  }
}

// 监听产品变化，设置当前图片
watch(product, (newProduct) => {
  if (newProduct) {
    currentImage.value = newProduct.mainImageUrl
  }
}, { immediate: true })

// 监听定制选项加载完成
watch([availableSizes, availablePackagings], () => {
  if (availableSizes.value.length > 0 && availablePackagings.value.length > 0) {
    initializeDefaults()
  }
}, { immediate: true })

// 组件挂载时初始化
onMounted(async () => {
  const productId = Number(route.params.id)
  
  if (!productId) {
    router.push('/products')
    return
  }
  
  // 并行加载数据
  await Promise.all([
    productStore.fetchProductDetail(productId),
    productStore.fetchProducts(), // 用于推荐产品
    productStore.fetchCategories(),
    customizationStore.initializeOptions()
  ])
})

// 监听路由参数变化
watch(() => route.params.id, async (newId) => {
  if (newId && route.name === 'ProductDetail') {
    const productId = Number(newId)
    await productStore.fetchProductDetail(productId)
    
    // 重置选择
    quantity.value = 1
    initializeDefaults()
    
    // 滚动到顶部
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
})
</script>

<style scoped>
.line-clamp-1 {
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.product-card {
  @apply transform hover:scale-105 transition-transform duration-300;
}

.spec-option {
  @apply hover:shadow-md;
}

.custom-tabs :deep(.el-tabs__header) {
  margin-bottom: 2rem;
}

.custom-tabs :deep(.el-tabs__nav-wrap::after) {
  background-color: #e5e7eb;
}

.custom-tabs :deep(.el-tabs__active-bar) {
  background-color: #ec4899;
}

.custom-tabs :deep(.el-tabs__item.is-active) {
  color: #ec4899;
}

.specifications-table {
  @apply border border-gray-200 rounded-lg overflow-hidden;
}

.prose {
  @apply text-gray-600 leading-relaxed;
}

.prose h3 {
  @apply text-gray-800;
}

.prose h4 {
  @apply text-gray-800;
}
</style>