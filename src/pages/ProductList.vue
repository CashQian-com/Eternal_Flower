<template>
  <div class="product-list-page">
    <!-- 导航栏 -->
    <Header />
    <!-- 页面头部 -->
    <div class="page-header bg-gradient-to-r from-pink-100 to-purple-100 py-12">
      <div class="container mx-auto px-4">
        <div class="text-center">
          <h1 class="text-4xl font-bold text-gray-800 mb-4">产品展示</h1>
          <p class="text-lg text-gray-600">精选永生花系列，每一款都是匠心之作</p>
        </div>
      </div>
    </div>

    <div class="container mx-auto px-4 py-8">
      <div class="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <!-- 侧边栏筛选 -->
        <div class="lg:col-span-1">
          <div class="bg-white rounded-lg shadow-sm p-6 sticky top-4">
            <h3 class="text-lg font-semibold text-gray-800 mb-4">筛选条件</h3>
            
            <!-- 分类筛选 -->
            <div class="mb-6">
              <h4 class="font-medium text-gray-700 mb-3">产品分类</h4>
              <div class="space-y-2">
                <label class="flex items-center">
                  <input 
                    type="radio" 
                    name="category" 
                    value="" 
                    v-model="filterForm.category"
                    @change="handleFilterChange"
                    class="mr-2"
                  >
                  <span class="text-sm text-gray-600">全部分类</span>
                </label>
                <label 
                  v-for="category in categories" 
                  :key="category.id" 
                  class="flex items-center"
                >
                  <input 
                    type="radio" 
                    name="category" 
                    :value="category.id.toString()" 
                    v-model="filterForm.category"
                    @change="handleFilterChange"
                    class="mr-2"
                  >
                  <span class="text-sm text-gray-600">{{ category.name }}</span>
                </label>
              </div>
            </div>
            
            <!-- 价格筛选 -->
            <div class="mb-6">
              <h4 class="font-medium text-gray-700 mb-3">价格区间</h4>
              <div class="space-y-3">
                <div class="flex items-center space-x-2">
                  <el-input 
                    v-model.number="filterForm.priceMin" 
                    placeholder="最低价" 
                    size="small"
                    type="number"
                    @change="handleFilterChange"
                  />
                  <span class="text-gray-500">-</span>
                  <el-input 
                    v-model.number="filterForm.priceMax" 
                    placeholder="最高价" 
                    size="small"
                    type="number"
                    @change="handleFilterChange"
                  />
                </div>
                <div class="space-y-2">
                  <label class="flex items-center">
                    <input 
                      type="radio" 
                      name="priceRange" 
                      value="0-300" 
                      @change="handlePriceRangeChange"
                      class="mr-2"
                    >
                    <span class="text-sm text-gray-600">¥0 - ¥300</span>
                  </label>
                  <label class="flex items-center">
                    <input 
                      type="radio" 
                      name="priceRange" 
                      value="300-600" 
                      @change="handlePriceRangeChange"
                      class="mr-2"
                    >
                    <span class="text-sm text-gray-600">¥300 - ¥600</span>
                  </label>
                  <label class="flex items-center">
                    <input 
                      type="radio" 
                      name="priceRange" 
                      value="600-1000" 
                      @change="handlePriceRangeChange"
                      class="mr-2"
                    >
                    <span class="text-sm text-gray-600">¥600 - ¥1000</span>
                  </label>
                  <label class="flex items-center">
                    <input 
                      type="radio" 
                      name="priceRange" 
                      value="1000+" 
                      @change="handlePriceRangeChange"
                      class="mr-2"
                    >
                    <span class="text-sm text-gray-600">¥1000以上</span>
                  </label>
                </div>
              </div>
            </div>
            
            <!-- 重置按钮 -->
            <el-button 
              type="primary" 
              size="small" 
              @click="resetFilters"
              class="w-full"
            >
              重置筛选
            </el-button>
          </div>
        </div>
        
        <!-- 主内容区 -->
        <div class="lg:col-span-3">
          <!-- 工具栏 -->
          <div class="bg-white rounded-lg shadow-sm p-4 mb-6">
            <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <!-- 搜索框 -->
              <div class="flex-1 max-w-md">
                <el-input 
                  v-model="filterForm.keyword" 
                  placeholder="搜索产品名称或描述"
                  @input="handleSearchChange"
                  clearable
                >
                  <template #prefix>
                    <el-icon><Search /></el-icon>
                  </template>
                </el-input>
              </div>
              
              <!-- 排序选择 -->
              <div class="flex items-center space-x-4">
                <span class="text-sm text-gray-600">排序：</span>
                <el-select 
                  v-model="sortValue" 
                  @change="handleSortChange"
                  size="small"
                  style="width: 150px"
                >
                  <el-option label="默认排序" value="createdAt-desc" />
                  <el-option label="价格从低到高" value="price-asc" />
                  <el-option label="价格从高到低" value="price-desc" />
                  <el-option label="名称A-Z" value="name-asc" />
                  <el-option label="名称Z-A" value="name-desc" />
                </el-select>
              </div>
            </div>
          </div>
          
          <!-- 产品网格 -->
          <div v-loading="isLoading" class="min-h-96">
            <div v-if="paginatedProducts.length > 0" class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              <div 
                v-for="product in paginatedProducts" 
                :key="product.id" 
                class="product-card bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 cursor-pointer group"
                @click="$router.push(`/products/${product.id}`)"
              >
                <div class="relative overflow-hidden">
                  <img 
                    :src="product.mainImageUrl" 
                    :alt="product.name" 
                    class="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div class="absolute top-4 left-4">
                    <span 
                      v-if="product.status === 'ACTIVE'" 
                      class="bg-green-500 text-white px-2 py-1 rounded-full text-xs"
                    >
                      现货
                    </span>
                    <span 
                      v-else-if="product.status === 'OUT_OF_STOCK'" 
                      class="bg-red-500 text-white px-2 py-1 rounded-full text-xs"
                    >
                      缺货
                    </span>
                  </div>
                  <div class="absolute top-4 right-4">
                    <el-button 
                      type="primary" 
                      size="small" 
                      circle
                      @click.stop="toggleFavorite(product.id)"
                      class="opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    >
                      <el-icon><Heart /></el-icon>
                    </el-button>
                  </div>
                </div>
                
                <div class="p-6">
                  <h3 class="text-lg font-semibold text-gray-800 mb-2 line-clamp-1">{{ product.name }}</h3>
                  <p class="text-gray-600 text-sm mb-4 line-clamp-2">{{ product.description }}</p>
                  
                  <div class="flex items-center justify-between">
                    <div class="flex flex-col">
                      <span class="text-2xl font-bold text-pink-500">¥{{ product.price }}</span>
                      <span class="text-xs text-gray-500">库存：{{ product.stockQuantity }}</span>
                    </div>
                    
                    <el-button 
                      type="primary" 
                      size="small"
                      @click.stop="addToCart(product)"
                      :loading="isAddingToCart === product.id"
                      :disabled="product.status !== 'ACTIVE'"
                    >
                      {{ product.status === 'ACTIVE' ? '加入购物车' : '暂时缺货' }}
                    </el-button>
                  </div>
                </div>
              </div>
            </div>
            
            <!-- 空状态 -->
            <div v-else-if="!isLoading" class="text-center py-16">
              <el-icon size="64" class="text-gray-300 mb-4"><Box /></el-icon>
              <p class="text-gray-500 text-lg mb-2">暂无符合条件的产品</p>
              <p class="text-gray-400 text-sm">请尝试调整筛选条件或搜索关键词</p>
            </div>
          </div>
          
          <!-- 分页 -->
          <div v-if="totalPages > 1" class="flex justify-center mt-8">
            <el-pagination 
              v-model:current-page="currentPage"
              :page-size="pageSize"
              :total="sortedProducts.length"
              :page-sizes="[12, 24, 36, 48]"
              layout="total, sizes, prev, pager, next, jumper"
              @size-change="handleSizeChange"
              @current-change="handleCurrentChange"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useProductStore } from '@/stores/product'
import { useCartStore } from '@/stores/cart'
import { useUserStore } from '@/stores/user'
import Header from '@/components/Header.vue'
import type { Product, ProductFilter, ProductSort } from '@/types'

// 使用stores和路由
const productStore = useProductStore()
const cartStore = useCartStore()
const userStore = useUserStore()
const route = useRoute()
const router = useRouter()

// 响应式数据
const isAddingToCart = ref<number | null>(null)
const filterForm = ref<ProductFilter>({})
const sortValue = ref('createdAt-desc')
const currentPage = ref(1)
const pageSize = ref(12)

// 计算属性
const isLoading = computed(() => productStore.isLoading)
const categories = computed(() => productStore.categories)
const sortedProducts = computed(() => productStore.sortedProducts)
const isAuthenticated = computed(() => userStore.isAuthenticated)

// 分页后的产品
const paginatedProducts = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return sortedProducts.value.slice(start, end)
})

// 总页数
const totalPages = computed(() => {
  return Math.ceil(sortedProducts.value.length / pageSize.value)
})

/**
 * 处理筛选条件变化
 */
const handleFilterChange = () => {
  productStore.updateFilter(filterForm.value)
  currentPage.value = 1
  updateURL()
}

/**
 * 处理价格区间选择
 * @param event 事件对象
 */
const handlePriceRangeChange = (event: Event) => {
  const target = event.target as HTMLInputElement
  const value = target.value
  
  if (value === '0-300') {
    filterForm.value.priceMin = 0
    filterForm.value.priceMax = 300
  } else if (value === '300-600') {
    filterForm.value.priceMin = 300
    filterForm.value.priceMax = 600
  } else if (value === '600-1000') {
    filterForm.value.priceMin = 600
    filterForm.value.priceMax = 1000
  } else if (value === '1000+') {
    filterForm.value.priceMin = 1000
    filterForm.value.priceMax = undefined
  }
  
  handleFilterChange()
}

/**
 * 处理搜索变化（防抖）
 */
let searchTimeout: NodeJS.Timeout
const handleSearchChange = () => {
  clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => {
    handleFilterChange()
  }, 500)
}

/**
 * 处理排序变化
 * @param value 排序值
 */
const handleSortChange = (value: string) => {
  const [field, order] = value.split('-') as [string, 'asc' | 'desc']
  productStore.updateSort({ field: field as 'price' | 'createdAt' | 'name' | 'sales', order })
  currentPage.value = 1
  updateURL()
}

/**
 * 处理页码变化
 * @param page 页码
 */
const handleCurrentChange = (page: number) => {
  currentPage.value = page
  updateURL()
  // 滚动到顶部
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

/**
 * 处理页面大小变化
 * @param size 页面大小
 */
const handleSizeChange = (size: number) => {
  pageSize.value = size
  currentPage.value = 1
  updateURL()
}

/**
 * 重置筛选条件
 */
const resetFilters = () => {
  filterForm.value = {}
  sortValue.value = 'createdAt-desc'
  currentPage.value = 1
  productStore.resetFilter()
  productStore.updateSort({ field: 'createdAt', order: 'desc' })
  updateURL()
}

/**
 * 添加商品到购物车
 * @param product 产品信息
 */
const addToCart = async (product: Product) => {
  if (!isAuthenticated.value) {
    ElMessage.warning('请先登录后再添加商品到购物车')
    router.push('/login')
    return
  }
  
  if (product.status !== 'ACTIVE') {
    ElMessage.warning('该商品暂时缺货')
    return
  }
  
  isAddingToCart.value = product.id
  
  try {
    const result = await cartStore.addToCart(product, 1)
    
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
 * 切换收藏状态
 * @param productId 产品ID
 */
const toggleFavorite = (productId: number) => {
  if (!isAuthenticated.value) {
    ElMessage.warning('请先登录后再收藏商品')
    router.push('/login')
    return
  }
  
  // TODO: 实现收藏功能
  ElMessage.success('收藏功能开发中')
}

/**
 * 更新URL参数
 */
const updateURL = () => {
  const query: Record<string, string> = {}
  
  if (filterForm.value.category) query.category = filterForm.value.category
  if (filterForm.value.keyword) query.keyword = filterForm.value.keyword
  if (filterForm.value.priceMin !== undefined) query.priceMin = filterForm.value.priceMin.toString()
  if (filterForm.value.priceMax !== undefined) query.priceMax = filterForm.value.priceMax.toString()
  if (sortValue.value !== 'createdAt-desc') query.sort = sortValue.value
  if (currentPage.value > 1) query.page = currentPage.value.toString()
  if (pageSize.value !== 12) query.size = pageSize.value.toString()
  
  router.replace({ query })
}

/**
 * 从URL参数初始化筛选条件
 */
const initFromURL = () => {
  const query = route.query
  
  if (query.category) filterForm.value.category = query.category as string
  if (query.keyword) filterForm.value.keyword = query.keyword as string
  if (query.priceMin) filterForm.value.priceMin = Number(query.priceMin)
  if (query.priceMax) filterForm.value.priceMax = Number(query.priceMax)
  if (query.sort) sortValue.value = query.sort as string
  if (query.page) currentPage.value = Number(query.page)
  if (query.size) pageSize.value = Number(query.size)
  
  // 应用筛选和排序
  if (Object.keys(filterForm.value).length > 0) {
    productStore.updateFilter(filterForm.value)
  }
  
  if (query.sort) {
    const [field, order] = (query.sort as string).split('-') as [string, 'asc' | 'desc']
    productStore.updateSort({ field: field as 'price' | 'createdAt' | 'name' | 'sales', order })
  }
}

// 组件挂载时初始化
onMounted(async () => {
  // 获取产品和分类数据
  await Promise.all([
    productStore.fetchProducts(),
    productStore.fetchCategories()
  ])
  
  // 从URL初始化筛选条件
  initFromURL()
})

// 监听路由变化
watch(() => route.query, () => {
  if (route.name === 'ProductList') {
    initFromURL()
  }
})
</script>

<style scoped>
.product-card {
  @apply transform hover:scale-105 transition-all duration-300;
}

.line-clamp-1 {
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* 自定义滚动条 */
::-webkit-scrollbar {
  width: 6px;
}

::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 3px;
}

::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 3px;
}

::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}
</style>