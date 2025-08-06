<template>
  <div class="admin-orders-page">
    <div class="page-header">
      <h1 class="text-2xl font-bold">订单管理</h1>
      <div class="header-actions">
        <el-button @click="exportOrders">导出订单</el-button>
        <el-button type="primary" @click="refreshOrders">刷新</el-button>
      </div>
    </div>

    <!-- 搜索和筛选区域 -->
    <div class="search-filter-section">
      <el-input
        v-model="searchQuery"
        placeholder="搜索订单号或用户信息"
        class="search-input"
        clearable
        @input="handleSearch"
      >
        <template #prefix>
          <el-icon><Search /></el-icon>
        </template>
      </el-input>

      <el-select v-model="statusFilter" placeholder="订单状态" clearable @change="handleFilter">
        <el-option label="待支付" value="pending" />
        <el-option label="已支付" value="paid" />
        <el-option label="处理中" value="processing" />
        <el-option label="已发货" value="shipped" />
        <el-option label="已完成" value="completed" />
        <el-option label="已取消" value="cancelled" />
        <el-option label="已退款" value="refunded" />
      </el-select>

      <el-date-picker
        v-model="dateRange"
        type="daterange"
        range-separator="至"
        start-placeholder="开始日期"
        end-placeholder="结束日期"
        format="YYYY-MM-DD"
        value-format="YYYY-MM-DD"
        @change="handleFilter"
      />

      <el-input-number
        v-model="minAmount"
        placeholder="最小金额"
        :min="0"
        :precision="2"
        controls-position="right"
        @change="handleFilter"
      />

      <el-input-number
        v-model="maxAmount"
        placeholder="最大金额"
        :min="0"
        :precision="2"
        controls-position="right"
        @change="handleFilter"
      />
    </div>

    <!-- 订单统计卡片 -->
    <div class="stats-cards">
      <el-card class="stat-card">
        <div class="stat-content">
          <div class="stat-number">{{ orderStats.total }}</div>
          <div class="stat-label">总订单数</div>
        </div>
      </el-card>
      <el-card class="stat-card">
        <div class="stat-content">
          <div class="stat-number">{{ orderStats.pending }}</div>
          <div class="stat-label">待处理</div>
        </div>
      </el-card>
      <el-card class="stat-card">
        <div class="stat-content">
          <div class="stat-number">{{ orderStats.processing }}</div>
          <div class="stat-label">处理中</div>
        </div>
      </el-card>
      <el-card class="stat-card">
        <div class="stat-content">
          <div class="stat-number">¥{{ orderStats.totalAmount.toFixed(2) }}</div>
          <div class="stat-label">总金额</div>
        </div>
      </el-card>
    </div>

    <!-- 订单列表表格 -->
    <el-table
      v-loading="loading"
      :data="filteredOrders"
      stripe
      border
      style="width: 100%"
      class="order-table"
    >
      <el-table-column prop="orderNumber" label="订单号" width="180" fixed="left">
        <template #default="{ row }">
          <el-link type="primary" @click="viewOrderDetail(row)">
            {{ row.orderNumber }}
          </el-link>
        </template>
      </el-table-column>
      
      <el-table-column label="用户信息" width="150">
        <template #default="{ row }">
          <div class="user-info">
            <div class="user-name">{{ row.user.name }}</div>
            <div class="user-phone">{{ row.user.phone }}</div>
          </div>
        </template>
      </el-table-column>
      
      <el-table-column label="商品信息" min-width="200">
        <template #default="{ row }">
          <div class="product-info">
            <div v-for="item in row.items.slice(0, 2)" :key="item.id" class="product-item">
              <img :src="item.image" :alt="item.name" class="product-image" />
              <div class="product-details">
                <div class="product-name">{{ item.name }}</div>
                <div class="product-spec">{{ item.specifications }}</div>
                <div class="product-quantity">数量: {{ item.quantity }}</div>
              </div>
            </div>
            <div v-if="row.items.length > 2" class="more-items">
              +{{ row.items.length - 2 }}个商品
            </div>
          </div>
        </template>
      </el-table-column>
      
      <el-table-column prop="totalAmount" label="订单金额" width="120">
        <template #default="{ row }">
          <div class="amount-info">
            <div class="total-amount">¥{{ row.totalAmount.toFixed(2) }}</div>
            <div class="payment-method">{{ row.paymentMethod }}</div>
          </div>
        </template>
      </el-table-column>
      
      <el-table-column prop="status" label="订单状态" width="120">
        <template #default="{ row }">
          <el-tag :type="getStatusType(row.status)" effect="plain">
            {{ getStatusText(row.status) }}
          </el-tag>
        </template>
      </el-table-column>
      
      <el-table-column label="收货地址" width="200">
        <template #default="{ row }">
          <div class="address-info">
            <div class="recipient">{{ row.shippingAddress.recipient }}</div>
            <div class="address">{{ row.shippingAddress.address }}</div>
            <div class="phone">{{ row.shippingAddress.phone }}</div>
          </div>
        </template>
      </el-table-column>
      
      <el-table-column prop="createdAt" label="下单时间" width="180">
        <template #default="{ row }">
          {{ formatDate(row.createdAt) }}
        </template>
      </el-table-column>
      
      <el-table-column label="操作" width="200" fixed="right">
        <template #default="{ row }">
          <el-button-group>
            <el-button size="small" type="primary" @click="viewOrderDetail(row)">
              详情
            </el-button>
            
            <el-dropdown v-if="canUpdateStatus(row.status)" @command="(command) => updateOrderStatus(row, command)">
              <el-button size="small" type="warning">
                更新状态<el-icon class="el-icon--right"><arrow-down /></el-icon>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item v-if="row.status === 'pending'" command="paid">标记已支付</el-dropdown-item>
                  <el-dropdown-item v-if="row.status === 'paid'" command="processing">开始处理</el-dropdown-item>
                  <el-dropdown-item v-if="row.status === 'processing'" command="shipped">标记发货</el-dropdown-item>
                  <el-dropdown-item v-if="row.status === 'shipped'" command="completed">标记完成</el-dropdown-item>
                  <el-dropdown-item v-if="['pending', 'paid'].includes(row.status)" command="cancelled" divided>取消订单</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
            
            <el-popconfirm
              v-if="row.status === 'cancelled'"
              title="确定删除此订单吗？"
              @confirm="deleteOrder(row.id)"
            >
              <template #reference>
                <el-button size="small" type="danger">删除</el-button>
              </template>
            </el-popconfirm>
          </el-button-group>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页 -->
    <div class="pagination-container">
      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        :total="totalOrders"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>

    <!-- 订单详情对话框 -->
    <el-dialog
      v-model="orderDetailVisible"
      title="订单详情"
      width="80%"
      destroy-on-close
    >
      <div v-if="selectedOrder" class="order-detail-content">
        <!-- 订单基本信息 -->
        <el-card class="detail-section">
          <template #header>
            <span class="section-title">订单信息</span>
          </template>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="订单号">{{ selectedOrder.orderNumber }}</el-descriptions-item>
            <el-descriptions-item label="订单状态">
              <el-tag :type="getStatusType(selectedOrder.status)">{{ getStatusText(selectedOrder.status) }}</el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="下单时间">{{ formatDate(selectedOrder.createdAt) }}</el-descriptions-item>
            <el-descriptions-item label="支付方式">{{ selectedOrder.paymentMethod }}</el-descriptions-item>
            <el-descriptions-item label="订单金额">¥{{ selectedOrder.totalAmount.toFixed(2) }}</el-descriptions-item>
            <el-descriptions-item label="订单备注">{{ selectedOrder.note || '无' }}</el-descriptions-item>
          </el-descriptions>
        </el-card>

        <!-- 用户信息 -->
        <el-card class="detail-section">
          <template #header>
            <span class="section-title">用户信息</span>
          </template>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="用户姓名">{{ selectedOrder.user.name }}</el-descriptions-item>
            <el-descriptions-item label="联系电话">{{ selectedOrder.user.phone }}</el-descriptions-item>
            <el-descriptions-item label="用户邮箱">{{ selectedOrder.user.email }}</el-descriptions-item>
            <el-descriptions-item label="用户等级">{{ selectedOrder.user.level || '普通用户' }}</el-descriptions-item>
          </el-descriptions>
        </el-card>

        <!-- 收货地址 -->
        <el-card class="detail-section">
          <template #header>
            <span class="section-title">收货地址</span>
          </template>
          <el-descriptions :column="1" border>
            <el-descriptions-item label="收货人">{{ selectedOrder.shippingAddress.recipient }}</el-descriptions-item>
            <el-descriptions-item label="联系电话">{{ selectedOrder.shippingAddress.phone }}</el-descriptions-item>
            <el-descriptions-item label="详细地址">{{ selectedOrder.shippingAddress.address }}</el-descriptions-item>
          </el-descriptions>
        </el-card>

        <!-- 商品清单 -->
        <el-card class="detail-section">
          <template #header>
            <span class="section-title">商品清单</span>
          </template>
          <el-table :data="selectedOrder.items" border>
            <el-table-column label="商品图片" width="100">
              <template #default="{ row }">
                <el-image :src="row.image" fit="cover" class="item-image" />
              </template>
            </el-table-column>
            <el-table-column prop="name" label="商品名称" min-width="150" />
            <el-table-column prop="specifications" label="规格" width="120" />
            <el-table-column prop="price" label="单价" width="100">
              <template #default="{ row }">
                ¥{{ row.price.toFixed(2) }}
              </template>
            </el-table-column>
            <el-table-column prop="quantity" label="数量" width="80" />
            <el-table-column label="小计" width="100">
              <template #default="{ row }">
                ¥{{ (row.price * row.quantity).toFixed(2) }}
              </template>
            </el-table-column>
          </el-table>
          
          <!-- 费用明细 -->
          <div class="cost-summary">
            <div class="cost-item">
              <span>商品总价：</span>
              <span>¥{{ selectedOrder.subtotal.toFixed(2) }}</span>
            </div>
            <div class="cost-item">
              <span>运费：</span>
              <span>¥{{ selectedOrder.shippingFee.toFixed(2) }}</span>
            </div>
            <div v-if="selectedOrder.discount > 0" class="cost-item">
              <span>优惠金额：</span>
              <span class="discount">-¥{{ selectedOrder.discount.toFixed(2) }}</span>
            </div>
            <div class="cost-item total">
              <span>订单总计：</span>
              <span>¥{{ selectedOrder.totalAmount.toFixed(2) }}</span>
            </div>
          </div>
        </el-card>

        <!-- 物流信息 -->
        <el-card v-if="selectedOrder.logistics" class="detail-section">
          <template #header>
            <span class="section-title">物流信息</span>
          </template>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="物流公司">{{ selectedOrder.logistics.company }}</el-descriptions-item>
            <el-descriptions-item label="运单号">{{ selectedOrder.logistics.trackingNumber }}</el-descriptions-item>
            <el-descriptions-item label="发货时间">{{ formatDate(selectedOrder.logistics.shippedAt) }}</el-descriptions-item>
            <el-descriptions-item label="预计到达">{{ formatDate(selectedOrder.logistics.estimatedDelivery) }}</el-descriptions-item>
          </el-descriptions>
        </el-card>
      </div>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="orderDetailVisible = false">关闭</el-button>
          <el-button v-if="selectedOrder && canUpdateStatus(selectedOrder.status)" type="primary" @click="showStatusUpdateDialog">
            更新状态
          </el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 状态更新对话框 -->
    <el-dialog
      v-model="statusUpdateVisible"
      title="更新订单状态"
      width="400px"
    >
      <el-form :model="statusUpdateForm" label-width="100px">
        <el-form-item label="当前状态">
          <el-tag :type="getStatusType(selectedOrder?.status || '')">
            {{ getStatusText(selectedOrder?.status || '') }}
          </el-tag>
        </el-form-item>
        <el-form-item label="新状态">
          <el-select v-model="statusUpdateForm.newStatus" placeholder="请选择新状态">
            <el-option v-for="status in getAvailableStatuses(selectedOrder?.status || '')" :key="status.value" :label="status.label" :value="status.value" />
          </el-select>
        </el-form-item>
        <el-form-item v-if="statusUpdateForm.newStatus === 'shipped'" label="物流公司">
          <el-input v-model="statusUpdateForm.logisticsCompany" placeholder="请输入物流公司" />
        </el-form-item>
        <el-form-item v-if="statusUpdateForm.newStatus === 'shipped'" label="运单号">
          <el-input v-model="statusUpdateForm.trackingNumber" placeholder="请输入运单号" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="statusUpdateForm.note" type="textarea" :rows="3" placeholder="请输入备注信息" />
        </el-form-item>
      </el-form>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="statusUpdateVisible = false">取消</el-button>
          <el-button type="primary" @click="confirmStatusUpdate">确认更新</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, reactive } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, ArrowDown } from '@element-plus/icons-vue'
import { useOrderStore } from '@/stores/order'

// 格式化日期函数
const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleString('zh-CN')
}

// 订单状态映射
const statusMap = {
  pending: { text: '待支付', type: 'warning' },
  paid: { text: '已支付', type: 'success' },
  processing: { text: '处理中', type: 'primary' },
  shipped: { text: '已发货', type: 'info' },
  completed: { text: '已完成', type: 'success' },
  cancelled: { text: '已取消', type: 'danger' },
  refunded: { text: '已退款', type: 'danger' }
}

// 状态处理函数
const getStatusText = (status: string) => statusMap[status]?.text || status
const getStatusType = (status: string) => statusMap[status]?.type || ''

// 订单Store
const orderStore = useOrderStore()

// 页面状态
const loading = ref(false)
const searchQuery = ref('')
const statusFilter = ref('')
const dateRange = ref<[string, string] | null>(null)
const minAmount = ref<number | null>(null)
const maxAmount = ref<number | null>(null)
const currentPage = ref(1)
const pageSize = ref(10)
const totalOrders = ref(0)

// 对话框状态
const orderDetailVisible = ref(false)
const statusUpdateVisible = ref(false)
const selectedOrder = ref<any>(null)

// 状态更新表单
const statusUpdateForm = reactive({
  newStatus: '',
  logisticsCompany: '',
  trackingNumber: '',
  note: ''
})

// 订单统计
const orderStats = ref({
  total: 0,
  pending: 0,
  processing: 0,
  totalAmount: 0
})

// 模拟订单数据 - 实际项目中应从API获取
const orders = ref([
  {
    id: '1',
    orderNumber: 'EF202312150001',
    user: {
      id: '1',
      name: '张小美',
      phone: '13800138001',
      email: 'zhang@example.com',
      level: 'VIP'
    },
    items: [
      {
        id: '1',
        name: '浪漫永生玫瑰礼盒',
        image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=A%20luxury%20gift%20box%20with%20preserved%20roses%20in%20pink%20color%2C%20elegant%20packaging%2C%20product%20photography%20on%20white%20background&image_size=square',
        price: 299,
        quantity: 1,
        specifications: '粉色/标准礼盒'
      },
      {
        id: '2',
        name: '永恒之爱玫瑰花束',
        image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=A%20beautiful%20bouquet%20of%20preserved%20roses%20in%20red%20color%2C%20wrapped%20in%20elegant%20paper%2C%20product%20photography%20on%20white%20background&image_size=square',
        price: 399,
        quantity: 1,
        specifications: '红色/豪华包装'
      }
    ],
    subtotal: 698,
    shippingFee: 20,
    discount: 50,
    totalAmount: 668,
    status: 'processing',
    paymentMethod: '微信支付',
    shippingAddress: {
      recipient: '张小美',
      phone: '13800138001',
      address: '北京市朝阳区建国路88号SOHO现代城A座1001室'
    },
    note: '请在工作日送达，谢谢！',
    createdAt: '2023-12-15T10:30:00Z',
    logistics: {
      company: '顺丰速运',
      trackingNumber: 'SF1234567890',
      shippedAt: '2023-12-16T09:00:00Z',
      estimatedDelivery: '2023-12-18T18:00:00Z'
    }
  },
  {
    id: '2',
    orderNumber: 'EF202312150002',
    user: {
      id: '2',
      name: '李先生',
      phone: '13900139002',
      email: 'li@example.com',
      level: '普通用户'
    },
    items: [
      {
        id: '3',
        name: '永生花项链',
        image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=A%20delicate%20necklace%20with%20a%20small%20preserved%20flower%20in%20glass%20pendant%2C%20jewelry%20product%20photography%20on%20white%20background&image_size=square',
        price: 199,
        quantity: 2,
        specifications: '蓝色/925银'
      }
    ],
    subtotal: 398,
    shippingFee: 15,
    discount: 0,
    totalAmount: 413,
    status: 'paid',
    paymentMethod: '支付宝',
    shippingAddress: {
      recipient: '李先生',
      phone: '13900139002',
      address: '上海市浦东新区陆家嘴环路1000号恒生银行大厦20楼'
    },
    note: '',
    createdAt: '2023-12-15T14:20:00Z'
  },
  {
    id: '3',
    orderNumber: 'EF202312150003',
    user: {
      id: '3',
      name: '王女士',
      phone: '13700137003',
      email: 'wang@example.com',
      level: '普通用户'
    },
    items: [
      {
        id: '1',
        name: '浪漫永生玫瑰礼盒',
        image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=A%20luxury%20gift%20box%20with%20preserved%20roses%20in%20pink%20color%2C%20elegant%20packaging%2C%20product%20photography%20on%20white%20background&image_size=square',
        price: 299,
        quantity: 1,
        specifications: '红色/高级礼盒'
      }
    ],
    subtotal: 299,
    shippingFee: 20,
    discount: 0,
    totalAmount: 319,
    status: 'pending',
    paymentMethod: '待支付',
    shippingAddress: {
      recipient: '王女士',
      phone: '13700137003',
      address: '广州市天河区珠江新城花城大道85号高德置地广场A座1501室'
    },
    note: '生日礼物，请包装精美一些',
    createdAt: '2023-12-15T16:45:00Z'
  }
])

// 计算属性：过滤后的订单列表
const filteredOrders = computed(() => {
  let result = [...orders.value]
  
  // 搜索过滤
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(order => 
      order.orderNumber.toLowerCase().includes(query) ||
      order.user.name.toLowerCase().includes(query) ||
      order.user.phone.includes(query)
    )
  }
  
  // 状态过滤
  if (statusFilter.value) {
    result = result.filter(order => order.status === statusFilter.value)
  }
  
  // 日期范围过滤
  if (dateRange.value && dateRange.value.length === 2) {
    const [startDate, endDate] = dateRange.value
    result = result.filter(order => {
      const orderDate = order.createdAt.split('T')[0]
      return orderDate >= startDate && orderDate <= endDate
    })
  }
  
  // 金额范围过滤
  if (minAmount.value !== null) {
    result = result.filter(order => order.totalAmount >= minAmount.value!)
  }
  if (maxAmount.value !== null) {
    result = result.filter(order => order.totalAmount <= maxAmount.value!)
  }
  
  // 更新总数
  totalOrders.value = result.length
  
  // 分页处理
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return result.slice(start, end)
})

// 生命周期钩子
onMounted(async () => {
  loading.value = true
  try {
    // 实际项目中应该从API获取数据
    // await orderStore.fetchOrders()
    // 模拟加载延迟
    await new Promise(resolve => setTimeout(resolve, 500))
    
    // 计算统计数据
    calculateStats()
    totalOrders.value = orders.value.length
  } catch (error) {
    console.error('加载订单数据失败:', error)
    ElMessage.error('加载订单数据失败，请刷新页面重试')
  } finally {
    loading.value = false
  }
})

// 计算统计数据
const calculateStats = () => {
  orderStats.value = {
    total: orders.value.length,
    pending: orders.value.filter(o => o.status === 'pending').length,
    processing: orders.value.filter(o => ['paid', 'processing'].includes(o.status)).length,
    totalAmount: orders.value.reduce((sum, o) => sum + o.totalAmount, 0)
  }
}

// 方法
const handleSearch = () => {
  currentPage.value = 1
}

const handleFilter = () => {
  currentPage.value = 1
}

const handleSizeChange = (val: number) => {
  pageSize.value = val
  currentPage.value = 1
}

const handleCurrentChange = (val: number) => {
  currentPage.value = val
}

// 刷新订单
const refreshOrders = async () => {
  loading.value = true
  try {
    // 实际项目中应该重新从API获取数据
    // await orderStore.fetchOrders()
    await new Promise(resolve => setTimeout(resolve, 500))
    calculateStats()
    ElMessage.success('订单数据已刷新')
  } catch (error) {
    console.error('刷新订单数据失败:', error)
    ElMessage.error('刷新失败，请重试')
  } finally {
    loading.value = false
  }
}

// 导出订单
const exportOrders = () => {
  // 实际项目中应该调用API导出订单数据
  ElMessage.info('导出功能开发中...')
}

// 查看订单详情
const viewOrderDetail = (order: any) => {
  selectedOrder.value = order
  orderDetailVisible.value = true
}

// 判断是否可以更新状态
const canUpdateStatus = (status: string) => {
  return !['completed', 'cancelled', 'refunded'].includes(status)
}

// 获取可用的状态选项
const getAvailableStatuses = (currentStatus: string) => {
  const statusOptions = {
    pending: [
      { label: '已支付', value: 'paid' },
      { label: '已取消', value: 'cancelled' }
    ],
    paid: [
      { label: '处理中', value: 'processing' },
      { label: '已取消', value: 'cancelled' }
    ],
    processing: [
      { label: '已发货', value: 'shipped' },
      { label: '已取消', value: 'cancelled' }
    ],
    shipped: [
      { label: '已完成', value: 'completed' }
    ]
  }
  
  return statusOptions[currentStatus] || []
}

// 更新订单状态
const updateOrderStatus = async (order: any, newStatus: string) => {
  try {
    // 实际项目中应该调用API更新状态
    // await orderStore.updateOrderStatus(order.id, newStatus)
    
    // 模拟更新
    const index = orders.value.findIndex(o => o.id === order.id)
    if (index !== -1) {
      orders.value[index].status = newStatus
      
      // 如果是发货状态，添加物流信息
      if (newStatus === 'shipped') {
        orders.value[index].logistics = {
          company: '顺丰速运',
          trackingNumber: 'SF' + Date.now(),
          shippedAt: new Date().toISOString(),
          estimatedDelivery: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString()
        }
      }
    }
    
    calculateStats()
    ElMessage.success(`订单状态已更新为：${getStatusText(newStatus)}`)
  } catch (error) {
    console.error('更新订单状态失败:', error)
    ElMessage.error('更新失败，请重试')
  }
}

// 显示状态更新对话框
const showStatusUpdateDialog = () => {
  statusUpdateForm.newStatus = ''
  statusUpdateForm.logisticsCompany = ''
  statusUpdateForm.trackingNumber = ''
  statusUpdateForm.note = ''
  statusUpdateVisible.value = true
}

// 确认状态更新
const confirmStatusUpdate = async () => {
  if (!statusUpdateForm.newStatus) {
    ElMessage.warning('请选择新状态')
    return
  }
  
  if (statusUpdateForm.newStatus === 'shipped' && (!statusUpdateForm.logisticsCompany || !statusUpdateForm.trackingNumber)) {
    ElMessage.warning('发货状态需要填写物流公司和运单号')
    return
  }
  
  try {
    // 实际项目中应该调用API更新状态
    const index = orders.value.findIndex(o => o.id === selectedOrder.value?.id)
    if (index !== -1) {
      orders.value[index].status = statusUpdateForm.newStatus
      
      if (statusUpdateForm.newStatus === 'shipped') {
        orders.value[index].logistics = {
          company: statusUpdateForm.logisticsCompany,
          trackingNumber: statusUpdateForm.trackingNumber,
          shippedAt: new Date().toISOString(),
          estimatedDelivery: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString()
        }
      }
    }
    
    calculateStats()
    statusUpdateVisible.value = false
    ElMessage.success('订单状态更新成功')
  } catch (error) {
    console.error('更新订单状态失败:', error)
    ElMessage.error('更新失败，请重试')
  }
}

// 删除订单
const deleteOrder = async (orderId: string) => {
  try {
    // 实际项目中应该调用API删除订单
    // await orderStore.deleteOrder(orderId)
    
    // 模拟删除
    const index = orders.value.findIndex(o => o.id === orderId)
    if (index !== -1) {
      orders.value.splice(index, 1)
      totalOrders.value = orders.value.length
      calculateStats()
    }
    
    ElMessage.success('订单已删除')
  } catch (error) {
    console.error('删除订单失败:', error)
    ElMessage.error('删除失败，请重试')
  }
}
</script>

<style scoped>
.admin-orders-page {
  padding: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.header-actions {
  display: flex;
  gap: 10px;
}

.search-filter-section {
  display: flex;
  gap: 15px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.search-input {
  width: 300px;
}

.stats-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}

.stat-card {
  text-align: center;
}

.stat-content {
  padding: 10px;
}

.stat-number {
  font-size: 24px;
  font-weight: bold;
  color: #409EFF;
  margin-bottom: 5px;
}

.stat-label {
  font-size: 14px;
  color: #606266;
}

.order-table {
  margin-bottom: 20px;
}

.user-info {
  line-height: 1.4;
}

.user-name {
  font-weight: bold;
  margin-bottom: 2px;
}

.user-phone {
  font-size: 12px;
  color: #909399;
}

.product-info {
  max-width: 200px;
}

.product-item {
  display: flex;
  gap: 8px;
  margin-bottom: 8px;
  align-items: center;
}

.product-image {
  width: 40px;
  height: 40px;
  object-fit: cover;
  border-radius: 4px;
}

.product-details {
  flex: 1;
  min-width: 0;
}

.product-name {
  font-size: 12px;
  font-weight: bold;
  margin-bottom: 2px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.product-spec, .product-quantity {
  font-size: 11px;
  color: #909399;
}

.more-items {
  font-size: 12px;
  color: #909399;
  text-align: center;
}

.amount-info {
  text-align: right;
}

.total-amount {
  font-weight: bold;
  margin-bottom: 2px;
}

.payment-method {
  font-size: 12px;
  color: #909399;
}

.address-info {
  line-height: 1.4;
  max-width: 180px;
}

.recipient {
  font-weight: bold;
  margin-bottom: 2px;
}

.address {
  font-size: 12px;
  margin-bottom: 2px;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.phone {
  font-size: 12px;
  color: #909399;
}

.pagination-container {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}

.order-detail-content {
  max-height: 70vh;
  overflow-y: auto;
}

.detail-section {
  margin-bottom: 20px;
}

.section-title {
  font-weight: bold;
  font-size: 16px;
}

.item-image {
  width: 60px;
  height: 60px;
  object-fit: cover;
}

.cost-summary {
  margin-top: 15px;
  padding: 15px;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.cost-item {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
}

.cost-item.total {
  font-weight: bold;
  font-size: 16px;
  border-top: 1px solid #dcdfe6;
  padding-top: 8px;
  margin-top: 8px;
}

.discount {
  color: #f56c6c;
}

@media (max-width: 768px) {
  .search-filter-section {
    flex-direction: column;
  }
  
  .search-input {
    width: 100%;
  }
  
  .stats-cards {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .product-info {
    max-width: 150px;
  }
  
  .address-info {
    max-width: 120px;
  }
}
</style>