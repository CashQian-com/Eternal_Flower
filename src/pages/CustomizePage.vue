<template>
  <div class="customize-page">
    <!-- 导航栏 -->
    <Header />
    <!-- 页面头部 -->
    <div class="page-header bg-gradient-to-r from-pink-100 to-purple-100 py-12">
      <div class="container mx-auto px-4">
        <div class="text-center">
          <h1 class="text-4xl font-bold text-gray-800 mb-4">定制专属永生花</h1>
          <p class="text-lg text-gray-600">四步轻松定制，打造独一无二的永恒之美</p>
        </div>
      </div>
    </div>

    <div class="container mx-auto px-4 py-8">
      <!-- 进度指示器 -->
      <div class="progress-indicator mb-8">
        <div class="flex items-center justify-center space-x-4">
          <div 
            v-for="(step, index) in steps" 
            :key="step.id"
            class="flex items-center"
          >
            <div class="step-item flex flex-col items-center">
              <div 
                class="w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg transition-all duration-300"
                :class="{
                  'bg-pink-500 text-white': currentStep >= index + 1,
                  'bg-gray-200 text-gray-500': currentStep < index + 1
                }"
              >
                {{ index + 1 }}
              </div>
              <span 
                class="text-sm mt-2 transition-colors duration-300"
                :class="{
                  'text-pink-500 font-medium': currentStep >= index + 1,
                  'text-gray-500': currentStep < index + 1
                }"
              >
                {{ step.title }}
              </span>
            </div>
            <div 
              v-if="index < steps.length - 1"
              class="w-16 h-0.5 mx-4 transition-colors duration-300"
              :class="{
                'bg-pink-500': currentStep > index + 1,
                'bg-gray-200': currentStep <= index + 1
              }"
            ></div>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <!-- 定制选项区域 -->
        <div class="lg:col-span-2">
          <div class="bg-white rounded-xl shadow-lg p-6">
            <!-- 步骤1: 选择花材 -->
            <div v-show="currentStep === 1" class="step-content">
              <div class="step-header mb-6">
                <h2 class="text-2xl font-bold text-gray-800 mb-2">选择花材</h2>
                <p class="text-gray-600">选择您喜爱的花材类型，可以选择多种进行搭配</p>
              </div>
              
              <div v-loading="isLoading" class="materials-grid">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div 
                    v-for="material in flowerMaterials" 
                    :key="material.id"
                    class="material-card cursor-pointer p-4 border-2 rounded-xl transition-all duration-300 hover:shadow-lg"
                    :class="{
                      'border-pink-500 bg-pink-50': selectedMaterials.includes(Number(material.id)),
                      'border-gray-200 hover:border-gray-300': !selectedMaterials.includes(Number(material.id))
                    }"
                    @click="toggleMaterial(Number(material.id))"
                  >
                    <div class="flex items-center space-x-4">
                      <img 
                        :src="material.imageUrl" 
                        :alt="material.name" 
                        class="w-16 h-16 object-cover rounded-lg"
                      />
                      <div class="flex-1">
                        <h3 class="font-semibold text-gray-800">{{ material.name }}</h3>
                        <p class="text-sm text-gray-600 mb-2">高品质永生花材</p>
                        <span class="text-pink-500 font-medium">+¥{{ material.price }}</span>
                      </div>
                      <div class="flex-shrink-0">
                        <el-icon 
                          v-if="selectedMaterials.includes(Number(material.id))" 
                          class="text-pink-500" 
                          size="20"
                        >
                          <Check />
                        </el-icon>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- 步骤2: 选择颜色 -->
            <div v-show="currentStep === 2" class="step-content">
              <div class="step-header mb-6">
                <h2 class="text-2xl font-bold text-gray-800 mb-2">选择颜色</h2>
                <p class="text-gray-600">选择您心仪的颜色搭配，可以选择多种颜色</p>
              </div>
              
              <div class="colors-grid">
                <div class="grid grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-4">
                  <div 
                    v-for="color in colors" 
                    :key="color.id"
                    class="color-option cursor-pointer group"
                    @click="toggleColor(Number(color.id))"
                  >
                    <div class="relative">
                      <div 
                        class="w-16 h-16 rounded-full border-4 transition-all duration-300 group-hover:scale-110"
                        :style="{ backgroundColor: color.colorCode }"
                        :class="{
                          'border-pink-500 shadow-lg': selectedColors.includes(Number(color.id)),
                          'border-gray-200': !selectedColors.includes(Number(color.id))
                        }"
                      ></div>
                      <div 
                        v-if="selectedColors.includes(Number(color.id))"
                        class="absolute inset-0 flex items-center justify-center"
                      >
                        <el-icon class="text-white" size="20">
                          <Check />
                        </el-icon>
                      </div>
                    </div>
                    <p class="text-center text-sm text-gray-600 mt-2">{{ color.name }}</p>
                  </div>
                </div>
              </div>
            </div>

            <!-- 步骤3: 选择尺寸 -->
            <div v-show="currentStep === 3" class="step-content">
              <div class="step-header mb-6">
                <h2 class="text-2xl font-bold text-gray-800 mb-2">选择尺寸</h2>
                <p class="text-gray-600">选择合适的尺寸规格</p>
              </div>
              
              <div class="sizes-grid">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div 
                    v-for="size in sizes" 
                    :key="size.id"
                    class="size-card cursor-pointer p-6 border-2 rounded-xl transition-all duration-300 hover:shadow-lg"
                    :class="{
                      'border-pink-500 bg-pink-50': selectedSize === Number(size.id),
                      'border-gray-200 hover:border-gray-300': selectedSize !== Number(size.id)
                    }"
                    @click="selectSize(Number(size.id))"
                  >
                    <div class="text-center">
                      <h3 class="text-xl font-bold text-gray-800 mb-2">{{ size.name }}</h3>
                      <p class="text-gray-600 mb-2">{{ size.dimensions }}</p>
                      <p class="text-sm text-gray-500 mb-3">{{ size.dimensions }}</p>
                      <span class="text-2xl font-bold text-pink-500">+¥{{ size.price }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- 步骤4: 选择包装 -->
            <div v-show="currentStep === 4" class="step-content">
              <div class="step-header mb-6">
                <h2 class="text-2xl font-bold text-gray-800 mb-2">选择包装</h2>
                <p class="text-gray-600">选择精美的包装方式</p>
              </div>
              
              <div class="packaging-grid">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div 
                    v-for="packaging in packagings" 
                    :key="packaging.id"
                    class="packaging-card cursor-pointer border-2 rounded-xl overflow-hidden transition-all duration-300 hover:shadow-lg"
                    :class="{
                      'border-pink-500 bg-pink-50': selectedPackaging === Number(packaging.id),
                      'border-gray-200 hover:border-gray-300': selectedPackaging !== Number(packaging.id)
                    }"
                    @click="selectPackaging(Number(packaging.id))"
                  >
                    <img 
                      :src="packaging.imageUrl" 
                      :alt="packaging.name" 
                      class="w-full h-48 object-cover"
                    />
                    <div class="p-4">
                      <h3 class="text-lg font-semibold text-gray-800 mb-2">{{ packaging.name }}</h3>
                      <p class="text-gray-600 text-sm mb-3">{{ packaging.description }}</p>
                      <span class="text-xl font-bold text-pink-500">+¥{{ packaging.price }}</span>
                    </div>
                  </div>
                </div>
              </div>
              
              <!-- 定制信息 -->
              <div class="custom-message mt-8">
                <h3 class="text-lg font-semibold text-gray-800 mb-3">定制信息（可选）</h3>
                <el-input 
                  v-model="customMessage" 
                  type="textarea" 
                  :rows="3"
                  placeholder="请输入您的定制需求或祝福语（如：生日快乐、纪念日快乐等）"
                  maxlength="200"
                  show-word-limit
                />
              </div>
            </div>

            <!-- 导航按钮 -->
            <div class="step-navigation mt-8 flex justify-between">
              <el-button 
                v-if="currentStep > 1" 
                @click="previousStep"
                size="large"
                class="px-8"
              >
                上一步
              </el-button>
              <div v-else></div>
              
              <el-button 
                v-if="currentStep < 4" 
                type="primary" 
                @click="nextStep"
                :disabled="!canProceedToNext"
                size="large"
                class="px-8"
              >
                下一步
              </el-button>
              <el-button 
                v-else
                type="primary" 
                @click="addToCart"
                :disabled="!canSubmit"
                :loading="isAddingToCart"
                size="large"
                class="px-8 bg-gradient-to-r from-pink-500 to-purple-600 border-0"
              >
                加入购物车
              </el-button>
            </div>
          </div>
        </div>

        <!-- 预览和总结区域 -->
        <div class="lg:col-span-1">
          <div class="bg-white rounded-xl shadow-lg p-6 sticky top-4">
            <h3 class="text-xl font-bold text-gray-800 mb-4">定制预览</h3>
            
            <!-- 预览图片 -->
            <div class="preview-image mb-6">
              <div class="w-full h-48 bg-gradient-to-br from-pink-100 to-purple-100 rounded-lg flex items-center justify-center">
                <div class="text-center">
                  <el-icon size="48" class="text-pink-300 mb-2"><Picture /></el-icon>
                  <p class="text-gray-500 text-sm">定制预览图</p>
                </div>
              </div>
            </div>
            
            <!-- 选择总结 -->
            <div class="selection-summary space-y-4">
              <!-- 花材 -->
              <div v-if="selectedMaterialsData.length > 0">
                <h4 class="font-medium text-gray-700 mb-2">已选花材</h4>
                <div class="space-y-2">
                  <div 
                    v-for="material in selectedMaterialsData" 
                    :key="material.id"
                    class="flex justify-between items-center text-sm"
                  >
                    <span class="text-gray-600">{{ material.name }}</span>
                    <span class="text-pink-500 font-medium">+¥{{ material.price }}</span>
                  </div>
                </div>
              </div>
              
              <!-- 颜色 -->
              <div v-if="selectedColorsData.length > 0">
                <h4 class="font-medium text-gray-700 mb-2">已选颜色</h4>
                <div class="flex flex-wrap gap-2">
                  <div 
                    v-for="color in selectedColorsData" 
                    :key="color.id"
                    class="flex items-center space-x-2"
                  >
                    <div 
                      class="w-4 h-4 rounded-full border"
                      :style="{ backgroundColor: color.colorCode }"
                    ></div>
                    <span class="text-sm text-gray-600">{{ color.name }}</span>
                  </div>
                </div>
              </div>
              
              <!-- 尺寸 -->
              <div v-if="selectedSizeData">
                <h4 class="font-medium text-gray-700 mb-2">尺寸规格</h4>
                <div class="flex justify-between items-center text-sm">
                  <span class="text-gray-600">{{ selectedSizeData.name }}</span>
                  <span class="text-pink-500 font-medium">+¥{{ selectedSizeData.price }}</span>
                </div>
              </div>
              
              <!-- 包装 -->
              <div v-if="selectedPackagingData">
                <h4 class="font-medium text-gray-700 mb-2">包装方式</h4>
                <div class="flex justify-between items-center text-sm">
                  <span class="text-gray-600">{{ selectedPackagingData.name }}</span>
                  <span class="text-pink-500 font-medium">+¥{{ selectedPackagingData.price }}</span>
                </div>
              </div>
              
              <!-- 数量 -->
              <div class="quantity-section">
                <h4 class="font-medium text-gray-700 mb-2">数量</h4>
                <el-input-number 
                  v-model="quantity" 
                  :min="1" 
                  :max="10"
                  size="small"
                  class="w-full"
                />
              </div>
            </div>
            
            <!-- 价格总计 -->
            <div class="price-summary mt-6 pt-4 border-t border-gray-200">
              <div class="space-y-2 text-sm">
                <div class="flex justify-between">
                  <span class="text-gray-600">基础价格</span>
                  <span class="text-gray-800">¥0</span>
                </div>
                <div 
                  v-for="material in selectedMaterialsData" 
                  :key="material.id"
                  class="flex justify-between"
                >
                  <span class="text-gray-600">{{ material.name }}</span>
                  <span class="text-gray-800">¥{{ material.price * quantity }}</span>
                </div>
                <div v-if="selectedSizeData" class="flex justify-between">
                  <span class="text-gray-600">{{ selectedSizeData.name }}</span>
                  <span class="text-gray-800">¥{{ selectedSizeData.price * quantity }}</span>
                </div>
                <div v-if="selectedPackagingData" class="flex justify-between">
                  <span class="text-gray-600">{{ selectedPackagingData.name }}</span>
                  <span class="text-gray-800">¥{{ selectedPackagingData.price * quantity }}</span>
                </div>
              </div>
              
              <div class="total-price mt-4 pt-4 border-t border-gray-200">
                <div class="flex justify-between items-center">
                  <span class="text-lg font-semibold text-gray-800">总计</span>
                  <span class="text-2xl font-bold text-pink-500">¥{{ totalPrice }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useCustomizationStore } from '@/stores/customization'
import { useCartStore } from '@/stores/cart'
import { useUserStore } from '@/stores/user'
import Header from '@/components/Header.vue'

// 使用stores和路由
const customizationStore = useCustomizationStore()
const cartStore = useCartStore()
const userStore = useUserStore()
const router = useRouter()

// 响应式数据
const currentStep = ref(1)
const isAddingToCart = ref(false)

// 定制步骤
const steps = [
  { id: 1, title: '选择花材' },
  { id: 2, title: '选择颜色' },
  { id: 3, title: '选择尺寸' },
  { id: 4, title: '选择包装' }
]

// 计算属性
const isLoading = computed(() => customizationStore.isLoading)
const flowerMaterials = computed(() => customizationStore.flowerMaterials)
const colors = computed(() => customizationStore.colors)
const sizes = computed(() => customizationStore.sizes)
const packagings = computed(() => customizationStore.packagings)

const selectedMaterials = computed(() => customizationStore.selectedMaterials)
const selectedColors = computed(() => customizationStore.selectedColors)
const selectedSize = computed(() => customizationStore.selectedSize)
const selectedPackaging = computed(() => customizationStore.selectedPackaging)
const quantity = computed({
  get: () => customizationStore.quantity,
  set: (value) => customizationStore.setQuantity(value)
})
const customMessage = computed({
  get: () => customizationStore.customMessage,
  set: (value) => customizationStore.setCustomMessage(value)
})

const selectedMaterialsData = computed(() => customizationStore.selectedMaterialsData)
const selectedColorsData = computed(() => customizationStore.selectedColorsData)
const selectedSizeData = computed(() => customizationStore.selectedSizeData)
const selectedPackagingData = computed(() => customizationStore.selectedPackagingData)
const totalPrice = computed(() => customizationStore.totalPrice)
const canSubmit = computed(() => customizationStore.canSubmit)
const isAuthenticated = computed(() => userStore.isAuthenticated)

// 是否可以进入下一步
const canProceedToNext = computed(() => {
  switch (currentStep.value) {
    case 1:
      return selectedMaterials.value.length > 0
    case 2:
      return selectedColors.value.length > 0
    case 3:
      return selectedSize.value !== null
    case 4:
      return selectedPackaging.value !== null
    default:
      return false
  }
})

/**
 * 切换花材选择
 * @param materialId 花材ID
 */
const toggleMaterial = (materialId: number) => {
  customizationStore.toggleMaterial(materialId)
}

/**
 * 切换颜色选择
 * @param colorId 颜色ID
 */
const toggleColor = (colorId: number) => {
  customizationStore.toggleColor(colorId)
}

/**
 * 选择尺寸
 * @param sizeId 尺寸ID
 */
const selectSize = (sizeId: number) => {
  customizationStore.selectSize(sizeId)
}

/**
 * 选择包装
 * @param packagingId 包装ID
 */
const selectPackaging = (packagingId: number) => {
  customizationStore.selectPackaging(packagingId)
}

/**
 * 下一步
 */
const nextStep = () => {
  if (canProceedToNext.value && currentStep.value < 4) {
    currentStep.value++
  }
}

/**
 * 上一步
 */
const previousStep = () => {
  if (currentStep.value > 1) {
    currentStep.value--
  }
}

/**
 * 添加到购物车
 */
const addToCart = async () => {
  if (!isAuthenticated.value) {
    ElMessage.warning('请先登录后再添加商品到购物车')
    router.push('/login')
    return
  }
  
  if (!canSubmit.value) {
    ElMessage.warning('请完成所有必选项的选择')
    return
  }
  
  isAddingToCart.value = true
  
  try {
    // 获取定制配置
    const config = customizationStore.getCustomizationConfig()
    
    // 添加到购物车功能待实现
    console.log('添加定制商品到购物车:', {
      productId: 0,
      quantity: config.quantity,
      customization: {
        materials: config.materials,
        colors: config.colors,
        size: config.size!,
        packaging: config.packaging!,
        message: config.message
      }
    })
    const result = { success: true, message: '添加成功' }
    // const result = await cartStore.addItem({
    //   productId: 0, // 定制商品使用特殊ID
    //   quantity: config.quantity,
    //   customization: {
    //     materials: config.materials,
    //     colors: config.colors,
    //     size: config.size!,
    //     packaging: config.packaging!,
    //     message: config.message
    //   },
    //   isCustom: true
    // })
    
    if (result.success) {
      ElMessage.success('定制商品已添加到购物车')
      
      // 询问是否继续定制或前往购物车
      ElMessage({
        message: '是否继续定制其他商品？',
        type: 'success',
        duration: 3000,
        showClose: true
      })
      
      // 重置定制选择
      customizationStore.resetSelection()
      currentStep.value = 1
    } else {
      ElMessage.error(result.message || '添加失败')
    }
  } catch (error) {
    ElMessage.error('添加商品失败')
  } finally {
    isAddingToCart.value = false
  }
}

// 组件挂载时初始化
onMounted(async () => {
  // 初始化定制选项
  await customizationStore.initializeOptions()
})
</script>

<style scoped>
.step-item {
  @apply min-w-0;
}

.material-card,
.size-card,
.packaging-card {
  @apply hover:shadow-md;
}

.color-option {
  @apply transition-transform duration-200;
}

.color-option:hover {
  @apply scale-110;
}

.step-content {
  @apply min-h-96;
}

.selection-summary {
  @apply max-h-64 overflow-y-auto;
}

/* 自定义滚动条 */
.selection-summary::-webkit-scrollbar {
  width: 4px;
}

.selection-summary::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 2px;
}

.selection-summary::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 2px;
}

.selection-summary::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}
</style>