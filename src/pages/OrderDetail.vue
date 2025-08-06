<template>
  <div class="order-detail">
    <!-- 导航栏 -->
    <Header />
    
    <!-- 页面头部 -->
    <div class="page-header bg-gradient-to-r from-blue-50 to-indigo-50 py-8">
      <div class="container mx-auto px-4">
        <div class="flex items-center justify-between">
          <div class="flex items-center space-x-4">
            <el-button 
              type="text" 
              @click="$router.back()"
              class="text-gray-600 hover:text-gray-800"
            >
              <el-icon class="mr-1"><ArrowLeft /></el-icon>
              返回
            </el-button>
            <h1 class="text-2xl font-bold text-gray-800">订单详情</h1>
          </div>
          <div class="flex items-center space-x-2">
            <el-tag :type="getOrderStatusType(order?.orderStatus)" size="large">
              {{ getOrderStatusText(order?.orderStatus) }}
            </el-tag>
          </div>
        </div>
      </div>
    </div>

    <div class="container mx-auto px-4 py-8">
      <div v-loading="isLoading" class="order-content">
        <div v-if="order" class="space-y-6">
          <!-- 订单基本信息 -->
          <div class="order-info bg-white rounded-xl shadow-lg p-6">
            <h2 class="text-xl font-bold text-gray-800 mb-4">订单信息</h2>
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div class="info-item">
                <label class="text-sm text-gray-500">订单号</label>
                <p class="font-semibold text-gray-800">{{ order.orderNumber }}</p>
              </div>
              <div class="info-item">
                <label class="text-sm text-gray-500">下单时间</label>
                <p class="font-semibold text-gray-800">{{ formatDateTime(order.createdAt) }}</p>
              </div>
              <div class="info-item">
                <label class="text-sm text-gray-500">支付方式</label>
                <p class="font-semibold text-gray-800">{{ getPaymentMethodText(order.paymentMethod) }}</p>
              </div>
              <div class="info-item">
                <label class="text-sm text-gray-500">配送方式</label>
                <p class="font-semibold text-gray-800">快递配送</p>
              </div>
            </div>
          </div>

          <!-- 订单状态时间线 -->
          <div class="order-timeline bg-white rounded-xl shadow-lg p-6">
            <h2 class="text-xl font-bold text-gray-800 mb-4">订单状态</h2>
            <el-timeline>
              <el-timeline-item
                v-for="(item, index) in orderTimeline"
                :key="index"
                :timestamp="formatDateTime(item.time)"
                :type="item.type"
                :icon="item.icon"
              >
                <div class="timeline-content">
                  <h4 class="font-semibold text-gray-800">{{ item.title }}</h4>
                  <p class="text-gray-600 text-sm">{{ item.description }}</p>
                </div>
              </el-timeline-item>
            </el-timeline>
          </div>

          <!-- 收货地址 -->
          <div class="shipping-address bg-white rounded-xl shadow-lg p-6">
            <h2 class="text-xl font-bold text-gray-800 mb-4">收货地址</h2>
            <div v-if="order.address" class="address-card p-4 bg-gray-50 rounded-lg">
              <div class="flex items-start justify-between">
                <div>
                  <div class="flex items-center space-x-2 mb-2">
                    <span class="font-semibold text-gray-800">{{ order.address?.recipientName || '收货人' }}</span>
                    <span class="text-gray-600">{{ order.address?.phone || '联系电话' }}</span>
                  </div>
                  <p class="text-gray-600">
                    {{ order.address ? `${order.address.province} ${order.address.city} ${order.address.district} ${order.address.detailAddress}` : '收货地址' }}
                  </p>
                  <p v-if="order.address" class="text-sm text-gray-500 mt-1">
                    {{ order.address?.recipientName || '收货地址' }}
                  </p>
                </div>
                <el-icon class="text-gray-400"><Location /></el-icon>
              </div>
            </div>
          </div>

          <!-- 商品列表 -->
          <div class="order-items bg-white rounded-xl shadow-lg p-6">
            <h2 class="text-xl font-bold text-gray-800 mb-4">商品清单</h2>
            <div class="items-list space-y-4">
              <div 
                v-for="item in order.items" 
                :key="item.id"
                class="item-card p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow duration-200"
              >
                <div class="flex items-start space-x-4">
                  <!-- 商品图片 -->
                  <div class="item-image">
                    <img 
                      :src="getOrderItemImage(item)" 
                      :alt="getOrderItemName(item)" 
                      class="w-20 h-20 object-cover rounded-lg"
                    />
                  </div>
                  
                  <!-- 商品信息 -->
                  <div class="item-info flex-1">
                    <h3 class="font-semibold text-gray-800 mb-1">{{ getOrderItemName(item) }}</h3>
                    <p class="text-gray-600 text-sm mb-2">{{ getOrderItemDescription(item) }}</p>
                    
                    <!-- 定制信息 -->
                    <div v-if="item.customizationData" class="customization-info mb-2">
                      <div class="text-xs text-gray-500 mb-1">定制信息：</div>
                      <div class="custom-details bg-blue-50 p-2 rounded text-xs">
                        <div v-if="item.customizationData.flowers?.length" class="mb-1">
                           <span class="font-medium">花材：</span>
                           <span v-for="(flower, index) in item.customizationData.flowers" :key="index">
                             {{ flower }}{{ index < item.customizationData.flowers.length - 1 ? '、' : '' }}
                           </span>
                         </div>
                         <div v-if="item.customizationData.colors?.length" class="mb-1">
                           <span class="font-medium">颜色：</span>
                           <span v-for="(color, index) in item.customizationData.colors" :key="index">
                             {{ color }}{{ index < item.customizationData.colors.length - 1 ? '、' : '' }}
                           </span>
                         </div>
                        <div v-if="item.customizationData.size" class="mb-1">
                          <span class="font-medium">尺寸：</span>
                          {{ item.customizationData.size }}
                        </div>
                        <div v-if="item.customizationData.packaging" class="mb-1">
                          <span class="font-medium">包装：</span>
                          {{ item.customizationData.packaging }}
                        </div>
                        <div v-if="item.customizationData?.customText">
                          <span class="font-medium">祝福语：</span>
                          {{ item.customizationData.customText }}
                        </div>
                      </div>
                    </div>
                    
                    <!-- 规格信息 -->
                    <div v-if="item.customizationData" class="specifications text-xs text-gray-500">
                      <span v-if="item.customizationData.size" class="mr-3">
                        尺寸: {{ item.customizationData.size }}
                      </span>
                      <span v-if="item.customizationData.packaging" class="mr-3">
                        包装: {{ item.customizationData.packaging }}
                      </span>
                    </div>
                  </div>
                  
                  <!-- 价格和数量 -->
                  <div class="item-price text-right">
                    <div class="price text-lg font-bold text-gray-800 mb-1">
                      ¥{{ (item.unitPrice * item.quantity).toFixed(2) }}
                    </div>
                    <div class="quantity text-sm text-gray-600">
                      ¥{{ item.unitPrice }} × {{ item.quantity }}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 费用明细 -->
          <div class="order-summary bg-white rounded-xl shadow-lg p-6">
            <h2 class="text-xl font-bold text-gray-800 mb-4">费用明细</h2>
            <div class="summary-details space-y-3">
              <div class="flex justify-between items-center">
                <span class="text-gray-600">商品总价</span>
                <span class="font-semibold">¥{{ order.totalAmount?.toFixed(2) || '0.00' }}</span>
              </div>
              <div class="flex justify-between items-center">
                <span class="text-gray-600">运费</span>
                <span class="font-semibold">¥0.00</span>
              </div>
              <div class="flex justify-between items-center">
                <span class="text-gray-600">商品折扣</span>
                <span class="font-semibold text-green-600">-¥0.00</span>
              </div>
              <div class="flex justify-between items-center">
                 <span class="text-gray-600">优惠券折扣</span>
                 <span class="font-semibold text-green-600">-¥0.00</span>
               </div>
              <div class="border-t border-gray-200 pt-3">
                <div class="flex justify-between items-center">
                  <span class="text-lg font-bold text-gray-800">实付金额</span>
                  <span class="text-xl font-bold text-pink-500">¥{{ order.totalAmount.toFixed(2) }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- 订单备注 -->
          <div v-if="order.remarks" class="order-notes bg-white rounded-xl shadow-lg p-6">
            <h2 class="text-xl font-bold text-gray-800 mb-4">订单备注</h2>
            <div class="notes-content p-4 bg-gray-50 rounded-lg">
              <p class="text-gray-700">{{ order.remarks }}</p>
            </div>
          </div>

          <!-- 物流信息 -->
          <div v-if="order.orderStatus === 'SHIPPED' || order.orderStatus === 'DELIVERED'" class="shipping-info bg-white rounded-xl shadow-lg p-6">
            <h2 class="text-xl font-bold text-gray-800 mb-4">物流信息</h2>
            <div class="tracking-info">
              <div class="flex items-center space-x-4 mb-4">
                <div class="tracking-number">
                  <label class="text-sm text-gray-500">快递单号</label>
                  <p class="font-semibold text-gray-800">暂无</p>
                </div>
                <div class="courier-company">
                  <label class="text-sm text-gray-500">快递公司</label>
                  <p class="font-semibold text-gray-800">暂无</p>
                </div>
                <el-button type="primary" size="small" @click="trackPackage">
                  查看物流
                </el-button>
              </div>
              
              <!-- 物流轨迹 -->
              <div v-if="trackingDetails.length > 0" class="tracking-timeline">
                <h3 class="font-semibold text-gray-800 mb-3">物流轨迹</h3>
                <el-timeline>
                  <el-timeline-item
                    v-for="(track, index) in trackingDetails"
                    :key="index"
                    :timestamp="formatDateTime(track.time)"
                    :type="index === 0 ? 'primary' : 'info'"
                  >
                    <div class="tracking-content">
                      <p class="font-medium text-gray-800">{{ track.status }}</p>
                      <p class="text-gray-600 text-sm">{{ track.location }}</p>
                    </div>
                  </el-timeline-item>
                </el-timeline>
              </div>
            </div>
          </div>

          <!-- 操作按钮 -->
          <div class="order-actions bg-white rounded-xl shadow-lg p-6">
            <h2 class="text-xl font-bold text-gray-800 mb-4">订单操作</h2>
            <div class="action-buttons flex flex-wrap gap-3">
              <!-- 待付款状态 -->
              <template v-if="order.orderStatus === 'PENDING'">
                <el-button type="primary" size="large" @click="payOrder">
                  立即付款
                </el-button>
                <el-button size="large" @click="cancelOrder">
                  取消订单
                </el-button>
              </template>
              
              <!-- 待发货状态 -->
              <template v-if="order.orderStatus === 'CONFIRMED'">
                <el-button size="large" @click="cancelOrder">
                  申请退款
                </el-button>
              </template>
              
              <!-- 待收货状态 -->
              <template v-if="order.orderStatus === 'SHIPPED'">
                <el-button type="primary" size="large" @click="confirmReceived">
                  确认收货
                </el-button>
                <el-button size="large" @click="trackPackage">
                  查看物流
                </el-button>
              </template>
              
              <!-- 已完成状态 -->
              <template v-if="order.orderStatus === 'DELIVERED'">
                <el-button type="primary" size="large" @click="buyAgain">
                  再次购买
                </el-button>
                <el-button size="large" @click="writeReview">
                  评价商品
                </el-button>
              </template>
              
              <!-- 通用操作 -->
              <el-button size="large" @click="contactService">
                联系客服
              </el-button>
              <el-button size="large" @click="downloadInvoice" v-if="order.orderStatus === 'DELIVERED'">
                下载发票
              </el-button>
            </div>
          </div>
        </div>
        
        <!-- 订单不存在 -->
        <div v-else-if="!isLoading" class="order-not-found text-center py-12">
          <el-icon size="64" class="text-gray-300 mb-4">
            <DocumentDelete />
          </el-icon>
          <h2 class="text-xl font-bold text-gray-600 mb-2">订单不存在</h2>
          <p class="text-gray-500 mb-4">该订单可能已被删除或不存在</p>
          <el-button type="primary" @click="$router.push('/user/center?tab=orders')">
            返回订单列表
          </el-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  ArrowLeft, 
  Clock, 
  Check, 
  Box, 
  Star, 
  Close, 
  Location,
  Phone,
  Download
} from '@element-plus/icons-vue'
import { useOrderStore } from '@/stores/order'
import { useUserStore } from '@/stores/user'
import Header from '@/components/Header.vue'
import type { Order } from '@/types'

// 使用stores和路由
const orderStore = useOrderStore()
const userStore = useUserStore()
const route = useRoute()
const router = useRouter()

// 响应式数据
const isLoading = ref(false)
const trackingDetails = ref([])

// 计算属性
const order = computed(() => orderStore.currentOrder)
const orderId = computed(() => {
  const id = route.query.id || route.params.id
  return id ? Number(id) : null
})

// 订单时间线
const orderTimeline = computed(() => {
  if (!order.value) return []
  
  const timeline = []
  
  // 订单创建
  timeline.push({
    title: '订单已创建',
    description: '您的订单已成功创建，等待付款',
    time: order.value.createdAt,
    type: 'primary',
    icon: Clock
  })
  
  // 订单支付
  if (order.value.orderStatus !== 'PENDING') {
    timeline.push({
      title: '付款成功',
      description: '您的订单已付款成功，商家正在准备发货',
      time: order.value.updatedAt,
      type: 'success',
      icon: Check
    })
  }
  
  // 订单发货
  if (order.value.orderStatus === 'SHIPPED' || order.value.orderStatus === 'DELIVERED') {
    timeline.push({
      title: '商品已发货',
      description: '您的订单已发货，请注意查收',
      time: order.value.updatedAt,
      type: 'success',
      icon: Box
    })
  }
  
  // 订单完成
  if (order.value.orderStatus === 'DELIVERED') {
    timeline.push({
      title: '订单已完成',
      description: '您已确认收货，订单完成',
      time: order.value.updatedAt,
      type: 'success',
      icon: Star
    })
  }
  
  // 订单取消
  if (order.value.orderStatus === 'CANCELLED') {
    timeline.push({
      title: '订单已取消',
      description: '订单已取消',
      time: order.value.updatedAt,
      type: 'danger',
      icon: Close
    })
  }
  
  return timeline.reverse()
})

/**
 * 格式化日期时间
 * @param date 日期
 */
const formatDateTime = (date: string | Date | undefined) => {
  if (!date) return '未知'
  return new Date(date).toLocaleString('zh-CN')
}

/**
 * 获取订单状态类型
 * @param status 订单状态
 */
const getOrderStatusType = (status: string | undefined) => {
  const statusMap: Record<string, string> = {
    pending: 'warning',
    paid: 'info',
    shipped: 'primary',
    completed: 'success',
    cancelled: 'danger'
  }
  return statusMap[status || ''] || 'info'
}

/**
 * 获取订单状态文本
 * @param status 订单状态
 */
const getOrderStatusText = (status: string | undefined) => {
  const statusMap: Record<string, string> = {
    pending: '待付款',
    paid: '待发货',
    shipped: '待收货',
    completed: '已完成',
    cancelled: '已取消'
  }
  return statusMap[status || ''] || '未知状态'
}

/**
 * 获取支付方式文本
 * @param method 支付方式
 */
const getPaymentMethodText = (method: string | undefined) => {
  const methodMap: Record<string, string> = {
    alipay: '支付宝',
    wechat: '微信支付',
    bank: '银行卡',
    cod: '货到付款'
  }
  return methodMap[method || ''] || '未知'
}

/**
 * 获取配送方式文本
 * @param method 配送方式
 */
const getShippingMethodText = (method: string | undefined) => {
  const methodMap: Record<string, string> = {
    express: '快递配送',
    pickup: '到店自提',
    same_day: '当日达',
    next_day: '次日达'
  }
  return methodMap[method || ''] || '未知'
}

/**
 * 获取订单商品图片
 * @param item 订单商品
 */
const getOrderItemImage = (item: any) => {
  if (item.isCustom) {
    return 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=custom%20preserved%20flower%20arrangement&image_size=square'
  }
  return item.image || 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=preserved%20flower%20product&image_size=square'
}

/**
 * 获取订单商品名称
 * @param item 订单商品
 */
const getOrderItemName = (item: any) => {
  if (item.isCustom) {
    return '定制永生花'
  }
  return item.name || '永生花商品'
}

/**
 * 获取订单商品描述
 * @param item 订单商品
 */
const getOrderItemDescription = (item: any) => {
  if (item.isCustom) {
    return '根据您的需求精心定制'
  }
  return item.description || '精美永生花，永恒绽放'
}

/**
 * 获取订单详情
 */
const fetchOrderDetail = async () => {
  if (!orderId.value) {
    ElMessage.error('订单ID无效')
    router.push('/user/center?tab=orders')
    return
  }
  
  isLoading.value = true
  try {
    await orderStore.fetchOrderDetail(orderId.value)
    
    if (!order.value) {
      ElMessage.error('订单不存在')
      return
    }
  } catch (error) {
    ElMessage.error('获取订单详情失败')
    console.error('获取订单详情错误:', error)
  } finally {
    isLoading.value = false
  }
}

/**
 * 支付订单
 */
const payOrder = async () => {
  if (!order.value) return
  
  try {
    // 支付功能待实现
    console.log('支付订单:', order.value.id)
    const result = { success: true, message: '支付成功' }
    if (result.success) {
      ElMessage.success('支付成功')
      await fetchOrderDetail()
    } else {
      ElMessage.error(result.message || '支付失败')
    }
  } catch (error) {
    ElMessage.error('支付失败')
  }
}

/**
 * 取消订单
 */
const cancelOrder = async () => {
  if (!order.value) return
  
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
    
    const result = await orderStore.cancelOrder(order.value.id)
    if (result.success) {
      ElMessage.success('订单已取消')
      await fetchOrderDetail()
    } else {
      ElMessage.error(result.message || '取消失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('取消失败')
    }
  }
}

/**
 * 确认收货
 */
const confirmReceived = async () => {
  if (!order.value) return
  
  try {
    await ElMessageBox.confirm(
      '确认已收到商品吗？',
      '确认收货',
      {
        confirmButtonText: '确认',
        cancelButtonText: '取消',
        type: 'info'
      }
    )
    
    // 确认收货功能待实现
    console.log('确认收货:', order.value.id)
    const result = { success: true, message: '确认收货成功' }
    if (result.success) {
      ElMessage.success('确认收货成功')
      await fetchOrderDetail()
    } else {
      ElMessage.error(result.message || '操作失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('操作失败')
    }
  }
}

/**
 * 查看物流
 */
const trackPackage = async () => {
  if (!order.value) {
    ElMessage.info('暂无物流信息')
    return
  }
  
  try {
    // TODO: 调用物流查询API
    trackingDetails.value = [
      {
        time: new Date(),
        status: '快件已到达目的地网点',
        location: '北京市朝阳区'
      },
      {
        time: new Date(Date.now() - 2 * 60 * 60 * 1000),
        status: '快件正在运输途中',
        location: '河北省廊坊市'
      },
      {
        time: new Date(Date.now() - 24 * 60 * 60 * 1000),
        status: '快件已发出',
        location: '上海市浦东新区'
      }
    ]
    
    ElMessage.success('物流信息已更新')
  } catch (error) {
    ElMessage.error('获取物流信息失败')
  }
}

/**
 * 再次购买
 */
const buyAgain = async () => {
  if (!order.value) return
  
  try {
    // 将订单商品添加到购物车
    for (const item of order.value.items) {
      if (item.customizationData) {
        // 跳转到定制页面
        router.push('/customize')
        return
      } else {
        // 添加到购物车
        // TODO: 调用添加到购物车API
      }
    }
    
    ElMessage.success('商品已添加到购物车')
    router.push('/cart')
  } catch (error) {
    ElMessage.error('操作失败')
  }
}

/**
 * 评价商品
 */
const writeReview = () => {
  // TODO: 跳转到评价页面
  ElMessage.info('评价功能开发中...')
}

/**
 * 联系客服
 */
const contactService = () => {
  // TODO: 打开客服对话
  ElMessage.info('客服功能开发中...')
}

/**
 * 下载发票
 */
const downloadInvoice = () => {
  // TODO: 下载发票
  ElMessage.info('发票下载功能开发中...')
}

// 组件挂载时获取订单详情
onMounted(async () => {
  // 检查登录状态
  if (!userStore.isAuthenticated) {
    ElMessage.warning('请先登录')
    router.push('/login')
    return
  }
  
  await fetchOrderDetail()
})
</script>

<style scoped>
.info-item {
  @apply space-y-1;
}

.info-item label {
  @apply block;
}

.timeline-content,
.tracking-content {
  @apply space-y-1;
}

.item-card:hover {
  @apply shadow-md;
}

.address-card {
  @apply transition-all duration-200;
}

.custom-details {
  @apply space-y-1;
}

.action-buttons {
  @apply flex-wrap;
}

/* 响应式调整 */
@media (max-width: 768px) {
  .page-header .flex {
    @apply flex-col space-x-0 space-y-4;
  }
  
  .grid {
    @apply grid-cols-1;
  }
  
  .item-card .flex {
    @apply flex-col space-x-0 space-y-4;
  }
  
  .item-price {
    @apply text-left;
  }
  
  .action-buttons {
    @apply flex-col;
  }
  
  .action-buttons .el-button {
    @apply w-full;
  }
}

@media (max-width: 640px) {
  .summary-details {
    @apply text-sm;
  }
  
  .tracking-info .flex {
    @apply flex-col space-x-0 space-y-2;
  }
}
</style>