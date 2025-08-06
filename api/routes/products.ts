/**
 * 产品管理API路由
 * 处理产品列表、详情、分类等功能
 */
const { Router } = require('express');

const router = Router();

// 模拟产品数据
const mockProducts = [
  {
    id: 1,
    name: '经典红玫瑰',
    description: '永生红玫瑰，保持3-5年不凋谢',
    price: 299.00,
    stockQuantity: 50,
    categoryId: 1,
    mainImageUrl: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=elegant%20red%20preserved%20rose%20in%20glass%20dome%20luxury%20gift%20box&image_size=square_hd',
    status: 'ACTIVE',
    customizationOptions: {
      colors: ['红色', '粉色', '白色'],
      sizes: ['小号', '中号', '大号'],
      packaging: ['玻璃罩', '礼品盒', '花篮']
    }
  },
  {
    id: 2,
    name: '粉色梦幻',
    description: '粉色永生玫瑰配满天星',
    price: 399.00,
    stockQuantity: 30,
    categoryId: 1,
    mainImageUrl: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=pink%20preserved%20roses%20with%20baby%20breath%20flowers%20romantic%20arrangement&image_size=square_hd',
    status: 'ACTIVE',
    customizationOptions: {
      colors: ['粉色', '紫色', '蓝色'],
      sizes: ['小号', '中号', '大号'],
      packaging: ['玻璃罩', '礼品盒', '花篮']
    }
  },
  {
    id: 3,
    name: '彩虹花束',
    description: '七彩永生花混合搭配',
    price: 599.00,
    stockQuantity: 20,
    categoryId: 2,
    mainImageUrl: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=colorful%20rainbow%20preserved%20flower%20bouquet%20mixed%20arrangement%20vibrant&image_size=square_hd',
    status: 'ACTIVE',
    customizationOptions: {
      colors: ['彩虹', '暖色调', '冷色调'],
      sizes: ['中号', '大号', '特大号'],
      packaging: ['花束包装', '礼品盒', '花篮']
    }
  }
];

const mockCategories = [
  { id: 1, name: '玫瑰系列', description: '经典永生玫瑰，象征永恒的爱情' },
  { id: 2, name: '混合花束', description: '多种花材搭配，丰富层次感' },
  { id: 3, name: '节日特款', description: '节日限定款式，应景主题设计' },
  { id: 4, name: '企业定制', description: '企业活动和商务礼品专用' }
];

/**
 * 获取产品列表
 * GET /api/products
 */
router.get('/', async (req, res) => {
  try {
    const { page = 1, size = 20, category, priceMin, priceMax } = req.query;
    
    let filteredProducts = [...mockProducts];
    
    // 按分类筛选
    if (category) {
      filteredProducts = filteredProducts.filter(p => p.categoryId === parseInt(category as string));
    }
    
    // 按价格筛选
    if (priceMin) {
      filteredProducts = filteredProducts.filter(p => p.price >= parseFloat(priceMin as string));
    }
    if (priceMax) {
      filteredProducts = filteredProducts.filter(p => p.price <= parseFloat(priceMax as string));
    }
    
    // 分页
    const pageNum = parseInt(page as string);
    const pageSize = parseInt(size as string);
    const startIndex = (pageNum - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const paginatedProducts = filteredProducts.slice(startIndex, endIndex);
    
    res.json({
      success: true,
      data: paginatedProducts,
      total: filteredProducts.length,
      pages: Math.ceil(filteredProducts.length / pageSize),
      currentPage: pageNum
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '获取产品列表失败'
    });
  }
});

/**
 * 获取产品详情
 * GET /api/products/:id
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const product = mockProducts.find(p => p.id === parseInt(id));
    
    if (!product) {
      res.status(404).json({
        success: false,
        error: '产品不存在'
      });
      return;
    }
    
    res.json({
      success: true,
      data: product
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '获取产品详情失败'
    });
  }
});

/**
 * 获取产品分类列表
 * GET /api/products/categories
 */
router.get('/categories/list', async (req, res) => {
  try {
    res.json({
      success: true,
      data: mockCategories
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '获取分类列表失败'
    });
  }
});

module.exports = router;