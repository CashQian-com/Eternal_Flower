/**
 * 订单状态管理
 * 管理订单创建、查询、状态更新等
 */
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Order, OrderItem, UserAddress, Pagination } from '@/types'

export const useOrderStore = defineStore('order', () => {
  // 状态
  const orders = ref<Order[]>([])
  const currentOrder = ref<Order | null>(null)
  const userAddresses = ref<UserAddress[]>([])
  const isLoading = ref(false)
  const pagination = ref<Pagination>({ page: 1, size: 10 })
  const total = ref(0)

  // 计算属性
  const paginatedOrders = computed(() => {
    const start = (pagination.value.page - 1) * pagination.value.size
    const end = start + pagination.value.size
    return orders.value.slice(start, end)
  })

  const totalPages = computed(() => {
    return Math.ceil(orders.value.length / pagination.value.size)
  })

  // 按状态分组的订单
  const ordersByStatus = computed(() => {
    const grouped: Record<string, Order[]> = {}
    orders.value.forEach(order => {
      if (!grouped[order.orderStatus]) {
        grouped[order.orderStatus] = []
      }
      grouped[order.orderStatus].push(order)
    })
    return grouped
  })

  /**
   * 获取用户订单列表
   * @param params 查询参数
   */
  const fetchOrders = async (params?: { status?: string; page?: number; size?: number }) => {
    isLoading.value = true
    try {
      // 更新分页参数
      if (params?.page) pagination.value.page = params.page
      if (params?.size) pagination.value.size = params.size
      
      // TODO: 调用API获取订单列表
      // const response = await orderApi.getOrders({
      //   status: params?.status,
      //   ...pagination.value
      // })
      // orders.value = response.data
      // total.value = response.total
      
      // 模拟订单数据
      if (orders.value.length === 0) {
        orders.value = generateMockOrders()
      }
      
      // 按状态筛选
      let filteredOrders = orders.value
      if (params?.status) {
        filteredOrders = orders.value.filter(order => order.orderStatus === params.status)
      }
      
      total.value = filteredOrders.length
      
      return { success: true }
    } catch (error) {
      console.error('获取订单列表失败:', error)
      return { success: false, message: '获取订单列表失败' }
    } finally {
      isLoading.value = false
    }
  }

  /**
   * 获取订单详情
   * @param orderId 订单ID
   */
  const fetchOrderDetail = async (orderId: number) => {
    isLoading.value = true
    try {
      // TODO: 调用API获取订单详情
      // const response = await orderApi.getOrderDetail(orderId)
      // currentOrder.value = response.data
      
      // 模拟获取订单详情
      const order = orders.value.find(o => o.id === orderId)
      if (order) {
        currentOrder.value = order
        return { success: true, data: order }
      } else {
        return { success: false, message: '订单不存在' }
      }
    } catch (error) {
      console.error('获取订单详情失败:', error)
      return { success: false, message: '获取订单详情失败' }
    } finally {
      isLoading.value = false
    }
  }

  /**
   * 创建订单
   * @param orderData 订单数据
   */
  const createOrder = async (orderData: {
    items: OrderItem[]
    shippingAddressId: number
    paymentMethod: string
    remark?: string
  }) => {
    isLoading.value = true
    try {
      // TODO: 调用API创建订单
      // const response = await orderApi.createOrder(orderData)
      // const newOrder = response.data
      
      // 模拟创建订单
      const newOrder: Order = {
        id: Date.now(),
        orderNumber: `EF${Date.now()}`,
        userId: 1, // 当前用户ID
        items: orderData.items,
        totalAmount: orderData.items.reduce((sum, item) => sum + (item.unitPrice * item.quantity), 0),
        orderStatus: 'PENDING',
        paymentMethod: orderData.paymentMethod,
        paymentStatus: 'UNPAID',
        addressId: orderData.shippingAddressId,
        remarks: orderData.remark,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
      
      orders.value.unshift(newOrder)
      currentOrder.value = newOrder
      
      return { success: true, data: newOrder }
    } catch (error) {
      console.error('创建订单失败:', error)
      return { success: false, message: '创建订单失败' }
    } finally {
      isLoading.value = false
    }
  }

  /**
   * 取消订单
   * @param orderId 订单ID
   */
  const cancelOrder = async (orderId: number) => {
    isLoading.value = true
    try {
      // TODO: 调用API取消订单
      // const response = await orderApi.cancelOrder(orderId)
      
      // 模拟取消订单
      const order = orders.value.find(o => o.id === orderId)
      if (order && order.orderStatus === 'PENDING') {
        order.orderStatus = 'CANCELLED'
        order.updatedAt = new Date().toISOString()
        
        if (currentOrder.value?.id === orderId) {
          currentOrder.value = order
        }
        
        return { success: true }
      } else {
        return { success: false, message: '订单状态不允许取消' }
      }
    } catch (error) {
      console.error('取消订单失败:', error)
      return { success: false, message: '取消订单失败' }
    } finally {
      isLoading.value = false
    }
  }

  /**
   * 确认收货
   * @param orderId 订单ID
   */
  const confirmOrder = async (orderId: number) => {
    isLoading.value = true
    try {
      // TODO: 调用API确认收货
      // const response = await orderApi.confirmOrder(orderId)
      
      // 模拟确认收货
      const order = orders.value.find(o => o.id === orderId)
      if (order && order.orderStatus === 'SHIPPED') {
        order.orderStatus = 'DELIVERED'
        order.updatedAt = new Date().toISOString()
        
        if (currentOrder.value?.id === orderId) {
          currentOrder.value = order
        }
        
        return { success: true }
      } else {
        return { success: false, message: '订单状态不允许确认收货' }
      }
    } catch (error) {
      console.error('确认收货失败:', error)
      return { success: false, message: '确认收货失败' }
    } finally {
      isLoading.value = false
    }
  }

  /**
   * 获取用户地址列表
   */
  const fetchUserAddresses = async () => {
    try {
      // TODO: 调用API获取用户地址
      // const response = await userApi.getAddresses()
      // userAddresses.value = response.data
      
      // 模拟地址数据
      if (userAddresses.value.length === 0) {
        userAddresses.value = [
          {
            id: 1,
            userId: 1,
            recipientName: '张三',
            phone: '13800138000',
            province: '北京市',
            city: '北京市',
            district: '朝阳区',
            detailAddress: '三里屯街道工体北路8号',
            isDefault: true
          },
          {
            id: 2,
            userId: 1,
            recipientName: '李四',
            phone: '13900139000',
            province: '上海市',
            city: '上海市',
            district: '黄浦区',
            detailAddress: '南京东路100号',
            isDefault: false
          }
        ]
      }
      
      return { success: true }
    } catch (error) {
      console.error('获取地址列表失败:', error)
      return { success: false, message: '获取地址列表失败' }
    }
  }

  /**
   * 添加用户地址
   * @param addressData 地址数据
   */
  const addUserAddress = async (addressData: Omit<UserAddress, 'id' | 'userId'>) => {
    try {
      // TODO: 调用API添加地址
      // const response = await userApi.addAddress(addressData)
      // const newAddress = response.data
      
      // 模拟添加地址
      const newAddress: UserAddress = {
        id: Date.now(),
        userId: 1, // 当前用户ID
        ...addressData
      }
      
      // 如果设为默认地址，取消其他地址的默认状态
      if (newAddress.isDefault) {
        userAddresses.value.forEach(addr => {
          addr.isDefault = false
        })
      }
      
      userAddresses.value.push(newAddress)
      
      return { success: true, data: newAddress }
    } catch (error) {
      console.error('添加地址失败:', error)
      return { success: false, message: '添加地址失败' }
    }
  }

  /**
   * 更新用户地址
   * @param addressId 地址ID
   * @param addressData 地址数据
   */
  const updateUserAddress = async (addressId: number, addressData: Partial<Omit<UserAddress, 'id' | 'userId'>>) => {
    try {
      // TODO: 调用API更新地址
      // const response = await userApi.updateAddress(addressId, addressData)
      
      // 模拟更新地址
      const addressIndex = userAddresses.value.findIndex(addr => addr.id === addressId)
      if (addressIndex !== -1) {
        // 如果设为默认地址，取消其他地址的默认状态
        if (addressData.isDefault) {
          userAddresses.value.forEach(addr => {
            addr.isDefault = false
          })
        }
        
        userAddresses.value[addressIndex] = {
          ...userAddresses.value[addressIndex],
          ...addressData
        }
        
        return { success: true, data: userAddresses.value[addressIndex] }
      } else {
        return { success: false, message: '地址不存在' }
      }
    } catch (error) {
      console.error('更新地址失败:', error)
      return { success: false, message: '更新地址失败' }
    }
  }

  /**
   * 删除用户地址
   * @param addressId 地址ID
   */
  const deleteUserAddress = async (addressId: number) => {
    try {
      // TODO: 调用API删除地址
      // const response = await userApi.deleteAddress(addressId)
      
      // 模拟删除地址
      const addressIndex = userAddresses.value.findIndex(addr => addr.id === addressId)
      if (addressIndex !== -1) {
        userAddresses.value.splice(addressIndex, 1)
        return { success: true }
      } else {
        return { success: false, message: '地址不存在' }
      }
    } catch (error) {
      console.error('删除地址失败:', error)
      return { success: false, message: '删除地址失败' }
    }
  }

  // 方法别名
  const addAddress = addUserAddress
  const updateAddress = updateUserAddress
  const deleteAddress = deleteUserAddress

  /**
   * 更新分页
   * @param newPagination 新的分页参数
   */
  const updatePagination = (newPagination: Partial<Pagination>) => {
    pagination.value = { ...pagination.value, ...newPagination }
  }

  /**
   * 生成模拟订单数据
   */
  const generateMockOrders = (): Order[] => {
    return [
      {
        id: 1,
        orderNumber: 'EF202401150001',
        userId: 1,
        items: [
          {
            id: 1,
            orderId: 1,
            productId: 1,
            quantity: 1,
            unitPrice: 299.00
          }
        ],
        totalAmount: 299.00,
        orderStatus: 'PENDING',
        paymentMethod: 'ALIPAY',
        paymentStatus: 'UNPAID',
        addressId: 1,
        remarks: '请小心包装',
        createdAt: '2024-01-15T10:30:00Z',
        updatedAt: '2024-01-15T10:30:00Z'
      },
      {
        id: 2,
        orderNumber: 'EF202401140001',
        userId: 1,
        items: [
          {
            id: 2,
            orderId: 2,
            productId: 2,
            quantity: 2,
            unitPrice: 399.00
          }
        ],
        totalAmount: 798.00,
        orderStatus: 'SHIPPED',
        paymentMethod: 'WECHAT',
        paymentStatus: 'PAID',
        addressId: 1,
        createdAt: '2024-01-14T15:20:00Z',
        updatedAt: '2024-01-16T09:15:00Z'
      },
      {
        id: 3,
        orderNumber: 'EF202401130001',
        userId: 1,
        items: [
          {
            id: 3,
            orderId: 3,
            productId: 3,
            quantity: 1,
            unitPrice: 599.00
          }
        ],
        totalAmount: 599.00,
        orderStatus: 'DELIVERED',
        paymentMethod: 'ALIPAY',
        paymentStatus: 'PAID',
        addressId: 2,
        createdAt: '2024-01-13T11:45:00Z',
        updatedAt: '2024-01-18T14:30:00Z'
      }
    ]
  }

  return {
    // 状态
    orders,
    currentOrder,
    userAddresses,
    isLoading,
    pagination,
    total,
    // 计算属性
    paginatedOrders,
    totalPages,
    ordersByStatus,
    // 方法
    fetchOrders,
    fetchOrderDetail,
    createOrder,
    cancelOrder,
    confirmOrder,
    fetchUserAddresses,
    addUserAddress,
    updateUserAddress,
    deleteUserAddress,
    addAddress,
    updateAddress,
    deleteAddress,
    updatePagination
  }
})