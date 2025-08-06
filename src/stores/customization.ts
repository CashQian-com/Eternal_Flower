/**
 * 定制选项状态管理
 * 管理花材、颜色、尺寸、包装等定制选项
 */
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { FlowerMaterial, Color, Size, Packaging } from '@/types'

export const useCustomizationStore = defineStore('customization', () => {
  // 状态
  const flowerMaterials = ref<FlowerMaterial[]>([])
  const colors = ref<Color[]>([])
  const sizes = ref<Size[]>([])
  const packagings = ref<Packaging[]>([])
  const isLoading = ref(false)

  // 当前定制选择
  const selectedMaterials = ref<number[]>([])
  const selectedColors = ref<number[]>([])
  const selectedSize = ref<number | null>(null)
  const selectedPackaging = ref<number | null>(null)
  const customMessage = ref('')
  const quantity = ref(1)

  // 计算属性
  const selectedMaterialsData = computed(() => {
    return flowerMaterials.value.filter(material => 
      selectedMaterials.value.includes(Number(material.id))
    )
  })

  const selectedColorsData = computed(() => {
    return colors.value.filter(color => 
      selectedColors.value.includes(Number(color.id))
    )
  })

  const selectedSizeData = computed(() => {
    return sizes.value.find(size => Number(size.id) === selectedSize.value) || null
  })

  const selectedPackagingData = computed(() => {
    return packagings.value.find(packaging => Number(packaging.id) === selectedPackaging.value) || null
  })

  // 计算总价格
  const totalPrice = computed(() => {
    let price = 0
    
    // 花材价格
    selectedMaterialsData.value.forEach(material => {
      price += material.price
    })
    
    // 尺寸价格
    if (selectedSizeData.value) {
      price += selectedSizeData.value.price
    }
    
    // 包装价格
    if (selectedPackagingData.value) {
      price += selectedPackagingData.value.price
    }
    
    return price * quantity.value
  })

  // 检查是否可以提交定制
  const canSubmit = computed(() => {
    return selectedMaterials.value.length > 0 && 
           selectedColors.value.length > 0 && 
           selectedSize.value !== null && 
           selectedPackaging.value !== null &&
           quantity.value > 0
  })

  /**
   * 获取花材列表
   */
  const fetchFlowerMaterials = async () => {
    isLoading.value = true
    try {
      // TODO: 调用API获取花材列表
      // const response = await customizationApi.getFlowerMaterials()
      // flowerMaterials.value = response.data
      
      // 模拟花材数据
      if (flowerMaterials.value.length === 0) {
        flowerMaterials.value = [
          {
            id: '1',
            name: '永生玫瑰',
            description: '经典永生玫瑰，象征爱情与浪漫',
            price: 50.00,
            imageUrl: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=preserved%20rose%20flower%20material%20elegant&image_size=square'
          },
          {
            id: '2',
            name: '永生康乃馨',
            description: '温馨康乃馨，代表母爱与关怀',
            price: 35.00,
            imageUrl: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=preserved%20carnation%20flower%20material%20soft&image_size=square'
          },
          {
            id: '3',
            name: '永生满天星',
            description: '精致满天星，增添层次感',
            price: 25.00,
            imageUrl: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=preserved%20baby%20breath%20flower%20material%20delicate&image_size=square'
          },
          {
            id: '4',
            name: '永生绣球花',
            description: '丰满绣球花，营造丰富视觉效果',
            price: 45.00,
            imageUrl: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=preserved%20hydrangea%20flower%20material%20full&image_size=square'
          }
        ]
      }
      
      return { success: true }
    } catch (error) {
      console.error('获取花材列表失败:', error)
      return { success: false, message: '获取花材列表失败' }
    } finally {
      isLoading.value = false
    }
  }

  /**
   * 获取颜色列表
   */
  const fetchColors = async () => {
    try {
      // TODO: 调用API获取颜色列表
      // const response = await customizationApi.getColors()
      // colors.value = response.data
      
      // 模拟颜色数据
      if (colors.value.length === 0) {
        colors.value = [
          { id: '1', name: '经典红', colorCode: '#DC143C', price: 0 },
          { id: '2', name: '浪漫粉', colorCode: '#FFB6C1', price: 0 },
          { id: '3', name: '纯洁白', colorCode: '#FFFFFF', price: 0 },
          { id: '4', name: '优雅紫', colorCode: '#9370DB', price: 0 },
          { id: '5', name: '阳光黄', colorCode: '#FFD700', price: 0 },
          { id: '6', name: '天空蓝', colorCode: '#87CEEB', price: 0 },
          { id: '7', name: '薄荷绿', colorCode: '#98FB98', price: 0 },
          { id: '8', name: '香槟金', colorCode: '#F7E7CE', price: 0 }
        ]
      }
      
      return { success: true }
    } catch (error) {
      console.error('获取颜色列表失败:', error)
      return { success: false, message: '获取颜色列表失败' }
    }
  }

  /**
   * 获取尺寸列表
   */
  const fetchSizes = async () => {
    try {
      // TODO: 调用API获取尺寸列表
      // const response = await customizationApi.getSizes()
      // sizes.value = response.data
      
      // 模拟尺寸数据
      if (sizes.value.length === 0) {
        sizes.value = [
          {
            id: '1',
            name: '小型',
            dimensions: '8cm x 8cm x 12cm',
            price: 0.00
          },
          {
            id: '2',
            name: '中型',
            dimensions: '12cm x 12cm x 18cm',
            price: 50.00
          },
          {
            id: '3',
            name: '大型',
            dimensions: '18cm x 18cm x 25cm',
            price: 150.00
          },
          {
            id: '4',
            name: '特大型',
            dimensions: '25cm x 25cm x 35cm',
            price: 300.00
          }
        ]
      }
      
      return { success: true }
    } catch (error) {
      console.error('获取尺寸列表失败:', error)
      return { success: false, message: '获取尺寸列表失败' }
    }
  }

  /**
   * 获取包装列表
   */
  const fetchPackagings = async () => {
    try {
      // TODO: 调用API获取包装列表
      // const response = await customizationApi.getPackagings()
      // packagings.value = response.data
      
      // 模拟包装数据
      if (packagings.value.length === 0) {
        packagings.value = [
          {
            id: '1',
            name: '透明玻璃罩',
            description: '经典透明玻璃罩，展现花朵原始美感',
            price: 80.00,
            imageUrl: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=clear%20glass%20dome%20packaging%20elegant&image_size=square'
          },
          {
            id: '2',
            name: '木质底座玻璃罩',
            description: '天然木质底座配玻璃罩，自然质感',
            price: 120.00,
            imageUrl: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=wooden%20base%20glass%20dome%20natural%20packaging&image_size=square'
          },
          {
            id: '3',
            name: '金属装饰玻璃罩',
            description: '精美金属装饰边框，奢华典雅',
            price: 200.00,
            imageUrl: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=metal%20decorated%20glass%20dome%20luxury%20packaging&image_size=square'
          },
          {
            id: '4',
            name: '水晶宝盒',
            description: '水晶材质宝盒，璀璨夺目',
            price: 350.00,
            imageUrl: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=crystal%20jewelry%20box%20packaging%20sparkling&image_size=square'
          }
        ]
      }
      
      return { success: true }
    } catch (error) {
      console.error('获取包装列表失败:', error)
      return { success: false, message: '获取包装列表失败' }
    }
  }

  /**
   * 初始化所有定制选项
   */
  const initializeOptions = async () => {
    await Promise.all([
      fetchFlowerMaterials(),
      fetchColors(),
      fetchSizes(),
      fetchPackagings()
    ])
  }

  /**
   * 选择花材
   * @param materialId 花材ID
   */
  const toggleMaterial = (materialId: number) => {
    const index = selectedMaterials.value.indexOf(materialId)
    if (index > -1) {
      selectedMaterials.value.splice(index, 1)
    } else {
      selectedMaterials.value.push(materialId)
    }
  }

  /**
   * 选择颜色
   * @param colorId 颜色ID
   */
  const toggleColor = (colorId: number) => {
    const index = selectedColors.value.indexOf(colorId)
    if (index > -1) {
      selectedColors.value.splice(index, 1)
    } else {
      selectedColors.value.push(colorId)
    }
  }

  /**
   * 选择尺寸
   * @param sizeId 尺寸ID
   */
  const selectSize = (sizeId: number) => {
    selectedSize.value = sizeId
  }

  /**
   * 选择包装
   * @param packagingId 包装ID
   */
  const selectPackaging = (packagingId: number) => {
    selectedPackaging.value = packagingId
  }

  /**
   * 设置定制信息
   * @param message 定制信息
   */
  const setCustomMessage = (message: string) => {
    customMessage.value = message
  }

  /**
   * 设置数量
   * @param qty 数量
   */
  const setQuantity = (qty: number) => {
    if (qty > 0) {
      quantity.value = qty
    }
  }

  /**
   * 重置所有选择
   */
  const resetSelection = () => {
    selectedMaterials.value = []
    selectedColors.value = []
    selectedSize.value = null
    selectedPackaging.value = null
    customMessage.value = ''
    quantity.value = 1
  }

  /**
   * 获取定制配置
   */
  const getCustomizationConfig = () => {
    return {
      materials: selectedMaterials.value,
      colors: selectedColors.value,
      size: selectedSize.value,
      packaging: selectedPackaging.value,
      message: customMessage.value,
      quantity: quantity.value,
      totalPrice: totalPrice.value
    }
  }

  return {
    // 状态
    flowerMaterials,
    colors,
    sizes,
    packagings,
    isLoading,
    selectedMaterials,
    selectedColors,
    selectedSize,
    selectedPackaging,
    customMessage,
    quantity,
    // 计算属性
    selectedMaterialsData,
    selectedColorsData,
    selectedSizeData,
    selectedPackagingData,
    totalPrice,
    canSubmit,
    // 方法
    fetchFlowerMaterials,
    fetchColors,
    fetchSizes,
    fetchPackagings,
    initializeOptions,
    toggleMaterial,
    toggleColor,
    selectSize,
    selectPackaging,
    setCustomMessage,
    setQuantity,
    resetSelection,
    getCustomizationConfig
  }
})