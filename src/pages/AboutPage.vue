<template>
  <div class="about-page">
    <!-- 导航栏 -->
    <Header />
    <!-- 页面头部 -->
    <div class="page-header bg-gradient-to-r from-pink-100 to-purple-100 py-16">
      <div class="container mx-auto px-4">
        <div class="text-center">
          <h1 class="text-4xl font-bold text-gray-800 mb-4">关于我们</h1>
          <p class="text-lg text-gray-600">用心传递美好，让永恒之花见证每一个珍贵时刻</p>
        </div>
      </div>
    </div>

    <div class="container mx-auto px-4 py-12">
      <!-- 品牌故事 -->
      <section class="brand-story mb-16">
        <div class="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 class="text-3xl font-bold text-gray-800 mb-6">品牌故事</h2>
            <div class="space-y-4 text-gray-600">
              <p>
                永生花坊成立于2020年，专注于永生花的设计与定制服务。我们相信，美好的事物应该被永远保存，
                就像那些珍贵的回忆一样。
              </p>
              <p>
                通过先进的保鲜技术，我们将鲜花的美丽定格在最完美的瞬间，让它们能够陪伴您3-5年的时光，
                见证生活中每一个重要的时刻。
              </p>
              <p>
                每一朵永生花都承载着我们对美好生活的向往，每一份定制作品都倾注着我们的匠心与热爱。
              </p>
            </div>
          </div>
          <div class="text-center">
            <img 
              :src="brandImage" 
              alt="品牌故事" 
              class="w-full max-w-md mx-auto rounded-lg shadow-lg"
            />
          </div>
        </div>
      </section>

      <!-- 核心价值 -->
      <section class="core-values mb-16">
        <h2 class="text-3xl font-bold text-gray-800 text-center mb-12">核心价值</h2>
        <div class="grid md:grid-cols-3 gap-8">
          <div 
            v-for="value in coreValues" 
            :key="value.id"
            class="text-center p-6 rounded-lg hover:shadow-lg transition-shadow duration-300"
          >
            <div class="w-16 h-16 bg-pink-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <component :is="value.icon" class="w-8 h-8 text-pink-500" />
            </div>
            <h3 class="text-xl font-semibold text-gray-800 mb-3">{{ value.title }}</h3>
            <p class="text-gray-600">{{ value.description }}</p>
          </div>
        </div>
      </section>

      <!-- 团队介绍 -->
      <section class="team-intro mb-16">
        <h2 class="text-3xl font-bold text-gray-800 text-center mb-12">专业团队</h2>
        <div class="grid md:grid-cols-3 gap-8">
          <div 
            v-for="member in teamMembers" 
            :key="member.id"
            class="text-center"
          >
            <div class="w-32 h-32 mx-auto mb-4 rounded-full overflow-hidden">
              <img 
                :src="member.avatar" 
                :alt="member.name" 
                class="w-full h-full object-cover"
              />
            </div>
            <h3 class="text-xl font-semibold text-gray-800 mb-2">{{ member.name }}</h3>
            <p class="text-pink-500 font-medium mb-3">{{ member.position }}</p>
            <p class="text-gray-600 text-sm">{{ member.description }}</p>
          </div>
        </div>
      </section>

      <!-- 服务承诺 -->
      <section class="service-promise mb-16">
        <div class="bg-gradient-to-r from-pink-50 to-purple-50 rounded-lg p-8">
          <h2 class="text-3xl font-bold text-gray-800 text-center mb-8">服务承诺</h2>
          <div class="grid md:grid-cols-2 gap-8">
            <div 
              v-for="promise in servicePromises" 
              :key="promise.id"
              class="flex items-start space-x-4"
            >
              <div class="w-8 h-8 bg-pink-500 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                <component :is="promise.icon" class="w-4 h-4 text-white" />
              </div>
              <div>
                <h3 class="text-lg font-semibold text-gray-800 mb-2">{{ promise.title }}</h3>
                <p class="text-gray-600">{{ promise.description }}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 联系信息 -->
      <section class="contact-info">
        <h2 class="text-3xl font-bold text-gray-800 text-center mb-12">联系我们</h2>
        <div class="grid md:grid-cols-3 gap-8">
          <div class="text-center">
            <div class="w-16 h-16 bg-pink-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Phone class="w-8 h-8 text-pink-500" />
            </div>
            <h3 class="text-lg font-semibold text-gray-800 mb-2">客服热线</h3>
            <p class="text-gray-600">400-123-4567</p>
            <p class="text-sm text-gray-500">周一至周日 9:00-21:00</p>
          </div>
          <div class="text-center">
            <div class="w-16 h-16 bg-pink-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Mail class="w-8 h-8 text-pink-500" />
            </div>
            <h3 class="text-lg font-semibold text-gray-800 mb-2">邮箱地址</h3>
            <p class="text-gray-600">service@eternalflower.com</p>
            <p class="text-sm text-gray-500">24小时内回复</p>
          </div>
          <div class="text-center">
            <div class="w-16 h-16 bg-pink-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <MapPin class="w-8 h-8 text-pink-500" />
            </div>
            <h3 class="text-lg font-semibold text-gray-800 mb-2">门店地址</h3>
            <p class="text-gray-600">北京市朝阳区花卉大道123号</p>
            <p class="text-sm text-gray-500">欢迎到店体验</p>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Heart, Star, Shield, Phone, Mail, MapPin, Award, Users, Truck } from 'lucide-vue-next'
import Header from '@/components/Header.vue'

/**
 * 品牌形象图片
 */
const brandImage = 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=elegant%20flower%20workshop%20interior%20professional%20florist%20working%20preserved%20flowers&image_size=square_hd'

/**
 * 核心价值数据
 */
const coreValues = [
  {
    id: 1,
    icon: Heart,
    title: '用心服务',
    description: '每一份作品都倾注我们的真心，为客户创造最美好的体验'
  },
  {
    id: 2,
    icon: Star,
    title: '品质保证',
    description: '严选优质花材，采用先进工艺，确保每朵花的完美品质'
  },
  {
    id: 3,
    icon: Shield,
    title: '信誉承诺',
    description: '诚信经营，品质保障，让每一位客户都能放心选择'
  }
]

/**
 * 团队成员数据
 */
const teamMembers = [
  {
    id: 1,
    name: '李美花',
    position: '首席设计师',
    avatar: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20female%20florist%20designer%20portrait%20elegant%20smile&image_size=square',
    description: '10年花艺设计经验，擅长创意搭配与个性化定制'
  },
  {
    id: 2,
    name: '王工艺',
    position: '技术总监',
    avatar: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20male%20flower%20preservation%20technician%20portrait&image_size=square',
    description: '专注永生花保鲜技术研发，确保产品质量与持久性'
  },
  {
    id: 3,
    name: '张客服',
    position: '客户经理',
    avatar: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20female%20customer%20service%20manager%20portrait%20friendly&image_size=square',
    description: '贴心服务每一位客户，提供专业的咨询与售后支持'
  }
]

/**
 * 服务承诺数据
 */
const servicePromises = [
  {
    id: 1,
    icon: Award,
    title: '品质保证',
    description: '所有产品均经过严格质检，确保3-5年保存期'
  },
  {
    id: 2,
    icon: Truck,
    title: '安全配送',
    description: '专业包装，安全配送，确保产品完好到达'
  },
  {
    id: 3,
    icon: Users,
    title: '贴心服务',
    description: '专业客服团队，提供全程贴心服务支持'
  },
  {
    id: 4,
    icon: Shield,
    title: '售后保障',
    description: '完善的售后服务体系，让您购买无忧'
  }
]
</script>

<style scoped>
.about-page {
  min-height: 100vh;
}

.page-header {
  background: linear-gradient(135deg, #fce7f3 0%, #e0e7ff 100%);
}

.brand-story img {
  transition: transform 0.3s ease;
}

.brand-story img:hover {
  transform: scale(1.05);
}

.core-values > div:hover {
  transform: translateY(-4px);
  transition: transform 0.3s ease;
}

.team-intro img {
  transition: transform 0.3s ease;
}

.team-intro img:hover {
  transform: scale(1.1);
}
</style>