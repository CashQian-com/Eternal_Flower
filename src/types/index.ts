/**
 * 永生花销售网站类型定义
 * 根据技术架构文档中的数据模型定义
 */

// 用户相关类型
export interface User {
  id: number
  username: string
  email: string
  phone?: string
  nickname?: string
  avatarUrl?: string
  userType: 'NORMAL' | 'VIP' | 'ADMIN'
  createdAt: string
  updatedAt: string
}

// 产品分类类型
export interface Category {
  id: number
  name: string
  description?: string
  imageUrl?: string
  sortOrder: number
  status: 'ACTIVE' | 'INACTIVE'
}

// 产品类型
export interface Product {
  id: number
  name: string
  description?: string
  price: number
  stockQuantity: number
  categoryId: number
  category?: Category
  mainImageUrl?: string
  customizationOptions?: CustomizationOptions
  status: 'ACTIVE' | 'INACTIVE' | 'OUT_OF_STOCK'
  images?: ProductImage[]
  createdAt: string
  updatedAt: string
}

// 产品图片类型
export interface ProductImage {
  id: number
  productId: number
  imageUrl: string
  sortOrder: number
  imageType: 'MAIN' | 'DETAIL' | 'THUMBNAIL'
}

// 定制选项类型
export interface CustomizationOptions {
  flowers?: FlowerOption[]
  colors?: ColorOption[]
  sizes?: SizeOption[]
  packaging?: PackagingOption[]
  customText?: boolean
}

export interface FlowerOption {
  id: string
  name: string
  description: string
  price: number
  imageUrl?: string
}

export interface ColorOption {
  id: string
  name: string
  colorCode: string
  price: number
}

export interface SizeOption {
  id: string
  name: string
  dimensions: string
  price: number
}

export interface PackagingOption {
  id: string
  name: string
  description: string
  price: number
  imageUrl?: string
}

// 购物车类型
export interface CartItem {
  id: number
  userId: number
  productId: number
  product?: Product
  quantity: number
  customizationData?: CustomizationData
  createdAt: string
}

export interface CustomizationData {
  flowers?: string[]
  colors?: string[]
  size?: string
  packaging?: string
  customText?: string
  totalPrice?: number
}

// 订单类型
export interface Order {
  id: number
  orderNumber: string
  userId: number
  user?: User
  totalAmount: number
  orderStatus: 'PENDING' | 'CONFIRMED' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED'
  paymentStatus: 'UNPAID' | 'PAID' | 'REFUNDED'
  paymentMethod?: string
  addressId: number
  address?: UserAddress
  remarks?: string
  items?: OrderItem[]
  createdAt: string
  updatedAt: string
}

export interface OrderItem {
  id: number
  orderId: number
  productId: number
  product?: Product
  quantity: number
  unitPrice: number
  customizationData?: CustomizationData
  packagingOptions?: string
}

// 用户地址类型
export interface UserAddress {
  id: number
  userId: number
  recipientName: string
  phone: string
  province: string
  city: string
  district: string
  detailAddress: string
  isDefault: boolean
}

// API响应类型
export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  message?: string
  code?: number
}

export interface PaginatedResponse<T> {
  success: boolean
  data: T[]
  total: number
  pages: number
  currentPage: number
  pageSize: number
}

// 筛选和排序类型
export interface ProductFilter {
  category?: string
  priceMin?: number
  priceMax?: number
  keyword?: string
  status?: string
}

export interface ProductSort {
  field: 'price' | 'createdAt' | 'name' | 'sales'
  order: 'asc' | 'desc'
}

// 分页类型
export interface Pagination {
  page: number
  size: number
}

// 登录表单类型
export interface LoginForm {
  account: string
  password: string
}

// 类型别名
export type FlowerMaterial = FlowerOption
export type Color = ColorOption
export type Size = SizeOption
export type Packaging = PackagingOption

// 注册表单类型
export interface RegisterForm {
  username: string
  email: string
  phone?: string
  password: string
  confirmPassword: string
  verificationCode?: string
  agreeTerms?: boolean
}

// 用户信息更新表单类型
export interface UserUpdateForm {
  nickname?: string
  email?: string
  phone?: string
  avatarUrl?: string
}

// 路由元信息类型
declare module 'vue-router' {
  interface RouteMeta {
    title?: string
    requiresAuth?: boolean
    requiresAdmin?: boolean
  }
}