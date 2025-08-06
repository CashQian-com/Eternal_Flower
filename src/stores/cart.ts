/**
 * 购物车状态管理
 * 管理购物车商品、数量、定制信息等
 */
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { CartItem, Product, CustomizationData } from '@/types'

export const useCartStore = defineStore('cart', () => {
  // 状态
  const items = ref<CartItem[]>([])
  const isLoading = ref(false)

  // 计算属性
  const itemCount = computed(() => items.value.reduce((total, item) => total + item.quantity, 0))
  const totalAmount = computed(() => {
    return items.value.reduce((total, item) => {
      const basePrice = item.product?.price || 0
      const customPrice = item.customizationData?.totalPrice || 0
      return total + (basePrice + customPrice) * item.quantity
    }, 0)
  })
  const isEmpty = computed(() => items.value.length === 0)

  /**
   * 添加商品到购物车
   * @param product 产品信息
   * @param quantity 数量
   * @param customizationData 定制数据
   */
  const addToCart = async (product: Product, quantity: number = 1, customizationData?: CustomizationData) => {
    try {
      // 检查是否已存在相同的商品和定制选项
      const existingItemIndex = items.value.findIndex(item => 
        item.productId === product.id && 
        JSON.stringify(item.customizationData) === JSON.stringify(customizationData)
      )

      if (existingItemIndex > -1) {
        // 如果已存在，增加数量
        items.value[existingItemIndex].quantity += quantity
      } else {
        // 如果不存在，添加新项目
        const newItem: CartItem = {
          id: Date.now(), // 临时ID，实际应该由后端生成
          userId: 0, // 实际应该从用户store获取
          productId: product.id,
          product,
          quantity,
          customizationData,
          createdAt: new Date().toISOString()
        }
        items.value.push(newItem)
      }

      // TODO: 同步到后端
      // await cartApi.addToCart({ productId: product.id, quantity, customizationData })
      
      // 保存到localStorage作为备份
      localStorage.setItem('cart', JSON.stringify(items.value))
      
      return { success: true, message: '商品已添加到购物车' }
    } catch (error) {
      console.error('添加到购物车失败:', error)
      return { success: false, message: '添加失败，请稍后重试' }
    }
  }

  /**
   * 更新购物车商品数量
   * @param itemId 商品项ID
   * @param quantity 新数量
   */
  const updateQuantity = async (itemId: number, quantity: number) => {
    try {
      const itemIndex = items.value.findIndex(item => item.id === itemId)
      if (itemIndex > -1) {
        if (quantity <= 0) {
          // 如果数量为0或负数，删除商品
          items.value.splice(itemIndex, 1)
        } else {
          items.value[itemIndex].quantity = quantity
        }
        
        // TODO: 同步到后端
        // await cartApi.updateQuantity(itemId, quantity)
        
        // 保存到localStorage
        localStorage.setItem('cart', JSON.stringify(items.value))
        
        return { success: true }
      }
      return { success: false, message: '商品不存在' }
    } catch (error) {
      console.error('更新数量失败:', error)
      return { success: false, message: '更新失败，请稍后重试' }
    }
  }

  /**
   * 从购物车删除商品
   * @param itemId 商品项ID
   */
  const removeFromCart = async (itemId: number) => {
    try {
      const itemIndex = items.value.findIndex(item => item.id === itemId)
      if (itemIndex > -1) {
        items.value.splice(itemIndex, 1)
        
        // TODO: 同步到后端
        // await cartApi.removeFromCart(itemId)
        
        // 保存到localStorage
        localStorage.setItem('cart', JSON.stringify(items.value))
        
        return { success: true, message: '商品已从购物车删除' }
      }
      return { success: false, message: '商品不存在' }
    } catch (error) {
      console.error('删除商品失败:', error)
      return { success: false, message: '删除失败，请稍后重试' }
    }
  }

  /**
   * 清空购物车
   */
  const clearCart = async () => {
    try {
      items.value = []
      
      // TODO: 同步到后端
      // await cartApi.clearCart()
      
      // 清除localStorage
      localStorage.removeItem('cart')
      
      return { success: true, message: '购物车已清空' }
    } catch (error) {
      console.error('清空购物车失败:', error)
      return { success: false, message: '清空失败，请稍后重试' }
    }
  }

  /**
   * 从服务器加载购物车数据
   */
  const fetchCartItems = async () => {
    isLoading.value = true
    try {
      // TODO: 从后端获取购物车数据
      // const response = await cartApi.getCartItems()
      // items.value = response.data
      
      // 临时从localStorage加载
      const savedCart = localStorage.getItem('cart')
      if (savedCart) {
        items.value = JSON.parse(savedCart)
      }
    } catch (error) {
      console.error('加载购物车失败:', error)
    } finally {
      isLoading.value = false
    }
  }

  /**
   * 获取商品在购物车中的数量
   * @param productId 产品ID
   * @param customizationData 定制数据
   */
  const getItemQuantity = (productId: number, customizationData?: CustomizationData) => {
    const item = items.value.find(item => 
      item.productId === productId && 
      JSON.stringify(item.customizationData) === JSON.stringify(customizationData)
    )
    return item?.quantity || 0
  }

  /**
   * 检查商品是否在购物车中
   * @param productId 产品ID
   * @param customizationData 定制数据
   */
  const isInCart = (productId: number, customizationData?: CustomizationData) => {
    return getItemQuantity(productId, customizationData) > 0
  }

  // 初始化时加载购物车数据
  fetchCartItems()

  return {
    // 状态
    items,
    isLoading,
    // 计算属性
    itemCount,
    totalAmount,
    isEmpty,
    // 方法
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    fetchCartItems,
    getItemQuantity,
    isInCart
  }
})