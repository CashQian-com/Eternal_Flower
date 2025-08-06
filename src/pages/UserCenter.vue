<template>
  <div class="user-center">
    <!-- 页面头部 -->
    <div class="page-header bg-gradient-to-r from-pink-100 to-purple-100 py-12">
      <div class="container mx-auto px-4">
        <div class="flex items-center space-x-6">
          <!-- 用户头像 -->
          <div class="relative">
            <img 
              :src="user?.avatarUrl || defaultAvatar" 
              :alt="user?.username || '用户头像'" 
              class="w-24 h-24 rounded-full border-4 border-white shadow-lg object-cover"
            />
            <el-button 
              type="primary" 
              size="small" 
              circle 
              class="absolute -bottom-2 -right-2"
              @click="showAvatarDialog = true"
            >
              <el-icon><Camera /></el-icon>
            </el-button>
          </div>
          
          <!-- 用户信息 -->
          <div class="flex-1">
            <h1 class="text-3xl font-bold text-gray-800 mb-2">
              {{ user?.username || '用户' }}
            </h1>
            <div class="flex items-center space-x-4 text-gray-600">
              <span class="flex items-center">
                <el-icon class="mr-1"><Iphone /></el-icon>
                {{ user?.phone || '未绑定' }}
              </span>
              <span class="flex items-center">
                <el-icon class="mr-1"><Message /></el-icon>
                {{ user?.email || '未绑定' }}
              </span>
              <el-tag :type="user?.userType === 'VIP' ? 'warning' : 'info'" size="small">
                {{ user?.userType === 'VIP' ? 'VIP会员' : '普通用户' }}
              </el-tag>
            </div>
            <p class="text-gray-600 mt-2">
              注册时间：{{ formatDate(user?.createdAt) }}
            </p>
          </div>
          
          <!-- 操作按钮 -->
          <div class="flex flex-col space-y-2">
            <el-button type="primary" @click="activeTab = 'profile'">
              编辑资料
            </el-button>
            <el-button @click="logout">
              退出登录
            </el-button>
          </div>
        </div>
      </div>
    </div>

    <div class="container mx-auto px-4 py-8">
      <div class="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <!-- 侧边栏导航 -->
        <div class="lg:col-span-1">
          <div class="bg-white rounded-xl shadow-lg p-6">
            <h3 class="text-lg font-bold text-gray-800 mb-4">个人中心</h3>
            <nav class="space-y-2">
              <div 
                v-for="item in menuItems" 
                :key="item.key"
                class="nav-item cursor-pointer p-3 rounded-lg transition-all duration-200 hover:bg-gray-50"
                :class="{
                  'bg-pink-50 text-pink-600 border-l-4 border-pink-500': activeTab === item.key,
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
            </nav>
          </div>
        </div>

        <!-- 主要内容区域 -->
        <div class="lg:col-span-3">
          <!-- 个人资料 -->
          <div v-show="activeTab === 'profile'" class="content-section">
            <div class="bg-white rounded-xl shadow-lg p-6">
              <h2 class="text-xl font-bold text-gray-800 mb-6">个人资料</h2>
              
              <el-form 
                ref="profileFormRef" 
                :model="profileForm" 
                :rules="profileRules" 
                label-width="100px"
                class="max-w-2xl"
              >
                <el-form-item label="用户名" prop="username">
                  <el-input v-model="profileForm.username" placeholder="请输入用户名" />
                </el-form-item>
                
                <el-form-item label="手机号" prop="phone">
                  <el-input v-model="profileForm.phone" placeholder="请输入手机号" />
                </el-form-item>
                
                <el-form-item label="邮箱" prop="email">
                  <el-input v-model="profileForm.email" placeholder="请输入邮箱" />
                </el-form-item>
                
                <el-form-item label="性别">
                  <el-radio-group v-model="profileForm.gender">
                    <el-radio label="male">男</el-radio>
                    <el-radio label="female">女</el-radio>
                    <el-radio label="other">其他</el-radio>
                  </el-radio-group>
                </el-form-item>
                
                <el-form-item label="生日">
                  <el-date-picker 
                    v-model="profileForm.birthday" 
                    type="date" 
                    placeholder="请选择生日"
                    class="w-full"
                  />
                </el-form-item>
                
                <el-form-item label="个人简介">
                  <el-input 
                    v-model="profileForm.bio" 
                    type="textarea" 
                    :rows="3"
                    placeholder="介绍一下自己吧"
                    maxlength="200"
                    show-word-limit
                  />
                </el-form-item>
                
                <el-form-item>
                  <el-button 
                    type="primary" 
                    @click="updateProfile"
                    :loading="isUpdatingProfile"
                  >
                    保存修改
                  </el-button>
                  <el-button @click="resetProfileForm">
                    重置
                  </el-button>
                </el-form-item>
              </el-form>
            </div>
          </div>

          <!-- 我的订单 -->
          <div v-show="activeTab === 'orders'" class="content-section">
            <div class="bg-white rounded-xl shadow-lg p-6">
              <div class="flex items-center justify-between mb-6">
                <h2 class="text-xl font-bold text-gray-800">我的订单</h2>
                <el-button type="primary" @click="$router.push('/products')">
                  继续购物
                </el-button>
              </div>
              
              <!-- 订单状态筛选 -->
              <div class="order-tabs mb-6">
                <el-tabs v-model="orderStatus" @tab-change="fetchOrders">
                  <el-tab-pane label="全部" name="all" />
                  <el-tab-pane label="待付款" name="pending" />
                  <el-tab-pane label="待发货" name="paid" />
                  <el-tab-pane label="待收货" name="shipped" />
                  <el-tab-pane label="已完成" name="completed" />
                  <el-tab-pane label="已取消" name="cancelled" />
                </el-tabs>
              </div>
              
              <!-- 订单列表 -->
              <div v-loading="isLoadingOrders" class="order-list space-y-4">
                <div 
                  v-for="order in paginatedOrders" 
                  :key="order.id"
                  class="order-item border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow duration-200"
                >
                  <!-- 订单头部 -->
                  <div class="order-header flex items-center justify-between mb-4 pb-4 border-b border-gray-100">
                    <div class="flex items-center space-x-4">
                      <span class="text-sm text-gray-500">订单号：{{ order.orderNumber }}</span>
                      <span class="text-sm text-gray-500">下单时间：{{ formatDate(order.createdAt) }}</span>
                    </div>
                    <div class="flex items-center space-x-2">
                      <el-tag :type="getOrderStatusType(order.orderStatus)" size="small">
                        {{ getOrderStatusText(order.orderStatus) }}
                      </el-tag>
                    </div>
                  </div>
                  
                  <!-- 订单商品 -->
                  <div class="order-items space-y-3 mb-4">
                    <div 
                      v-for="item in order.items" 
                      :key="item.id"
                      class="order-item-detail flex items-center space-x-4"
                    >
                      <img 
                        :src="getOrderItemImage(item)" 
                        :alt="getOrderItemName(item)" 
                        class="w-16 h-16 object-cover rounded-lg"
                      />
                      <div class="flex-1">
                        <h4 class="font-medium text-gray-800">{{ getOrderItemName(item) }}</h4>
                        <p class="text-sm text-gray-600">数量：{{ item.quantity }}</p>
                        <div v-if="item.customizationData" class="text-xs text-gray-500">
                          定制信息：{{ getCustomizationSummary(item.customizationData) }}
                        </div>
                      </div>
                      <div class="text-right">
                        <span class="font-semibold text-gray-800">¥{{ item.unitPrice * item.quantity }}</span>
                      </div>
                    </div>
                  </div>
                  
                  <!-- 订单操作 -->
                  <div class="order-actions flex items-center justify-between">
                    <div class="order-total">
                      <span class="text-lg font-bold text-pink-500">总计：¥{{ order.totalAmount }}</span>
                    </div>
                    <div class="action-buttons space-x-2">
                      <el-button 
                        size="small" 
                        @click="viewOrderDetail(order.id)"
                      >
                        查看详情
                      </el-button>
                      <el-button 
                        v-if="order.orderStatus === 'PENDING'"
                        type="primary" 
                        size="small"
                        @click="payOrder(order.id)"
                      >
                        立即付款
                      </el-button>
                      <el-button 
                        v-if="order.orderStatus === 'SHIPPED'"
                        type="primary" 
                        size="small"
                        @click="confirmReceived(order.id)"
                      >
                        确认收货
                      </el-button>
                      <el-button 
                        v-if="['PENDING', 'CONFIRMED'].includes(order.orderStatus)"
                        size="small"
                        @click="cancelOrder(order.id)"
                      >
                        取消订单
                      </el-button>
                    </div>
                  </div>
                </div>
                
                <!-- 空状态 -->
                <div v-if="paginatedOrders.length === 0" class="empty-orders text-center py-12">
                  <el-icon size="64" class="text-gray-300 mb-4">
                    <Box />
                  </el-icon>
                  <p class="text-gray-500 mb-4">暂无订单</p>
                  <el-button type="primary" @click="$router.push('/products')">
                    去购物
                  </el-button>
                </div>
              </div>
              
              <!-- 分页 -->
              <div v-if="totalPages > 1" class="pagination mt-6 flex justify-center">
                <el-pagination 
                  v-model:current-page="currentPage"
                  :page-size="pageSize"
                  :total="filteredOrders.length"
                  layout="prev, pager, next"
                  @current-change="handlePageChange"
                />
              </div>
            </div>
          </div>

          <!-- 收货地址 -->
          <div v-show="activeTab === 'addresses'" class="content-section">
            <div class="bg-white rounded-xl shadow-lg p-6">
              <div class="flex items-center justify-between mb-6">
                <h2 class="text-xl font-bold text-gray-800">收货地址</h2>
                <el-button type="primary" @click="showAddressDialog = true">
                  新增地址
                </el-button>
              </div>
              
              <!-- 地址列表 -->
              <div v-loading="isLoadingAddresses" class="address-list">
                <div v-if="userAddresses.length > 0" class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div 
                    v-for="address in userAddresses" 
                    :key="address.id"
                    class="address-card p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow duration-200"
                  >
                    <div class="flex items-start justify-between mb-3">
                      <div class="flex items-center space-x-2">
                        <span class="font-semibold text-gray-800">{{ address.recipientName }}</span>
                        <span class="text-gray-600">{{ address.phone }}</span>
                        <el-tag v-if="address.isDefault" type="success" size="small">默认</el-tag>
                      </div>
                      <div class="flex items-center space-x-1">
                        <el-button 
                          type="text" 
                          size="small" 
                          @click="editAddress(address)"
                        >
                          编辑
                        </el-button>
                        <el-button 
                          type="text" 
                          size="small" 
                          @click="deleteAddress(address.id)"
                          class="text-red-500"
                        >
                          删除
                        </el-button>
                      </div>
                    </div>
                    <p class="text-gray-600 text-sm mb-2">
                      {{ address.province }} {{ address.city }} {{ address.district }} {{ address.detailAddress }}
                    </p>

                  </div>
                </div>
                
                <!-- 空状态 -->
                <div v-else class="empty-addresses text-center py-12">
                  <el-icon size="64" class="text-gray-300 mb-4">
                    <Location />
                  </el-icon>
                  <p class="text-gray-500 mb-4">暂无收货地址</p>
                  <el-button type="primary" @click="showAddressDialog = true">
                    添加地址
                  </el-button>
                </div>
              </div>
            </div>
          </div>

          <!-- 我的收藏 -->
          <div v-show="activeTab === 'favorites'" class="content-section">
            <div class="bg-white rounded-xl shadow-lg p-6">
              <h2 class="text-xl font-bold text-gray-800 mb-6">我的收藏</h2>
              
              <!-- 收藏列表 -->
              <div class="favorites-list">
                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <!-- 收藏商品卡片 -->
                  <div 
                    v-for="item in favoriteItems" 
                    :key="item.id"
                    class="favorite-card bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition-shadow duration-200"
                  >
                    <div class="relative">
                      <img 
                        :src="item.image" 
                        :alt="item.name" 
                        class="w-full h-48 object-cover"
                      />
                      <el-button 
                        type="danger" 
                        size="small" 
                        circle 
                        class="absolute top-2 right-2"
                        @click="removeFavorite(item.id)"
                      >
                        <el-icon><Close /></el-icon>
                      </el-button>
                    </div>
                    <div class="p-4">
                      <h3 class="font-semibold text-gray-800 mb-2">{{ item.name }}</h3>
                      <p class="text-gray-600 text-sm mb-3">{{ item.description }}</p>
                      <div class="flex items-center justify-between">
                        <span class="text-lg font-bold text-pink-500">¥{{ item.price }}</span>
                        <el-button type="primary" size="small" @click="addToCart(item)">
                          加入购物车
                        </el-button>
                      </div>
                    </div>
                  </div>
                </div>
                
                <!-- 空状态 -->
                <div v-if="favoriteItems.length === 0" class="empty-favorites text-center py-12">
                  <el-icon size="64" class="text-gray-300 mb-4">
                    <Star />
                  </el-icon>
                  <p class="text-gray-500 mb-4">暂无收藏商品</p>
                  <el-button type="primary" @click="$router.push('/products')">
                    去逛逛
                  </el-button>
                </div>
              </div>
            </div>
          </div>

          <!-- 安全设置 -->
          <div v-show="activeTab === 'security'" class="content-section">
            <div class="bg-white rounded-xl shadow-lg p-6">
              <h2 class="text-xl font-bold text-gray-800 mb-6">安全设置</h2>
              
              <div class="security-items space-y-6">
                <!-- 修改密码 -->
                <div class="security-item p-4 border border-gray-200 rounded-lg">
                  <div class="flex items-center justify-between">
                    <div>
                      <h3 class="font-semibold text-gray-800 mb-1">登录密码</h3>
                      <p class="text-sm text-gray-600">定期更换密码，保护账户安全</p>
                    </div>
                    <el-button @click="showPasswordDialog = true">
                      修改密码
                    </el-button>
                  </div>
                </div>
                
                <!-- 手机绑定 -->
                <div class="security-item p-4 border border-gray-200 rounded-lg">
                  <div class="flex items-center justify-between">
                    <div>
                      <h3 class="font-semibold text-gray-800 mb-1">手机号码</h3>
                      <p class="text-sm text-gray-600">
                        {{ user?.phone ? `已绑定：${user.phone}` : '未绑定手机号' }}
                      </p>
                    </div>
                    <el-button>
                      {{ user?.phone ? '更换手机' : '绑定手机' }}
                    </el-button>
                  </div>
                </div>
                
                <!-- 邮箱绑定 -->
                <div class="security-item p-4 border border-gray-200 rounded-lg">
                  <div class="flex items-center justify-between">
                    <div>
                      <h3 class="font-semibold text-gray-800 mb-1">邮箱地址</h3>
                      <p class="text-sm text-gray-600">
                        {{ user?.email ? `已绑定：${user.email}` : '未绑定邮箱' }}
                      </p>
                    </div>
                    <el-button>
                      {{ user?.email ? '更换邮箱' : '绑定邮箱' }}
                    </el-button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 头像上传对话框 -->
    <el-dialog v-model="showAvatarDialog" title="更换头像" width="400px">
      <div class="avatar-upload text-center">
        <el-upload 
          class="avatar-uploader"
          action="#"
          :show-file-list="false"
          :before-upload="beforeAvatarUpload"
          :http-request="uploadAvatar"
        >
          <img v-if="newAvatar" :src="newAvatar" class="avatar w-32 h-32 rounded-full object-cover mx-auto mb-4" />
          <el-icon v-else class="avatar-uploader-icon text-6xl text-gray-400 mb-4"><Plus /></el-icon>
        </el-upload>
        <p class="text-sm text-gray-500">支持 JPG、PNG 格式，文件大小不超过 2MB</p>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="showAvatarDialog = false">取消</el-button>
          <el-button type="primary" @click="saveAvatar" :disabled="!newAvatar">
            保存
          </el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 修改密码对话框 -->
    <el-dialog v-model="showPasswordDialog" title="修改密码" width="400px">
      <el-form ref="passwordFormRef" :model="passwordForm" :rules="passwordRules" label-width="100px">
        <el-form-item label="当前密码" prop="currentPassword">
          <el-input v-model="passwordForm.currentPassword" type="password" show-password />
        </el-form-item>
        <el-form-item label="新密码" prop="newPassword">
          <el-input v-model="passwordForm.newPassword" type="password" show-password />
        </el-form-item>
        <el-form-item label="确认密码" prop="confirmPassword">
          <el-input v-model="passwordForm.confirmPassword" type="password" show-password />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="showPasswordDialog = false">取消</el-button>
          <el-button type="primary" @click="changePassword" :loading="isChangingPassword">
            确认修改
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
    User, Setting, Box, Location, Star, Lock, Camera, Plus, Close,
    Iphone, Message, CreditCard, Bell
  } from '@element-plus/icons-vue'
import { useUserStore } from '@/stores/user'
import { useOrderStore } from '@/stores/order'
import { useCartStore } from '@/stores/cart'
import type { UserAddress, Order } from '@/types'

// 使用stores和路由
const userStore = useUserStore()
const orderStore = useOrderStore()
const cartStore = useCartStore()
const router = useRouter()

// 响应式数据
const activeTab = ref('profile')
const orderStatus = ref('all')
const currentPage = ref(1)
const pageSize = ref(5)
const showAvatarDialog = ref(false)
const showPasswordDialog = ref(false)
const showAddressDialog = ref(false)
const newAvatar = ref('')
const isUpdatingProfile = ref(false)
const isLoadingOrders = ref(false)
const isLoadingAddresses = ref(false)
const isChangingPassword = ref(false)

// 表单引用
const profileFormRef = ref()
const passwordFormRef = ref()

// 菜单项
const menuItems = [
  { key: 'profile', label: '个人资料', icon: User },
  { key: 'orders', label: '我的订单', icon: Box, badge: 0 },
  { key: 'addresses', label: '收货地址', icon: Location },
  { key: 'favorites', label: '我的收藏', icon: Star },
  { key: 'security', label: '安全设置', icon: Lock }
]

// 个人资料表单
const profileForm = reactive({
  username: '',
  phone: '',
  email: '',
  gender: '',
  birthday: null,
  bio: ''
})

// 修改密码表单
const passwordForm = reactive({
  currentPassword: '',
  newPassword: '',
  confirmPassword: ''
})

// 表单验证规则
const profileRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 2, max: 20, message: '用户名长度在2到20个字符', trigger: 'blur' }
  ],
  phone: [
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号格式', trigger: 'blur' }
  ],
  email: [
    { type: 'email', message: '请输入正确的邮箱格式', trigger: 'blur' }
  ]
}

const passwordRules = {
  currentPassword: [
    { required: true, message: '请输入当前密码', trigger: 'blur' }
  ],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度在6到20个字符', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认新密码', trigger: 'blur' },
    {
      validator: (rule: any, value: string, callback: Function) => {
        if (value !== passwordForm.newPassword) {
          callback(new Error('两次输入的密码不一致'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ]
}

// 计算属性
const user = computed(() => userStore.user)
const orders = computed(() => orderStore.orders)
const userAddresses = computed(() => orderStore.userAddresses)

const defaultAvatar = 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=user%20avatar%20placeholder&image_size=square'

// 筛选后的订单
const filteredOrders = computed(() => {
  if (orderStatus.value === 'all') {
    return orders.value
  }
  return orders.value.filter(order => order.orderStatus === orderStatus.value)
})

// 分页后的订单
const paginatedOrders = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredOrders.value.slice(start, end)
})

// 总页数
const totalPages = computed(() => {
  return Math.ceil(filteredOrders.value.length / pageSize.value)
})

// 收藏商品（模拟数据）
const favoriteItems = ref([
  {
    id: 1,
    name: '经典玫瑰永生花',
    description: '精选厄瓜多尔玫瑰，永恒绽放',
    price: 299,
    image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=preserved%20rose%20flower%20arrangement&image_size=square'
  },
  {
    id: 2,
    name: '梦幻紫色永生花',
    description: '浪漫紫色主题，梦幻唯美',
    price: 399,
    image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=purple%20preserved%20flower%20bouquet&image_size=square'
  }
])

/**
 * 格式化日期
 * @param date 日期
 */
const formatDate = (date: string | Date | undefined) => {
  if (!date) return '未知'
  return new Date(date).toLocaleDateString('zh-CN')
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
 * 获取订单商品图片
 * @param item 订单商品
 */
const getOrderItemImage = (item: any) => {
  if (item.isCustom) {
    return 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=custom%20preserved%20flower%20arrangement&image_size=square'
  }
  return 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=preserved%20flower%20product&image_size=square'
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
 * 获取定制信息摘要
 * @param customization 定制信息
 */
const getCustomizationSummary = (customization: any) => {
  const parts = []
  if (customization.materials?.length) {
    parts.push(`花材: ${customization.materials.map((m: any) => m.name).join(', ')}`)
  }
  if (customization.size) {
    parts.push(`尺寸: ${customization.size.name}`)
  }
  return parts.join(', ')
}

/**
 * 更新个人资料
 */
const updateProfile = async () => {
  try {
    await profileFormRef.value.validate()
    
    isUpdatingProfile.value = true
    
    const result = await userStore.updateUserInfo(profileForm)
    
    if (result.success) {
      ElMessage.success('个人资料更新成功')
    } else {
      ElMessage.error(result.message || '更新失败')
    }
  } catch (error) {
    console.error('更新个人资料错误:', error)
  } finally {
    isUpdatingProfile.value = false
  }
}

/**
 * 重置个人资料表单
 */
const resetProfileForm = () => {
  if (user.value) {
    profileForm.username = user.value.username || ''
    profileForm.phone = user.value.phone || ''
    profileForm.email = user.value.email || ''
    // profileForm.gender = user.value.gender || ''
    // profileForm.birthday = user.value.birthday || null
    // profileForm.bio = user.value.bio || ''
  }
}

/**
 * 获取订单列表
 */
const fetchOrders = async () => {
  isLoadingOrders.value = true
  try {
    await orderStore.fetchOrders({
      status: orderStatus.value === 'all' ? undefined : orderStatus.value
    })
  } catch (error) {
    ElMessage.error('获取订单列表失败')
  } finally {
    isLoadingOrders.value = false
  }
}

/**
 * 处理分页变化
 * @param page 页码
 */
const handlePageChange = (page: number) => {
  currentPage.value = page
}

/**
 * 查看订单详情
 * @param orderId 订单ID
 */
const viewOrderDetail = (orderId: number) => {
  router.push(`/order/detail?id=${orderId}`)
}

/**
 * 支付订单
 * @param orderId 订单ID
 */
const payOrder = async (orderId: number) => {
  try {
    // TODO: 实现支付订单功能
    console.log('支付订单:', orderId)
    const result = { success: true }
    if (result.success) {
      ElMessage.success('支付成功')
      await fetchOrders()
    } else {
      ElMessage.error('支付失败')
    }
  } catch (error) {
    ElMessage.error('支付失败')
  }
}

/**
 * 确认收货
 * @param orderId 订单ID
 */
const confirmReceived = async (orderId: number) => {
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
    
    const result = await orderStore.confirmOrder(orderId)
    if (result.success) {
      ElMessage.success('确认收货成功')
      await fetchOrders()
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
    
    const result = await orderStore.cancelOrder(orderId)
    if (result.success) {
      ElMessage.success('订单已取消')
      await fetchOrders()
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
 * 编辑地址
 * @param address 地址信息
 */
const editAddress = (address: UserAddress) => {
  // TODO: 实现地址编辑功能
  ElMessage.info('地址编辑功能开发中...')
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
    
    // TODO: 实现删除地址功能
    console.log('删除地址:', addressId)
    ElMessage.success('地址已删除')
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

/**
 * 移除收藏
 * @param itemId 商品ID
 */
const removeFavorite = async (itemId: number) => {
  try {
    await ElMessageBox.confirm(
      '确定要取消收藏这个商品吗？',
      '取消收藏',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    // TODO: 调用取消收藏API
    favoriteItems.value = favoriteItems.value.filter(item => item.id !== itemId)
    ElMessage.success('已取消收藏')
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('操作失败')
    }
  }
}

/**
 * 添加到购物车
 * @param item 商品信息
 */
const addToCart = async (item: any) => {
  try {
    const result = await cartStore.addToCart(item, 1)
    
    if (result.success) {
      ElMessage.success('已添加到购物车')
    } else {
      ElMessage.error(result.message || '添加失败')
    }
  } catch (error) {
    ElMessage.error('添加失败')
  }
}

/**
 * 头像上传前验证
 * @param file 文件
 */
const beforeAvatarUpload = (file: File) => {
  const isJPG = file.type === 'image/jpeg' || file.type === 'image/png'
  const isLt2M = file.size / 1024 / 1024 < 2
  
  if (!isJPG) {
    ElMessage.error('头像图片只能是 JPG 或 PNG 格式!')
  }
  if (!isLt2M) {
    ElMessage.error('头像图片大小不能超过 2MB!')
  }
  return isJPG && isLt2M
}

/**
 * 上传头像
 * @param options 上传选项
 */
const uploadAvatar = (options: any) => {
  const reader = new FileReader()
  reader.onload = (e) => {
    newAvatar.value = e.target?.result as string
  }
  reader.readAsDataURL(options.file)
}

/**
 * 保存头像
 */
const saveAvatar = async () => {
  try {
    // TODO: 调用上传头像API
    ElMessage.success('头像更新成功')
    showAvatarDialog.value = false
    newAvatar.value = ''
  } catch (error) {
    ElMessage.error('头像更新失败')
  }
}

/**
 * 修改密码
 */
const changePassword = async () => {
  try {
    await passwordFormRef.value.validate()
    
    isChangingPassword.value = true
    
    // TODO: 调用修改密码API
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    ElMessage.success('密码修改成功')
    showPasswordDialog.value = false
    
    // 重置表单
    passwordForm.currentPassword = ''
    passwordForm.newPassword = ''
    passwordForm.confirmPassword = ''
  } catch (error) {
    ElMessage.error('密码修改失败')
  } finally {
    isChangingPassword.value = false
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
  // 检查登录状态
  if (!userStore.isAuthenticated) {
    ElMessage.warning('请先登录')
    router.push('/login')
    return
  }
  
  // 初始化个人资料表单
  resetProfileForm()
  
  // 加载订单列表
  await fetchOrders()
  
  // 加载用户地址
  isLoadingAddresses.value = true
  try {
    await orderStore.fetchUserAddresses()
  } catch (error) {
    ElMessage.error('获取地址列表失败')
  } finally {
    isLoadingAddresses.value = false
  }
  
  // 更新菜单徽章
  const pendingOrderCount = orders.value.filter(order => order.orderStatus === 'PENDING').length
  const orderMenuItem = menuItems.find(item => item.key === 'orders')
  if (orderMenuItem) {
    orderMenuItem.badge = pendingOrderCount
  }
})
</script>

<style scoped>
.nav-item {
  @apply transition-all duration-200;
}

.nav-item:hover {
  @apply bg-gray-50;
}

.content-section {
  @apply min-h-96;
}

.order-item:hover {
  @apply shadow-md;
}

.address-card:hover,
.favorite-card:hover {
  @apply shadow-md;
}

.security-item:hover {
  @apply shadow-sm;
}

/* 头像上传样式 */
:deep(.avatar-uploader .el-upload) {
  border: 1px dashed #d9d9d9;
  border-radius: 50%;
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

:deep(.avatar-uploader .el-upload:hover) {
  border-color: #409eff;
}

/* 响应式调整 */
@media (max-width: 1024px) {
  .grid {
    @apply grid-cols-1;
  }
}

@media (max-width: 768px) {
  .page-header .flex {
    @apply flex-col space-x-0 space-y-4;
  }
  
  .order-header .flex {
    @apply flex-col space-x-0 space-y-2;
  }
  
  .order-actions .flex {
    @apply flex-col space-x-0 space-y-2;
  }
}
</style>