/**
 * 产品状态管理
 * 管理产品列表、分类、筛选等
 */
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Product, Category, ProductFilter, ProductSort, Pagination, PaginatedResponse } from '@/types'

export const useProductStore = defineStore('product', () => {
  // 状态
  const products = ref<Product[]>([])
  const categories = ref<Category[]>([])
  const currentProduct = ref<Product | null>(null)
  const isLoading = ref(false)
  const filter = ref<ProductFilter>({})
  const sort = ref<ProductSort>({ field: 'createdAt', order: 'desc' })
  const pagination = ref<Pagination>({ page: 1, size: 20 })
  const total = ref(0)

  // 计算属性
  const filteredProducts = computed(() => {
    let result = [...products.value]
    
    // 按分类筛选
    if (filter.value.category) {
      result = result.filter(product => product.categoryId.toString() === filter.value.category)
    }
    
    // 按价格筛选
    if (filter.value.priceMin !== undefined) {
      result = result.filter(product => product.price >= filter.value.priceMin!)
    }
    if (filter.value.priceMax !== undefined) {
      result = result.filter(product => product.price <= filter.value.priceMax!)
    }
    
    // 按关键词筛选
    if (filter.value.keyword) {
      const keyword = filter.value.keyword.toLowerCase()
      result = result.filter(product => 
        product.name.toLowerCase().includes(keyword) ||
        product.description?.toLowerCase().includes(keyword)
      )
    }
    
    // 按状态筛选
    if (filter.value.status) {
      result = result.filter(product => product.status === filter.value.status)
    }
    
    return result
  })

  const sortedProducts = computed(() => {
    const result = [...filteredProducts.value]
    
    result.sort((a, b) => {
      let aValue: any
      let bValue: any
      
      switch (sort.value.field) {
        case 'price':
          aValue = a.price
          bValue = b.price
          break
        case 'name':
          aValue = a.name
          bValue = b.name
          break
        case 'createdAt':
          aValue = new Date(a.createdAt)
          bValue = new Date(b.createdAt)
          break
        default:
          aValue = a.createdAt
          bValue = b.createdAt
      }
      
      if (sort.value.order === 'asc') {
        return aValue > bValue ? 1 : -1
      } else {
        return aValue < bValue ? 1 : -1
      }
    })
    
    return result
  })

  const paginatedProducts = computed(() => {
    const start = (pagination.value.page - 1) * pagination.value.size
    const end = start + pagination.value.size
    return sortedProducts.value.slice(start, end)
  })

  const totalPages = computed(() => {
    return Math.ceil(sortedProducts.value.length / pagination.value.size)
  })

  /**
   * 获取产品列表
   * @param params 查询参数
   */
  const fetchProducts = async (params?: Partial<ProductFilter & ProductSort & Pagination>) => {
    isLoading.value = true
    try {
      // 更新查询参数
      if (params) {
        if (params.category !== undefined) filter.value.category = params.category
        if (params.priceMin !== undefined) filter.value.priceMin = params.priceMin
        if (params.priceMax !== undefined) filter.value.priceMax = params.priceMax
        if (params.keyword !== undefined) filter.value.keyword = params.keyword
        if (params.status !== undefined) filter.value.status = params.status
        if (params.field !== undefined) sort.value.field = params.field
        if (params.order !== undefined) sort.value.order = params.order
        if (params.page !== undefined) pagination.value.page = params.page
        if (params.size !== undefined) pagination.value.size = params.size
      }
      
      // TODO: 调用API获取产品列表
      // const response = await productApi.getProducts({
      //   ...filter.value,
      //   ...sort.value,
      //   ...pagination.value
      // })
      // products.value = response.data
      // total.value = response.total
      
      // 模拟数据
      if (products.value.length === 0) {
        products.value = generateMockProducts()
      }
      total.value = products.value.length
      
      return { success: true }
    } catch (error) {
      console.error('获取产品列表失败:', error)
      return { success: false, message: '获取产品列表失败' }
    } finally {
      isLoading.value = false
    }
  }

  /**
   * 获取产品详情
   * @param id 产品ID
   */
  const fetchProductDetail = async (id: number) => {
    isLoading.value = true
    try {
      // TODO: 调用API获取产品详情
      // const response = await productApi.getProductDetail(id)
      // currentProduct.value = response.data
      
      // 模拟获取产品详情
      const product = products.value.find(p => p.id === id)
      if (product) {
        currentProduct.value = product
        return { success: true, data: product }
      } else {
        return { success: false, message: '产品不存在' }
      }
    } catch (error) {
      console.error('获取产品详情失败:', error)
      return { success: false, message: '获取产品详情失败' }
    } finally {
      isLoading.value = false
    }
  }

  /**
   * 获取产品分类列表
   */
  const fetchCategories = async () => {
    try {
      // TODO: 调用API获取分类列表
      // const response = await categoryApi.getCategories()
      // categories.value = response.data
      
      // 模拟分类数据
      if (categories.value.length === 0) {
        categories.value = [
          { id: 1, name: '玫瑰系列', description: '经典永生玫瑰，象征永恒的爱情', sortOrder: 1, status: 'ACTIVE' },
          { id: 2, name: '混合花束', description: '多种花材搭配，丰富层次感', sortOrder: 2, status: 'ACTIVE' },
          { id: 3, name: '节日特款', description: '节日限定款式，应景主题设计', sortOrder: 3, status: 'ACTIVE' },
          { id: 4, name: '企业定制', description: '企业活动和商务礼品专用', sortOrder: 4, status: 'ACTIVE' }
        ]
      }
      
      return { success: true }
    } catch (error) {
      console.error('获取分类列表失败:', error)
      return { success: false, message: '获取分类列表失败' }
    }
  }

  /**
   * 更新筛选条件
   * @param newFilter 新的筛选条件
   */
  const updateFilter = (newFilter: Partial<ProductFilter>) => {
    filter.value = { ...filter.value, ...newFilter }
    pagination.value.page = 1 // 重置到第一页
  }

  /**
   * 更新排序条件
   * @param newSort 新的排序条件
   */
  const updateSort = (newSort: Partial<ProductSort>) => {
    sort.value = { ...sort.value, ...newSort }
    pagination.value.page = 1 // 重置到第一页
  }

  /**
   * 更新分页
   * @param newPagination 新的分页参数
   */
  const updatePagination = (newPagination: Partial<Pagination>) => {
    pagination.value = { ...pagination.value, ...newPagination }
  }

  /**
   * 重置筛选条件
   */
  const resetFilter = () => {
    filter.value = {}
    pagination.value.page = 1
  }

  /**
   * 生成模拟产品数据
   */
  const generateMockProducts = (): Product[] => {
    return [
      {
        id: 1,
        name: '经典红玫瑰',
        description: '永生红玫瑰，保持3-5年不凋谢，象征永恒的爱情',
        price: 299.00,
        stockQuantity: 50,
        categoryId: 1,
        mainImageUrl: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=elegant%20red%20preserved%20rose%20in%20glass%20dome%20romantic%20lighting&image_size=square_hd',
        status: 'ACTIVE',
        createdAt: '2024-01-15T10:00:00Z',
        updatedAt: '2024-01-15T10:00:00Z'
      },
      {
        id: 2,
        name: '粉色梦幻',
        description: '粉色永生玫瑰配满天星，温柔浪漫的完美组合',
        price: 399.00,
        stockQuantity: 30,
        categoryId: 1,
        mainImageUrl: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=pink%20preserved%20roses%20with%20baby%20breath%20flowers%20elegant%20arrangement&image_size=square_hd',
        status: 'ACTIVE',
        createdAt: '2024-01-16T10:00:00Z',
        updatedAt: '2024-01-16T10:00:00Z'
      },
      {
        id: 3,
        name: '彩虹花束',
        description: '七彩永生花混合搭配，绚烂多彩的视觉盛宴',
        price: 599.00,
        stockQuantity: 20,
        categoryId: 2,
        mainImageUrl: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=colorful%20rainbow%20preserved%20flower%20bouquet%20vibrant%20colors&image_size=square_hd',
        status: 'ACTIVE',
        createdAt: '2024-01-17T10:00:00Z',
        updatedAt: '2024-01-17T10:00:00Z'
      }
    ]
  }

  return {
    // 状态
    products,
    categories,
    currentProduct,
    isLoading,
    filter,
    sort,
    pagination,
    total,
    // 计算属性
    filteredProducts,
    sortedProducts,
    paginatedProducts,
    totalPages,
    // 方法
    fetchProducts,
    fetchProductDetail,
    fetchCategories,
    updateFilter,
    updateSort,
    updatePagination,
    resetFilter
  }
})