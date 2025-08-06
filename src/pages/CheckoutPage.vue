<template>
  <div class="checkout-page">
    <!-- 页面头部 -->
    <div class="page-header bg-gray-50 py-8">
      <div class="container mx-auto px-4">
        <div class="flex items-center justify-between">
          <div>
            <h1 class="text-3xl font-bold text-gray-800 mb-2">确认订单</h1>
            <p class="text-gray-600">请确认您的订单信息和配送地址</p>
          </div>
          <div class="text-right">
            <p class="text-sm text-gray-500">共 {{ orderData?.items?.length || 0 }} 件商品</p>
            <p class="text-2xl font-bold text-pink-500">¥{{ orderData?.total || 0 }}</p>
          </div>
        </div>
      </div>
    </div>

    <div class="container mx-auto px-4 py-8">
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <!-- 主要内容区域 -->
        <div class="lg:col-span-2 space-y-6">
          <!-- 收货地址 -->
          <div class="address-section bg-white rounded-xl shadow-lg p-6">
            <div class="flex items-center justify-between mb-4">
              <h2 class="text-xl font-bold text-gray-800">收货地址</h2>
              <el-button 
                type="primary" 
                size="small" 
                @click="showAddressDialog = true"
              >
                新增地址
              </el-button>
            </div>
            
            <!-- 地址列表 -->
            <div v-if="userAddresses.length > 0" class="address-list space-y-3">
              <div 
                v-for="address in userAddresses" 
                :key="address.id"
                class="address-item p-4 border-2 rounded-lg cursor-pointer transition-all duration-200 hover:shadow-md"
                :class="{
                  'border-pink-500 bg-pink-50': selectedAddress?.id === address.id,
                  'border-gray-200': selectedAddress?.id !== address.id
                }"
                @click="selectAddress(address)"
              >
                <div class="flex items-start justify-between">
                  <div class="flex-1">
                    <div class="flex items-center space-x-2 mb-2">
                      <span class="font-semibold text-gray-800">{{ address.recipientName }}</span>
                      <span class="text-gray-600">{{ address.phone }}</span>
                      <el-tag v-if="address.isDefault" type="success" size="small">默认</el-tag>
                    </div>
                    <p class="text-gray-600 text-sm mb-2">
                      {{ address.province }} {{ address.city }} {{ address.district }} {{ address.detailAddress }}
                    </p>

                  </div>
                  <div class="flex items-center space-x-2">
                    <el-button 
                      type="text" 
                      size="small" 
                      @click.stop="editAddress(address)"
                    >
                      编辑
                    </el-button>
                    <el-button 
                      type="text" 
                      size="small" 
                      @click.stop="deleteAddress(address.id)"
                      class="text-red-500"
                    >
                      删除
                    </el-button>
                  </div>
                </div>
              </div>
            </div>
            
            <!-- 无地址提示 -->
            <div v-else class="no-address text-center py-8">
              <el-icon size="48" class="text-gray-300 mb-4">
                <Location />
              </el-icon>
              <p class="text-gray-500 mb-4">您还没有收货地址</p>
              <el-button type="primary" @click="showAddressDialog = true">
                添加收货地址
              </el-button>
            </div>
          </div>

          <!-- 配送方式 -->
          <div class="delivery-section bg-white rounded-xl shadow-lg p-6">
            <h2 class="text-xl font-bold text-gray-800 mb-4">配送方式</h2>
            <div class="delivery-options space-y-3">
              <div 
                v-for="option in deliveryOptions" 
                :key="option.id"
                class="delivery-option p-4 border-2 rounded-lg cursor-pointer transition-all duration-200 hover:shadow-md"
                :class="{
                  'border-pink-500 bg-pink-50': selectedDelivery?.id === option.id,
                  'border-gray-200': selectedDelivery?.id !== option.id
                }"
                @click="selectDelivery(option)"
              >
                <div class="flex items-center justify-between">
                  <div class="flex items-center space-x-3">
                    <el-icon size="24" class="text-pink-500">
                      <Truck />
                    </el-icon>
                    <div>
                      <h3 class="font-semibold text-gray-800">{{ option.name }}</h3>
                      <p class="text-sm text-gray-600">{{ option.description }}</p>
                      <p class="text-xs text-gray-500">{{ option.estimatedTime }}</p>
                    </div>
                  </div>
                  <div class="text-right">
                    <span class="text-lg font-semibold text-pink-500">
                      {{ option.fee > 0 ? `¥${option.fee}` : '免费' }}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 支付方式 -->
          <div class="payment-section bg-white rounded-xl shadow-lg p-6">
            <h2 class="text-xl font-bold text-gray-800 mb-4">支付方式</h2>
            <div class="payment-options space-y-3">
              <div 
                v-for="method in paymentMethods" 
                :key="method.id"
                class="payment-option p-4 border-2 rounded-lg cursor-pointer transition-all duration-200 hover:shadow-md"
                :class="{
                  'border-pink-500 bg-pink-50': selectedPayment?.id === method.id,
                  'border-gray-200': selectedPayment?.id !== method.id
                }"
                @click="selectPayment(method)"
              >
                <div class="flex items-center justify-between">
                  <div class="flex items-center space-x-3">
                    <img 
                      :src="method.icon" 
                      :alt="method.name" 
                      class="w-8 h-8 object-contain"
                    />
                    <div>
                      <h3 class="font-semibold text-gray-800">{{ method.name }}</h3>
                      <p class="text-sm text-gray-600">{{ method.description }}</p>
                    </div>
                  </div>
                  <div v-if="method.discount" class="text-right">
                    <span class="text-sm text-green-600">{{ method.discount }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 订单备注 -->
          <div class="note-section bg-white rounded-xl shadow-lg p-6">
            <h2 class="text-xl font-bold text-gray-800 mb-4">订单备注</h2>
            <el-input 
              v-model="orderNote" 
              type="textarea" 
              :rows="3"
              placeholder="请输入订单备注（选填）"
              maxlength="200"
              show-word-limit
            />
          </div>
        </div>

        <!-- 订单总结 -->
        <div class="lg:col-span-1">
          <div class="order-summary bg-white rounded-xl shadow-lg p-6 sticky top-4">
            <h3 class="text-xl font-bold text-gray-800 mb-4">订单总结</h3>
            
            <!-- 商品列表 -->
            <div class="order-items mb-6">
              <div 
                v-for="item in orderData?.items || []" 
                :key="item.id"
                class="order-item flex items-center space-x-3 mb-4 pb-4 border-b border-gray-100 last:border-b-0 last:mb-0 last:pb-0"
              >
                <img 
                  :src="getItemImage(item)" 
                  :alt="getItemName(item)" 
                  class="w-12 h-12 object-cover rounded-lg"
                />
                <div class="flex-1">
                  <h4 class="font-medium text-gray-800 text-sm">{{ getItemName(item) }}</h4>
                  <p class="text-xs text-gray-600">数量: {{ item.quantity }}</p>
                  <div v-if="item.isCustom && item.customization" class="text-xs text-gray-500 mt-1">
                    <div v-if="item.customization.materials?.length">
                      {{ item.customization.materials.map(m => m.name).join(', ') }}
                    </div>
                  </div>
                </div>
                <div class="text-right">
                  <span class="font-semibold text-gray-800">¥{{ item.price * item.quantity }}</span>
                </div>
              </div>
            </div>
            
            <!-- 价格明细 -->
            <div class="price-details space-y-3 mb-6">
              <div class="flex justify-between text-sm">
                <span class="text-gray-600">商品总价</span>
                <span class="text-gray-800">¥{{ orderData?.subtotal || 0 }}</span>
              </div>
              <div class="flex justify-between text-sm">
                <span class="text-gray-600">配送费</span>
                <span class="text-gray-800">
                  {{ (selectedDelivery?.fee || orderData?.shippingFee || 0) > 0 ? `¥${selectedDelivery?.fee || orderData?.shippingFee || 0}` : '免费' }}
                </span>
              </div>
              <div v-if="orderData?.coupon" class="flex justify-between text-sm">
                <span class="text-gray-600">优惠券折扣</span>
                <span class="text-green-600">-¥{{ orderData.coupon.discount }}</span>
              </div>
              <div v-if="selectedPayment?.discountAmount" class="flex justify-between text-sm">
                <span class="text-gray-600">支付优惠</span>
                <span class="text-green-600">-¥{{ selectedPayment.discountAmount }}</span>
              </div>
              <div class="border-t pt-3">
                <div class="flex justify-between items-center">
                  <span class="text-lg font-semibold text-gray-800">应付总额</span>
                  <span class="text-2xl font-bold text-pink-500">¥{{ finalTotal }}</span>
                </div>
              </div>
            </div>
            
            <!-- 提交订单 -->
            <div class="submit-order">
              <el-button 
                type="primary" 
                size="large" 
                class="w-full bg-gradient-to-r from-pink-500 to-purple-600 border-0"
                @click="submitOrder"
                :disabled="!canSubmit"
                :loading="isSubmitting"
              >
                提交订单
              </el-button>
              <p class="text-xs text-gray-500 text-center mt-2">
                点击提交订单即表示您同意我们的
                <a href="#" class="text-pink-500">服务条款</a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 地址编辑对话框 -->
    <el-dialog 
      v-model="showAddressDialog" 
      :title="editingAddress ? '编辑地址' : '新增地址'"
      width="500px"
      @close="resetAddressForm"
    >
      <el-form 
        ref="addressFormRef" 
        :model="addressForm" 
        :rules="addressRules" 
        label-width="80px"
      >
        <el-form-item label="收货人" prop="receiverName">
          <el-input v-model="addressForm.receiverName" placeholder="请输入收货人姓名" />
        </el-form-item>
        <el-form-item label="手机号" prop="receiverPhone">
          <el-input v-model="addressForm.receiverPhone" placeholder="请输入手机号" />
        </el-form-item>
        <el-form-item label="省市区" prop="region">
          <el-cascader 
            v-model="addressForm.region" 
            :options="regionOptions" 
            placeholder="请选择省市区"
            class="w-full"
          />
        </el-form-item>
        <el-form-item label="详细地址" prop="detailAddress">
          <el-input 
            v-model="addressForm.detailAddress" 
            type="textarea" 
            :rows="2"
            placeholder="请输入详细地址"
          />
        </el-form-item>
        <el-form-item label="地址标签">
          <el-radio-group v-model="addressForm.label">
            <el-radio label="家">家</el-radio>
            <el-radio label="公司">公司</el-radio>
            <el-radio label="学校">学校</el-radio>
            <el-radio label="其他">其他</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item>
          <el-checkbox v-model="addressForm.isDefault">设为默认地址</el-checkbox>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="showAddressDialog = false">取消</el-button>
          <el-button type="primary" @click="saveAddress" :loading="isSavingAddress">
            保存
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, reactive } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useOrderStore } from '@/stores/order'
import { useUserStore } from '@/stores/user'
import type { UserAddress } from '@/types'

// 使用stores和路由
const orderStore = useOrderStore()
const userStore = useUserStore()
const router = useRouter()
const route = useRoute()

// 响应式数据
const orderData = ref<any>(null)
const selectedAddress = ref<UserAddress | null>(null)
const selectedDelivery = ref<any>(null)
const selectedPayment = ref<any>(null)
const orderNote = ref('')
const showAddressDialog = ref(false)
const editingAddress = ref<UserAddress | null>(null)
const isSubmitting = ref(false)
const isSavingAddress = ref(false)
const addressFormRef = ref()

// 地址表单
const addressForm = reactive({
  receiverName: '',
  receiverPhone: '',
  region: [],
  detailAddress: '',
  label: '家',
  isDefault: false
})

// 地址表单验证规则
const addressRules = {
  receiverName: [
    { required: true, message: '请输入收货人姓名', trigger: 'blur' }
  ],
  receiverPhone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
  ],
  region: [
    { required: true, message: '请选择省市区', trigger: 'change' }
  ],
  detailAddress: [
    { required: true, message: '请输入详细地址', trigger: 'blur' }
  ]
}

// 省市区选项（模拟数据）
const regionOptions = [
  {
    value: '北京市',
    label: '北京市',
    children: [
      {
        value: '北京市',
        label: '北京市',
        children: [
          { value: '朝阳区', label: '朝阳区' },
          { value: '海淀区', label: '海淀区' },
          { value: '西城区', label: '西城区' },
          { value: '东城区', label: '东城区' }
        ]
      }
    ]
  },
  {
    value: '上海市',
    label: '上海市',
    children: [
      {
        value: '上海市',
        label: '上海市',
        children: [
          { value: '浦东新区', label: '浦东新区' },
          { value: '黄浦区', label: '黄浦区' },
          { value: '静安区', label: '静安区' },
          { value: '徐汇区', label: '徐汇区' }
        ]
      }
    ]
  },
  {
    value: '广东省',
    label: '广东省',
    children: [
      {
        value: '深圳市',
        label: '深圳市',
        children: [
          { value: '南山区', label: '南山区' },
          { value: '福田区', label: '福田区' },
          { value: '罗湖区', label: '罗湖区' },
          { value: '宝安区', label: '宝安区' }
        ]
      },
      {
        value: '广州市',
        label: '广州市',
        children: [
          { value: '天河区', label: '天河区' },
          { value: '越秀区', label: '越秀区' },
          { value: '荔湾区', label: '荔湾区' },
          { value: '海珠区', label: '海珠区' }
        ]
      }
    ]
  }
]

// 配送方式选项
const deliveryOptions = [
  {
    id: 1,
    name: '标准配送',
    description: '由我们的专业配送团队为您配送',
    estimatedTime: '预计3-5个工作日送达',
    fee: 0
  },
  {
    id: 2,
    name: '加急配送',
    description: '优先处理，更快送达',
    estimatedTime: '预计1-2个工作日送达',
    fee: 20
  },
  {
    id: 3,
    name: '预约配送',
    description: '您可以选择具体的配送时间',
    estimatedTime: '按您预约的时间配送',
    fee: 10
  }
]

// 支付方式选项
const paymentMethods = [
  {
    id: 1,
    name: '微信支付',
    description: '使用微信安全支付',
    icon: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=wechat%20pay%20icon&image_size=square',
    discount: null,
    discountAmount: 0
  },
  {
    id: 2,
    name: '支付宝',
    description: '使用支付宝安全支付',
    icon: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=alipay%20icon&image_size=square',
    discount: '首次使用立减5元',
    discountAmount: 5
  },
  {
    id: 3,
    name: '银行卡支付',
    description: '支持各大银行储蓄卡和信用卡',
    icon: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=bank%20card%20icon&image_size=square',
    discount: null,
    discountAmount: 0
  }
]

// 计算属性
const userAddresses = computed(() => orderStore.userAddresses)
const isAuthenticated = computed(() => userStore.isAuthenticated)

// 最终总价
const finalTotal = computed(() => {
  let total = (orderData.value?.subtotal || 0) + (selectedDelivery.value?.fee || orderData.value?.shippingFee || 0)
  
  // 减去优惠券折扣
  if (orderData.value?.coupon) {
    total -= orderData.value.coupon.discount
  }
  
  // 减去支付优惠
  if (selectedPayment.value?.discountAmount) {
    total -= selectedPayment.value.discountAmount
  }
  
  return Math.max(0, total)
})

// 是否可以提交订单
const canSubmit = computed(() => {
  return selectedAddress.value && selectedDelivery.value && selectedPayment.value && !isSubmitting.value
})

/**
 * 获取商品图片
 * @param item 订单商品
 */
const getItemImage = (item: any) => {
  if (item.isCustom) {
    return 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=beautiful%20preserved%20flower%20arrangement%20custom%20design&image_size=square'
  }
  return 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=preserved%20flower%20product&image_size=square'
}

/**
 * 获取商品名称
 * @param item 订单商品
 */
const getItemName = (item: any) => {
  if (item.isCustom) {
    return '定制永生花'
  }
  return item.name || '永生花商品'
}

/**
 * 选择地址
 * @param address 地址信息
 */
const selectAddress = (address: UserAddress) => {
  selectedAddress.value = address
}

/**
 * 选择配送方式
 * @param delivery 配送方式
 */
const selectDelivery = (delivery: any) => {
  selectedDelivery.value = delivery
}

/**
 * 选择支付方式
 * @param payment 支付方式
 */
const selectPayment = (payment: any) => {
  selectedPayment.value = payment
}

/**
 * 编辑地址
 * @param address 地址信息
 */
const editAddress = (address: UserAddress) => {
  editingAddress.value = address
  addressForm.receiverName = address.recipientName
  addressForm.receiverPhone = address.phone
  addressForm.region = [address.province, address.city, address.district]
  addressForm.detailAddress = address.detailAddress
  addressForm.label = '家'
  addressForm.isDefault = address.isDefault
  showAddressDialog.value = true
}

/**
 * 删除地址
 * @param addressId 地址ID
 */
const deleteAddress = async (addressId: number) => {
  try {
    await ElMessageBox.confirm(
      '确定要删除这个地址吗？',
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    await orderStore.deleteAddress(addressId)
    ElMessage.success('地址已删除')
    
    // 如果删除的是当前选中的地址，清空选择
    if (selectedAddress.value?.id === addressId) {
      selectedAddress.value = null
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

/**
 * 保存地址
 */
const saveAddress = async () => {
  try {
    await addressFormRef.value.validate()
    
    isSavingAddress.value = true
    
    const addressData = {
      recipientName: addressForm.receiverName,
      phone: addressForm.receiverPhone,
      province: addressForm.region[0],
      city: addressForm.region[1],
      district: addressForm.region[2],
      detailAddress: addressForm.detailAddress,
      isDefault: addressForm.isDefault
    }
    
    if (editingAddress.value) {
      // 编辑地址
      await orderStore.updateAddress(editingAddress.value.id, addressData)
      ElMessage.success('地址已更新')
    } else {
      // 新增地址
      const result = await orderStore.addAddress(addressData)
      if (result.success) {
        ElMessage.success('地址已添加')
        
        // 如果是第一个地址或设为默认，自动选中
        if (userAddresses.value.length === 1 || addressData.isDefault) {
          selectedAddress.value = result.data
        }
      } else {
        ElMessage.error(result.message || '添加地址失败')
      }
    }
    
    showAddressDialog.value = false
    resetAddressForm()
  } catch (error) {
    ElMessage.error('保存失败')
  } finally {
    isSavingAddress.value = false
  }
}

/**
 * 重置地址表单
 */
const resetAddressForm = () => {
  editingAddress.value = null
  addressForm.receiverName = ''
  addressForm.receiverPhone = ''
  addressForm.region = []
  addressForm.detailAddress = ''
  addressForm.label = '家'
  addressForm.isDefault = false
  
  if (addressFormRef.value) {
    addressFormRef.value.resetFields()
  }
}

/**
 * 提交订单
 */
const submitOrder = async () => {
  if (!canSubmit.value) {
    ElMessage.warning('请完善订单信息')
    return
  }
  
  isSubmitting.value = true
  
  try {
    const orderInfo = {
      items: orderData.value.items,
      shippingAddressId: selectedAddress.value.id,
      paymentMethod: selectedPayment.value.name,
      remark: orderNote.value
    }
    
    const result = await orderStore.createOrder(orderInfo)
    
    if (result.success) {
      ElMessage.success('订单提交成功')
      
      // 跳转到支付页面或订单详情页面
      router.push({
        path: '/order/detail',
        query: { id: result.data.id }
      })
    } else {
      ElMessage.error(result.message || '订单提交失败')
    }
  } catch (error) {
    ElMessage.error('订单提交失败')
  } finally {
    isSubmitting.value = false
  }
}

// 组件挂载时初始化
onMounted(async () => {
  // 检查登录状态
  if (!isAuthenticated.value) {
    ElMessage.warning('请先登录')
    router.push('/login')
    return
  }
  
  // 获取订单数据
  const queryData = route.query.data
  if (queryData) {
    try {
      orderData.value = JSON.parse(queryData as string)
    } catch (error) {
      ElMessage.error('订单数据错误')
      router.push('/cart')
      return
    }
  } else {
    ElMessage.error('缺少订单数据')
    router.push('/cart')
    return
  }
  
  // 加载用户地址
  await orderStore.fetchUserAddresses()
  
  // 自动选择默认地址
  const defaultAddress = userAddresses.value.find(addr => addr.isDefault)
  if (defaultAddress) {
    selectedAddress.value = defaultAddress
  } else if (userAddresses.value.length > 0) {
    selectedAddress.value = userAddresses.value[0]
  }
  
  // 默认选择标准配送
  selectedDelivery.value = deliveryOptions[0]
  
  // 默认选择微信支付
  selectedPayment.value = paymentMethods[0]
})
</script>

<style scoped>
.address-item:hover {
  @apply shadow-md;
}

.delivery-option:hover,
.payment-option:hover {
  @apply shadow-md;
}

.order-item:last-child {
  @apply border-b-0 mb-0 pb-0;
}

/* 响应式调整 */
@media (max-width: 768px) {
  .container {
    @apply px-2;
  }
  
  .grid {
    @apply grid-cols-1;
  }
  
  .address-item,
  .delivery-option,
  .payment-option {
    @apply p-3;
  }
}
</style>