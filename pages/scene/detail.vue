<template>
	<view class="page-container">
		<view class="header-section">
			<view class="title">{{ navTitle }}</view>
			<view class="subtitle">{{ sceneDesc }}</view>
		</view>

		<view class="sentence-list">
			<view class="sentence-card clickable-card" v-for="(item, index) in sentences" :key="index" @longpress="copySentence(item.en)" @click="copySentence(item.en)">
				<text class="sentence-cn">{{ item.cn }}</text>
				<text class="sentence-en">{{ item.en }}</text>
			</view>
		</view>

		<view class="bottom-tips">长按英文句子可以复制</view>
		<view class="bottom-spacing"></view>
	</view>
</template>

<script>
	import { defaultScenes } from '../../data/default-scenes.js'
	export default {
		data() {
			return {
				navTitle: '',
				sceneId: '',
				sceneDesc: '',
				sentences: []
			}
		},
		onLoad(options) {
			this.navTitle = options.title || '场景详情'
			this.sceneId = options.id
			// 从静态数据找
			const scene = defaultScenes.find(s => s.id === this.sceneId)
			if (scene) {
				this.sceneDesc = scene.description
				this.sentences = scene.sentences
			}
		},
		methods: {
			copySentence(text) {
				wx.setClipboardData({
					data: text,
					success: () => {
						uni.showToast({
							title: '已复制到剪贴板',
							icon: 'success'
						})
					}
				})
			}
		}
	}
</script>

<style lang="scss">
	page {
		background-color: #f5f5f5;
	}
	.page-container {
		min-height: 100vh;
		padding: calc(var(--status-bar-height) + 20rpx) 20rpx 20rpx;
		box-sizing: border-box;
	}

	.header-section {
		background: white;
		border-radius: 16rpx;
		padding: 30rpx;
		margin-bottom: 20rpx;
		box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.05);

		.title {
			font-size: 36rpx;
			font-weight: 600;
			color: #2c3e50;
			margin-bottom: 8rpx;
		}
		.subtitle {
			font-size: 26rpx;
			color: #7f8c8d;
		}
	}

	.sentence-list {
		.sentence-card {
			background: white;
			border-radius: 12rpx;
			padding: 28rpx;
			margin-bottom: 16rpx;
			box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.04);

			.sentence-cn {
				display: block;
				font-size: 26rpx;
				color: #7f8c8d;
				margin-bottom: 12rpx;
			}
			.sentence-en {
				display: block;
				font-size: 30rpx;
				font-weight: 500;
				color: #2c3e50;
				line-height: 1.6;
			}
		}
	}

	.bottom-tips {
		text-align: center;
		font-size: 24rpx;
		color: #999;
		margin-top: 20rpx;
	}

	/* 可点击卡片公共样式 */
	.clickable-card {
		background: #fff;
		border-radius: 16rpx;
		transition: transform 0.2s;
		box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.04);
		&:active { transform: scale(0.98); }
	}

	.bottom-spacing {
		height: calc(40rpx + env(safe-area-inset-bottom));
	}
</style>
