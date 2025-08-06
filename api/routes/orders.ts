/**
 * 订单管理API路由
 * 处理订单创建、查询、状态更新等功能
 */
const { Router } = require('express');

const router = Router();

// 模拟订单数据
const mockOrders = [
  {
    id: 1,
    orderNumber: 'EF202401001',
    userId: 1,
    totalAmount: 299.00,
    orderStatus: 'DELIVERED',
    paymentStatus: 'PAID',
    paymentMethod: '微信支付',
    addressId: 1,
    remarks: '请小心包装',
    items: [
      {
        id: 1,
        productId: 1,
        productName: '经典红玫瑰',
        quantity: 1,
        unitPrice: 299.00,
        customizationData: {
          color: '红色',
          size: '中号',
          packaging: '玻璃罩'
        }
      }
    ],
    address: {
      recipientName: '张三',
      phone: '13800138000',
      province: '北京市',
      city: '北京市',
      district: '朝阳区',
      detailAddress: '三里屯街道1号'
    },
    createdAt: '2024-01-15T10:30:00Z',
    updatedAt: '2024-01-20T14:20:00Z'
  },
  {
    id: 2,
    orderNumber: 'EF202401002',
    userId: 1,
    totalAmount: 399.00,
    orderStatus: 'PROCESSING',
    paymentStatus: 'PAID',
    paymentMethod: '支付宝',
    addressId: 1,
    remarks: '',
    items: [
      {
        id: 2,
        productId: 2,
        productName: '粉色梦幻',
        quantity: 1,
        unitPrice: 399.00,
        customizationData: {
          color: '粉色',
          size: '大号',
          packaging: '礼品盒'
        }
      }
    ],
    address: {
      recipientName: '张三',
      phone: '13800138000',
      province: '北京市',
      city: '北京市',
      district: '朝阳区',
      detailAddress: '三里屯街道1号'
    },
    createdAt: '2024-01-18T16:45:00Z',
    updatedAt: '2024-01-19T09:15:00Z'
  }
];

/**
 * 创建订单
 * POST /api/orders
 */
router.post('/', async (req, res) => {
  try {
    const { items, addressId, paymentMethod, couponId, remarks } = req.body;
    
    // 验证必填字段
    if (!items || !Array.isArray(items) || items.length === 0) {
      res.status(400).json({
        success: false,
        error: '订单商品不能为空'
      });
      return;
    }
    
    if (!addressId) {
      res.status(400).json({
        success: false,
        error: '收货地址不能为空'
      });
      return;
    }
    
    if (!paymentMethod) {
      res.status(400).json({
        success: false,
        error: '支付方式不能为空'
      });
      return;
    }
    
    // 计算订单总金额
    let totalAmount = 0;
    for (const item of items) {
      totalAmount += item.unitPrice * item.quantity;
    }
    
    // 生成订单号
    const orderNumber = `EF${Date.now()}`;
    
    // 模拟地址信息（实际应该从数据库查询）
    const mockAddress = {
      recipientName: '张三',
      phone: '13800138000',
      province: '北京市',
      city: '北京市',
      district: '朝阳区',
      detailAddress: '三里屯街道1号'
    };

    // 创建新订单
    const newOrder = {
      id: mockOrders.length + 1,
      orderNumber,
      userId: 1, // 从token中获取用户ID
      totalAmount,
      orderStatus: 'PENDING',
      paymentStatus: 'UNPAID',
      paymentMethod,
      addressId,
      remarks: remarks || '',
      items,
      address: mockAddress,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    mockOrders.push(newOrder);
    
    // 模拟支付链接
    const paymentUrl = `https://pay.example.com/order/${orderNumber}`;
    
    res.status(201).json({
      success: true,
      data: {
        orderId: newOrder.id,
        orderNumber,
        paymentUrl
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '创建订单失败'
    });
  }
});

/**
 * 获取用户订单列表
 * GET /api/orders
 */
router.get('/', async (req, res) => {
  try {
    const { page = 1, size = 10, status } = req.query;
    const userId = 1; // 从token中获取用户ID
    
    let filteredOrders = mockOrders.filter(order => order.userId === userId);
    
    // 按状态筛选
    if (status) {
      filteredOrders = filteredOrders.filter(order => order.orderStatus === status);
    }
    
    // 按创建时间倒序排列
    filteredOrders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    
    // 分页
    const pageNum = parseInt(page as string);
    const pageSize = parseInt(size as string);
    const startIndex = (pageNum - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const paginatedOrders = filteredOrders.slice(startIndex, endIndex);
    
    res.json({
      success: true,
      data: paginatedOrders,
      total: filteredOrders.length,
      pages: Math.ceil(filteredOrders.length / pageSize),
      currentPage: pageNum
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '获取订单列表失败'
    });
  }
});

/**
 * 获取订单详情
 * GET /api/orders/:id
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const userId = 1; // 从token中获取用户ID
    
    const order = mockOrders.find(o => o.id === parseInt(id) && o.userId === userId);
    
    if (!order) {
      res.status(404).json({
        success: false,
        error: '订单不存在'
      });
      return;
    }
    
    res.json({
      success: true,
      data: order
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '获取订单详情失败'
    });
  }
});

/**
 * 取消订单
 * PUT /api/orders/:id/cancel
 */
router.put('/:id/cancel', async (req, res) => {
  try {
    const { id } = req.params;
    const userId = 1; // 从token中获取用户ID
    
    const order = mockOrders.find(o => o.id === parseInt(id) && o.userId === userId);
    
    if (!order) {
      res.status(404).json({
        success: false,
        error: '订单不存在'
      });
      return;
    }
    
    // 检查订单状态是否可以取消
    if (order.orderStatus !== 'PENDING' && order.orderStatus !== 'CONFIRMED') {
      res.status(400).json({
        success: false,
        error: '订单当前状态不允许取消'
      });
      return;
    }
    
    // 更新订单状态
    order.orderStatus = 'CANCELLED';
    order.updatedAt = new Date().toISOString();
    
    res.json({
      success: true,
      message: '订单已取消'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '取消订单失败'
    });
  }
});

module.exports = router;