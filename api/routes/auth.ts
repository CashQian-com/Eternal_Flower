/**
 * 用户认证API路由
 * 处理用户注册、登录、登出等功能
 */
const { Router } = require('express');

const router = Router();

// 模拟用户数据
const mockUsers = [
  {
    id: 1,
    username: 'admin',
    email: 'admin@example.com',
    phone: '13800138000',
    passwordHash: 'hashed_password_123', // 实际应该是加密后的密码
    nickname: '管理员',
    avatarUrl: '',
    userType: 'ADMIN'
  },
  {
    id: 2,
    username: 'user1',
    email: 'user1@example.com',
    phone: '13800138001',
    passwordHash: 'hashed_password_456',
    nickname: '普通用户',
    avatarUrl: '',
    userType: 'NORMAL'
  }
];

/**
 * 用户注册
 * POST /api/auth/register
 */
router.post('/register', async (req, res) => {
  try {
    const { username, email, phone, password, nickname } = req.body;
    
    // 验证必填字段
    if (!username || !email || !password) {
      res.status(400).json({
        success: false,
        error: '用户名、邮箱和密码不能为空'
      });
      return;
    }
    
    // 检查用户名是否已存在
    const existingUser = mockUsers.find(u => u.username === username || u.email === email);
    if (existingUser) {
      res.status(400).json({
        success: false,
        error: '用户名或邮箱已存在'
      });
      return;
    }
    
    // 创建新用户
    const newUser = {
      id: mockUsers.length + 1,
      username,
      email,
      phone: phone || '',
      passwordHash: `hashed_${password}`, // 实际应该使用bcrypt等加密
      nickname: nickname || username,
      avatarUrl: '',
      userType: 'NORMAL' as const
    };
    
    mockUsers.push(newUser);
    
    // 生成token（实际应该使用JWT）
    const token = `token_${newUser.id}_${Date.now()}`;
    
    res.status(201).json({
      success: true,
      token,
      userInfo: {
        id: newUser.id,
        username: newUser.username,
        email: newUser.email,
        nickname: newUser.nickname,
        avatarUrl: newUser.avatarUrl,
        userType: newUser.userType
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '注册失败'
    });
  }
});

/**
 * 用户登录
 * POST /api/auth/login
 */
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    
    // 验证必填字段
    if (!username || !password) {
      res.status(400).json({
        success: false,
        error: '用户名和密码不能为空'
      });
      return;
    }
    
    // 查找用户（支持用户名、邮箱、手机号登录）
    const user = mockUsers.find(u => 
      u.username === username || 
      u.email === username || 
      u.phone === username
    );
    
    if (!user) {
      res.status(401).json({
        success: false,
        error: '用户不存在'
      });
      return;
    }
    
    // 验证密码（实际应该使用bcrypt比较）
    const expectedHash = `hashed_${password}`;
    if (user.passwordHash !== expectedHash) {
      res.status(401).json({
        success: false,
        error: '密码错误'
      });
      return;
    }
    
    // 生成token（实际应该使用JWT）
    const token = `token_${user.id}_${Date.now()}`;
    
    res.json({
      success: true,
      token,
      userInfo: {
        id: user.id,
        username: user.username,
        email: user.email,
        nickname: user.nickname,
        avatarUrl: user.avatarUrl,
        userType: user.userType
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '登录失败'
    });
  }
});

/**
 * 用户登出
 * POST /api/auth/logout
 */
router.post('/logout', async (req, res) => {
  try {
    // 实际应该将token加入黑名单或删除
    res.json({
      success: true,
      message: '登出成功'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '登出失败'
    });
  }
});

/**
 * 获取用户信息
 * GET /api/auth/profile
 */
router.get('/profile', async (req, res) => {
  try {
    // 实际应该从token中解析用户ID
    const userId = 1; // 模拟当前用户ID
    
    const user = mockUsers.find(u => u.id === userId);
    if (!user) {
      res.status(404).json({
        success: false,
        error: '用户不存在'
      });
      return;
    }
    
    res.json({
      success: true,
      data: {
        id: user.id,
        username: user.username,
        email: user.email,
        phone: user.phone,
        nickname: user.nickname,
        avatarUrl: user.avatarUrl,
        userType: user.userType
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '获取用户信息失败'
    });
  }
});

module.exports = router;