import { createRouter, createWebHistory } from 'vue-router'
import HomePage from '@/pages/HomePage.vue'
import ProductList from '@/pages/ProductList.vue'
import ProductDetail from '@/pages/ProductDetail.vue'
import CustomizePage from '@/pages/CustomizePage.vue'
import CartPage from '@/pages/CartPage.vue'
import CheckoutPage from '@/pages/CheckoutPage.vue'
import LoginPage from '@/pages/LoginPage.vue'
import RegisterPage from '@/pages/RegisterPage.vue'
import UserCenter from '@/pages/UserCenter.vue'
import OrderDetail from '@/pages/OrderDetail.vue'
import AdminDashboard from '@/pages/AdminDashboard.vue'
import AboutPage from '@/pages/AboutPage.vue'
import { useUserStore } from '@/stores/user'

/**
 * 路由配置
 * 根据技术架构文档定义的路由结构
 */
const routes = [
  {
    path: '/',
    name: 'home',
    component: HomePage,
    meta: { title: '永生花销售网站 - 首页' }
  },
  {
    path: '/products',
    name: 'products',
    component: ProductList,
    meta: { title: '产品列表' }
  },
  {
    path: '/product/:id',
    name: 'product-detail',
    component: ProductDetail,
    meta: { title: '产品详情' }
  },
  {
    path: '/customize/:id',
    name: 'customize-product',
    component: CustomizePage,
    meta: { title: '产品定制' }
  },
  {
    path: '/customize',
    name: 'customize',
    component: CustomizePage,
    meta: { title: '定制服务' }
  },
  {
    path: '/cart',
    name: 'cart',
    component: CartPage,
    meta: { title: '购物车' }
  },
  {
    path: '/checkout',
    name: 'checkout',
    component: CheckoutPage,
    meta: { title: '订单结算' }
  },
  {
    path: '/login',
    name: 'login',
    component: LoginPage,
    meta: { title: '用户登录' }
  },
  {
    path: '/register',
    name: 'register',
    component: RegisterPage,
    meta: { title: '用户注册' }
  },
  {
    path: '/user/center',
    name: 'user-center',
    component: UserCenter,
    meta: { title: '用户中心', requiresAuth: true }
  },
  {
    path: '/order/detail',
    name: 'order-detail',
    component: OrderDetail,
    meta: { title: '订单详情', requiresAuth: true }
  },
  {
    path: '/admin',
    name: 'admin-dashboard',
    component: AdminDashboard,
    meta: { title: '管理后台', requiresAuth: true, requiresAdmin: true }
  },
  {
    path: '/about',
    name: 'about',
    component: AboutPage,
    meta: { title: '关于我们' }
  }
]

// 创建路由实例
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

/**
 * 路由守卫 - 处理认证和权限检查
 */
router.beforeEach((to, from, next) => {
  // 设置页面标题
  if (to.meta.title) {
    document.title = to.meta.title as string
  }

  // 检查是否需要认证
  if (to.meta.requiresAuth) {
    // TODO: 实现用户认证检查逻辑
    // const isAuthenticated = checkUserAuth()
    // if (!isAuthenticated) {
    //   next('/login')
    //   return
    // }
  }

  // 检查是否需要管理员权限
  if (to.meta.requiresAdmin) {
    // TODO: 实现管理员权限检查逻辑
    // const isAdmin = checkAdminRole()
    // if (!isAdmin) {
    //   next('/')
    //   return
    // }
  }

  next()
})

// 路由守卫
router.beforeEach((to, from, next) => {
  // 导入用户store
  const userStore = useUserStore()
  
  // 设置页面标题
  if (to.meta.title) {
    document.title = `${to.meta.title} - 永生花销售网站`
  } else {
    document.title = '永生花销售网站'
  }
  
  // 检查是否需要登录
  if (to.meta.requiresAuth && !userStore.isAuthenticated) {
    // 保存目标路由，登录后跳转
    next({
      path: '/login',
      query: { redirect: to.fullPath }
    })
    return
  }
  
  // 检查是否需要管理员权限
  if (to.meta.requiresAdmin && (!userStore.isAuthenticated || userStore.user?.userType !== 'ADMIN')) {
    next({ path: '/' })
    return
  }
  
  // 如果已登录用户访问登录/注册页面，重定向到首页
  if ((to.path === '/login' || to.path === '/register') && userStore.isAuthenticated) {
    next({ path: '/' })
    return
  }
  
  next()
})

export default router
