<template>
  <div class="admin-products-page">
    <div class="page-header">
      <h1 class="text-2xl font-bold">产品管理</h1>
      <el-button type="primary" @click="showAddProductDialog">添加产品</el-button>
    </div>

    <!-- 搜索和筛选区域 -->
    <div class="search-filter-section">
      <el-input
        v-model="searchQuery"
        placeholder="搜索产品名称或编号"
        class="search-input"
        clearable
        @input="handleSearch"
      >
        <template #prefix>
          <el-icon><Search /></el-icon>
        </template>
      </el-input>

      <el-select v-model="categoryFilter" placeholder="产品分类" clearable @change="handleFilter">
        <el-option v-for="category in categories" :key="category.id" :label="category.name" :value="category.id" />
      </el-select>

      <el-select v-model="statusFilter" placeholder="产品状态" clearable @change="handleFilter">
        <el-option label="上架中" value="active" />
        <el-option label="已下架" value="inactive" />
        <el-option label="库存不足" value="low_stock" />
        <el-option label="售罄" value="out_of_stock" />
      </el-select>
    </div>

    <!-- 产品列表表格 -->
    <el-table
      v-loading="loading"
      :data="filteredProducts"
      stripe
      border
      style="width: 100%"
      class="product-table"
    >
      <el-table-column prop="id" label="产品ID" width="80" />
      <el-table-column label="产品图片" width="100">
        <template #default="{ row }">
          <el-image
            :src="row.image"
            :preview-src-list="[row.image]"
            fit="cover"
            class="product-image"
          />
        </template>
      </el-table-column>
      <el-table-column prop="name" label="产品名称" min-width="150" />
      <el-table-column prop="category" label="分类" width="120" />
      <el-table-column prop="price" label="价格" width="100">
        <template #default="{ row }">
          <span>¥{{ row.price.toFixed(2) }}</span>
        </template>
      </el-table-column>
      <el-table-column prop="stock" label="库存" width="80" />
      <el-table-column prop="status" label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="getStatusType(row.status)" effect="plain">
            {{ getStatusText(row.status) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="createdAt" label="创建时间" width="180">
        <template #default="{ row }">
          {{ formatDate(row.createdAt) }}
        </template>
      </el-table-column>
      <el-table-column label="操作" width="200" fixed="right">
        <template #default="{ row }">
          <el-button-group>
            <el-button size="small" type="primary" @click="editProduct(row)">
              编辑
            </el-button>
            <el-button 
              size="small" 
              :type="row.status === 'active' ? 'warning' : 'success'"
              @click="toggleProductStatus(row)"
            >
              {{ row.status === 'active' ? '下架' : '上架' }}
            </el-button>
            <el-popconfirm
              title="确定删除此产品吗？"
              @confirm="deleteProduct(row.id)"
            >
              <template #reference>
                <el-button size="small" type="danger">删除</el-button>
              </template>
            </el-popconfirm>
          </el-button-group>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页 -->
    <div class="pagination-container">
      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        :total="totalProducts"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>

    <!-- 添加/编辑产品对话框 -->
    <el-dialog
      v-model="productDialogVisible"
      :title="isEditing ? '编辑产品' : '添加产品'"
      width="60%"
      destroy-on-close
    >
      <el-form
        ref="productFormRef"
        :model="productForm"
        :rules="productRules"
        label-width="100px"
        class="product-form"
      >
        <el-form-item label="产品名称" prop="name">
          <el-input v-model="productForm.name" placeholder="请输入产品名称" />
        </el-form-item>

        <el-form-item label="产品分类" prop="categoryId">
          <el-select v-model="productForm.categoryId" placeholder="请选择产品分类">
            <el-option
              v-for="category in categories"
              :key="category.id"
              :label="category.name"
              :value="category.id"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="产品价格" prop="price">
          <el-input-number
            v-model="productForm.price"
            :min="0"
            :precision="2"
            :step="10"
            controls-position="right"
          />
        </el-form-item>

        <el-form-item label="产品库存" prop="stock">
          <el-input-number
            v-model="productForm.stock"
            :min="0"
            :precision="0"
            :step="1"
            controls-position="right"
          />
        </el-form-item>

        <el-form-item label="产品状态" prop="status">
          <el-select v-model="productForm.status" placeholder="请选择产品状态">
            <el-option label="上架中" value="active" />
            <el-option label="已下架" value="inactive" />
          </el-select>
        </el-form-item>

        <el-form-item label="产品图片" prop="image">
          <el-upload
            class="product-image-uploader"
            action="/api/admin/upload"
            :show-file-list="false"
            :on-success="handleImageSuccess"
            :before-upload="beforeImageUpload"
          >
            <img v-if="productForm.image" :src="productForm.image" class="uploaded-image" />
            <el-icon v-else class="upload-icon"><Plus /></el-icon>
          </el-upload>
          <div class="image-tip">建议尺寸: 800x800px, 小于2MB</div>
        </el-form-item>

        <el-form-item label="产品描述" prop="description">
          <el-input
            v-model="productForm.description"
            type="textarea"
            :rows="4"
            placeholder="请输入产品描述"
          />
        </el-form-item>

        <el-form-item label="产品规格" prop="specifications">
          <div v-for="(spec, index) in productForm.specifications" :key="index" class="spec-item">
            <el-input v-model="spec.name" placeholder="规格名称" class="spec-name" />
            <el-input v-model="spec.value" placeholder="规格值" class="spec-value" />
            <el-button type="danger" icon="Delete" circle @click="removeSpec(index)" />
          </div>
          <el-button type="primary" plain @click="addSpec">添加规格</el-button>
        </el-form-item>

        <el-form-item label="是否可定制" prop="customizable">
          <el-switch v-model="productForm.customizable" />
        </el-form-item>

        <el-form-item v-if="productForm.customizable" label="定制选项" prop="customOptions">
          <div v-for="(option, index) in productForm.customOptions" :key="index" class="custom-option-item">
            <el-input v-model="option.name" placeholder="选项名称" class="option-name" />
            <el-select v-model="option.type" placeholder="选项类型" class="option-type">
              <el-option label="颜色" value="color" />
              <el-option label="尺寸" value="size" />
              <el-option label="材质" value="material" />
              <el-option label="包装" value="packaging" />
              <el-option label="其他" value="other" />
            </el-select>
            <el-button type="danger" icon="Delete" circle @click="removeCustomOption(index)" />
            
            <div class="option-values">
              <div v-for="(value, vIndex) in option.values" :key="vIndex" class="option-value-item">
                <el-input v-model="value.label" placeholder="选项值" class="value-label" />
                <el-input-number 
                  v-model="value.priceAdjustment" 
                  :precision="2" 
                  :step="5"
                  placeholder="价格调整" 
                  class="value-price" 
                />
                <el-button type="danger" icon="Delete" circle size="small" @click="removeOptionValue(index, vIndex)" />
              </div>
              <el-button size="small" @click="addOptionValue(index)">添加选项值</el-button>
            </div>
          </div>
          <el-button type="primary" plain @click="addCustomOption">添加定制选项</el-button>
        </el-form-item>
      </el-form>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="productDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitProductForm">确认</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, reactive } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { Search, Plus, Delete } from '@element-plus/icons-vue'
import { useProductStore } from '@/stores/product'

// 格式化日期函数
const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleString('zh-CN')
}

// 产品状态映射
const statusMap = {
  active: { text: '上架中', type: 'success' },
  inactive: { text: '已下架', type: 'info' },
  low_stock: { text: '库存不足', type: 'warning' },
  out_of_stock: { text: '售罄', type: 'danger' }
}

// 状态处理函数
const getStatusText = (status: string) => statusMap[status]?.text || status
const getStatusType = (status: string) => statusMap[status]?.type || ''

// 产品Store
const productStore = useProductStore()

// 页面状态
const loading = ref(false)
const searchQuery = ref('')
const categoryFilter = ref('')
const statusFilter = ref('')
const currentPage = ref(1)
const pageSize = ref(10)
const totalProducts = ref(0)

// 产品表单相关
const productDialogVisible = ref(false)
const isEditing = ref(false)
const productFormRef = ref<FormInstance>()

// 产品表单数据
const productForm = reactive({
  id: '',
  name: '',
  categoryId: '',
  price: 0,
  stock: 0,
  status: 'active',
  image: '',
  description: '',
  specifications: [] as { name: string; value: string }[],
  customizable: false,
  customOptions: [] as {
    name: string;
    type: string;
    values: { label: string; priceAdjustment: number }[];
  }[]
})

// 表单验证规则
const productRules = reactive<FormRules>({
  name: [
    { required: true, message: '请输入产品名称', trigger: 'blur' },
    { min: 2, max: 50, message: '长度在 2 到 50 个字符', trigger: 'blur' }
  ],
  categoryId: [
    { required: true, message: '请选择产品分类', trigger: 'change' }
  ],
  price: [
    { required: true, message: '请输入产品价格', trigger: 'blur' },
    { type: 'number', min: 0, message: '价格必须大于等于0', trigger: 'blur' }
  ],
  stock: [
    { required: true, message: '请输入产品库存', trigger: 'blur' },
    { type: 'number', min: 0, message: '库存必须大于等于0', trigger: 'blur' }
  ],
  status: [
    { required: true, message: '请选择产品状态', trigger: 'change' }
  ],
  image: [
    { required: true, message: '请上传产品图片', trigger: 'change' }
  ],
  description: [
    { required: true, message: '请输入产品描述', trigger: 'blur' },
    { min: 10, max: 1000, message: '长度在 10 到 1000 个字符', trigger: 'blur' }
  ]
})

// 模拟数据 - 实际项目中应从API获取
const categories = ref([
  { id: '1', name: '永生花礼盒' },
  { id: '2', name: '永生花花束' },
  { id: '3', name: '永生花饰品' },
  { id: '4', name: '永生花摆件' },
  { id: '5', name: '定制永生花' }
])

// 模拟产品数据 - 实际项目中应从API获取
const products = ref([
  {
    id: '1',
    name: '浪漫永生玫瑰礼盒',
    category: '永生花礼盒',
    categoryId: '1',
    price: 299,
    stock: 50,
    status: 'active',
    image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=A%20luxury%20gift%20box%20with%20preserved%20roses%20in%20pink%20color%2C%20elegant%20packaging%2C%20product%20photography%20on%20white%20background&image_size=square',
    description: '精选优质永生玫瑰，经过特殊工艺处理，保持花朵的美丽与柔软，持久不凋谢。',
    createdAt: '2023-05-15T08:30:00Z',
    specifications: [
      { name: '尺寸', value: '20×20×12cm' },
      { name: '花材', value: '永生玫瑰' },
      { name: '颜色', value: '粉色' }
    ],
    customizable: true,
    customOptions: [
      {
        name: '颜色选择',
        type: 'color',
        values: [
          { label: '粉色', priceAdjustment: 0 },
          { label: '红色', priceAdjustment: 0 },
          { label: '蓝色', priceAdjustment: 20 }
        ]
      },
      {
        name: '包装选择',
        type: 'packaging',
        values: [
          { label: '标准礼盒', priceAdjustment: 0 },
          { label: '高级礼盒', priceAdjustment: 50 }
        ]
      }
    ]
  },
  {
    id: '2',
    name: '永恒之爱玫瑰花束',
    category: '永生花花束',
    categoryId: '2',
    price: 399,
    stock: 30,
    status: 'active',
    image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=A%20beautiful%20bouquet%20of%20preserved%20roses%20in%20red%20color%2C%20wrapped%20in%20elegant%20paper%2C%20product%20photography%20on%20white%20background&image_size=square',
    description: '精心搭配的永生玫瑰花束，象征永恒的爱意，是送给爱人的完美礼物。',
    createdAt: '2023-06-20T10:15:00Z',
    specifications: [
      { name: '花束高度', value: '约30cm' },
      { name: '花材', value: '永生玫瑰' },
      { name: '颜色', value: '红色' }
    ],
    customizable: true,
    customOptions: [
      {
        name: '颜色选择',
        type: 'color',
        values: [
          { label: '红色', priceAdjustment: 0 },
          { label: '粉色', priceAdjustment: 0 },
          { label: '紫色', priceAdjustment: 20 }
        ]
      },
      {
        name: '包装选择',
        type: 'packaging',
        values: [
          { label: '简约包装', priceAdjustment: 0 },
          { label: '豪华包装', priceAdjustment: 50 }
        ]
      }
    ]
  },
  {
    id: '3',
    name: '永生花项链',
    category: '永生花饰品',
    categoryId: '3',
    price: 199,
    stock: 0,
    status: 'out_of_stock',
    image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=A%20delicate%20necklace%20with%20a%20small%20preserved%20flower%20in%20glass%20pendant%2C%20jewelry%20product%20photography%20on%20white%20background&image_size=square',
    description: '将永生花制作成精美的项链，随身佩戴的浪漫与美好。',
    createdAt: '2023-07-05T14:20:00Z',
    specifications: [
      { name: '链长', value: '45cm' },
      { name: '材质', value: '925银+永生花' },
      { name: '颜色', value: '蓝色' }
    ],
    customizable: false,
    customOptions: []
  }
])

// 计算属性：过滤后的产品列表
const filteredProducts = computed(() => {
  // 实际项目中应该通过API请求获取过滤后的数据
  // 这里仅做前端过滤演示
  let result = [...products.value]
  
  // 搜索过滤
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(p => 
      p.name.toLowerCase().includes(query) || 
      p.id.toLowerCase().includes(query)
    )
  }
  
  // 分类过滤
  if (categoryFilter.value) {
    result = result.filter(p => p.categoryId === categoryFilter.value)
  }
  
  // 状态过滤
  if (statusFilter.value) {
    result = result.filter(p => p.status === statusFilter.value)
  }
  
  // 更新总数
  totalProducts.value = result.length
  
  // 分页处理
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return result.slice(start, end)
})

// 生命周期钩子
onMounted(async () => {
  loading.value = true
  try {
    // 实际项目中应该从API获取数据
    // await productStore.fetchProducts()
    // await fetchCategories()
    // 模拟加载延迟
    await new Promise(resolve => setTimeout(resolve, 500))
    totalProducts.value = products.value.length
  } catch (error) {
    console.error('加载产品数据失败:', error)
    ElMessage.error('加载产品数据失败，请刷新页面重试')
  } finally {
    loading.value = false
  }
})

// 方法
const handleSearch = () => {
  currentPage.value = 1
}

const handleFilter = () => {
  currentPage.value = 1
}

const handleSizeChange = (val: number) => {
  pageSize.value = val
  currentPage.value = 1
}

const handleCurrentChange = (val: number) => {
  currentPage.value = val
}

// 显示添加产品对话框
const showAddProductDialog = () => {
  isEditing.value = false
  resetProductForm()
  productDialogVisible.value = true
}

// 编辑产品
const editProduct = (product: any) => {
  isEditing.value = true
  resetProductForm()
  
  // 填充表单数据
  Object.keys(productForm).forEach(key => {
    if (key in product) {
      productForm[key] = product[key]
    }
  })
  
  productDialogVisible.value = true
}

// 重置产品表单
const resetProductForm = () => {
  productForm.id = ''
  productForm.name = ''
  productForm.categoryId = ''
  productForm.price = 0
  productForm.stock = 0
  productForm.status = 'active'
  productForm.image = ''
  productForm.description = ''
  productForm.specifications = []
  productForm.customizable = false
  productForm.customOptions = []
}

// 切换产品状态
const toggleProductStatus = async (product: any) => {
  try {
    const newStatus = product.status === 'active' ? 'inactive' : 'active'
    // 实际项目中应该调用API更新状态
    // await productStore.updateProductStatus(product.id, newStatus)
    
    // 模拟更新
    const index = products.value.findIndex(p => p.id === product.id)
    if (index !== -1) {
      products.value[index].status = newStatus
    }
    
    ElMessage.success(`产品已${newStatus === 'active' ? '上架' : '下架'}`)
  } catch (error) {
    console.error('更新产品状态失败:', error)
    ElMessage.error('操作失败，请重试')
  }
}

// 删除产品
const deleteProduct = async (productId: string) => {
  try {
    // 实际项目中应该调用API删除产品
    // await productStore.deleteProduct(productId)
    
    // 模拟删除
    const index = products.value.findIndex(p => p.id === productId)
    if (index !== -1) {
      products.value.splice(index, 1)
      totalProducts.value = products.value.length
    }
    
    ElMessage.success('产品已删除')
  } catch (error) {
    console.error('删除产品失败:', error)
    ElMessage.error('删除失败，请重试')
  }
}

// 图片上传相关
const handleImageSuccess = (response: any) => {
  // 实际项目中应该处理上传响应
  // productForm.image = response.url
  
  // 模拟上传成功
  productForm.image = 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=A%20beautiful%20preserved%20flower%20arrangement%20in%20elegant%20packaging%2C%20product%20photography%20on%20white%20background&image_size=square'
}

const beforeImageUpload = (file: File) => {
  const isJPG = file.type === 'image/jpeg'
  const isPNG = file.type === 'image/png'
  const isLt2M = file.size / 1024 / 1024 < 2

  if (!isJPG && !isPNG) {
    ElMessage.error('上传图片只能是 JPG 或 PNG 格式!')
    return false
  }
  if (!isLt2M) {
    ElMessage.error('上传图片大小不能超过 2MB!')
    return false
  }
  return true
}

// 规格相关
const addSpec = () => {
  productForm.specifications.push({ name: '', value: '' })
}

const removeSpec = (index: number) => {
  productForm.specifications.splice(index, 1)
}

// 定制选项相关
const addCustomOption = () => {
  productForm.customOptions.push({
    name: '',
    type: '',
    values: [{ label: '', priceAdjustment: 0 }]
  })
}

const removeCustomOption = (index: number) => {
  productForm.customOptions.splice(index, 1)
}

const addOptionValue = (optionIndex: number) => {
  productForm.customOptions[optionIndex].values.push({
    label: '',
    priceAdjustment: 0
  })
}

const removeOptionValue = (optionIndex: number, valueIndex: number) => {
  productForm.customOptions[optionIndex].values.splice(valueIndex, 1)
}

// 提交产品表单
const submitProductForm = async () => {
  if (!productFormRef.value) return
  
  await productFormRef.value.validate(async (valid) => {
    if (valid) {
      try {
        loading.value = true
        
        if (isEditing.value) {
          // 实际项目中应该调用API更新产品
          // await productStore.updateProduct(productForm)
          
          // 模拟更新
          const index = products.value.findIndex(p => p.id === productForm.id)
          if (index !== -1) {
            const updatedProduct = {
              ...products.value[index],
              ...productForm,
              category: categories.value.find(c => c.id === productForm.categoryId)?.name || ''
            }
            products.value[index] = updatedProduct
          }
          
          ElMessage.success('产品更新成功')
        } else {
          // 实际项目中应该调用API创建产品
          // const newProduct = await productStore.createProduct(productForm)
          
          // 模拟创建
          const newProduct = {
            ...productForm,
            id: (products.value.length + 1).toString(),
            category: categories.value.find(c => c.id === productForm.categoryId)?.name || '',
            createdAt: new Date().toISOString()
          }
          products.value.push(newProduct)
          totalProducts.value = products.value.length
          
          ElMessage.success('产品添加成功')
        }
        
        productDialogVisible.value = false
      } catch (error) {
        console.error('保存产品失败:', error)
        ElMessage.error('操作失败，请重试')
      } finally {
        loading.value = false
      }
    } else {
      ElMessage.warning('请完善表单信息')
    }
  })
}
</script>

<style scoped>
.admin-products-page {
  padding: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.search-filter-section {
  display: flex;
  gap: 15px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.search-input {
  width: 300px;
}

.product-table {
  margin-bottom: 20px;
}

.product-image {
  width: 60px;
  height: 60px;
  object-fit: cover;
  border-radius: 4px;
}

.pagination-container {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}

.product-form {
  max-height: 60vh;
  overflow-y: auto;
  padding-right: 10px;
}

.product-image-uploader {
  border: 1px dashed #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  width: 150px;
  height: 150px;
  display: flex;
  justify-content: center;
  align-items: center;
}

.product-image-uploader:hover {
  border-color: #409EFF;
}

.upload-icon {
  font-size: 28px;
  color: #8c939d;
}

.uploaded-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.image-tip {
  font-size: 12px;
  color: #606266;
  margin-top: 5px;
}

.spec-item {
  display: flex;
  gap: 10px;
  margin-bottom: 10px;
  align-items: center;
}

.spec-name, .spec-value {
  flex: 1;
}

.custom-option-item {
  border: 1px solid #ebeef5;
  border-radius: 4px;
  padding: 15px;
  margin-bottom: 15px;
}

.option-name {
  width: 200px;
  margin-right: 10px;
}

.option-type {
  width: 150px;
  margin-right: 10px;
}

.option-values {
  margin-top: 10px;
  padding-left: 20px;
  border-left: 2px solid #ebeef5;
}

.option-value-item {
  display: flex;
  gap: 10px;
  margin-bottom: 10px;
  align-items: center;
}

.value-label {
  flex: 2;
}

.value-price {
  flex: 1;
}

@media (max-width: 768px) {
  .search-filter-section {
    flex-direction: column;
  }
  
  .search-input {
    width: 100%;
  }
  
  .spec-item, .option-value-item {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .spec-name, .spec-value, .option-name, .option-type, .value-label, .value-price {
    width: 100%;
    margin-bottom: 10px;
  }
}
</style>