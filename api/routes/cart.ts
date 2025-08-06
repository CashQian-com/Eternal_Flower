/**
 * 购物车管理API路由
 * 处理购物车商品的增删改查功能
 */
const { Router } = require('express');

const router = Router();

// 模拟购物车数据
const mockCartItems = [
  {
    id: 1,
    userId: 1,
    productId: 1,
    productName: '经典红玫瑰',
    productPrice: 299.00,
    productImage: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=elegant%20red%20preserved%20rose%20in%20glass%20dome%20luxury%20gift%20box&image_size=square_hd',
    quantity: 2,
    customizationData: {
      color: '红色',
      size: '中号',
      packaging: '玻璃罩'
    },
    createdAt: '2024-01-20T10:30:00Z'
  },
  {
    id: 2,
    userId: 1,
    productId: 2,
    productName: '粉色梦幻',
    productPrice: 399.00,
    productImage: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=pink%20preserved%20roses%20with%20baby%20breath%20flowers%20romantic%20arrangement&image_size=square_hd',
    quantity: 1,
    customizationData: {
      color: '粉色',
      size: '大号',
      packaging: '礼品盒'
    },
    createdAt: '2024-01-20T14:15:00Z'
  }
];

/**
 * 获取购物车商品列表
 * GET /api/cart
 */
router.get('/', async (req, res) => {
  try {
    const userId = 1; // 从token中获取用户ID
    
    const userCartItems = mockCartItems.filter(item => item.userId === userId);
    
    // 按创建时间倒序排列
    userCartItems.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    
    res.json({
      success: true,
      data: userCartItems
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '获取购物车失败'
    });
  }
});

/**
 * 添加商品到购物车
 * POST /api/cart
 */
router.post('/', async (req, res) => {
  try {
    const { productId, quantity = 1, customizationData } = req.body;
    const userId = 1; // 从token中获取用户ID
    
    // 验证必填字段
    if (!productId) {
      res.status(400).json({
        success: false,
        error: '商品ID不能为空'
      });
      return;
    }
    
    if (quantity <= 0) {
      res.status(400).json({
        success: false,
        error: '商品数量必须大于0'
      });
      return;
    }
    
    // 模拟产品信息（实际应该从数据库查询）
    const productInfo = {
      1: { name: '经典红玫瑰', price: 299.00, image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=elegant%20red%20preserved%20rose%20in%20glass%20dome%20luxury%20gift%20box&image_size=square_hd' },
      2: { name: '粉色梦幻', price: 399.00, image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=pink%20preserved%20roses%20with%20baby%20breath%20flowers%20romantic%20arrangement&image_size=square_hd' },
      3: { name: '彩虹花束', price: 599.00, image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=colorful%20rainbow%20preserved%20flower%20bouquet%20mixed%20arrangement%20vibrant&image_size=square_hd' }
    };
    
    const product = productInfo[productId as keyof typeof productInfo];
    if (!product) {
      res.status(404).json({
        success: false,
        error: '商品不存在'
      });
      return;
    }
    
    // 检查是否已存在相同的商品和定制选项
    const existingItemIndex = mockCartItems.findIndex(item => 
      item.userId === userId && 
      item.productId === productId && 
      JSON.stringify(item.customizationData) === JSON.stringify(customizationData)
    );
    
    if (existingItemIndex !== -1) {
      // 如果已存在，更新数量
      mockCartItems[existingItemIndex].quantity += quantity;
    } else {
      // 如果不存在，添加新项
      const newCartItem = {
        id: mockCartItems.length + 1,
        userId,
        productId,
        productName: product.name,
        productPrice: product.price,
        productImage: product.image,
        quantity,
        customizationData: customizationData || {},
        createdAt: new Date().toISOString()
      };
      
      mockCartItems.push(newCartItem);
    }
    
    res.status(201).json({
      success: true,
      message: '商品已添加到购物车'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '添加到购物车失败'
    });
  }
});

/**
 * 更新购物车商品数量
 * PUT /api/cart/:id
 */
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { quantity } = req.body;
    const userId = 1; // 从token中获取用户ID
    
    if (!quantity || quantity <= 0) {
      res.status(400).json({
        success: false,
        error: '商品数量必须大于0'
      });
      return;
    }
    
    const itemIndex = mockCartItems.findIndex(item => 
      item.id === parseInt(id) && item.userId === userId
    );
    
    if (itemIndex === -1) {
      res.status(404).json({
        success: false,
        error: '购物车商品不存在'
      });
      return;
    }
    
    mockCartItems[itemIndex].quantity = quantity;
    
    res.json({
      success: true,
      message: '购物车已更新'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '更新购物车失败'
    });
  }
});

/**
 * 删除购物车商品
 * DELETE /api/cart/:id
 */
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const userId = 1; // 从token中获取用户ID
    
    const itemIndex = mockCartItems.findIndex(item => 
      item.id === parseInt(id) && item.userId === userId
    );
    
    if (itemIndex === -1) {
      res.status(404).json({
        success: false,
        error: '购物车商品不存在'
      });
      return;
    }
    
    mockCartItems.splice(itemIndex, 1);
    
    res.json({
      success: true,
      message: '商品已从购物车删除'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '删除购物车商品失败'
    });
  }
});

/**
 * 清空购物车
 * DELETE /api/cart
 */
router.delete('/', async (req, res) => {
  try {
    const userId = 1; // 从token中获取用户ID
    
    // 删除用户的所有购物车商品
    for (let i = mockCartItems.length - 1; i >= 0; i--) {
      if (mockCartItems[i].userId === userId) {
        mockCartItems.splice(i, 1);
      }
    }
    
    res.json({
      success: true,
      message: '购物车已清空'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '清空购物车失败'
    });
  }
});

module.exports = router;