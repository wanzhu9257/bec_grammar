<template>
  <view class="container">
    <!-- 结果展示区 -->
    <view class="result-card">
      <text class="title">今天抽到的是：</text>
      <view class="result-text" :class="{ 'jumping': isSpinning }">
        {{ currentResult || '？' }}
      </view>
    </view>

    <!-- 操作区 -->
    <view class="action-section">
      <button 
        type="primary" 
        @click="startDecision" 
        :disabled="options.length < 2"
        class="main-btn"
      >
        {{ isSpinning ? '正在抉择...' : '开始随机' }}
      </button>
      <text v-if="options.length < 2" class="tips">请至少添加两个选项</text>
    </view>

    <!-- 选项管理区 -->
    <view class="list-section">
      <view class="list-header">
        <text class="list-title">备选项库</text>
        <text class="clear-btn" @click="clearAll">清空</text>
      </view>
      
      <view class="input-group">
        <input 
          v-model="newOption" 
          placeholder="输入新选项 (如: 练BEC听力)" 
          confirm-type="done"
          @confirm="addOption"
        />
        <button @click="addOption" class="add-btn">添加</button>
      </view>

      <scroll-view scroll-y class="option-list">
        <view v-for="(item, index) in options" :key="index" class="option-item">
          <text>{{ item }}</text>
          <icon type="clear" size="20" @click="removeOption(index)" />
        </view>
      </scroll-view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue';

// 响应式数据
const options = ref(['练BEC口语', '看商务英语视频', '写一篇E-mail', '摸鱼10分钟']);
const newOption = ref('');
const currentResult = ref('');
const isSpinning = ref(false);

// 初始化：从本地存储读取
onMounted(() => {
  const saved = uni.getStorageSync('my_options');
  if (saved) options.value = saved;
});

// 添加选项
const addOption = () => {
  const val = newOption.value.trim();
  if (val) {
    options.value.unshift(val);
    newOption.value = '';
    saveData();
  }
};

// 删除选项
const removeOption = (index) => {
  options.value.splice(index, 1);
  saveData();
};

// 清空
const clearAll = () => {
  uni.showModal({
    title: '提示',
    content: '确定清空所有选项吗？',
    success: (res) => {
      if (res.confirm) {
        options.value = [];
        saveData();
      }
    }
  });
};

// 核心逻辑：开始随机决策
const startDecision = () => {
  if (isSpinning.value) return;
  
  isSpinning.value = true;
  let count = 0;
  const totalSteps = 20; // 跳动次数
  
  const timer = setInterval(() => {
    const randomIndex = Math.floor(Math.random() * options.value.length);
    currentResult.value = options.value[randomIndex];
    count++;
    
    if (count >= totalSteps) {
      clearInterval(timer);
      isSpinning.value = false;
      // 震动反馈（仅手机端有效）
      uni.vibrateShort();
    }
  }, 100);
};

// 数据持久化
const saveData = () => {
  uni.setStorageSync('my_options', options.value);
};
</script>

<style scoped>
.container {
  padding: 40rpx;
  background-color: #f8f8f8;
  min-height: 100vh;
}

.result-card {
  background: #ffffff;
  padding: 60rpx;
  border-radius: 30rpx;
  text-align: center;
  box-shadow: 0 10rpx 30rpx rgba(0,0,0,0.05);
  margin-bottom: 40rpx;
}

.title {
  color: #999;
  font-size: 28rpx;
}

.result-text {
  font-size: 64rpx;
  font-weight: bold;
  color: #2b9939;
  margin-top: 30rpx;
  height: 80rpx;
  line-height: 80rpx;
}

.jumping {
  transform: scale(1.1);
  color: #ff9800;
}

.main-btn {
  background-color: #2b9939;
  border-radius: 50rpx;
  height: 100rpx;
  line-height: 100rpx;
}

.tips {
  font-size: 24rpx;
  color: #ff5252;
  text-align: center;
  display: block;
  margin-top: 20rpx;
}

.list-section {
  margin-top: 60rpx;
}

.list-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 20rpx;
}

.list-title {
  font-weight: bold;
  font-size: 32rpx;
}

.clear-btn {
  color: #999;
  font-size: 26rpx;
}

.input-group {
  display: flex;
  gap: 20rpx;
  margin-bottom: 30rpx;
}

input {
  flex: 1;
  background: #fff;
  padding: 20rpx 30rpx;
  border-radius: 12rpx;
  font-size: 28rpx;
}

.add-btn {
  background: #333;
  color: #fff;
  font-size: 28rpx;
  padding: 0 40rpx;
  border-radius: 12rpx;
}

.option-list {
  max-height: 400rpx;
}

.option-item {
  background: #fff;
  padding: 24rpx 30rpx;
  border-radius: 12rpx;
  margin-bottom: 16rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 30rpx;
}
</style>