<template>
  <div class="admin-dashboard">
    <!-- 顶部导航栏 -->
    <div class="admin-header bg-white shadow-sm border-b border-gray-200">
      <div class="flex items-center justify-between px-6 py-4">
        <div class="flex items-center space-x-4">
          <h1 class="text-2xl font-bold text-gray-800">永生花管理后台</h1>
          <el-tag type="success" size="small">管理员</el-tag>
        </div>
        <div class="flex items-center space-x-4">
          <el-button type="text" @click="$router.push('/')">
            <el-icon class="mr-1"><House /></el-icon>
            返回前台
          </el-button>
          <el-dropdown @command="handleUserCommand">
            <div class="flex items-center space-x-2 cursor-pointer">
              <img 
                :src="adminUser?.avatarUrl || defaultAvatar" 
                :alt="adminUser?.username" 
                class="w-8 h-8 rounded-full object-cover"
              />
              <span class="text-gray-700">{{ adminUser?.username || '管理员' }}</span>
              <el-icon><ArrowDown /></el-icon>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="profile">个人设置</el-dropdown-item>
                <el-dropdown-item command="logout" divided>退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </div>
    </div>

    <div class="admin-content flex">
      <!-- 侧边栏 -->
      <div class="admin-sidebar w-64 bg-gray-50 min-h-screen border-r border-gray-200">
        <nav class="p-4">
          <div class="space-y-2">
            <div 
              v-for="item in menuItems" 
              :key="item.key"
              class="menu-item cursor-pointer p-3 rounded-lg transition-all duration-200 hover:bg-white hover:shadow-sm"
              :class="{
                'bg-white shadow-sm border-l-4 border-blue-500 text-blue-600': activeTab === item.key,
                'text-gray-600': activeTab !== item.key
              }"
              @click="activeTab = item.key"
            >
              <div class="flex items-center space-x-3">
                <el-icon :size="18">
                  <component :is="item.icon" />
                </el-icon>
                <span class="font-medium">{{ item.label }}</span>
                <el-badge 
                  v-if="item.badge" 
                  :value="item.badge" 
                  class="ml-auto"
                />
              </div>
            </div>
          </div>
        </nav>
      </div>

      <!-- 主要内容区域 -->
      <div class="admin-main flex-1 p-6">
        <!-- 仪表板概览 -->
        <div v-show="activeTab === 'dashboard'" class="dashboard-overview">
          <h2 class="text-2xl font-bold text-gray-800 mb-6">仪表板概览</h2>
          
          <!-- 统计卡片 -->
          <div class="stats-cards grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div class="stat-card bg-white rounded-xl shadow-lg p-6 border-l-4 border-blue-500">
              <div class="flex items-center justify-between">
                <div>
                  <p class="text-sm text-gray-600 mb-1">今日订单</p>
                  <p class="text-2xl font-bold text-gray-800">{{ stats.todayOrders }}</p>
                  <p class="text-xs text-green-600 mt-1">+12% 较昨日</p>
                </div>
                <div class="stat-icon bg-blue-100 p-3 rounded-full">
                  <el-icon size="24" class="text-blue-600"><ShoppingCart /></el-icon>
                </div>
              </div>
            </div>
            
            <div class="stat-card bg-white rounded-xl shadow-lg p-6 border-l-4 border-green-500">
              <div class="flex items-center justify-between">
                <div>
                  <p class="text-sm text-gray-600 mb-1">今日销售额</p>
                  <p class="text-2xl font-bold text-gray-800">¥{{ stats.todayRevenue.toLocaleString() }}</p>
                  <p class="text-xs text-green-600 mt-1">+8% 较昨日</p>
                </div>
                <div class="stat-icon bg-green-100 p-3 rounded-full">
                  <el-icon size="24" class="text-green-600"><Money /></el-icon>
                </div>
              </div>
            </div>
            
            <div class="stat-card bg-white rounded-xl shadow-lg p-6 border-l-4 border-yellow-500">
              <div class="flex items-center justify-between">
                <div>
                  <p class="text-sm text-gray-600 mb-1">待处理订单</p>
                  <p class="text-2xl font-bold text-gray-800">{{ stats.pendingOrders }}</p>
                  <p class="text-xs text-yellow-600 mt-1">需要处理</p>
                </div>
                <div class="stat-icon bg-yellow-100 p-3 rounded-full">
                  <el-icon size="24" class="text-yellow-600"><Clock /></el-icon>
                </div>
              </div>
            </div>
            
            <div class="stat-card bg-white rounded-xl shadow-lg p-6 border-l-4 border-purple-500">
              <div class="flex items-center justify-between">
                <div>
                  <p class="text-sm text-gray-600 mb-1">商品总数</p>
                  <p class="text-2xl font-bold text-gray-800">{{ stats.totalProducts }}</p>
                  <p class="text-xs text-purple-600 mt-1">{{ stats.activeProducts }} 在售</p>
                </div>
                <div class="stat-icon bg-purple-100 p-3 rounded-full">
                  <el-icon size="24" class="text-purple-600"><Box /></el-icon>
                </div>
              </div>
            </div>
          </div>
          
          <!-- 图表区域 -->
          <div class="charts-section grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <!-- 销售趋势图 -->
            <div class="chart-card bg-white rounded-xl shadow-lg p-6">
              <h3 class="text-lg font-bold text-gray-800 mb-4">销售趋势</h3>
              <div class="chart-placeholder h-64 bg-gray-50 rounded-lg flex items-center justify-center">
                <p class="text-gray-500">销售趋势图表（待集成图表库）</p>
              </div>
            </div>
            
            <!-- 订单状态分布 -->
            <div class="chart-card bg-white rounded-xl shadow-lg p-6">
              <h3 class="text-lg font-bold text-gray-800 mb-4">订单状态分布</h3>
              <div class="chart-placeholder h-64 bg-gray-50 rounded-lg flex items-center justify-center">
                <p class="text-gray-500">订单状态饼图（待集成图表库）</p>
              </div>
            </div>
          </div>
          
          <!-- 快速操作 -->
          <div class="quick-actions bg-white rounded-xl shadow-lg p-6">
            <h3 class="text-lg font-bold text-gray-800 mb-4">快速操作</h3>
            <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
              <el-button type="primary" @click="activeTab = 'products'" class="h-16">
                <div class="text-center">
                  <el-icon size="20" class="mb-1"><Plus /></el-icon>
                  <div class="text-sm">添加商品</div>
                </div>
              </el-button>
              <el-button @click="activeTab = 'orders'" class="h-16">
                <div class="text-center">
                  <el-icon size="20" class="mb-1"><Document /></el-icon>
                  <div class="text-sm">处理订单</div>
                </div>
              </el-button>
              <el-button @click="activeTab = 'customers'" class="h-16">
                <div class="text-center">
                  <el-icon size="20" class="mb-1"><User /></el-icon>
                  <div class="text-sm">客户管理</div>
                </div>
              </el-button>
              <el-button @click="activeTab = 'analytics'" class="h-16">
                <div class="text-center">
                  <el-icon size="20" class="mb-1"><DataAnalysis /></el-icon>
                  <div class="text-sm">数据分析</div>
                </div>
              </el-button>
            </div>
          </div>
        </div>

        <!-- 商品管理 -->
        <div v-show="activeTab === 'products'" class="products-management">
          <div class="flex items-center justify-between mb-6">
            <h2 class="text-2xl font-bold text-gray-800">商品管理</h2>
            <el-button type="primary" @click="showProductDialog = true">
              <el-icon class="mr-1"><Plus /></el-icon>
              添加商品
            </el-button>
          </div>
          
          <!-- 搜索和筛选 -->
          <div class="search-filters bg-white rounded-xl shadow-lg p-6 mb-6">
            <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
              <el-input 
                v-model="productFilters.search" 
                placeholder="搜索商品名称或描述"
                clearable
              >
                <template #prefix>
                  <el-icon><Search /></el-icon>
                </template>
              </el-input>
              <el-select v-model="productFilters.category" placeholder="选择分类" clearable>
                <el-option label="全部分类" value="" />
                <el-option label="经典系列" value="classic" />
                <el-option label="定制系列" value="custom" />
                <el-option label="节日系列" value="holiday" />
              </el-select>
              <el-select v-model="productFilters.status" placeholder="商品状态" clearable>
                <el-option label="全部状态" value="" />
                <el-option label="在售" value="active" />
                <el-option label="下架" value="inactive" />
                <el-option label="缺货" value="out_of_stock" />
              </el-select>
              <el-button type="primary" @click="searchProducts">
                <el-icon class="mr-1"><Search /></el-icon>
                搜索
              </el-button>
            </div>
          </div>
          
          <!-- 商品列表 -->
          <div class="products-table bg-white rounded-xl shadow-lg">
            <el-table 
              v-loading="isLoadingProducts"
              :data="paginatedProducts" 
              stripe 
              style="width: 100%"
              @selection-change="handleProductSelection"
            >
              <el-table-column type="selection" width="55" />
              <el-table-column label="商品图片" width="100">
                <template #default="{ row }">
                  <img 
                    :src="row.image" 
                    :alt="row.name" 
                    class="w-16 h-16 object-cover rounded-lg"
                  />
                </template>
              </el-table-column>
              <el-table-column prop="name" label="商品名称" min-width="200" />
              <el-table-column prop="category" label="分类" width="120">
                <template #default="{ row }">
                  <el-tag size="small">{{ getCategoryText(row.category) }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="price" label="价格" width="100">
                <template #default="{ row }">
                  ¥{{ row.price }}
                </template>
              </el-table-column>
              <el-table-column prop="stock" label="库存" width="80" />
              <el-table-column prop="sales" label="销量" width="80" />
              <el-table-column prop="status" label="状态" width="100">
                <template #default="{ row }">
                  <el-tag 
                    :type="getProductStatusType(row.status)" 
                    size="small"
                  >
                    {{ getProductStatusText(row.status) }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="createdAt" label="创建时间" width="150">
                <template #default="{ row }">
                  {{ formatDate(row.createdAt) }}
                </template>
              </el-table-column>
              <el-table-column label="操作" width="200" fixed="right">
                <template #default="{ row }">
                  <el-button type="text" size="small" @click="editProduct(row)">
                    编辑
                  </el-button>
                  <el-button 
                    type="text" 
                    size="small" 
                    @click="toggleProductStatus(row)"
                  >
                    {{ row.status === 'active' ? '下架' : '上架' }}
                  </el-button>
                  <el-button 
                    type="text" 
                    size="small" 
                    @click="deleteProduct(row.id)"
                    class="text-red-500"
                  >
                    删除
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
            
            <!-- 分页 -->
            <div class="pagination p-4 flex justify-center">
              <el-pagination 
                v-model:current-page="productCurrentPage"
                :page-size="productPageSize"
                :total="filteredProducts.length"
                layout="total, prev, pager, next, jumper"
                @current-change="handleProductPageChange"
              />
            </div>
          </div>
        </div>

        <!-- 订单管理 -->
        <div v-show="activeTab === 'orders'" class="orders-management">
          <div class="flex items-center justify-between mb-6">
            <h2 class="text-2xl font-bold text-gray-800">订单管理</h2>
            <div class="flex items-center space-x-2">
              <el-button @click="exportOrders">
                <el-icon class="mr-1"><Download /></el-icon>
                导出订单
              </el-button>
              <el-button type="primary" @click="refreshOrders">
                <el-icon class="mr-1"><Refresh /></el-icon>
                刷新
              </el-button>
            </div>
          </div>
          
          <!-- 订单筛选 -->
          <div class="order-filters bg-white rounded-xl shadow-lg p-6 mb-6">
            <div class="grid grid-cols-1 md:grid-cols-5 gap-4">
              <el-input 
                v-model="orderFilters.search" 
                placeholder="搜索订单号或客户"
                clearable
              >
                <template #prefix>
                  <el-icon><Search /></el-icon>
                </template>
              </el-input>
              <el-select v-model="orderFilters.status" placeholder="订单状态" clearable>
                <el-option label="全部状态" value="" />
                <el-option label="待付款" value="pending" />
                <el-option label="待发货" value="paid" />
                <el-option label="待收货" value="shipped" />
                <el-option label="已完成" value="completed" />
                <el-option label="已取消" value="cancelled" />
              </el-select>
              <el-date-picker 
                v-model="orderFilters.dateRange" 
                type="daterange" 
                placeholder="选择日期范围"
                format="YYYY-MM-DD"
                value-format="YYYY-MM-DD"
              />
              <el-select v-model="orderFilters.paymentMethod" placeholder="支付方式" clearable>
                <el-option label="全部方式" value="" />
                <el-option label="支付宝" value="alipay" />
                <el-option label="微信支付" value="wechat" />
                <el-option label="银行卡" value="bank" />
              </el-select>
              <el-button type="primary" @click="searchOrders">
                <el-icon class="mr-1"><Search /></el-icon>
                搜索
              </el-button>
            </div>
          </div>
          
          <!-- 订单列表 -->
          <div class="orders-table bg-white rounded-xl shadow-lg">
            <el-table 
              v-loading="isLoadingOrders"
              :data="paginatedOrders" 
              stripe 
              style="width: 100%"
              @selection-change="handleOrderSelection"
            >
              <el-table-column type="selection" width="55" />
              <el-table-column prop="orderNumber" label="订单号" width="180" />
              <el-table-column prop="customerName" label="客户" width="120" />
              <el-table-column prop="total" label="订单金额" width="120">
                <template #default="{ row }">
                  ¥{{ row.total.toFixed(2) }}
                </template>
              </el-table-column>
              <el-table-column prop="status" label="状态" width="100">
                <template #default="{ row }">
                  <el-tag 
                    :type="getOrderStatusType(row.status)" 
                    size="small"
                  >
                    {{ getOrderStatusText(row.status) }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="paymentMethod" label="支付方式" width="120">
                <template #default="{ row }">
                  {{ getPaymentMethodText(row.paymentMethod) }}
                </template>
              </el-table-column>
              <el-table-column prop="createdAt" label="下单时间" width="150">
                <template #default="{ row }">
                  {{ formatDateTime(row.createdAt) }}
                </template>
              </el-table-column>
              <el-table-column label="操作" width="200" fixed="right">
                <template #default="{ row }">
                  <el-button type="text" size="small" @click="viewOrderDetail(row.id)">
                    查看
                  </el-button>
                  <el-button 
                    v-if="row.status === 'paid'"
                    type="text" 
                    size="small" 
                    @click="shipOrder(row.id)"
                  >
                    发货
                  </el-button>
                  <el-button 
                    v-if="['pending', 'paid'].includes(row.status)"
                    type="text" 
                    size="small" 
                    @click="cancelOrder(row.id)"
                    class="text-red-500"
                  >
                    取消
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
            
            <!-- 分页 -->
            <div class="pagination p-4 flex justify-center">
              <el-pagination 
                v-model:current-page="orderCurrentPage"
                :page-size="orderPageSize"
                :total="filteredOrders.length"
                layout="total, prev, pager, next, jumper"
                @current-change="handleOrderPageChange"
              />
            </div>
          </div>
        </div>

        <!-- 客户管理 -->
        <div v-show="activeTab === 'customers'" class="customers-management">
          <h2 class="text-2xl font-bold text-gray-800 mb-6">客户管理</h2>
          <div class="bg-white rounded-xl shadow-lg p-6">
            <p class="text-gray-500 text-center py-12">客户管理功能开发中...</p>
          </div>
        </div>

        <!-- 数据分析 -->
        <div v-show="activeTab === 'analytics'" class="analytics">
          <h2 class="text-2xl font-bold text-gray-800 mb-6">数据分析</h2>
          <div class="bg-white rounded-xl shadow-lg p-6">
            <p class="text-gray-500 text-center py-12">数据分析功能开发中...</p>
          </div>
        </div>

        <!-- 系统设置 -->
        <div v-show="activeTab === 'settings'" class="system-settings">
          <h2 class="text-2xl font-bold text-gray-800 mb-6">系统设置</h2>
          <div class="bg-white rounded-xl shadow-lg p-6">
            <p class="text-gray-500 text-center py-12">系统设置功能开发中...</p>
          </div>
        </div>
      </div>
    </div>

    <!-- 商品编辑对话框 -->
    <el-dialog 
      v-model="showProductDialog" 
      :title="editingProduct ? '编辑商品' : '添加商品'" 
      width="800px"
      @close="resetProductForm"
    >
      <el-form 
        ref="productFormRef" 
        :model="productForm" 
        :rules="productRules" 
        label-width="100px"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="商品名称" prop="name">
              <el-input v-model="productForm.name" placeholder="请输入商品名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="商品分类" prop="category">
              <el-select v-model="productForm.category" placeholder="选择分类" class="w-full">
                <el-option label="经典系列" value="classic" />
                <el-option label="定制系列" value="custom" />
                <el-option label="节日系列" value="holiday" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="商品价格" prop="price">
              <el-input-number 
                v-model="productForm.price" 
                :min="0" 
                :precision="2" 
                class="w-full"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="库存数量" prop="stock">
              <el-input-number 
                v-model="productForm.stock" 
                :min="0" 
                class="w-full"
              />
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-form-item label="商品描述" prop="description">
          <el-input 
            v-model="productForm.description" 
            type="textarea" 
            :rows="3"
            placeholder="请输入商品描述"
          />
        </el-form-item>
        
        <el-form-item label="商品图片">
          <el-upload 
            class="product-image-upload"
            action="#"
            :show-file-list="false"
            :before-upload="beforeImageUpload"
            :http-request="uploadProductImage"
          >
            <img v-if="productForm.image" :src="productForm.image" class="product-image w-32 h-32 object-cover rounded-lg" />
            <el-icon v-else class="product-image-uploader-icon text-4xl text-gray-400"><Plus /></el-icon>
          </el-upload>
        </el-form-item>
        
        <el-form-item label="商品状态">
          <el-radio-group v-model="productForm.status">
            <el-radio label="active">上架</el-radio>
            <el-radio label="inactive">下架</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="showProductDialog = false">取消</el-button>
          <el-button type="primary" @click="saveProduct" :loading="isSavingProduct">
            {{ editingProduct ? '更新' : '添加' }}
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  House, ArrowDown, Plus, Search, Download, Refresh,
  ShoppingCart, Money, Clock, Box, Document, User,
  DataAnalysis, Setting, Edit, Delete
} from '@element-plus/icons-vue'
import { useUserStore } from '@/stores/user'
import { useProductStore } from '@/stores/product'
import { useOrderStore } from '@/stores/order'

// 使用stores和路由
const userStore = useUserStore()
const productStore = useProductStore()
const orderStore = useOrderStore()
const router = useRouter()

// 响应式数据
const activeTab = ref('dashboard')
const showProductDialog = ref(false)
const editingProduct = ref(null)
const isLoadingProducts = ref(false)
const isLoadingOrders = ref(false)
const isSavingProduct = ref(false)
const productCurrentPage = ref(1)
const productPageSize = ref(10)
const orderCurrentPage = ref(1)
const orderPageSize = ref(10)

// 表单引用
const productFormRef = ref()

// 菜单项
const menuItems = [
  { key: 'dashboard', label: '仪表板', icon: DataAnalysis },
  { key: 'products', label: '商品管理', icon: Box },
  { key: 'orders', label: '订单管理', icon: Document, badge: 0 },
  { key: 'customers', label: '客户管理', icon: User },
  { key: 'analytics', label: '数据分析', icon: DataAnalysis },
  { key: 'settings', label: '系统设置', icon: Setting }
]

// 统计数据
const stats = reactive({
  todayOrders: 28,
  todayRevenue: 15680,
  pendingOrders: 12,
  totalProducts: 156,
  activeProducts: 142
})

// 筛选条件
const productFilters = reactive({
  search: '',
  category: '',
  status: ''
})

const orderFilters = reactive({
  search: '',
  status: '',
  dateRange: null,
  paymentMethod: ''
})

// 商品表单
const productForm = reactive({
  name: '',
  category: '',
  price: 0,
  stock: 0,
  description: '',
  image: '',
  status: 'active'
})

// 表单验证规则
const productRules = {
  name: [
    { required: true, message: '请输入商品名称', trigger: 'blur' }
  ],
  category: [
    { required: true, message: '请选择商品分类', trigger: 'change' }
  ],
  price: [
    { required: true, message: '请输入商品价格', trigger: 'blur' },
    { type: 'number', min: 0, message: '价格不能小于0', trigger: 'blur' }
  ],
  stock: [
    { required: true, message: '请输入库存数量', trigger: 'blur' },
    { type: 'number', min: 0, message: '库存不能小于0', trigger: 'blur' }
  ]
}

// 计算属性
const adminUser = computed(() => userStore.user)
const products = computed(() => productStore.products)
const orders = computed(() => orderStore.orders)

const defaultAvatar = 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=admin%20user%20avatar&image_size=square'

// 筛选后的商品
const filteredProducts = computed(() => {
  let filtered = products.value
  
  if (productFilters.search) {
    filtered = filtered.filter(product => 
      product.name.toLowerCase().includes(productFilters.search.toLowerCase()) ||
      product.description.toLowerCase().includes(productFilters.search.toLowerCase())
    )
  }
  
  if (productFilters.category) {
    filtered = filtered.filter(product => product.category?.name === productFilters.category)
  }
  
  if (productFilters.status) {
    filtered = filtered.filter(product => product.status === productFilters.status)
  }
  
  return filtered
})

// 分页后的商品
const paginatedProducts = computed(() => {
  const start = (productCurrentPage.value - 1) * productPageSize.value
  const end = start + productPageSize.value
  return filteredProducts.value.slice(start, end)
})

// 筛选后的订单
const filteredOrders = computed(() => {
  let filtered = orders.value
  
  if (orderFilters.search) {
    filtered = filtered.filter(order => 
      order.orderNumber.toLowerCase().includes(orderFilters.search.toLowerCase()) ||
      order.user?.username?.toLowerCase().includes(orderFilters.search.toLowerCase())
    )
  }
  
  if (orderFilters.status) {
    filtered = filtered.filter(order => order.orderStatus === orderFilters.status)
  }
  
  if (orderFilters.paymentMethod) {
    filtered = filtered.filter(order => order.paymentMethod === orderFilters.paymentMethod)
  }
  
  return filtered
})

// 分页后的订单
const paginatedOrders = computed(() => {
  const start = (orderCurrentPage.value - 1) * orderPageSize.value
  const end = start + orderPageSize.value
  return filteredOrders.value.slice(start, end)
})

/**
 * 格式化日期
 * @param date 日期
 */
const formatDate = (date: string | Date | undefined) => {
  if (!date) return '未知'
  return new Date(date).toLocaleDateString('zh-CN')
}

/**
 * 格式化日期时间
 * @param date 日期
 */
const formatDateTime = (date: string | Date | undefined) => {
  if (!date) return '未知'
  return new Date(date).toLocaleString('zh-CN')
}

/**
 * 获取分类文本
 * @param category 分类
 */
const getCategoryText = (category: string) => {
  const categoryMap: Record<string, string> = {
    classic: '经典系列',
    custom: '定制系列',
    holiday: '节日系列'
  }
  return categoryMap[category] || category
}

/**
 * 获取商品状态类型
 * @param status 状态
 */
const getProductStatusType = (status: string) => {
  const statusMap: Record<string, string> = {
    active: 'success',
    inactive: 'info',
    out_of_stock: 'warning'
  }
  return statusMap[status] || 'info'
}

/**
 * 获取商品状态文本
 * @param status 状态
 */
const getProductStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    active: '在售',
    inactive: '下架',
    out_of_stock: '缺货'
  }
  return statusMap[status] || status
}

/**
 * 获取订单状态类型
 * @param status 订单状态
 */
const getOrderStatusType = (status: string) => {
  const statusMap: Record<string, string> = {
    pending: 'warning',
    paid: 'info',
    shipped: 'primary',
    completed: 'success',
    cancelled: 'danger'
  }
  return statusMap[status] || 'info'
}

/**
 * 获取订单状态文本
 * @param status 订单状态
 */
const getOrderStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    pending: '待付款',
    paid: '待发货',
    shipped: '待收货',
    completed: '已完成',
    cancelled: '已取消'
  }
  return statusMap[status] || '未知状态'
}

/**
 * 获取支付方式文本
 * @param method 支付方式
 */
const getPaymentMethodText = (method: string) => {
  const methodMap: Record<string, string> = {
    alipay: '支付宝',
    wechat: '微信支付',
    bank: '银行卡',
    cod: '货到付款'
  }
  return methodMap[method] || '未知'
}

/**
 * 搜索商品
 */
const searchProducts = () => {
  productCurrentPage.value = 1
  // 触发计算属性重新计算
}

/**
 * 搜索订单
 */
const searchOrders = () => {
  orderCurrentPage.value = 1
  // 触发计算属性重新计算
}

/**
 * 处理商品分页变化
 * @param page 页码
 */
const handleProductPageChange = (page: number) => {
  productCurrentPage.value = page
}

/**
 * 处理订单分页变化
 * @param page 页码
 */
const handleOrderPageChange = (page: number) => {
  orderCurrentPage.value = page
}

/**
 * 处理商品选择
 * @param selection 选中的商品
 */
const handleProductSelection = (selection: any[]) => {
  // TODO: 处理批量操作
}

/**
 * 处理订单选择
 * @param selection 选中的订单
 */
const handleOrderSelection = (selection: any[]) => {
  // TODO: 处理批量操作
}

/**
 * 编辑商品
 * @param product 商品信息
 */
const editProduct = (product: any) => {
  editingProduct.value = product
  Object.assign(productForm, product)
  showProductDialog.value = true
}

/**
 * 切换商品状态
 * @param product 商品信息
 */
const toggleProductStatus = async (product: any) => {
  try {
    const newStatus = product.status === 'active' ? 'inactive' : 'active'
    const action = newStatus === 'active' ? '上架' : '下架'
    
    await ElMessageBox.confirm(
      `确定要${action}这个商品吗？`,
      `${action}商品`,
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    // TODO: 调用更新商品状态API
    product.status = newStatus
    ElMessage.success(`商品已${action}`)
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('操作失败')
    }
  }
}

/**
 * 删除商品
 * @param productId 商品ID
 */
const deleteProduct = async (productId: number) => {
  try {
    await ElMessageBox.confirm(
      '确定要删除这个商品吗？删除后无法恢复。',
      '删除商品',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    // TODO: 调用删除商品API
    ElMessage.success('商品已删除')
    await loadProducts()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

/**
 * 图片上传前验证
 * @param file 文件
 */
const beforeImageUpload = (file: File) => {
  const isJPG = file.type === 'image/jpeg' || file.type === 'image/png'
  const isLt2M = file.size / 1024 / 1024 < 2
  
  if (!isJPG) {
    ElMessage.error('商品图片只能是 JPG 或 PNG 格式!')
  }
  if (!isLt2M) {
    ElMessage.error('商品图片大小不能超过 2MB!')
  }
  return isJPG && isLt2M
}

/**
 * 上传商品图片
 * @param options 上传选项
 */
const uploadProductImage = (options: any) => {
  const reader = new FileReader()
  reader.onload = (e) => {
    productForm.image = e.target?.result as string
  }
  reader.readAsDataURL(options.file)
}

/**
 * 保存商品
 */
const saveProduct = async () => {
  try {
    await productFormRef.value.validate()
    
    isSavingProduct.value = true
    
    if (editingProduct.value) {
      // TODO: 调用更新商品API
      ElMessage.success('商品更新成功')
    } else {
      // TODO: 调用添加商品API
      ElMessage.success('商品添加成功')
    }
    
    showProductDialog.value = false
    await loadProducts()
  } catch (error) {
    ElMessage.error('保存失败')
  } finally {
    isSavingProduct.value = false
  }
}

/**
 * 重置商品表单
 */
const resetProductForm = () => {
  editingProduct.value = null
  Object.assign(productForm, {
    name: '',
    category: '',
    price: 0,
    stock: 0,
    description: '',
    image: '',
    status: 'active'
  })
}

/**
 * 查看订单详情
 * @param orderId 订单ID
 */
const viewOrderDetail = (orderId: number) => {
  router.push(`/admin/order/detail?id=${orderId}`)
}

/**
 * 发货
 * @param orderId 订单ID
 */
const shipOrder = async (orderId: number) => {
  try {
    await ElMessageBox.confirm(
      '确定要发货吗？',
      '确认发货',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'info'
      }
    )
    
    // TODO: 调用发货API
    ElMessage.success('发货成功')
    await loadOrders()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('发货失败')
    }
  }
}

/**
 * 取消订单
 * @param orderId 订单ID
 */
const cancelOrder = async (orderId: number) => {
  try {
    await ElMessageBox.confirm(
      '确定要取消这个订单吗？',
      '取消订单',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    // TODO: 调用取消订单API
    ElMessage.success('订单已取消')
    await loadOrders()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('取消失败')
    }
  }
}

/**
 * 导出订单
 */
const exportOrders = () => {
  // TODO: 实现订单导出功能
  ElMessage.info('导出功能开发中...')
}

/**
 * 刷新订单
 */
const refreshOrders = async () => {
  await loadOrders()
  ElMessage.success('订单列表已刷新')
}

/**
 * 加载商品列表
 */
const loadProducts = async () => {
  isLoadingProducts.value = true
  try {
    await productStore.fetchProducts()
  } catch (error) {
    ElMessage.error('获取商品列表失败')
  } finally {
    isLoadingProducts.value = false
  }
}

/**
 * 加载订单列表
 */
const loadOrders = async () => {
  isLoadingOrders.value = true
  try {
    await orderStore.fetchOrders()
  } catch (error) {
    ElMessage.error('获取订单列表失败')
  } finally {
    isLoadingOrders.value = false
  }
}

/**
 * 处理用户命令
 * @param command 命令
 */
const handleUserCommand = (command: string) => {
  switch (command) {
    case 'profile':
      ElMessage.info('个人设置功能开发中...')
      break
    case 'logout':
      logout()
      break
  }
}

/**
 * 退出登录
 */
const logout = async () => {
  try {
    await ElMessageBox.confirm(
      '确定要退出登录吗？',
      '退出登录',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    await userStore.logout()
    ElMessage.success('已退出登录')
    router.push('/login')
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('退出失败')
    }
  }
}

// 组件挂载时初始化
onMounted(async () => {
  // 检查管理员权限
  if (!userStore.isAuthenticated || userStore.user?.userType !== 'ADMIN') {
    ElMessage.error('无权限访问管理后台')
    router.push('/login')
    return
  }
  
  // 加载数据
  await Promise.all([
    loadProducts(),
    loadOrders()
  ])
  
  // 更新菜单徽章
  const pendingOrderCount = orders.value.filter(order => order.orderStatus === 'PENDING').length
  const orderMenuItem = menuItems.find(item => item.key === 'orders')
  if (orderMenuItem) {
    orderMenuItem.badge = pendingOrderCount
  }
})
</script>

<style scoped>
.admin-header {
  @apply sticky top-0 z-10;
}

.admin-sidebar {
  @apply sticky top-16;
  height: calc(100vh - 4rem);
  overflow-y: auto;
}

.menu-item {
  @apply transition-all duration-200;
}

.stat-card:hover {
  @apply shadow-xl;
}

.chart-placeholder {
  @apply border-2 border-dashed border-gray-200;
}

/* 商品图片上传样式 */
:deep(.product-image-upload .el-upload) {
  border: 1px dashed #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: 0.2s;
  width: 128px;
  height: 128px;
  display: flex;
  align-items: center;
  justify-content: center;
}

:deep(.product-image-upload .el-upload:hover) {
  border-color: #409eff;
}

/* 响应式调整 */
@media (max-width: 1024px) {
  .admin-sidebar {
    @apply w-16;
  }
  
  .admin-sidebar .menu-item span {
    @apply hidden;
  }
  
  .stats-cards {
    @apply grid-cols-1 md:grid-cols-2;
  }
}

@media (max-width: 768px) {
  .admin-content {
    @apply flex-col;
  }
  
  .admin-sidebar {
    @apply w-full h-auto;
  }
  
  .admin-sidebar nav {
    @apply flex overflow-x-auto;
  }
  
  .admin-sidebar .menu-item {
    @apply whitespace-nowrap;
  }
}
</style>