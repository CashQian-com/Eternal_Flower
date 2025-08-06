<template>
  <div class="cart-page">
    <!-- 导航栏 -->
    <Header />
    <!-- 页面头部 -->
    <div class="page-header bg-gray-50 py-8">
      <div class="container mx-auto px-4">
        <div class="flex items-center justify-between">
          <div>
            <h1 class="text-3xl font-bold text-gray-800 mb-2">购物车</h1>
            <p class="text-gray-600">管理您的商品，随时调整数量</p>
          </div>
          <div class="text-right">
            <p class="text-sm text-gray-500">共 {{ itemCount }} 件商品</p>
            <p class="text-2xl font-bold text-pink-500">¥{{ totalAmount }}</p>
          </div>
        </div>
      </div>
    </div>

    <div class="container mx-auto px-4 py-8">
      <!-- 购物车为空 -->
      <div v-if="isEmpty" class="empty-cart text-center py-16">
        <div class="max-w-md mx-auto">
          <el-icon size="80" class="text-gray-300 mb-6">
            <ShoppingCart />
          </el-icon>
          <h2 class="text-2xl font-bold text-gray-600 mb-4">购物车是空的</h2>
          <p class="text-gray-500 mb-8">快去挑选您喜欢的永生花吧！</p>
          <div class="space-x-4">
            <el-button type="primary" size="large" @click="$router.push('/products')">
              去购物
            </el-button>
            <el-button size="large" @click="$router.push('/customize')">
              定制永生花
            </el-button>
          </div>
        </div>
      </div>

      <!-- 购物车有商品 -->
      <div v-else class="cart-content">
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <!-- 商品列表 -->
          <div class="lg:col-span-2">
            <div class="bg-white rounded-xl shadow-lg overflow-hidden">
              <!-- 表头 -->
              <div class="cart-header bg-gray-50 px-6 py-4 border-b">
                <div class="grid grid-cols-12 gap-4 items-center">
                  <div class="col-span-1">
                    <el-checkbox 
                      v-model="selectAll" 
                      @change="handleSelectAll"
                      :indeterminate="isIndeterminate"
                    >
                    </el-checkbox>
                  </div>
                  <div class="col-span-5">
                    <span class="font-medium text-gray-700">商品信息</span>
                  </div>
                  <div class="col-span-2 text-center">
                    <span class="font-medium text-gray-700">单价</span>
                  </div>
                  <div class="col-span-2 text-center">
                    <span class="font-medium text-gray-700">数量</span>
                  </div>
                  <div class="col-span-2 text-center">
                    <span class="font-medium text-gray-700">操作</span>
                  </div>
                </div>
              </div>

              <!-- 商品列表 -->
              <div class="cart-items">
                <div 
                  v-for="item in items" 
                  :key="item.id"
                  class="cart-item px-6 py-4 border-b border-gray-100 hover:bg-gray-50 transition-colors duration-200"
                >
                  <div class="grid grid-cols-12 gap-4 items-center">
                    <!-- 选择框 -->
                    <div class="col-span-1">
                      <el-checkbox 
                        v-model="item.selected" 
                        @change="updateSelection"
                      >
                      </el-checkbox>
                    </div>

                    <!-- 商品信息 -->
                    <div class="col-span-5">
                      <div class="flex items-center space-x-4">
                        <img 
                          :src="getProductImage(item)" 
                          :alt="getProductName(item)" 
                          class="w-16 h-16 object-cover rounded-lg"
                        />
                        <div class="flex-1">
                          <h3 class="font-semibold text-gray-800 mb-1">
                            {{ getProductName(item) }}
                          </h3>
                          <p class="text-sm text-gray-600 mb-1">
                            {{ getProductDescription(item) }}
                          </p>
                          <!-- 定制信息 -->
                          <div v-if="item.customizationData" class="text-xs text-gray-500">
                            <div v-if="item.customizationData.flowers?.length">
                              花材: {{ item.customizationData.flowers.join(', ') }}
                            </div>
                            <div v-if="item.customizationData.colors?.length">
                              颜色: {{ item.customizationData.colors.join(', ') }}
                            </div>
                            <div v-if="item.customizationData?.size">
                              尺寸: {{ item.customizationData.size }}
                            </div>
                            <div v-if="item.customizationData?.packaging">
                              包装: {{ item.customizationData.packaging }}
                            </div>
                          </div>
                          <!-- 库存状态 -->
                          <div class="mt-1">
                            <span 
                              v-if="getProductStock(item) > 0" 
                              class="text-xs text-green-600"
                            >
                              库存充足
                            </span>
                            <span 
                              v-else 
                              class="text-xs text-red-600"
                            >
                              库存不足
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <!-- 单价 -->
                    <div class="col-span-2 text-center">
                      <span class="text-lg font-semibold text-gray-800">
                        ¥{{ getItemPrice(item) }}
                      </span>
                    </div>

                    <!-- 数量 -->
                    <div class="col-span-2 text-center">
                      <el-input-number 
                        v-model="item.quantity" 
                        :min="1" 
                        :max="getProductStock(item)"
                        size="small"
                        @change="(value) => updateQuantity(item.id.toString(), value)"
                        :disabled="isLoading"
                      />
                    </div>

                    <!-- 操作 -->
                    <div class="col-span-2 text-center">
                      <div class="flex items-center justify-center space-x-2">
                        <el-button 
                          type="text" 
                          size="small" 
                          @click="toggleFavorite(item)"
                          class="text-gray-500 hover:text-pink-500"
                        >
                          <el-icon>
                            <Star class="text-gray-400" />
                          </el-icon>
                        </el-button>
                        <el-button 
                          type="text" 
                          size="small" 
                          @click="removeItem(item.id.toString())"
                          class="text-gray-500 hover:text-red-500"
                          :loading="isLoading"
                        >
                          <el-icon><Delete /></el-icon>
                        </el-button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- 批量操作 -->
              <div class="cart-actions px-6 py-4 bg-gray-50 border-t">
                <div class="flex items-center justify-between">
                  <div class="flex items-center space-x-4">
                    <el-button 
                      size="small" 
                      @click="removeSelected"
                      :disabled="selectedItems.length === 0 || isLoading"
                    >
                      删除选中
                    </el-button>
                    <el-button 
                      size="small" 
                      @click="favoriteSelected"
                      :disabled="selectedItems.length === 0 || isLoading"
                    >
                      收藏选中
                    </el-button>
                    <el-button 
                      size="small" 
                      @click="clearCart"
                      :disabled="items.length === 0 || isLoading"
                    >
                      清空购物车
                    </el-button>
                  </div>
                  <div class="text-sm text-gray-600">
                    已选择 {{ selectedItems.length }} 件商品
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 结算区域 -->
          <div class="lg:col-span-1">
            <div class="bg-white rounded-xl shadow-lg p-6 sticky top-4">
              <h3 class="text-xl font-bold text-gray-800 mb-4">订单总结</h3>
              
              <!-- 优惠券 -->
              <div class="coupon-section mb-6">
                <h4 class="font-medium text-gray-700 mb-3">优惠券</h4>
                <div class="flex space-x-2">
                  <el-input 
                    v-model="couponCode" 
                    placeholder="请输入优惠券代码"
                    size="small"
                  />
                  <el-button 
                    size="small" 
                    @click="applyCoupon"
                    :loading="isApplyingCoupon"
                  >
                    使用
                  </el-button>
                </div>
                <div v-if="appliedCoupon" class="mt-2 p-2 bg-green-50 rounded text-sm">
                  <div class="flex items-center justify-between">
                    <span class="text-green-600">{{ appliedCoupon.name }}</span>
                    <el-button 
                      type="text" 
                      size="small" 
                      @click="removeCoupon"
                      class="text-red-500"
                    >
                      移除
                    </el-button>
                  </div>
                  <div class="text-green-600 font-medium">
                    -¥{{ appliedCoupon.discount }}
                  </div>
                </div>
              </div>
              
              <!-- 价格明细 -->
              <div class="price-details space-y-3 mb-6">
                <div class="flex justify-between text-sm">
                  <span class="text-gray-600">商品总价</span>
                  <span class="text-gray-800">¥{{ subtotal }}</span>
                </div>
                <div class="flex justify-between text-sm">
                  <span class="text-gray-600">运费</span>
                  <span class="text-gray-800">
                    {{ shippingFee > 0 ? `¥${shippingFee}` : '免费' }}
                  </span>
                </div>
                <div v-if="appliedCoupon" class="flex justify-between text-sm">
                  <span class="text-gray-600">优惠券折扣</span>
                  <span class="text-green-600">-¥{{ appliedCoupon.discount }}</span>
                </div>
                <div class="border-t pt-3">
                  <div class="flex justify-between items-center">
                    <span class="text-lg font-semibold text-gray-800">总计</span>
                    <span class="text-2xl font-bold text-pink-500">¥{{ finalTotal }}</span>
                  </div>
                </div>
              </div>
              
              <!-- 结算按钮 -->
              <div class="checkout-actions space-y-3">
                <el-button 
                  type="primary" 
                  size="large" 
                  class="w-full bg-gradient-to-r from-pink-500 to-purple-600 border-0"
                  @click="checkout"
                  :disabled="selectedItems.length === 0 || isLoading"
                  :loading="isCheckingOut"
                >
                  立即结算 ({{ selectedItems.length }})
                </el-button>
                <el-button 
                  size="large" 
                  class="w-full"
                  @click="$router.push('/products')"
                >
                  继续购物
                </el-button>
              </div>
              
              <!-- 服务保障 -->
              <div class="service-guarantee mt-6 pt-6 border-t border-gray-200">
                <h4 class="font-medium text-gray-700 mb-3">服务保障</h4>
                <div class="space-y-2 text-sm text-gray-600">
                  <div class="flex items-center space-x-2">
                    <el-icon class="text-green-500"><Check /></el-icon>
                    <span>7天无理由退换</span>
                  </div>
                  <div class="flex items-center space-x-2">
                    <el-icon class="text-green-500"><Check /></el-icon>
                    <span>正品保证</span>
                  </div>
                  <div class="flex items-center space-x-2">
                    <el-icon class="text-green-500"><Check /></el-icon>
                    <span>免费配送</span>
                  </div>
                  <div class="flex items-center space-x-2">
                    <el-icon class="text-green-500"><Check /></el-icon>
                    <span>专业包装</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useCartStore } from '@/stores/cart'
import { useProductStore } from '@/stores/product'
import { useUserStore } from '@/stores/user'
import Header from '@/components/Header.vue'
import type { CartItem } from '@/types'

// 使用stores和路由
const cartStore = useCartStore()
const productStore = useProductStore()
const userStore = useUserStore()
const router = useRouter()

// 响应式数据
const couponCode = ref('')
const appliedCoupon = ref<any>(null)
const isApplyingCoupon = ref(false)
const isCheckingOut = ref(false)

// 计算属性
const items = computed(() => cartStore.items.map(item => ({ ...item, selected: true })))
const itemCount = computed(() => cartStore.itemCount)
const totalAmount = computed(() => cartStore.totalAmount)
const isEmpty = computed(() => cartStore.isEmpty)
const isLoading = computed(() => cartStore.isLoading)
const isAuthenticated = computed(() => userStore.isAuthenticated)

// 选中的商品
const selectedItems = computed(() => items.value.filter(item => item.selected))

// 全选状态
const selectAll = computed({
  get: () => items.value.length > 0 && items.value.every(item => item.selected),
  set: (value) => {
    items.value.forEach(item => {
      item.selected = value
    })
  }
})

// 半选状态
const isIndeterminate = computed(() => {
  const selectedCount = selectedItems.value.length
  return selectedCount > 0 && selectedCount < items.value.length
})

// 价格计算
const subtotal = computed(() => {
  return selectedItems.value.reduce((total, item) => {
    return total + getItemPrice(item) * item.quantity
  }, 0)
})

const shippingFee = computed(() => {
  // 满99免运费
  return subtotal.value >= 99 ? 0 : 10
})

const finalTotal = computed(() => {
  let total = subtotal.value + shippingFee.value
  if (appliedCoupon.value) {
    total -= appliedCoupon.value.discount
  }
  return Math.max(0, total)
})

/**
 * 获取商品图片
 * @param item 购物车商品
 */
const getProductImage = (item: CartItem) => {
  if (item.customizationData) {
    return 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=beautiful%20preserved%20flower%20arrangement%20custom%20design&image_size=square'
  }
  const product = productStore.products.find(p => p.id === item.productId)
  return product?.mainImageUrl || 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=preserved%20flower%20product&image_size=square'
}

/**
 * 获取商品名称
 * @param item 购物车商品
 */
const getProductName = (item: CartItem) => {
  if (item.customizationData) {
    return '定制永生花'
  }
  const product = productStore.products.find(p => p.id === item.productId)
  return product?.name || '未知商品'
}

/**
 * 获取商品描述
 * @param item 购物车商品
 */
const getProductDescription = (item: CartItem) => {
  if (item.customizationData) {
    return '根据您的喜好精心定制'
  }
  const product = productStore.products.find(p => p.id === item.productId)
  return product?.description || ''
}

/**
 * 获取商品库存
 * @param item 购物车商品
 */
const getProductStock = (item: CartItem) => {
  if (item.customizationData) {
    return 999 // 定制商品库存充足
  }
  const product = productStore.products.find(p => p.id === item.productId)
  return product?.stockQuantity || 0
}

/**
 * 获取商品单价
 * @param item 购物车商品
 */
const getItemPrice = (item: CartItem) => {
  if (item.customizationData && item.customizationData.totalPrice) {
    return item.customizationData.totalPrice
  }
  
  const product = productStore.products.find(p => p.id === item.productId)
  return product?.price || 0
}

/**
 * 处理全选
 * @param value 是否全选
 */
const handleSelectAll = (value: boolean) => {
  items.value.forEach(item => {
    item.selected = value
  })
}

/**
 * 更新选择状态
 */
const updateSelection = () => {
  // 选择状态已通过v-model自动更新
}

/**
 * 更新商品数量
 * @param itemId 商品ID
 * @param quantity 新数量
 */
const updateQuantity = async (itemId: string, quantity: number) => {
  try {
    await cartStore.updateQuantity(parseInt(itemId), quantity)
  } catch (error) {
    ElMessage.error('更新数量失败')
  }
}

/**
 * 移除商品
 * @param itemId 商品ID
 */
const removeItem = async (itemId: string) => {
  try {
    await ElMessageBox.confirm(
      '确定要从购物车中移除这件商品吗？',
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    await cartStore.removeFromCart(parseInt(itemId))
    ElMessage.success('商品已移除')
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('移除失败')
    }
  }
}

/**
 * 切换收藏状态
 * @param item 购物车商品
 */
const toggleFavorite = (item: CartItem) => {
  // TODO: 实现收藏功能
  ElMessage.success('收藏功能开发中')
}

/**
 * 删除选中商品
 */
const removeSelected = async () => {
  if (selectedItems.value.length === 0) {
    return
  }
  
  try {
    await ElMessageBox.confirm(
      `确定要删除选中的 ${selectedItems.value.length} 件商品吗？`,
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    for (const item of selectedItems.value) {
      await cartStore.removeFromCart(item.id)
    }
    
    ElMessage.success('选中商品已删除')
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

/**
 * 收藏选中商品
 */
const favoriteSelected = () => {
  if (selectedItems.value.length === 0) {
    return
  }
  
  // TODO: 实现收藏功能
  ElMessage.success(`已将 ${selectedItems.value.length} 件商品添加到收藏`)
}

/**
 * 清空购物车
 */
const clearCart = async () => {
  try {
    await ElMessageBox.confirm(
      '确定要清空购物车吗？此操作不可恢复。',
      '确认清空',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    await cartStore.clearCart()
    ElMessage.success('购物车已清空')
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('清空失败')
    }
  }
}

/**
 * 应用优惠券
 */
const applyCoupon = async () => {
  if (!couponCode.value.trim()) {
    ElMessage.warning('请输入优惠券代码')
    return
  }
  
  isApplyingCoupon.value = true
  
  try {
    // TODO: 调用API验证优惠券
    // 模拟优惠券验证
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    // 模拟优惠券数据
    const mockCoupons = [
      { code: 'WELCOME10', name: '新用户优惠券', discount: 10 },
      { code: 'SAVE20', name: '满减优惠券', discount: 20 },
      { code: 'VIP50', name: 'VIP专享券', discount: 50 }
    ]
    
    const coupon = mockCoupons.find(c => c.code === couponCode.value.toUpperCase())
    
    if (coupon) {
      appliedCoupon.value = coupon
      ElMessage.success('优惠券使用成功')
      couponCode.value = ''
    } else {
      ElMessage.error('优惠券代码无效')
    }
  } catch (error) {
    ElMessage.error('优惠券验证失败')
  } finally {
    isApplyingCoupon.value = false
  }
}

/**
 * 移除优惠券
 */
const removeCoupon = () => {
  appliedCoupon.value = null
  ElMessage.success('优惠券已移除')
}

/**
 * 结算
 */
const checkout = async () => {
  if (!isAuthenticated.value) {
    ElMessage.warning('请先登录后再进行结算')
    router.push('/login')
    return
  }
  
  if (selectedItems.value.length === 0) {
    ElMessage.warning('请选择要结算的商品')
    return
  }
  
  isCheckingOut.value = true
  
  try {
    // 检查库存
    for (const item of selectedItems.value) {
      if (!item.customizationData) {
        const stock = getProductStock(item)
        if (stock < item.quantity) {
          ElMessage.error(`商品 ${getProductName(item)} 库存不足`)
          return
        }
      }
    }
    
    // 准备结算数据
    const checkoutData = {
      items: selectedItems.value.map(item => ({
        id: item.id,
        productId: item.productId,
        quantity: item.quantity,
        price: getItemPrice(item),
        customizationData: item.customizationData
      })),
      subtotal: subtotal.value,
      shippingFee: shippingFee.value,
      coupon: appliedCoupon.value,
      total: finalTotal.value
    }
    
    // 跳转到结算页面
    router.push({
      path: '/checkout',
      query: {
        data: JSON.stringify(checkoutData)
      }
    })
  } catch (error) {
    ElMessage.error('结算失败')
  } finally {
    isCheckingOut.value = false
  }
}

// 组件挂载时初始化
onMounted(async () => {
  // 加载购物车数据
  await cartStore.fetchCartItems()
  
  // 确保产品数据已加载
  if (productStore.products.length === 0) {
    await productStore.fetchProducts()
  }
})
</script>

<style scoped>
.cart-item:last-child {
  @apply border-b-0;
}

.cart-header {
  @apply sticky top-0 z-10;
}

.price-details {
  @apply text-sm;
}

.service-guarantee {
  @apply text-xs;
}

/* 响应式调整 */
@media (max-width: 768px) {
  .cart-item .grid {
    grid-template-columns: 1fr;
    gap: 0.5rem;
  }
  
  .cart-item .grid > div {
    grid-column: span 1 / span 1;
  }
  
  .cart-header {
    display: none;
  }
}
</style>